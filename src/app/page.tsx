import {
  getAllCollections,
  getCategoriesWithRealCounts,
  getLivePublishedProjects,
  resolveCollectionProjects,
} from "@/lib/projects-service";
import { HomepageClient } from "@/components/home/homepage-client";

export default async function HomePage() {
  const { projects, source } = await getLivePublishedProjects();
  const categories = getCategoriesWithRealCounts(projects);
  const collections = getAllCollections().map((col) => {
    const resolved = resolveCollectionProjects(col, projects);
    return {
      collection: col,
      projectCount: resolved.length,
      previewImages: resolved.slice(0, 3).map((p) => ({
        src: p.previewImage,
        name: p.name,
      })),
    };
  });

  return (
    <HomepageClient
      initialProjects={projects}
      categories={categories}
      collections={collections}
      dataSource={source}
    />
  );
}
