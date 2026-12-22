# Retro

## 1. The hardest bug and how I found it

My first CI run on GitHub failed even though lint, type-check and tests all passed on my laptop. Reading the failing step in the Actions log showed it was `tsc --noEmit`, not lint or tests: "Cannot find name 'LayoutProps'" in `layout.tsx`. Next.js 16 generates this type during development, so it existed on my laptop but was missing in the clean CI environment.

The fix was to run `next typegen` before `tsc` in the `typecheck` script. This taught me to check for generated files and differences between local and CI environments instead of repeatedly running the same commands. It also confirmed why setting up CI early was useful: a successful local run is not the same as a successful clean build.

## 2. A decision I reversed

At first I took model prices from search results and comparison articles because they were quick and looked consistent with each other. When I checked Groq's own documentation, I found GPT-OSS 120B listed at $0.33 input and $0.71 output, while several articles still showed older prices.

That changed my approach. I prioritised official provider documentation, recorded pricing sources and check dates, and marked uncertain information for verification. Groq was an example where secondary sources helped identify a possible pricing change, but the official model documentation was used for the catalog prices. I also checked the official Mistral and Groq batch documentation.

This changed the product itself: pricing became structured catalog data with documented sources and dates. I learned that a cost calculator is only useful when its pricing assumptions are transparent and reasonably up to date.

## 3. How my intake prompt evolved

While developing the plain-English intake, I realised that asking an LLM to return JSON was not enough to make the calculator reliable. The returned data also needed to be checked before being used in cost calculations.

The final prompt provides a closed list of supported model IDs and asks Gemini to identify inferred values. The returned data is validated using a Zod schema, which checks model IDs, required fields and numeric ranges. Inferred values are highlighted so users can review them before calculating their costs.

The automated intake tests cover valid data, unsupported model IDs, invalid values and preservation of inferred fields. The implementation also handles API failures, timeouts and invalid responses by allowing the user to continue with the manual form.

I did not document a controlled before-and-after live prompt experiment, so I cannot claim a measured improvement in prompt accuracy. My main learning was that prompt instructions, schema validation and fallback handling need to work together. Testing more real-world workload descriptions would be my next step.

## 4. How I used AI coding tools

I used Claude (claude.ai chat) throughout: planning the six-day schedule, scaffolding the Next.js project, writing the cost engine, form, results page, intake and lead code, writing most of the Markdown drafts, and debugging terminal errors I pasted in. I did the running, testing, committing, account setup and the Reddit outreach myself, and I rewrote or checked the parts about my own experience. What I did not trust it with: prices, quality tiers and customer interviews. For prices I opened the official pages myself and compared three numbers (Anthropic, OpenAI, Groq) plus the two batch discounts. Tiers are labelled as hypotheses. The interviews are real or they are missing, and I did not allow made-up ones. One time it was wrong and I caught it: the first CI workflow it gave me ran `tsc` without generating Next's route types, so CI went red on a clean machine even though local tests passed (the bug in question 1). Another time, blog and aggregator prices for Groq were out of date, and reading the official page caught it. I also moved a test file into the wrong folder by following instructions too fast, and the failing import told me straight away.

## 5. Self-rating (1 to 10)

- **Discipline: 7.** I committed on every day of the window and logged each day, but I started late on day one and left documentation and deployment to the last two days.
- **Code quality: 7.** Typed code, small pure functions and 27 passing automated tests, but some UI code is repetitive and the rate limits are in memory.
- **Design sense: 6.** Clean and functional, with Lighthouse mobile scores of 89 for performance, 100 for accessibility and 100 for best practices. I prioritised correctness over visual polish.
- **Problem-solving: 8.** I worked through CI, npm, pricing and configuration issues by identifying their causes.
- **Product thinking: 7.** Transparent savings estimates, shareable reports and customer feedback shaped the design, but I only completed one genuine customer interview.
