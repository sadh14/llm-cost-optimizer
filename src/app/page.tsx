import type { Metadata } from "next";
import FormShell from "../components/FormShell";

export const metadata: Metadata = {
  title: "TokenTrim: find out if you're overpaying for LLM APIs",
  description:
    "Free calculator. Describe your LLM workload and see which cheaper models, caching and batch pricing could cut your API bill.",
};

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <p className="text-sm font-semibold text-emerald-800">TokenTrim · free</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
          Are you overpaying for your LLM API?
        </h1>
        <p className="mt-2 text-stone-700">
          Describe your workload and see what you spend today, which cheaper models would still do the
          job, and the pricing levers you are missing. No login.
        </p>
      </header>
      <FormShell />
    </main>
  );
}