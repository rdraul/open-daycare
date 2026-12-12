import { Counter } from "@/components/counter";

export default function ContadorPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-cream px-4">
      <h1 className="font-display text-2xl font-semibold text-ink">Contador</h1>
      <Counter />
    </main>
  );
}
