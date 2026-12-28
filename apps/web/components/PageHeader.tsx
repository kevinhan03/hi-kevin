export function PageHeader({
  title,
  description,
  headingLevel: Heading = "h1",
}: {
  title: string;
  description: string;
  headingLevel?: "h1" | "h2";
}) {
  return (
    <header className="mb-8 space-y-1">
      <Heading className="text-2xl font-bold">{title}</Heading>
      <p className="text-neutral-600">{description}</p>
    </header>
  );
}
