import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProjects,
  getLiveProjectBySlug,
  getLiveProjectsByCreator,
  getLivePublishedProjects,
  getRelatedProjects,
} from "@/lib/projects-service";
import { ProjectDetailClient } from "@/components/projects/project-detail-client";

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getLiveProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found — The Hub",
    };
  }

  return {
    title: `${project.name} — The Hub`,
    description: project.tagline,
    openGraph: {
      title: `${project.name} — The Hub`,
      description: project.tagline,
      images: [
        {
          url: project.previewImage,
          alt: `${project.name} preview`,
        },
      ],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project } = await getLiveProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const [{ projects: pool }, moreFromCreator] = await Promise.all([
    getLivePublishedProjects(),
    getLiveProjectsByCreator(project.creator.username, project.id),
  ]);
  const relatedProjects = getRelatedProjects(project, 3, pool);

  return (
    <ProjectDetailClient
      project={project}
      moreFromCreator={moreFromCreator}
      relatedProjects={relatedProjects}
    />
  );
}
