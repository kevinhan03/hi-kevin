import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Experiments · Hi Kevin" };

export default function ExperimentsPage() {
  return <PageHeader title="Experiments" description="실험 중인 아이디어와 시도" />;
}
