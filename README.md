# Hi Kevin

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
| `apps/web`              | `@kevin-web/web`             | 홈 플라이휠과 6개 메뉴 페이지                          |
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

### Typewriter

홈, `/projects` 또는 `/play`에서 Typewriter를 선택하거나 `/play/typewriter`로 바로 엽니다.
`bundled: true`인 프로젝트는 `apps/web/public/play/<slug>/index.html`로 연결됩니다.
정적 파일도 같은 디렉터리에 두며 별도 서버나 환경 변수가 필요 없습니다.

## 홈

홈(`/`)은 중앙 상단의 플라이휠과 3열 카드 그리드입니다. 카드는 프로젝트와 Magazine 글로 자동으로 만들어지며, `hideFromHome: true`인 항목은 빠집니다 ([`lib/home-items.ts`](apps/web/lib/home-items.ts), [`components/HomeGrid.tsx`](apps/web/components/HomeGrid.tsx)).

- 플라이휠 메뉴를 누르면 홈에 머물며 카드를 거릅니다. 상태는 주소(`/?filter=playground`)에 남습니다. KEVIN이나 선택한 메뉴를 다시 누르면 전체 보기입니다.
- Projects = 모든 프로젝트, Playground = `type: "internal"`, Experiments = `category: "experiment"`, Magazine = 글, Collections = 아직 항목 없음. About은 카드 대신 소개 글을 보여줍니다 (내용은 `/about` 페이지와 같은 `AboutContent.tsx`).

## 플라이휠

플라이휠은 [`references/flywheel-reference.png`](references/flywheel-reference.png) 디자인을 SVG로 옮긴 플라이휠 메뉴입니다. 코드는 [`apps/web/components/flywheel/`](apps/web/components/flywheel/)에 있습니다.

| 파일                  | 역할                                                            |
| --------------------- | --------------------------------------------------------------- |
| `flywheel.config.ts`  | 메뉴 링크, 글자 위치, 화살표 좌표, 원 모양과 색, 모바일 배치    |
| `Flywheel.tsx`        | 전체 SVG (하위 페이지용 `Flywheel`, 홈 필터용 `FilterFlywheel`) |
| `FlywheelNode.tsx`    | 메뉴 하나 (링크, 마우스 올림·포커스 처리)                       |
| `FlywheelArrows.tsx`  | 손그림 화살표                                                   |
| `geometry.ts`         | 곡선·원·화살촉 경로 계산                                        |
| `Flywheel.module.css` | 크기 조정, 마우스 올림·포커스 효과                              |

- 메뉴는 시계 방향으로 PROJECTS → PLAYGROUND → EXPERIMENTS → MAGAZINE → COLLECTIONS → ABOUT 6개입니다. 순서와 링크는 `NODES`에서 정합니다.
- 좌표계는 레퍼런스 이미지(1448×1086)의 픽셀 좌표입니다. 원과 KEVIN은 레퍼런스 그대로이고, 메뉴 위치는 6개에 맞게 다시 배치했습니다.
- 메뉴 글자는 레퍼런스의 글자 하나하나를 측정한 상자에 폰트(Architects Daughter) 글자를 맞춰 그립니다. 레퍼런스에 없는 MAGAZINE은 레퍼런스의 같은 글자 크기를 가져와 조합했습니다. 폰트를 바꾸면 `GLYPHS` 값을 다시 측정해야 합니다.
- 화살표는 각 배치(`DESKTOP_LAYOUT`, `MOBILE_LAYOUT`)의 `arrows`에서 시작점·끝점·휘는 정도(`bend`)·손떨림(`wobble`)으로 정의하고, `geometry.ts`의 `handDrawnArrow`가 곡선과 열린 화살촉을 만듭니다.
- `MOBILE_LAYOUT`(세로 배치)은 지금 쓰지 않지만 나중을 위해 남겨 두었습니다.
- 메뉴 링크를 바꾸려면 `NODES`의 `href`를 고칩니다.
- `/ideas` 페이지는 메뉴에서 빠졌지만 파일(`apps/web/app/(site)/ideas/page.tsx`)은 남아 있어 주소로 직접 들어갈 수 있습니다. 필요 없으면 지우거나 다른 곳으로 리다이렉트하세요.
- 홈을 제외한 모든 페이지는 좌상단에 같은 플라이휠을 작게(`<Flywheel />`) 보여주며, 이것이 사이트 메뉴입니다. KEVIN을 누르면 홈으로 갑니다. 현재 페이지 메뉴는 노란 형광펜 띠와 굵은 화살표(들어오고 나가는 2개)로 표시됩니다. 레이아웃은 [`apps/web/app/(site)/layout.tsx`](<apps/web/app/(site)/layout.tsx>)에 있습니다.
- 화살표 끝점은 마우스를 올려 글씨가 커질 때도 글자에 닿지 않도록 간격을 두었습니다.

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
| `hideFromHome`         | 선택: `true`면 홈 그리드에서만 뺌                                  |

- `/projects`는 모든 프로젝트를 보여줍니다.
- `/play`는 `type: "internal"` 프로젝트만 보여줍니다.
- **데이터 검사:** 개발 서버나 빌드가 시작될 때 [`validate.ts`](packages/project-data/src/validate.ts)가 데이터를 검사합니다. id·slug 중복, slug 형식, url 형식, 포트 중복 같은 문제가 있으면 무엇이 잘못됐는지 알려주며 멈춥니다.

### 썸네일

- 이미지는 `apps/web/public/thumbnails/`에 넣고, 파일 이름은 slug와 같게 합니다 (예: `demo.svg`, `my-game.png`).
- `thumbnail`에는 `"/thumbnails/demo.svg"`처럼 `/thumbnails/`로 시작하는 경로를 씁니다.
- 가로세로 비율 16:9를 권장합니다. 목록에서는 16:9로, 홈 그리드에서는 12:5로 위아래가 잘리므로 로고와 글자는 세로 가운데 2/3 안에 둡니다.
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

## Magazine 글 쓰기

Magazine은 이전의 Journal과 Explore를 합친 곳입니다. 옛 주소 `/journal`, `/journal/<slug>`, `/explore`는 `apps/web/next.config.ts`에서 `/magazine`으로 임시 리다이렉트(307)합니다. 브라우저가 기억하지 않으므로 나중에 옛 주소를 다시 써도 됩니다.

1. `apps/web/content/magazine/<slug>.mdx` 파일을 만듭니다. 파일 이름이 주소가 됩니다 (`/magazine/<slug>`).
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
