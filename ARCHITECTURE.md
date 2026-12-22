# Architecture

```mermaid
flowchart LR
  V[Visitor] --> F[Workload form<br/>saved in localStorage]
  V --> T[Plain-English box]
  T --> A["/api/intake<br/>length cap + rate limit + daily cap"]
  A --> G[Gemini Helium<br/>JSON output]
  G --> Z[zod validation]
  Z -->|valid| F
  Z -->|invalid / timeout| M[Manual form + clear message]
  F --> E[Cost engine<br/>pure TypeScript]
  E --> R[Results page]
  R --> S["Share link /r/code"]
  S --> O["/r/code/og<br/>image with savings figure"]
  R --> L["/api/lead<br/>honeypot + rate limit"]
  L --> D[(Supabase leads)]
  L --> P[Resend email]
```

## Data flow: plain English to report

1. The visitor types a description (max 1,000 characters) and clicks the button.
2. `/api/intake` checks length, a per-IP hourly limit and a global daily call cap, then sends a fixed prompt to Gemini with JSON output enabled.
3. The response is parsed and validated with zod: model ids must exist in our catalog, numbers must be in range, shares must be 0 to 1. Anything else is rejected.
4. Valid lines fill the form. Fields the model guessed are listed in `inferred` and highlighted for the user to check. **No cost is calculated until the user presses the button.**
5. `computeReport` (pure functions, no network) applies the levers in a fixed order: cheaper model, routing, caching, batch, Meterline's 20% discount. Each lever only discounts what the previous one left, so savings add up exactly with no double counting (covered by a test).
6. The workload is base64url-encoded into `/r/<code>`. That page recalculates the report server-side and sets Open Graph and Twitter tags that point to `/r/<code>/og`, a generated image with the annual savings figure.
7. If the visitor saves the report, `/api/lead` re-validates the code, recomputes savings on the server, stores the lead in Supabase and emails the link through Resend.

## Why this stack

Next.js (App Router) with TypeScript: server routes keep API keys off the client, `next/og` generates share images without extra services, and one Vercel deployment hosts everything. Tailwind keeps CSS small, and the chart is plain CSS bars, so there is no charting library in the bundle (helps the Lighthouse performance score). Zod is the single source of truth for validating both form data and LLM output.

## Keeping LLM cost and latency bounded

- The LLM is used in one place only (intake). Everything else is deterministic.
- Input is capped at 1,000 characters and output at 1,200 tokens, with a 12-second timeout.
- Limits: 5 intake calls per IP per hour, 300 calls per day in total, then the UI falls back to the manual form with a clear message.
- The Gemini key is on the free tier (Google AI Studio shows "Free tier"; no billing account is attached), so a visitor cannot create a charge. Worst case: the helper stops working and the form still works.
- Known weakness: the counters are in memory and reset when a serverless instance restarts, so the per-IP and daily limits are best effort, not exact.

## At 10,000 reports a day

- Reports are computed in the visitor's browser and on cached pages, so they scale with the CDN. The only paid dependency is intake.
- Move rate limits and the daily cap to a shared store (Redis or Upstash, or a Supabase counter) so they are exact across instances.
- Put bot protection (Cloudflare Turnstile) on both forms.
- Cache share images at the CDN (already sent with long cache headers).
- Move prices from code to a versioned table with a `checked_at` date, and add a nightly job that diffs provider pricing pages and alerts me. This is also the base for the price-alert feature.
- Queue lead emails and add retries; add error tracking and a dashboard for the metrics in METRICS.md.
