import type { Project } from "@kevin-web/project-data";
import type { PostMeta } from "./magazine";

/**
 * 홈에 머물며 보기를 바꾸는 메뉴. 값은 flywheel.config.ts의 NODES id와 같다.
 * about은 카드를 거르지 않고 카드 자리에 소개 글을 보여준다.
 */
export const HOME_FILTERS = [
  "projects",
  "playground",
  "experiments",
  "magazine",
  "collections",
  "about",
] as const;

export type HomeFilter = (typeof HOME_FILTERS)[number];

export interface HomeItem {
  id: string;
  title: string;
  href: string;
  thumbnail: string | null;
  /** page: Next.js 페이지, app: 플레이그라운드 앱 (전체 페이지 이동), external: 새 탭 */
  link: "page" | "app" | "external";
  filters: HomeFilter[];
}

export function isHomeFilter(value: string | null): value is HomeFilter {
  return HOME_FILTERS.some((filter) => filter === value);
}

export function toHomeItems(projects: Project[], posts: PostMeta[]): HomeItem[] {
  return [
    ...projects
      .filter((project) => !project.hideFromHome)
      .map((project): HomeItem => {
        const filters: HomeFilter[] = ["projects"];
        if (project.type === "internal") filters.push("playground");
        if (project.category === "experiment") filters.push("experiments");
        return {
          id: `project-${project.id}`,
          title: project.title,
          href: project.url,
          thumbnail: project.thumbnail,
          link: project.type === "internal" ? "app" : "external",
          filters,
        };
      }),
    ...posts
      .filter((post) => !post.hideFromHome)
      .map((post): HomeItem => ({
        id: `post-${post.slug}`,
        title: post.title,
        href: `/magazine/${post.slug}`,
        thumbnail: null,
        link: "page",
        filters: ["magazine"],
      })),
  ];
}
