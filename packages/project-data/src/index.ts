import { projects } from "./projects.ts";
import type { Project, ProjectType } from "./types.ts";
import { validateProjects } from "./validate.ts";

export type { Project, ProjectCategory, ProjectStatus, ProjectType } from "./types.ts";
export { projects, validateProjects };

// 이 패키지를 불러오는 순간(개발 서버 시작, 빌드) 데이터를 검사해 잘못된 항목을 바로 드러낸다.
validateProjects(projects);

export function getProjects(): Project[] {
  return projects;
}

export function getProjectsByType(type: ProjectType): Project[] {
  return projects.filter((project) => project.type === type);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
