import { Suspense } from "react";
import { getProjects } from "@kevin-web/project-data";
import { HomeGrid, HomeView } from "@/components/HomeGrid";
import { toHomeItems } from "@/lib/home-items";
import { getPosts } from "@/lib/magazine";

export default async function HomePage() {
  const items = toHomeItems(getProjects(), await getPosts());

  return (
    <main className="px-9 pt-8 pb-16">
      <h1 className="sr-only">Hi Kevin</h1>
      {/* 필터는 주소에서 브라우저가 읽으므로, 정적 HTML에는 전체 목록을 넣어 둔다. */}
      <Suspense fallback={<HomeView items={items} filter={null} />}>
        <HomeGrid items={items} />
      </Suspense>
    </main>
  );
}
