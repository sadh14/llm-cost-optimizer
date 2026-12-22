# Build Log

## Day 1 — 2026-12-17
**Hours worked:** 0.5
**Shipped today:** Read the assignment, set up the public repo, planned the 6-day schedule.
**Learned:** The brief weights entrepreneurial work (GTM, customer conversations) as heavily as code.
**Stuck on:** Nothing yet. Started late in the day, so I only did setup.
**Tomorrow:** Scaffold Next.js app, add CI, start the cost engine.

## Day 2 — 2026-12-18
**Hours worked:** 3
**Shipped today:** Scaffolded Next.js + TypeScript + Tailwind, added Vitest and a GitHub Actions CI (lint, type-check, test). Posted on Reddit to find real users to interview and got one useful reply from someone running an agent app.
**Learned:** npm's optional-dependency bug broke Vitest on Windows; fixed by reinstalling. Next.js 16 generates a LayoutProps type that doesn't exist on a clean checkout, so CI failed until I ran `next typegen` before `tsc`. A competitor argued price per token is a poor proxy for quality, so my tool will label quality tiers as estimates.
**Stuck on:** Reddit mods removing promotional-looking posts. Reworded as a discussion question.
**Tomorrow:** Model and price data with official sources, the cost engine and its tests, and the DM interview with the Reddit builder.

## Day 3 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Deterministic cost engine (downgrade, routing, caching, batch, committed discount applied in a fixed order so levers don't double count) and 12 unit tests. Replied to Reddit users and DMed one builder for an interview.
**Learned:** Vitest passes even when types are broken, because it doesn't type-check. A file saved as type.ts instead of types.ts only failed in tsc and CI.
**Stuck on:** Few Reddit replies from real users; many were vendors promoting products. Kept the ones with real numbers.
**Tomorrow:** Look up real prices from official pages, build the model catalog, build the input form.

## Day 4 — 2026-12-20
**Hours worked:** 3
**Shipped today:** Built the model catalog for six providers using prices from their official pricing pages. Created PRICING_SOURCES.md with pricing verification dates and added catalog tests (15 tests passing).
**Learned:** Third-party pricing articles can become outdated quickly. I learned to verify prices and batch discounts directly from official provider documentation, especially for Groq and Mistral.
**Stuck on:** Finding Groq pricing information in its model documentation took extra time. Git pushes were also rejected twice because I had edited files directly on GitHub.
**Tomorrow:** Build the workload input form, results page and plain-English AI intake.

## Day 5 — 2026-12-21
**Hours worked:** 5
**Shipped today:** Built the workload form with localStorage persistence and multiple workload lines, a results page with cost comparisons and recommendations, and a plain-English intake with schema validation, fallback handling and spending limits. Added tests (21 tests passing). Completed one genuine customer conversation.
**Learned:** Vitest does not automatically type-check TypeScript, so TypeScript errors must also be caught through a separate typecheck. Customer feedback helped me understand that cost savings alone are not enough; users need to see quality differences and verify cheaper models before switching.
**Stuck on:** An npm optional-dependency issue interrupted Vitest after installing packages, requiring a clean reinstall. Getting genuine customer interviews was also challenging because many responses came from vendors.
**Tomorrow:** Implement lead capture, shareable report URLs, deployment and documentation.

## Day 6 — 2026-12-22
**Hours worked:** 7
**Shipped today:** Completed lead capture, Supabase and Resend integration, shareable reports, Vercel deployment, project documentation, screenshots and demo video. All 27 automated tests passed, along with lint and type-check. Lighthouse mobile scores were 89 for performance, 100 for accessibility and 100 for best practices.
**Learned:** Learned how to configure external services, manage environment variables securely, troubleshoot Tailwind configuration and validate the application through automated tests.
**Stuck on:** Faced local styling issues and intake response truncation. Fixed the Tailwind configuration and adjusted the Gemini output token limit and thinking settings. Completing the documentation within the deadline was also challenging.
**Tomorrow:** Review the submission and wait for the selection results.