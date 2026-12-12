// 각 글(.mdx)은 `export const metadata = { ... }` 를 내보낸다. 형식 검사는 lib/magazine.ts에서 한다.
declare module "*.mdx" {
  export const metadata: unknown;
}
