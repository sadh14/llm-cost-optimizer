import { NextResponse } from "next/server";
import { z } from "zod";
import { computeReport } from "../../../lib/engine";
import { usd } from "../../../lib/explain";
import { MODELS } from "../../../lib/models";
import { rateLimit } from "../../../lib/ratelimit";
import { decodeWorkload } from "../../../lib/share";
import { siteUrl } from "../../../lib/site";

const schema = z.object({
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(100).default(""),
  role: z.string().trim().max(100).default(""),
  spendBand: z.enum(["under_100", "100_1k", "1k_10k", "over_10k", "unsure"]).default("unsure"),
  wantsCall: z.boolean().default(false),
  code: z.string().max(4000),
  website: z.string().max(200).default(""), // honeypot: real people leave it empty
});

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!rateLimit(`lead:${ip}`, 5, 3_600_000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true, emailed: false }); // bot: pretend success

  const lines = decodeWorkload(d.code);
  if (!lines) return NextResponse.json({ error: "That report link is not valid." }, { status: 400 });

  // Never trust a client-supplied number: recompute the savings on the server.
  const report = computeReport(lines, MODELS);
  const url = `${siteUrl()}/r/${d.code}`;

  const supaUrl = process.env.SUPABASE_URL;
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supaUrl || !supaKey) {
    return NextResponse.json({ error: "Saving is unavailable right now. Please copy your report link." }, { status: 503 });
  }

  try {
    const headers: Record<string, string> = {
      apikey: supaKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    };
    if (supaKey.startsWith("eyJ")) headers.Authorization = `Bearer ${supaKey}`;

    const save = await fetch(`${supaUrl}/rest/v1/leads`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: d.email,
        company: d.company || null,
        role: d.role || null,
        spend_band: d.spendBand,
        wants_call: d.wantsCall,
        kind: report.monthlySavings < 50 ? "price_alert" : "report",
        report_code: d.code,
        monthly_savings: Math.round(report.monthlySavings * 100) / 100,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!save.ok) {
      return NextResponse.json({ error: "Could not save right now. Please copy your report link." }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: "Could not save right now. Please copy your report link." }, { status: 502 });
  }

  let emailed = false;
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "TokenTrim <onboarding@resend.dev>",
          to: [d.email],
          subject: `Your LLM savings report: ${usd(report.annualSavings)} a year`,
          html: `<p>Your TokenTrim report is ready.</p><p><a href="${url}">${url}</a></p><p>Potential savings: ${usd(report.monthlySavings)} per month.</p>`,
        }),
        signal: AbortSignal.timeout(8000),
      });
      emailed = res.ok;
    } catch {
      emailed = false;
    }
  }

  return NextResponse.json({ ok: true, emailed, url });
}
