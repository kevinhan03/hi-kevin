import { Flywheel } from "@/components/flywheel/Flywheel";

// 홈(/)을 제외한 모든 페이지에 쓰이는 공통 레이아웃.
// 좌상단의 작은 플라이휠이 메뉴 역할을 한다 (KEVIN을 누르면 홈).
// 홈은 큰 플라이휠이 화면 전체를 쓰므로 이 레이아웃 밖(app/page.tsx)에 있다.
//
// 폭 640px 이상은 2컬럼: [플라이휠 | 본문].
// - 왼쪽 컬럼은 플라이휠 폭(260px + 좌우 여백 24px)이 최소이고, 화면이 넓으면
//   본문(최대 48rem)이 화면 가운데에 오도록 그만큼 넓어진다.
// - 플라이휠 아래는 비워 둔다 (나중에 광고나 보조 메뉴를 넣을 자리).
// 640px 미만은 1컬럼: 플라이휠 아래에 본문.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sm:grid sm:grid-cols-[max(308px,calc((100%_-_48rem)/2))_minmax(0,48rem)]">
      <aside className="px-4 pt-4 sm:px-6 sm:pt-6">
        <Flywheel variant="mini" />
      </aside>
      <main className="mx-auto max-w-3xl px-6 pt-4 pb-10 sm:mx-0 sm:max-w-none sm:pt-10">
        {children}
      </main>
    </div>
  );
}
