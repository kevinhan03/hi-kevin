import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getPosts } from "@/lib/magazine";

export const metadata: Metadata = { title: "Magazine · Hi Kevin" };

export default async function MagazinePage() {
  const posts = await getPosts();

  return (
    <>
      <PageHeader
        title="Magazine"
        description="발견한 현상과 브랜드, 서비스, 사람, 문화에 대한 관찰과 생각"
      />
      {posts.length === 0 ? (
        <p className="text-sm text-neutral-500">아직 게시된 글이 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/magazine/${post.slug}`}
                className="block rounded border border-neutral-200 p-4 hover:border-neutral-400"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-semibold">{post.title}</h2>
                  <time dateTime={post.date} className="text-xs text-neutral-500">
                    {post.date}
                  </time>
                </div>
                <p className="mt-1 text-sm text-neutral-600">{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
