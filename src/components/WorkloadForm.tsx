"use client";

import { useEffect, useState } from "react";
import { computeReport } from "../lib/engine";
import { MODELS } from "../lib/models";
import { QUALITY_LABELS, TASK_LABELS, newLine, workloadSchema } from "../lib/workload";
import type { QualityNeed, Report, TaskType, WorkloadLine } from "../lib/types";
import IntakeBox from "./IntakeBox";
import Results from "./Results";
import SavePanel from "./SavePanel";

const STORAGE_KEY = "tokentrim:workload:v1";

function sanitizeLine(item: Partial<WorkloadLine>): WorkloadLine {
  const base = newLine();
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
  const share = (v: unknown, d: number) => Math.min(1, Math.max(0, num(v, d)));
  return {
    id: typeof item.id === "string" && item.id ? item.id : base.id,
    modelId: MODELS.some((m) => m.id === item.modelId) ? (item.modelId as string) : base.modelId,
    requestsPerMonth: Math.round(num(item.requestsPerMonth, base.requestsPerMonth)),
    inputTokens: num(item.inputTokens, base.inputTokens),
    outputTokens: num(item.outputTokens, base.outputTokens),
    task: item.task && item.task in TASK_LABELS ? item.task : base.task,
    quality: item.quality && item.quality in QUALITY_LABELS ? item.quality : base.quality,
    prefixShare: share(item.prefixShare, base.prefixShare),
    batchableShare: share(item.batchableShare, base.batchableShare),
  };
}

function loadLines(): WorkloadLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as { lines?: unknown };
      if (Array.isArray(stored.lines) && stored.lines.length > 0) {
        return stored.lines.slice(0, 8).map((l) => sanitizeLine(l as Partial<WorkloadLine>));
      }
    }
  } catch {
    // Storage unavailable or corrupt: start fresh.
  }
  return [newLine()];
}

const providers = Array.from(new Set(MODELS.map((m) => m.provider)));
const inputClass = "mt-1 w-full rounded-md border border-stone-400 bg-white px-2 py-1.5 text-stone-900";

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines }));
    } catch {
      // Ignore: persistence is a convenience, not a requirement.
    }
  }, [lines]);

  function update(id: string, patch: Partial<WorkloadLine>) {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function onSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const parsed = workloadSchema.safeParse({ lines });
    if (!parsed.success) {
      setError("Please check the numbers: every field needs a valid value.");
      setReport(null);
      return;
    }
    setError(null);
    setReport(computeReport(parsed.data.lines, MODELS));
    requestAnimationFrame(() =>
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }),
    );
  }

  return (
    <div>
      <IntakeBox
        onApply={(newLines, inf) => {
          setLines(newLines);
          setInferred(inf);
          setReport(null);
        }}
      />

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        {lines.map((line, i) => (
          <fieldset key={line.id} className="rounded-xl border border-stone-300 bg-white p-5">
            <legend className="px-2 font-semibold">Workload line {i + 1}</legend>
            {inferred[line.id]?.length ? (
              <p className="mb-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-900">
                AI estimated these values (please check): {inferred[line.id].join(", ")}
              </p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                Current model
                <select
                  className={inputClass}
                  value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}
                >
                  {providers.map((p) => (
                    <optgroup key={p} label={p}>
                      {MODELS.filter((m) => m.provider === p).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                Task type
                <select
                  className={inputClass}
                  value={line.task}
                  onChange={(e) => update(line.id, { task: e.target.value as TaskType })}
                >
                  {Object.entries(TASK_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <NumberField
                label="Requests per month"
                value={line.requestsPerMonth}
                onChange={(v) => update(line.id, { requestsPerMonth: Math.round(v) })}
              />
              <label className="block text-sm">
                Quality requirement
                <select
                  className={inputClass}
                  value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityNeed })}
                >
                  {Object.entries(QUALITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <NumberField
                label="Average input tokens per request"
                value={line.inputTokens}
                onChange={(v) => update(line.id, { inputTokens: v })}
              />
              <NumberField
                label="Average output tokens per request"
                value={line.outputTokens}
                onChange={(v) => update(line.id, { outputTokens: v })}
              />
              <NumberField
                label="Repeated prefix (% of input: system prompt, shared context)"
                value={Math.round(line.prefixShare * 100)}
                max={100}
                onChange={(v) => update(line.id, { prefixShare: clamp01(v / 100) })}
              />
              <NumberField
                label="Requests that can wait up to 24 hours (%)"
                value={Math.round(line.batchableShare * 100)}
                max={100}
                onChange={(v) => update(line.id, { batchableShare: clamp01(v / 100) })}
              />
            </div>

            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}
                className="mt-4 text-sm text-red-700 underline"
              >
                Remove this line
              </button>
            )}
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          {lines.length < 8 && (
            <button
              type="button"
              onClick={() => setLines((ls) => [...ls, newLine()])}
              className="rounded-md border border-stone-500 bg-white px-4 py-2 text-sm font-medium"
            >
              + Add another workload
            </button>
          )}
          <button
            type="submit"
            className="rounded-md bg-emerald-700 px-6 py-2 font-semibold text-white hover:bg-emerald-800"
          >
            Show my savings
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </form>

      {report && (
        <>
          <Results report={report} lines={lines} />
          <SavePanel lines={lines} report={report} />
        </>
      )}
    </div>
  );
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function NumberField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        className={inputClass}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </label>
  );
}
