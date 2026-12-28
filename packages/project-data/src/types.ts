/**
 * internal: 이 사이트 안에서 직접 실행하는 게임/실험 (apps/playground/*)
 * external: 별도로 배포된 독립 서비스로 이동하는 프로젝트
 */
export type ProjectType = "internal" | "external";

export type ProjectCategory = "game" | "tool" | "experiment" | "service" | "content";

export type ProjectStatus = "live" | "in-progress" | "planned" | "archived";

export interface Project {
  /** 고유 식별자. 한 번 정하면 바꾸지 않는다. */
  id: string;
  /** URL에 쓰이는 이름 (영문 소문자, 숫자, 하이픈) */
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  /** apps/web/public/thumbnails/ 아래 이미지 경로 (예: "/thumbnails/demo.svg"). 없으면 null */
  thumbnail: string | null;
  type: ProjectType;
  /**
   * internal: 사이트 안의 경로. 반드시 `/play/<slug>` 형태이며, 앱의 Vite `base`와 같아야 한다.
   * external: 배포된 서비스의 전체 주소 (https://...)
   */
  url: string;
  /** internal 전용: 로컬 개발 서버 주소 (예: "http://localhost:3001") */
  devOrigin?: string;
  /** 메인 사이트의 public/play/<slug>/index.html에서 직접 제공하는 앱 */
  bundled?: boolean;
  status: ProjectStatus;
  /** true면 홈 그리드에서 뺀다 (/projects, /play 목록에는 그대로 나온다) */
  hideFromHome?: boolean;
}
