import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "About · Hi Kevin" };

export default function AboutPage() {
  return <PageHeader title="About" description="Kevin에 대해" />;
}
