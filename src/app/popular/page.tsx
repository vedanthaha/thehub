import type { Metadata } from "next";
import { getLivePublishedProjects } from "@/lib/projects-service";
import { RankedFeedClient } from "@/components/discover/ranked-feed-client";

export const metadata: Metadata = {
  title: "Popular Software — The Hub",
  description:
    "Discover the most liked and bookmarked independent software and open-source tools on The Hub.",
};

export default async function PopularPage() {
  const { projects, source } = await getLivePublishedProjects();

  const sorted = [...projects].sort((a, b) => {
    const scoreA = a.likes + a.bookmarks;
    const scoreB = b.likes + b.bookmarks;
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.publishedAt.localeCompare(a.publishedAt);
  });

  return <RankedFeedClient mode="popular" projects={sorted} dataSource={source} />;
}
