import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Results from "../../../components/Results";
import { computeReport } from "../../../lib/engine";
import { usd } from "../../../lib/explain";
import { MODELS } from "../../../lib/models";
import { decodeWorkload } from "../../../lib/share";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const lines = decodeWorkload(code);
  if (!lines) return { title: "Report not found" };
  const report = computeReport(lines, MODELS);
  const title = `Could save ${usd(report.annualSavings)} a year on LLM costs`;
  const description = `Spends ${usd(report.currentMonthly)} a month on LLM APIs today, ${usd(
    report.optimisedMonthly,
  )} optimised. Check your own stack, free.`;
  const image = `/r/${code}/og`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SharedReport({ params }: Props) {
  const { code } = await params;
  const lines = decodeWorkload(code);
  if (!lines) notFound();
  const report = computeReport(lines, MODELS);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-semibold text-emerald-800">TokenTrim · shared report</p>
      <h1 className="mt-1 text-3xl font-bold">
        Could save {usd(report.annualSavings)} a year on LLM costs
      </h1>
      <p className="mt-2 text-stone-700">
        This public report shows models, volumes and savings only. No email or company name is included.
      </p>
      <Results report={report} lines={lines} />
      <Link
        href="/"
        className="mt-10 inline-block rounded-md bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
      >
        Check your own stack, free
      </Link>
    </main>
  );
}
