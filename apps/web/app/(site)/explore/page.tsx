import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Explore · Hi Kevin" };

export default function ExplorePage() {
  return <PageHeader title="Explore" description="둘러보고 발견한 것들" />;
}
