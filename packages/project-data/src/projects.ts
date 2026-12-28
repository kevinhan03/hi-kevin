import type { Project } from "./types.ts";

/**
 * 모든 프로젝트 메타데이터의 단일 출처(single source of truth).
 * 새 프로젝트는 이 배열에 항목을 추가하기만 하면 /projects, /play 목록과
 * 메인 사이트의 경로 연결(Rewrite)에 반영된다.
 */
export const projects: Project[] = [
  {
    id: "digbox",
    slug: "digbox",
    title: "DIGBOX",
    description: "좋아하는 옷을 기록하고 공유하며, 서로의 취향에서 새로운 스타일을 발견하는 곳.",
    category: "service",
    thumbnail: "/thumbnails/digbox.png",
    type: "external",
    url: "https://www.digbox.co.kr/",
    status: "live",
  },
  {
    id: "ting-map",
    slug: "ting-map",
    title: "팅맵",
    description: "취향이 같은 사람들이 함께 만드는 장소 추천 지도.",
    category: "service",
    thumbnail: "/thumbnails/ting-map.png",
    type: "external",
    url: "https://ting-map.vercel.app/",
    status: "live",
  },
  {
    id: "playground-typewriter",
    slug: "typewriter",
    title: "Typewriter",
    description:
      "빈티지 타자기로 빅벤을 그려 보세요. 첫 300타를 직접 치고 나면 스페이스바로 이어 그릴 수 있어요.",
    category: "game",
    thumbnail: "/thumbnails/typewriter.svg",
    type: "internal",
    url: "/play/typewriter",
    bundled: true,
    status: "live",
  },
  {
    id: "playground-demo",
    slug: "demo",
    title: "Demo",
    description: "플레이그라운드 구조를 확인하기 위한 간단한 React + Vite 데모 앱.",
    category: "experiment",
    thumbnail: "/thumbnails/demo.svg",
    type: "internal",
    url: "/play/demo",
    devOrigin: "http://localhost:3001",
    status: "in-progress",
    hideFromHome: true,
  },
];
