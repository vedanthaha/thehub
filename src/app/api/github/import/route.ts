import { NextResponse, type NextRequest } from "next/server";
import { parseGitHubRepoUrl } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

interface GitHubReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
  content_type: string;
}

interface GitHubRelease {
  tag_name: string;
  published_at: string;
  body: string | null;
  html_url: string;
  assets: GitHubReleaseAsset[];
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`github-import:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many import requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url !== "string") {
      return NextResponse.json(
        { error: "Please provide a valid GitHub repository URL." },
        { status: 400 }
      );
    }

    const parsed = parseGitHubRepoUrl(body.url);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            "Invalid GitHub repository URL. Expected https://github.com/owner/repository",
        },
        { status: 400 }
      );
    }

    const { owner, repo } = parsed;
    const baseApi = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "TheHub-Importer/1.0",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const repoRes = await fetch(baseApi, {
      headers,
      next: { revalidate: 300 },
    });

    if (repoRes.status === 403 || repoRes.status === 429) {
      const reset = repoRes.headers.get("x-ratelimit-reset");
      return NextResponse.json(
        {
          error: reset
            ? `GitHub API rate limit reached. Resets at ${new Date(Number(reset) * 1000).toLocaleTimeString()}.`
            : "GitHub API rate limit reached. Please try again later.",
        },
        { status: 429 }
      );
    }

    if (repoRes.status === 404) {
      return NextResponse.json(
        { error: "Repository not found or is private." },
        { status: 404 }
      );
    }

    if (!repoRes.ok) {
      return NextResponse.json(
        { error: `GitHub API returned status ${repoRes.status}.` },
        { status: 502 }
      );
    }

    const repoData = await repoRes.json();

    // Fetch README, topics, and releases in parallel (failures here are non-fatal)
    const [readmeRes, topicsRes, releasesRes] = await Promise.all([
      fetch(`${baseApi}/readme`, { headers, next: { revalidate: 300 } }).catch(() => null),
      fetch(`${baseApi}/topics`, { headers, next: { revalidate: 300 } }).catch(() => null),
      fetch(`${baseApi}/releases?per_page=3`, { headers, next: { revalidate: 300 } }).catch(() => null),
    ]);

    let readme = "";
    if (readmeRes && readmeRes.ok) {
      const readmeJson = await readmeRes.json();
      if (typeof readmeJson.content === "string") {
        readme = Buffer.from(readmeJson.content, "base64").toString("utf-8").slice(0, 12000);
      }
    }

    let topics: string[] = [];
    if (topicsRes && topicsRes.ok) {
      const topicsJson = await topicsRes.json();
      if (Array.isArray(topicsJson.names)) {
        topics = topicsJson.names.slice(0, 10);
      }
    }

    let latestRelease: {
      version: string;
      publishedAt: string;
      notes: string;
      htmlUrl: string;
      assets: { name: string; size: number; url: string; contentType: string }[];
    } | null = null;

    if (releasesRes && releasesRes.ok) {
      const releasesJson = (await releasesRes.json()) as GitHubRelease[];
      if (Array.isArray(releasesJson) && releasesJson.length > 0) {
        const rel = releasesJson[0];
        latestRelease = {
          version: rel.tag_name,
          publishedAt: rel.published_at?.slice(0, 10) ?? "",
          notes: (rel.body ?? "").slice(0, 2000),
          htmlUrl: rel.html_url,
          assets: (rel.assets ?? []).slice(0, 10).map((a) => ({
            name: a.name,
            size: a.size,
            url: a.browser_download_url,
            contentType: a.content_type,
          })),
        };
      }
    }

    return NextResponse.json({
      repositoryId: repoData.id,
      name: repoData.name,
      fullName: repoData.full_name,
      owner: repoData.owner?.login ?? owner,
      description: repoData.description ?? "",
      htmlUrl: repoData.html_url,
      homepageUrl: repoData.homepage ?? "",
      language: repoData.language ?? "",
      license: repoData.license?.spdx_id ?? "",
      stars: repoData.stargazers_count ?? 0,
      forks: repoData.forks_count ?? 0,
      watchers: repoData.watchers_count ?? 0,
      topics,
      readme,
      latestRelease,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to import repository right now." },
      { status: 500 }
    );
  }
}
