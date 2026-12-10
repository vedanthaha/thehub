import { getAllCategories, getLivePublishedProjects } from "@/lib/projects-service";
import { HomepageClient } from "@/components/home/homepage-client";

export default async function HomePage() {
  const { projects, source } = await getLivePublishedProjects();
  const categories = getAllCategories();

  return (
    <HomepageClient
      initialProjects={projects}
      categories={categories}
      dataSource={source}
    />
  );
}
