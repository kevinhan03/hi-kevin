export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-8 space-y-1">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-neutral-600">{description}</p>
    </header>
  );
}
