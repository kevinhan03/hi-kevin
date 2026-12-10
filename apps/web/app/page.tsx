import Link from "next/link";

const sections = [
  { href: "/projects", title: "Projects", description: "만든 서비스와 제작물 전체 목록" },
  { href: "/play", title: "Play", description: "바로 실행해 볼 수 있는 게임과 실험" },
  { href: "/journal", title: "Journal", description: "글과 콘텐츠" },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold">Kevin Web</h1>
        <p className="text-neutral-600">Personal Creative Hub</p>
      </section>
      <ul className="grid gap-4 sm:grid-cols-3">
        {sections.map((section) => (
          <li key={section.href}>
            <Link
              href={section.href}
              className="block rounded border border-neutral-200 p-4 hover:border-neutral-400"
            >
              <h2 className="font-semibold">{section.title}</h2>
              <p className="mt-1 text-sm text-neutral-600">{section.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
