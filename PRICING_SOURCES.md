# Pricing sources

All prices are USD per 1M tokens. Every price below was checked on **2026-12-20**
against the official page listed. Where a price needed an assumption, it is noted.

## Anthropic
- Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Sonnet 5.5: input $2 / output $10 — same page — checked 2026-12-20
- Haiku 5.5: input $0.10 / output $0.50 (prompts up to 100K tokens; $0.50/$2.50 above) — same page — checked 2026-12-20
- Prompt caching (5-minute): write 1.25x input, read per model: Fable 5.2 $0.20, Sonnet 5.5 $0.10, Haiku 5.5 $0.01 — same page — checked 2026-12-20
- Batch API: 50% off input and output; stacks with caching — same page — checked 2026-12-20

## OpenAI
- GPT-6.3 Astra: input $8 / output $40, cached input $0.40, 30-min cache write $10 — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol: input $2 / output $10, cached input $0.10, 30-min write $2.50 — same page — checked 2026-12-20
- GPT-6 Luna: input $0.10 / output $0.50, cached input $0.01, 30-min write $0.125 — same page — checked 2026-12-20
- Batch: 50% off (Batch table on the same page) — checked 2026-12-20
- Assumption: short-context rates (up to 272K input tokens). Long-context rates are not modelled.

## Google (Gemini API)
- Gemini 4 Carbon: input $4 / output $20, cache read $0.20 (implicit caching) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini Helium: input $1.50 / output $7.50, cache read $0.075 — same page — checked 2026-12-20
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50, cache read $0.03 — same page — checked 2026-12-20
- Batch: 50% off — same page — checked 2026-12-20
- Known change: from 2027-01-12, cache writes on Gemini 4 models cost 1.25x input. Not modelled yet.
- Not modelled: explicit cache storage fee ($1 per 1M tokens per hour) on Flash-Lite.
- Skipped: Gemini Neon ($3/$15), Gemini 3.8 Flash (price doubles 2027-01-01).

## Mistral
- Large 4: input $0.70 / output $2.10, cached input $0.07 — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- 5 Flash: input $0.21 / output $0.60, cached input $0.025 — same page — checked 2026-12-20
- 5 Nano: input $0.105 / output $0.30, cached input $0.0125 — same page — checked 2026-12-20
- Batch: 50% off every column (input, cached input, output), checked on the page's Batch tab — checked 2026-12-21

## DeepSeek
- V4 Pro: cache miss $1.32 / output $3.96 / cache hit $0.044 (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
- V4.1 Flash: cache miss $0.30 / output $1.20 / cache hit $0.006 (peak) — same page — checked 2026-12-20
- Assumption: peak-hour list price used. Off-peak (all other hours) is half.
- No batch API is listed on the pricing page, so batch discount is modelled as unavailable.
- Only two models are listed, so there is no separate "mid" model.

## Groq (open-weight models)
- GPT-OSS 120B: input $0.33 / cached input $0.17 / output $0.71 — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-20
- GPT-OSS 20B: input $0.17 / cached input $0.09 / output $0.36 — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-20
- Batch: 50% off synchronous API pricing — https://console.groq.com/docs/batch — checked 2026-12-21.
- Batch discounts do not stack with prompt caching. Batch tokens are billed at the batch rate regardless of cache status, as stated in the official Batch API documentation.
- Older third-party pricing articles showed different rates. The model catalog uses the rates recorded from the official model documentation.
- The calculator compares batch pricing with synchronous pricing including caching, selecting the cheaper option without combining both discounts.
- Only GPT-OSS 120B and GPT-OSS 20B are included in the catalog. Llama models were not included.
