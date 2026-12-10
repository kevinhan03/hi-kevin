import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getPosts } from "@/lib/journal";

export const metadata: Metadata = { title: "Journal · Kevin Web" };

export default async function JournalPage() {
  const posts = await getPosts();

  return (
    <>
      <PageHeader title="Journal" description="글과 콘텐츠" />
      {posts.length === 0 ? (
        <p className="text-sm text-neutral-500">아직 게시된 글이 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/journal/${post.slug}`}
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
