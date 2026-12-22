# Dev log: decisions, assumptions and known issues

Assumptions I made (the brief said not to ask questions):

- "Current models as of submission week": I used the models listed on each provider's official pricing page on 2026-12-20/21 (see PRICING_SOURCES.md).
- Meterline's discount is a flat 20% on list price, applied last.
- Cache hit rate on the repeated prefix is assumed to be 90%.
- Routing assumes a share of easy requests per task type (for example 80% for classification, 20% for code). These are assumptions, shown on the results page.
- DeepSeek uses the peak-hour list price (off-peak is half).

Known issues, stated honestly:

- Quality tiers are hypotheses based on provider positioning, not my own benchmarks (see MODEL_TIERS.md).
- Rate limits and the daily cap are in memory, so they are best effort. The real cost guard is the free-tier Gemini key.
- Resend without a verified domain can only email my own address. The lead is still stored, the UI shows the share link, and the response says honestly whether the email was sent.
- DeepSeek and Groq only have two verified models each, so they do not have a separate "mid" model.
- Only 1 customer conversation was completed (see CUSTOMER_CONVERSATIONS.md).
- CI status: The latest verified GitHub Actions run passed lint, type-check and automated tests.
