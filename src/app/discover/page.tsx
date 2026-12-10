import type { Metadata } from "next";
import {
  getAllCategories,
  getAvailableLicenses,
  getLivePublishedProjects,
} from "@/lib/projects-service";
import { CategorySlug } from "@/types/hub";
import { DiscoverClient } from "@/components/discover/discover-client";

export const metadata: Metadata = {
  title: "Discover Software — The Hub",
  description:
    "Explore independent software, developer tools, creative applications, and open-source projects on The Hub.",
  openGraph: {
    title: "Discover Software — The Hub",
    description:
      "Explore independent software, developer tools, creative applications, and open-source projects.",
  },
};

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const { projects } = await getLivePublishedProjects();
  const categories = getAllCategories();
  const licenses = getAvailableLicenses(projects);

  const validCategory = categories.some((c) => c.slug === params.category)
    ? (params.category as CategorySlug)
    : "all";

  return (
    <DiscoverClient
      initialProjects={projects}
      categories={categories}
      licenses={licenses}
      initialCategory={validCategory}
      initialQuery={params.q ?? ""}
    />
  );
}
