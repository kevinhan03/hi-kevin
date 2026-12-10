import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Collections · Hi Kevin" };

export default function CollectionsPage() {
  return <PageHeader title="Collections" description="모아 둔 것들" />;
}
