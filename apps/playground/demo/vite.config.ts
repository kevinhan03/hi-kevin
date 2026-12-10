import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { getProjectBySlug } from "@kevin-web/project-data";

// 포트와 경로는 packages/project-data/src/projects.ts 한 곳에서만 관리한다.
// 이 앱의 폴더 이름(apps/playground/<slug>)이 프로젝트의 slug와 같아야 한다.
const slug = path.basename(import.meta.dirname);
const project = getProjectBySlug(slug);

if (!project || project.type !== "internal" || !project.devOrigin) {
  throw new Error(
    `packages/project-data/src/projects.ts에 slug가 "${slug}"인 internal 프로젝트가 없습니다. ` +
      `폴더 이름(apps/playground/${slug})과 slug를 같게 맞춰 주세요.`,
  );
}

const port = Number(new URL(project.devOrigin).port);

export default defineConfig({
  // 메인 사이트의 /play/<slug> 경로로 연결되므로 base를 맞춘다.
  base: `${project.url}/`,
  plugins: [react(), tailwindcss()],
  server: {
    port,
    strictPort: true,
    // 메인 사이트(3000)를 거쳐 열려도, Next.js Rewrite는 WebSocket을 중계하지 않으므로
    // HMR 연결은 Vite 서버에 직접 붙인다.
    hmr: { clientPort: port },
  },
  preview: { port, strictPort: true },
});
