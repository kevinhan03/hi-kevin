import type { Project } from "./types.ts";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORIES = new Set(["game", "tool", "experiment", "service", "content"]);
const STATUSES = new Set(["live", "in-progress", "planned", "archived"]);

/** 잘못된 항목이 있으면 모든 문제를 모아 하나의 오류로 던진다. */
export function validateProjects(projects: readonly Project[]): void {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const project of projects) {
    const label = `[${project.id || "(id 없음)"}]`;

    if (!project.id) errors.push(`${label} id가 비어 있습니다.`);
    else if (seenIds.has(project.id)) errors.push(`${label} id가 중복됩니다.`);
    seenIds.add(project.id);

    if (!SLUG_PATTERN.test(project.slug)) {
      errors.push(`${label} slug "${project.slug}"는 영문 소문자, 숫자, 하이픈만 쓸 수 있습니다.`);
    } else if (seenSlugs.has(project.slug)) {
      errors.push(`${label} slug "${project.slug}"가 중복됩니다.`);
    }
    seenSlugs.add(project.slug);

    if (!project.title.trim()) errors.push(`${label} title이 비어 있습니다.`);
    if (!CATEGORIES.has(project.category)) errors.push(`${label} category가 올바르지 않습니다.`);
    if (!STATUSES.has(project.status)) errors.push(`${label} status가 올바르지 않습니다.`);

    if (project.thumbnail !== null && !project.thumbnail.startsWith("/thumbnails/")) {
      errors.push(`${label} thumbnail은 "/thumbnails/"로 시작하는 경로이거나 null이어야 합니다.`);
    }

    if (project.type === "internal") {
      if (project.url !== `/play/${project.slug}`) {
        errors.push(`${label} internal 프로젝트의 url은 "/play/${project.slug}"여야 합니다.`);
      }
      if (project.bundled) {
        if (project.devOrigin) errors.push(`${label} 정적 앱은 devOrigin을 쓰지 않습니다.`);
      } else if (!project.devOrigin || !/^http:\/\/localhost:\d+$/.test(project.devOrigin)) {
        errors.push(
          `${label} internal 프로젝트는 devOrigin("http://localhost:<포트>")이 필요합니다.`,
        );
      }
    } else {
      if (!/^https?:\/\//.test(project.url)) {
        errors.push(`${label} external 프로젝트의 url은 http(s)://로 시작해야 합니다.`);
      }
      if (project.bundled) errors.push(`${label} bundled는 internal 프로젝트에만 씁니다.`);
      if (project.devOrigin) errors.push(`${label} devOrigin은 internal 프로젝트에만 씁니다.`);
    }
  }

  const devOrigins = projects.flatMap((p) => (p.devOrigin ? [p.devOrigin] : []));
  const duplicatedOrigins = devOrigins.filter((o, i) => devOrigins.indexOf(o) !== i);
  for (const origin of new Set(duplicatedOrigins)) {
    errors.push(`devOrigin "${origin}"(포트)를 여러 프로젝트가 함께 쓰고 있습니다.`);
  }

  if (errors.length > 0) {
    throw new Error(
      `프로젝트 데이터 오류 (packages/project-data/src/projects.ts):\n- ${errors.join("\n- ")}`,
    );
  }
}
