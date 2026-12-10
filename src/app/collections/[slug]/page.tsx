import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllCategories,
  getAllCollections,
  getCollectionBySlug,
  getLivePublishedProjects,
  resolveCollectionProjects,
} from "@/lib/projects-service";
import { CollectionDetailClient } from "@/components/collections/collection-detail-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    return { title: "Collection Not Found — The Hub" };
  }
  return {
    title: `${collection.name} — Collections — The Hub`,
    description: collection.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const { projects, source } = await getLivePublishedProjects();
  const resolvedProjects = resolveCollectionProjects(collection, projects);
  const allCategories = getAllCategories();
  const focusCategories = allCategories.filter((c) =>
    collection.categoryFocus.includes(c.slug)
  );

  const relatedCollections = getAllCollections()
    .filter((c) => c.slug !== collection.slug)
    .slice(0, 3)
    .map((rel) => ({
      collection: rel,
      count: resolveCollectionProjects(rel, projects).length,
    }));

  return (
    <CollectionDetailClient
      collection={collection}
      projects={resolvedProjects}
      focusCategories={focusCategories}
      relatedCollections={relatedCollections}
      dataSource={source}
    />
  );
}
