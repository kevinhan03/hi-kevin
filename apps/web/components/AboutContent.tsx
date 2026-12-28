import { PageHeader } from "@/components/PageHeader";

/** 소개 글. 홈의 About 보기(/?filter=about)와 /about 페이지가 함께 쓴다. */
export function AboutContent({ headingLevel }: { headingLevel?: "h1" | "h2" }) {
  return <PageHeader title="About" description="Kevin에 대해" headingLevel={headingLevel} />;
}
