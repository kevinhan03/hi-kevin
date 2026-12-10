# Kevin Web

개인 서비스, 웹 게임, 인터랙티브 실험, 글을 한곳에 모아 전시하는 Personal Creative Hub입니다.

## 구조

```text
kevin-web/
├── apps/
│   ├── web/                  # 메인 사이트 (Next.js App Router), localhost:3000
│   └── playground/
│       └── demo/             # 독립 React + Vite 앱, localhost:3001
├── packages/
│   ├── config/               # 공용 tsconfig 프리셋
│   └── project-data/         # 프로젝트 메타데이터 (단일 출처)
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

| 경로                    | 패키지 이름                  | 역할                                                   |
| ----------------------- | ---------------------------- | ------------------------------------------------------ |
| `apps/web`              | `@kevin-web/web`             | `/`, `/projects`, `/play`, `/journal` 라우트           |
| `apps/playground/demo`  | `@kevin-web/playground-demo` | 데모 인터랙티브 앱                                     |
| `packages/config`       | `@kevin-web/config`          | `tsconfig/base.json`, `nextjs.json`, `vite-react.json` |
| `packages/project-data` | `@kevin-web/project-data`    | `Project` 타입과 프로젝트 목록                         |

## 요구 사항

- Node.js 22.12 이상 (26.0.0에서 테스트)
- pnpm 12 (`npm install -g pnpm@12`)

## 설치, 실행, 빌드

```bash
pnpm install        # 모든 워크스페이스 의존성 설치
pnpm dev            # 메인 사이트(3000)와 모든 플레이그라운드 앱 동시 실행
pnpm build          # 모든 앱 빌드
pnpm typecheck      # 모든 패키지 TypeScript 검사
pnpm lint           # ESLint 검사
pnpm format         # Prettier로 코드 정리 (검사만 하려면 pnpm format:check)
```

앱 하나만 작업할 때:

```bash
pnpm --filter @kevin-web/web dev
pnpm --filter @kevin-web/playground-demo build
```

빌드 결과물: `apps/web/.next/`, `apps/playground/*/dist/`

## 주소 구조 (하나의 도메인)

플레이그라운드 앱은 메인 사이트의 `/play/<slug>` 경로에서 열립니다. 메인 사이트가 Next.js Rewrite로 요청을 각 앱에 전달합니다.

| 환경              | 브라우저 주소              | 실제로 응답하는 곳                                    |
| ----------------- | -------------------------- | ----------------------------------------------------- |
| 개발 (`pnpm dev`) | `localhost:3000/play/demo` | Vite 개발 서버 `localhost:3001/play/demo/`            |
| 배포              | `<메인 도메인>/play/demo`  | 환경 변수 `PLAYGROUND_DEMO_URL`에 넣은 앱의 배포 주소 |

- Rewrite 규칙은 [`apps/web/next.config.ts`](apps/web/next.config.ts)가 프로젝트 데이터에서 자동으로 만듭니다. 직접 고칠 필요가 없습니다.
- 환경 변수 이름은 `PLAYGROUND_<SLUG 대문자, 하이픈은 _>_URL`입니다. 예: slug `my-game` → `PLAYGROUND_MY_GAME_URL`.
- 환경 변수는 **메인 사이트를 빌드할 때** 읽힙니다. 값을 바꾸면 메인 사이트를 다시 빌드해야 합니다.
- Next.js Rewrite는 WebSocket을 중계하지 않습니다. 그래서 개발 중 HMR(코드 수정 즉시 반영)은 각 Vite 앱의 `server.hmr.clientPort` 설정으로 Vite 서버에 직접 연결합니다.

## 프로젝트 메타데이터

모든 프로젝트는 [`packages/project-data/src/projects.ts`](packages/project-data/src/projects.ts)의 `projects` 배열에서 관리합니다.

| 필드                   | 설명                                                               |
| ---------------------- | ------------------------------------------------------------------ |
| `id`                   | 고유 식별자 (한 번 정하면 바꾸지 않음)                             |
| `slug`                 | URL에 쓰는 이름 (영문 소문자, 숫자, 하이픈)                        |
| `title`, `description` | 목록에 표시                                                        |
| `category`             | `game` \| `tool` \| `experiment` \| `service` \| `content`         |
| `thumbnail`            | `/thumbnails/<파일>` 경로 또는 `null`                              |
| `type`                 | `internal` (사이트 안에서 실행) \| `external` (별도 배포된 서비스) |
| `url`                  | internal: `/play/<slug>` / external: `https://...` 전체 주소       |
| `devOrigin`            | internal 전용: 로컬 개발 서버 주소 (예: `http://localhost:3001`)   |
| `status`               | `live` \| `in-progress` \| `planned` \| `archived`                 |

- `/projects`는 모든 프로젝트를 보여줍니다.
- `/play`는 `type: "internal"` 프로젝트만 보여줍니다.
- **데이터 검사:** 개발 서버나 빌드가 시작될 때 [`validate.ts`](packages/project-data/src/validate.ts)가 데이터를 검사합니다. id·slug 중복, slug 형식, url 형식, 포트 중복 같은 문제가 있으면 무엇이 잘못됐는지 알려주며 멈춥니다.

### 썸네일

- 이미지는 `apps/web/public/thumbnails/`에 넣고, 파일 이름은 slug와 같게 합니다 (예: `demo.svg`, `my-game.png`).
- `thumbnail`에는 `"/thumbnails/demo.svg"`처럼 `/thumbnails/`로 시작하는 경로를 씁니다.
- 가로세로 비율 16:9를 권장합니다. 목록에서 16:9 영역에 맞춰 잘립니다.
- `null`이면 제목 첫 글자가 표시됩니다.

## 새 프로젝트 추가하기

### A. 외부 서비스 (`external`)

`projects.ts` 배열에 항목 하나만 추가하면 됩니다. 다른 파일은 수정하지 않아도 됩니다.

```ts
{
  id: "my-service",
  slug: "my-service",
  title: "My Service",
  description: "짧은 설명",
  category: "service",
  thumbnail: null,
  type: "external",
  url: "https://my-service.example.com",
  status: "live",
},
```

### B. 플레이그라운드 앱 (`internal`)

1. `apps/playground/demo`를 `apps/playground/<slug>`로 복사합니다. `node_modules`와 `dist`는 복사하지 않습니다. **폴더 이름이 slug와 같아야 합니다.**
2. 새 앱의 `package.json`에서 `name`을 `@kevin-web/playground-<slug>`로 바꿉니다.
3. `projects.ts`에 항목을 추가합니다. 포트는 다른 앱과 겹치지 않게 정합니다.

```ts
{
  id: "my-game",
  slug: "my-game",                      // apps/playground/my-game 폴더 이름과 같게
  title: "My Game",
  description: "짧은 설명",
  category: "game",
  thumbnail: null,
  type: "internal",
  url: "/play/my-game",
  devOrigin: "http://localhost:3002",   // 이 앱의 개발 서버 포트
  status: "in-progress",
},
```

4. 루트에서 `pnpm install`을 실행합니다. `apps/playground/*`는 워크스페이스에 자동으로 포함됩니다.

`vite.config.ts`는 고치지 않아도 됩니다. 폴더 이름으로 `projects.ts`에서 자기 항목을 찾아 포트와 경로(`base`)를 정합니다. 항목을 찾지 못하면 무엇을 맞춰야 하는지 알려주는 오류를 냅니다.

`pnpm dev`와 `pnpm build`가 새 앱을 자동으로 포함하고, `localhost:3000/play/my-game`으로 열립니다.

## Journal 글 쓰기

1. `apps/web/content/journal/<slug>.mdx` 파일을 만듭니다. 파일 이름이 주소가 됩니다 (`/journal/<slug>`).
2. 파일 맨 위에 metadata를 씁니다. 그 아래는 일반 마크다운으로 씁니다.

```mdx
export const metadata = {
  title: "글 제목",
  date: "2026-12-10",
  description: "목록에 보일 한 줄 설명",
};

# 글 제목

본문...
```

- 목록은 날짜가 최신인 글이 먼저 나옵니다.
- metadata가 빠졌거나 날짜 형식이 틀리면 빌드가 오류와 함께 멈춥니다.
- 글의 스타일은 [`apps/web/mdx-components.tsx`](apps/web/mdx-components.tsx)에서 바꿉니다.
- `hello-world.mdx`는 구조 확인용 예시 글입니다. 지워도 됩니다.

## 배포 시 (Vercel, 아직 하지 않음)

1. 메인 사이트(`apps/web`)와 각 플레이그라운드 앱을 각각 별도의 Vercel 프로젝트로 배포합니다.
2. 메인 사이트 프로젝트에 `PLAYGROUND_<SLUG>_URL` 환경 변수로 각 앱의 배포 주소를 넣습니다.
3. 플레이그라운드 앱의 빌드 결과물은 `/play/<slug>/assets/...`를 요청하고, 메인 사이트는 이를 `<앱 주소>/assets/...`로 전달합니다. 따라서 앱은 자기 도메인의 루트에서 서비스되면 됩니다.
