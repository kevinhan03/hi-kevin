import type { Metadata } from "next";
import Link from "next/link";
import { getPost, getPostSlugs } from "@/lib/journal";

// content/journal에 없는 slug는 404로 처리한다.
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { meta } = await getPost(slug);
  return { title: `${meta.title} · Kevin Web`, description: meta.description };
}

export default async function JournalPostPage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const { meta, Content } = await getPost(slug);

  return (
    <article>
      <Link href="/journal" className="text-sm text-neutral-500 hover:text-neutral-900">
        ← Journal
      </Link>
      <p className="mt-6 text-sm text-neutral-500">
        <time dateTime={meta.date}>{meta.date}</time>
      </p>
      <div>
        <Content />
      </div>
    </article>
  );
}
