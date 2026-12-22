# TokenTrim — free LLM cost optimizer

TokenTrim is a free web app that shows engineers and founders what they spend on LLM APIs today, which cheaper models would still meet their quality bar, and which pricing levers (caching, batch, routing) they are missing. It is built as a lead-generation asset for Meterline (a fictional company that sells discounted committed API capacity), and every report has its own shareable link and preview image.

**Live app:** https://llm-cost-optimizer-eight-psi.vercel.app/
**Demo video:** https://youtu.be/mKgq27A_w5s

## Screenshots


![Form](docs/form.png)
![Results](docs/results.png)
![Share card](docs/share-card.png)

## Quick start

```bash
git clone https://github.com/sadh14/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
# create .env.local with the variables below
npm run dev          # http://localhost:3000
npm test             # 27 unit tests
npm run lint && npm run typecheck
```

### Environment variables (never committed)

| Variable | Used for |
|---|---|
| `GEMINI_API_KEY` | Plain-English intake (server only). Free-tier key, so billing is impossible. |
| `SUPABASE_URL` | Lead storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side insert into the `leads` table (run `supabase.sql` once) |
| `RESEND_API_KEY` | Transactional email with the report link |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public base URL for links and share cards |

### Deploy

Import the repo in Vercel, add the variables above, deploy. No build settings need changing.

## Decisions (5 trade-offs)

1. **One Next.js app, one deployment.** Pages, API routes and the share-image route live together. Slightly less separation than a split frontend/backend, but one deploy, one set of secrets and no CORS to debug in six days.
2. **The cost engine is plain TypeScript, never the LLM.** The model only turns free text into form fields, and every value it returns is validated with zod and shown for review. Money maths must be reproducible and testable.
3. **The share link encodes the workload itself.** No database read when someone opens a shared report, and the link can never leak an email or company name. The trade-off: a shared report is recalculated with today's prices, not frozen.
4. **In-memory rate limits instead of Redis.** Fast to ship, but counters reset when a serverless instance restarts. The real cost guard is that the Gemini key is on the free tier with no billing attached, so charges are impossible. Documented in ARCHITECTURE.md.
5. **Quality tiers are labelled as hypotheses.** A price is a fact, "model X is good enough for task Y" is a judgment. The UI says so on every recommendation and tells users to test on their own data before switching.

## Files

See `ARCHITECTURE.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`, `BUILD_LOG.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`, `DEVLOG.md`.

## Lighthouse Mobile Results

| Category | Score |
|---|---:|
| Performance | 89 |
| Accessibility | 100 |
| Best Practices | 100 |

Tested on December 22, 2026 using Lighthouse 13.6.0.