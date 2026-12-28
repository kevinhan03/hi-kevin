// 저장소 전체에 쓰는 ESLint 설정 (flat config). 루트에서 `pnpm lint`로 실행한다.
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "apps/web/public/play/typewriter/**",
    "**/node_modules/",
    "**/.next/",
    "**/dist/",
    "**/.turbo/",
    "**/next-env.d.ts",
  ]),

  // 메인 사이트 (Next.js)
  {
    files: ["apps/web/**/*.{js,mjs,ts,tsx}"],
    extends: [nextVitals, nextTs],
    settings: { next: { rootDir: "apps/web/" } },
  },

  // 플레이그라운드 앱 (React + Vite)
  {
    files: ["apps/playground/**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: { globals: globals.browser },
  },

  // 공용 패키지와 루트 설정 파일
  {
    files: ["packages/**/*.ts", "*.{js,mjs}"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
  },
]);
