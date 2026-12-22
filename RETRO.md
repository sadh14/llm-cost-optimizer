# Retro

> Drafts based on what really happened. Before submitting, rewrite each answer in your own words and delete anything that did not happen the way it is written.

## 1. The hardest bug and how I found it

My first CI run on GitHub failed even though lint, type-check and tests all passed on my laptop. [EDIT: write what you actually suspected first.] Reading the failing step in the Actions log showed it was `tsc --noEmit`, not lint or tests: "Cannot find name 'LayoutProps'" in `layout.tsx`. That type is not written by me. Next.js 16 generates it into a hidden folder when the dev server runs, so on my laptop it already existed, and on GitHub's clean machine it did not. The fix was to run `next typegen` before `tsc` in the `typecheck` script. I verified the fix by deleting my local `.next` folder and running the script from clean, which passed, and the next CI run went green. The lesson I wrote down: if it passes on my machine and fails in CI, look for files my machine generated that CI doesn't have, and always read the failing step instead of guessing. It also confirmed why I set CI up on day two: a green local run is not the same as a green clean build.

## 2. A decision I reversed

[EDIT to match what you really remember; keep it true.] At first I took model prices from the first search results and comparison articles, because they were quick and looked consistent with each other. When I checked Groq's own docs page I found GPT-OSS 120B listed at $0.33 input and $0.71 output, while several articles still said $0.15 and $0.60. A third-party tracker said Groq had raised prices on December 1. That changed my mind: from then on I only used each provider's official page, wrote the check date next to every price, and marked anything I could not verify as "to verify" until I opened the page myself (I did this for the Mistral and Groq batch discounts). It also changed the product: prices are now data with sources and dates, not numbers hidden in code, and the FAQ says exactly how accurate they are. The reversal cost me about an hour but removed the biggest risk in the whole project: a cost calculator with stale prices.

## 3. How my intake prompt evolved

[FILL: write this after you test the live intake box. Template below. Keep it 150 to 400 words and true.]

My first version of the prompt only asked for JSON with the form fields. I tested it with: "[paste the exact input that broke it]". It [describe what went wrong: wrong model id, numbers outside the range, missing fields, wrapped in text]. I fixed it by [describe: closed list of model ids, the `inferred` field, stricter schema, shorter output cap, injection guard] and tested again with the same input, which now [describe the result]. The part that did not change is that the output is always validated in code, so a bad answer can only ever lead to the manual form, never to a wrong number in the report.

## 4. How I used AI coding tools

I used Claude (claude.ai chat) throughout: planning the six-day schedule, scaffolding the Next.js project, writing the cost engine, form, results page, intake and lead code, writing most of the Markdown drafts, and debugging terminal errors I pasted in. I did the running, testing, committing, account setup and the Reddit outreach myself, and I rewrote or checked the parts about my own experience. What I did not trust it with: prices, quality tiers and customer interviews. For prices I opened the official pages myself and compared three numbers (Anthropic, OpenAI, Groq) plus the two batch discounts. Tiers are labelled as hypotheses. The interviews are real or they are missing, and I did not allow made-up ones. One time it was wrong and I caught it: the first CI workflow it gave me ran `tsc` without generating Next's route types, so CI went red on a clean machine even though local tests passed (the bug in question 1). Another time, blog and aggregator prices for Groq were out of date, and reading the official page caught it. I also moved a test file into the wrong folder by following instructions too fast, and the failing import told me straight away.

## 5. Self-rating (1 to 10)

[EDIT these to what you honestly believe.]

- **Discipline: 7.** I committed on every day of the window and logged each day, but I started late on day one and left docs and deployment to the last two days.
- **Code quality: 7.** Typed, small pure functions and 25 tests, but some UI code is repetitive and the rate limits are in memory.
- **Design sense: 6.** Clean and accessible, but I spent my time on correctness and did not do visual polish.
- **Problem-solving: 8.** I traced CI, npm and price problems to root causes instead of retrying.
- **Product thinking: 7.** Honest verdicts (no invented savings), share loop and conversations shaped the design, but I only completed one interview.
