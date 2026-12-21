import { ASSUMPTIONS, blendedPrice, topOptions, verdictFor } from "../lib/engine";
import { TIER_LABELS, explainLine, usd } from "../lib/explain";
import { MODELS, MODEL_BY_ID } from "../lib/models";
import { QUALITY_LABELS, TASK_LABELS } from "../lib/workload";
import type { LeverSavings, Report, WorkloadLine } from "../lib/types";

const LEVERS: { key: keyof LeverSavings; label: string }[] = [
  { key: "downgrade", label: "Cheaper model" },
  { key: "routing", label: "Routing easy requests" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
  { key: "committed", label: "Meterline committed capacity (20%)" },
];

export default function Results({
  report,
  lines,
}: {
  report: Report;
  lines: WorkloadLine[];
}) {
  const verdict = verdictFor(report.monthlySavings);
  const maxLever = Math.max(...LEVERS.map((l) => report.byLever[l.key]), 0.000001);

  return (
    <section id="results" aria-labelledby="results-heading" className="mt-12 space-y-8">
      <h2 id="results-heading" className="text-2xl font-bold">
        Your results
      </h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="You spend today" value={usd(report.currentMonthly)} sub="per month" />
        <Stat label="Optimised spend" value={usd(report.optimisedMonthly)} sub="per month" />
        <Stat
          label="Potential savings"
          value={usd(report.annualSavings)}
          sub={`per year (${usd(report.monthlySavings)}/month)`}
          highlight
        />
      </div>

      {verdict === "high_savings" && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950">
          <p className="font-semibold">
            That is a lot left on the table. Meterline sells committed API capacity at a discount and
            routes each request to the cheapest model that can handle it.
          </p>
          <p className="mt-1 text-sm">Save your report below to book a call with Meterline.</p>
        </div>
      )}
      {verdict === "already_efficient" && (
        <div className="rounded-xl border border-stone-300 bg-white p-5">
          <p className="font-semibold">Your setup already looks efficient.</p>
          <p className="mt-1 text-sm text-stone-700">
            We found under $50 a month in savings, so we won&apos;t invent more. Save your report below and
            we can tell you when prices drop for your stack.
          </p>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold">Where the savings come from</h3>
        <ul className="mt-3 space-y-2" aria-label="Savings by lever">
          {LEVERS.map((l) => {
            const v = report.byLever[l.key];
            return (
              <li key={l.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                <span className="text-sm">{l.label}</span>
                <span className="text-sm font-medium tabular-nums">{usd(v)}/mo</span>
                <div className="col-span-2 h-3 overflow-hidden rounded bg-stone-200" aria-hidden="true">
                  <div
                    className="h-full rounded bg-emerald-600"
                    style={{ width: `${Math.max(2, (v / maxLever) * 100)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-stone-600">
          Levers are applied in order (model, routing, caching, batch, discount), so nothing is counted
          twice.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Line by line</h3>
        <div className="mt-3 space-y-4">
          {report.lines.map((r, i) => {
            const line = lines[i];
            const cur = MODEL_BY_ID[r.currentModelId];
            const rec = MODEL_BY_ID[r.recommendedModelId];
            const options = topOptions(line, MODELS, 3);
            const saved = r.currentMonthly - r.optimisedMonthly;
            return (
              <article key={r.lineId} className="rounded-xl border border-stone-300 bg-white p-5">
                <h4 className="font-semibold">
                  Line {i + 1}: {TASK_LABELS[line.task]} on {cur.name}
                </h4>
                <p className="mt-1 text-sm">
                  {usd(r.currentMonthly)}/mo now → {rec.name} → {usd(r.optimisedMonthly)}/mo. You save{" "}
                  <strong>{usd(saved)}/mo</strong>.
                </p>
                <p className="mt-1 text-sm text-stone-700">{explainLine(r, line)}</p>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <caption className="sr-only">Top model options for line {i + 1}</caption>
                    <thead>
                      <tr className="border-b border-stone-300">
                        <th scope="col" className="py-1 pr-3">Model</th>
                        <th scope="col" className="py-1 pr-3">List cost / month</th>
                        <th scope="col" className="py-1 pr-3">Quality tier</th>
                        <th scope="col" className="py-1">Trade-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {options.map((m, idx) => {
                        const cost = blendedPrice(m, line) * line.requestsPerMonth;
                        const cheapest = blendedPrice(options[0], line) * line.requestsPerMonth;
                        const tradeoff =
                          idx === 0
                            ? "Cheapest option that meets your bar"
                            : `${usd(cost - cheapest)}/mo more than the cheapest${
                                m.tiers[line.task] > options[0].tiers[line.task]
                                  ? ", higher quality tier"
                                  : ""
                              }`;
                        return (
                          <tr key={m.id} className="border-b border-stone-200">
                            <th scope="row" className="py-1 pr-3 font-medium">{m.name}</th>
                            <td className="py-1 pr-3 tabular-nums">{usd(cost)}</td>
                            <td className="py-1 pr-3">{TIER_LABELS[m.tiers[line.task]]}</td>
                            <td className="py-1">{tradeoff}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-stone-600">
                  Quality requirement: {QUALITY_LABELS[line.quality]}. Quality tiers are starting
                  hypotheses, so test a cheaper model on your own data before you switch.
                </p>
              </article>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-stone-600">
        Assumptions: {Math.round(ASSUMPTIONS.cacheHitRate * 100)}% cache hit rate on the repeated prefix,
        a flat {Math.round(ASSUMPTIONS.committedDiscount * 100)}% Meterline discount on remaining list
        spend, and routing splits by task type (for example {Math.round(ASSUMPTIONS.easyShare.classification * 100)}% of
        classification requests are easy). Prices come from official pages, see PRICING_SOURCES.md.
      </p>
    </section>
  );
}

function Stat({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        highlight ? "border-emerald-400 bg-emerald-50" : "border-stone-300 bg-white"
      }`}
    >
      <p className="text-sm text-stone-700">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
      <p className="text-sm text-stone-700">{sub}</p>
    </div>
  );
}