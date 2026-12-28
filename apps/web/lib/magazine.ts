import { readdir } from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";

/**
 * Magazine 글은 content/magazine/<slug>.mdx 파일 하나로 관리한다.
 * (기존 Journal과 Explore를 합친 곳. 옛 주소 /journal, /explore는 next.config.ts에서 리다이렉트한다.)
 * 파일 맨 위에 다음 형식의 metadata를 내보내야 한다.
 *
 *   export const metadata = {
 *     title: "제목",
 *     date: "2026-12-10",
 *     description: "목록에 보일 한 줄 설명",
 *     hideFromHome: true, // 선택: 홈 그리드에서 빼기
 *   };
 */
export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  /** true면 홈 그리드에서 뺀다 (/magazine 목록에는 그대로 나온다) */
  hideFromHome: boolean;
}

const CONTENT_DIR = path.join(process.cwd(), "content", "magazine");
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function getPostSlugs(): Promise<string[]> {
  const files = await readdir(CONTENT_DIR);
  return files.filter((file) => file.endsWith(".mdx")).map((file) => file.replace(/\.mdx$/, ""));
}

function parseMeta(slug: string, value: unknown): PostMeta {
  const where = `content/magazine/${slug}.mdx`;
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`${where}: 파일 이름은 영문 소문자, 숫자, 하이픈만 쓸 수 있습니다.`);
  }
  const meta = (value ?? {}) as Record<string, unknown>;
  const { title, date, description } = meta;
  if (typeof title !== "string" || !title.trim())
    throw new Error(`${where}: metadata.title이 필요합니다.`);
  if (typeof date !== "string" || !DATE_PATTERN.test(date)) {
    throw new Error(`${where}: metadata.date는 "YYYY-MM-DD" 형식이어야 합니다.`);
  }
  if (typeof description !== "string")
    throw new Error(`${where}: metadata.description이 필요합니다.`);
  return { slug, title, date, description, hideFromHome: meta.hideFromHome === true };
}

export async function getPost(slug: string): Promise<{ meta: PostMeta; Content: ComponentType }> {
  const mod = await import(`@/content/magazine/${slug}.mdx`);
  return { meta: parseMeta(slug, mod.metadata), Content: mod.default };
}

/** 최신 글이 먼저 오도록 정렬한 목록 */
export async function getPosts(): Promise<PostMeta[]> {
  const slugs = await getPostSlugs();
  const posts = await Promise.all(slugs.map(async (slug) => (await getPost(slug)).meta));
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}
