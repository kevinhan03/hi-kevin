import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Ideas · Hi Kevin" };

export default function IdeasPage() {
  return <PageHeader title="Ideas" description="떠오른 생각과 다음에 만들 것들" />;
}
