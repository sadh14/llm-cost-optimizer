# Tests

Run everything: `npm test` (Vitest). CI runs lint, type-check and tests on every push to main.

**27 tests in 5 files**

## `src/lib/engine.test.ts` (14 tests, cost engine)
1. computes current monthly cost from per-token prices
2. downgrades to the cheapest model that meets the quality need
3. never downgrades or routes when quality must stay frontier
4. picks the cheapest model when quality need is "cheapest"
5. prices the cached prefix with cache read/write rates
6. computes caching savings on the recommended model, not the replaced one
7. applies the batch discount only to the batchable share
8. routes the easy share to a small model and keeps the rest
9. routes easy good_enough traffic to the cheapest model; the rest stays on the recommended one
10. never routes frontier traffic to a lower-tier model
11. applies the flat committed-capacity discount last
12. **does not double count: lever savings add up exactly to total savings**
13. throws on an unknown model id
14. classifies savings verdicts honestly (under $50 efficient, over $1,000 high)

## `src/lib/models.test.ts` (3 tests, price catalog)
- unique ids and at least six providers
- sane prices (cache read below input, output at least input)
- the engine never reports a higher optimised cost than current, for every model

## `src/lib/intake.test.ts` (6 tests, LLM output validation and abuse limits)
- accepts well-formed LLM output
- rejects an unknown model id
- rejects out-of-range or malformed values
- assigns ids and records which fields were inferred
- blocks an IP after its hourly quota
- stops everyone once the daily cap is reached

## `src/lib/share.test.ts` (3 tests, shareable URL)
- round-trips a workload and is URL safe
- rejects garbage and oversized codes
- rejects a code that names an unknown model

## `src/lib/ratelimit.test.ts` (1 test, lead form limiter)
- allows up to the maximum, blocks, then frees up after the window