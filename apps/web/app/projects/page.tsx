import type { Metadata } from "next";
import { getProjects } from "@kevin-web/project-data";
import { PageHeader } from "@/components/PageHeader";
import { ProjectList } from "@/components/ProjectList";

export const metadata: Metadata = { title: "Projects · Kevin Web" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects" description="독립 서비스와 제작물 전체 목록" />
      <ProjectList projects={getProjects()} emptyMessage="아직 등록된 프로젝트가 없습니다." />
    </>
  );
}
