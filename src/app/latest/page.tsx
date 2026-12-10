import type { Metadata } from "next";
import { getLivePublishedProjects } from "@/lib/projects-service";
import { RankedFeedClient } from "@/components/discover/ranked-feed-client";

export const metadata: Metadata = {
  title: "Latest Launches — The Hub",
  description:
    "Explore newly published independent software, developer tools, and open-source releases on The Hub.",
};

export default async function LatestPage() {
  const { projects, source } = await getLivePublishedProjects();

  const sorted = [...projects].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  return <RankedFeedClient mode="latest" projects={sorted} dataSource={source} />;
}
