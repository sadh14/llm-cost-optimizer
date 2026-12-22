"use client";

import { useState } from "react";
import { verdictFor } from "../lib/engine";
import { usd } from "../lib/explain";
import { encodeWorkload } from "../lib/share";
import type { Report, WorkloadLine } from "../lib/types";

const BANDS = [
  ["unsure", "Not sure"],
  ["under_100", "Under $100"],
  ["100_1k", "$100 to $1,000"],
  ["1k_10k", "$1,000 to $10,000"],
  ["over_10k", "Over $10,000"],
] as const;

const field = "mt-1 w-full rounded-md border border-stone-400 bg-white px-2 py-1.5 text-stone-900";

export default function SavePanel({ lines, report }: { lines: WorkloadLine[]; report: Report }) {
  const code = encodeWorkload(lines);
  const shareUrl = `${window.location.origin}/r/${code}`;
  const verdict = verdictFor(report.monthlySavings);

  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(fd.get("email") ?? ""),
          company: String(fd.get("company") ?? ""),
          role: String(fd.get("role") ?? ""),
          spendBand: String(fd.get("spendBand") ?? "unsure"),
          wantsCall: fd.get("wantsCall") === "on",
          website: String(fd.get("website") ?? ""),
          code,
        }),
      });
      const data = (await res.json()) as { error?: string; emailed?: boolean };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please copy your report link above.");
        return;
      }
      setStatus("done");
      setMessage(
        data.emailed
          ? "Saved. We emailed you the link."
          : "Saved. Email delivery is limited in this demo, so please copy your link above.",
      );
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please copy your report link above.");
    }
  }

  return (
    <section aria-labelledby="save-heading" className="mt-10 rounded-xl border border-stone-300 bg-white p-5">
      <h2 id="save-heading" className="text-xl font-bold">
        {verdict === "already_efficient" ? "Tell me when prices drop for my stack" : "Save and share this report"}
      </h2>

      <div className="mt-3">
        <label htmlFor="share-url" className="text-sm font-medium">
          Public link (no email or company name inside)
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="share-url"
            readOnly
            value={shareUrl}
            className="w-full rounded-md border border-stone-400 bg-stone-50 px-2 py-1.5 text-sm"
          />
          <button type="button" onClick={copy} className="rounded-md border border-stone-500 px-3 text-sm font-medium">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {status === "done" ? (
        <p role="status" className="mt-4 font-medium text-emerald-800">
          {message}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
          <label className="block text-sm sm:col-span-2">
            Email (required)
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <label className="block text-sm">
            Company (optional)
            <input name="company" maxLength={100} autoComplete="organization" className={field} />
          </label>
          <label className="block text-sm">
            Your role (optional)
            <input name="role" maxLength={100} className={field} />
          </label>
          <label className="block text-sm sm:col-span-2">
            Monthly LLM spend (optional)
            <select name="spendBand" className={field} defaultValue="unsure">
              {BANDS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          {verdict === "high_savings" && (
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input name="wantsCall" type="checkbox" className="mt-1" />
              <span>
                Yes, I&apos;d like a call with Meterline about capturing {usd(report.monthlySavings)} a month.
              </span>
            </label>
          )}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="rounded-md bg-emerald-700 px-6 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {status === "sending" ? "Saving…" : verdict === "already_efficient" ? "Notify me" : "Email me this report"}
            </button>
            {status === "error" && (
              <p role="alert" className="mt-2 text-sm font-medium text-red-700">
                {message}
              </p>
            )}
            <p className="mt-2 text-xs text-stone-600">
              We store your email, optional details and your workload numbers to send this report. We never
              put them on the public link.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
