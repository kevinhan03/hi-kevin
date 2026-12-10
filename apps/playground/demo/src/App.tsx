import { useState } from "react";

// 메인 사이트와 같은 도메인에서 열리므로 상대 경로로 돌아간다.
const HUB_URL = import.meta.env.VITE_HUB_URL ?? "/play";
const MAX_SIZE = 240;

export function App() {
  const [clicks, setClicks] = useState(0);
  const size = Math.min(48 + clicks * 16, MAX_SIZE);
  const hue = (clicks * 37) % 360;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-50 p-6 text-neutral-900">
      <h1 className="text-xl font-semibold">Playground Demo</h1>
      <button
        type="button"
        aria-label="원 키우기"
        onClick={() => setClicks((c) => c + 1)}
        className="rounded-full transition-all duration-200"
        style={{ width: size, height: size, backgroundColor: `hsl(${hue} 70% 55%)` }}
      />
      <p className="text-sm text-neutral-600">
        원을 클릭하세요 · 클릭 수: <strong>{clicks}</strong>
      </p>
      <div className="flex gap-4 text-sm">
        <button
          type="button"
          onClick={() => setClicks(0)}
          className="rounded border border-neutral-300 px-3 py-1 hover:border-neutral-500"
        >
          초기화
        </button>
        <a href={HUB_URL} className="px-3 py-1 text-neutral-600 hover:text-neutral-900">
          ← Kevin Web으로
        </a>
      </div>
    </main>
  );
}
