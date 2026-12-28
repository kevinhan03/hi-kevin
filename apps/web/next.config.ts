import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import { getProjectsByType } from "@kevin-web/project-data";

/**
 * 플레이그라운드 앱을 메인 사이트와 같은 도메인의 /play/<slug> 경로로 연결한다.
 *
 * - 로컬: http://localhost:3000/play/demo → http://localhost:3001/play/demo (Vite 개발 서버)
 * - 배포: 환경 변수 PLAYGROUND_<SLUG>_URL 에 앱의 배포 주소를 넣는다.
 *         예) PLAYGROUND_DEMO_URL=https://kevin-web-demo.vercel.app
 */
function playgroundTarget(slug: string, url: string, devOrigin: string): string {
  const envKey = `PLAYGROUND_${slug.toUpperCase().replaceAll("-", "_")}_URL`;
  const fromEnv = process.env[envKey];
  return (fromEnv ?? `${devOrigin}${url}`).replace(/\/$/, "");
}

const nextConfig: NextConfig = {
  // 워크스페이스 패키지를 TypeScript 소스 그대로 가져와 트랜스파일한다.
  transpilePackages: ["@kevin-web/project-data"],

  // Journal과 Explore는 Magazine으로 합쳤다. 옛 주소로 들어오면 Magazine으로 보낸다.
  // 나중에 옛 주소를 다시 쓸 수 있도록, 브라우저가 기억하지 않는 임시 리다이렉트(307)로 둔다.
  async redirects() {
    return [
      { source: "/journal", destination: "/magazine", permanent: false },
      { source: "/journal/:slug", destination: "/magazine/:slug", permanent: false },
      { source: "/explore", destination: "/magazine", permanent: false },
    ];
  },

  async rewrites() {
    return getProjectsByType("internal").flatMap((project) => {
      if (project.bundled) {
        return [{ source: project.url, destination: `${project.url}/index.html` }];
      }
      const target = playgroundTarget(project.slug, project.url, project.devOrigin!);
      return [
        { source: project.url, destination: `${target}/` },
        { source: `${project.url}/:path*`, destination: `${target}/:path*` },
      ];
    });
  },
};

const withMDX = createMDX();

export default withMDX(nextConfig);
