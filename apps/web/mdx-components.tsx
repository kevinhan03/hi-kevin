import type { MDXComponents } from "mdx/types";

// MDX 글에 적용되는 최소 스타일. 디자인이 정해지면 여기서 바꾼다.
const components: MDXComponents = {
  h1: (props) => <h1 className="mt-8 mb-4 text-2xl font-bold" {...props} />,
  h2: (props) => <h2 className="mt-8 mb-3 text-xl font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-6 mb-2 text-lg font-semibold" {...props} />,
  p: (props) => <p className="my-4 leading-7" {...props} />,
  a: (props) => <a className="underline underline-offset-2" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-1 pl-6" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-1 pl-6" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-4 border-l-2 border-neutral-300 pl-4 text-neutral-600" {...props} />
  ),
  code: (props) => <code className="rounded bg-neutral-100 px-1 py-0.5 text-sm" {...props} />,
  pre: (props) => (
    <pre className="my-4 overflow-x-auto rounded bg-neutral-100 p-4 text-sm" {...props} />
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
