"use client";

import { useState } from "react";
import { MAX_INPUT_CHARS } from "../lib/intake";
import type { WorkloadLine } from "../lib/types";

export default function IntakeBox({
  onApply,
}: {
  onApply: (lines: WorkloadLine[], inferred: Record<string, string[]>) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "The AI helper is unavailable. Please use the form below.");
      } else {
        onApply(data.lines, data.inferred);
        setMessage("Filled in below. Please review and edit the highlighted values before continuing.");
      }
    } catch {
      setMessage("The AI helper is unavailable. Please use the form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-stone-300 bg-white p-5">
      <label htmlFor="intake" className="font-semibold">
        Describe your workload in plain English (optional)
      </label>
      <textarea
        id="intake"
        className="mt-2 w-full rounded-md border border-stone-400 p-2"
        rows={3}
        maxLength={MAX_INPUT_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={run}
          disabled={busy || text.trim().length < 10}
          className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Reading…" : "Fill the form for me"}
        </button>
        <span className="text-xs text-stone-600">
          Optional. AI only fills the form, every cost is calculated by plain code.
        </span>
      </div>
      <p className="mt-2 text-xs text-stone-600">
        Your text is sent to Google&apos;s Gemini API (free tier, which Google may use to improve its
        products). Please don&apos;t paste secrets or customer data.
      </p>
      {message && (
        <p role="status" className="mt-2 text-sm text-stone-800">
          {message}
        </p>
      )}
    </div>
  );
}
