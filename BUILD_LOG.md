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
