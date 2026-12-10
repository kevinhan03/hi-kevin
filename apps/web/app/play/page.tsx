import type { Metadata } from "next";
import { getProjectsByType } from "@kevin-web/project-data";
import { PageHeader } from "@/components/PageHeader";
import { ProjectList } from "@/components/ProjectList";

export const metadata: Metadata = { title: "Play · Kevin Web" };

export default function PlayPage() {
  return (
    <>
      <PageHeader title="Play" description="직접 실행해 볼 수 있는 웹 게임과 실험" />
      <ProjectList
        projects={getProjectsByType("internal")}
        emptyMessage="아직 실행 가능한 프로젝트가 없습니다."
      />
    </>
  );
}
