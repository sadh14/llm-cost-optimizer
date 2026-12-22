# Model quality tiers

Tiers used by the engine: **3 = Frontier**, **2 = Strong**, **1 = Basic**. The user's quality requirement maps to a minimum tier: "must stay frontier" = 3, "good enough" = 2, "cheapest that works" = 1.

**Honest limit:** I did not run my own benchmarks. Each tier is a starting hypothesis based on provider descriptions, vendor-reported benchmarks where available, and my judgment. The UI tells users to test a cheaper model on their own data before switching. My customer conversation reinforced the importance of evaluating quality alongside cost. Where I had no source beyond price class, I say "judgment".

## Placements

| Model | Tier (all tasks unless noted) | Basis |
|---|---|---|
| Claude Fable 5.2 | 3 | Anthropic describes it as for "demanding reasoning and long-horizon agentic work" — https://platform.claude.com/docs/en/about-claude/pricing |
| Claude Sonnet 5.5 | 2 | Described as "the best combination of speed and intelligence" — same page |
| Claude Haiku 5.5 | 1; **2 for classification** | Described as for "high-volume, latency-sensitive tasks such as classification, extraction, and routing" — same page |
| Gemini 4 Carbon | 3 | Google: "most capable reasoning model" — https://ai.google.dev/gemini-api/docs/pricing |
| Gemini Helium | 2 | Google: "best-in-class intelligence with speed and efficiency for high-volume workloads" — same page |
| Gemini 3.5 Flash-Lite | 1 | Google: "cost-efficient model, optimized for high-volume agentic tasks, translation, and simple data processing" — same page |
| GPT-6.3 Astra | 3 | **Judgment**: OpenAI's top family name and price class ($8/$40) — https://developers.openai.com/api/docs/pricing |
| GPT-6.2 Sol | 2 | **Judgment**: mid price class ($2/$10), same page |
| GPT-6 Luna | 1 | **Judgment**: smallest, cheapest family member ($0.10/$0.50), same page |
| Mistral Large 4 | 2 | **Judgment**: Mistral's largest listed model, but priced far below US frontier models, so I did not rate it 3 without a benchmark — https://docs.mistral.ai/inference/pricing |
| Mistral 5 Flash, 5 Nano | 1 | **Judgment**: small, low-price models. Conservative on purpose: they only qualify for "cheapest that works" |
| DeepSeek V4 Pro | 2 | **Judgment**: larger of two models, 1M context — https://api-docs.deepseek.com/quick_start/pricing |
| DeepSeek V4.1 Flash | 1 | **Judgment**: smaller of the two models |
| GPT-OSS 120B (Groq) | 2 | Groq's model page reports MMLU 90.0% and SWE-Bench Verified 62.4% (vendor-reported) — https://console.groq.com/docs/model/openai/gpt-oss-120b |
| GPT-OSS 20B (Groq) | 1 | Groq reports MMLU 85.3% and SWE-Bench Verified 60.7% (vendor-reported) — https://console.groq.com/docs/model/openai/gpt-oss-20b |

## Where I used judgment (and what I would do next)

- **Conservative on purpose.** When unsure I assigned the lower tier. This under-recommends cheap models rather than telling someone to downgrade into worse quality.
- **One task-specific rule** (Haiku 5.5 = tier 2 for classification) because Anthropic's own description names that task. Every other model has the same tier across task types, which is a simplification.
- **Next step:** Validate the judgment-based placements against independent, task-specific benchmarks and real workload evaluations. Until then, these tiers remain estimates rather than independently verified quality rankings.
- Quality is not the same as "good enough for you". My customer conversation reinforced the importance of routing by task type and evaluating quality alongside cost. This is why every recommendation carries a "verify before you switch" note.
