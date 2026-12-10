import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCategoryBySlug,
  getLivePublishedProjects,
} from "@/lib/projects-service";
import { CategoryDetailClient } from "@/components/categories/category-detail-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found — The Hub" };
  }
  return {
    title: `${category.name} — Categories — The Hub`,
    description: category.description,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const { projects, source } = await getLivePublishedProjects();
  const categoryProjects = projects.filter((p) => p.category === category.slug);

  return (
    <CategoryDetailClient
      category={{ ...category, count: categoryProjects.length }}
      initialProjects={categoryProjects}
      dataSource={source}
    />
  );
}
