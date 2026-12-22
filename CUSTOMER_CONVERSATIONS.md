# Customer conversations

**Honest status: 1 real conversation completed, 2 not completed.** I contacted people on Reddit (r/LLMDevs, r/AI_Agents, r/SideProject) and asked for short text chats. Several people replied in public threads, but most were either vendors promoting their own products or declined to give notes for free (one offered paid written answers for $15 to $29, which I declined, because paid answers are not a real interview). I did not invent the missing two.

## Conversation 1

- **Who:** Alisson, founder of Ailin¹ (routing and "collective intelligence" infrastructure across many models and providers). Note: he builds a related product, so he knows this space well.
- **Company stage:** early-stage product.
- **Monthly LLM spend:** he chose not to share a figure ("it moves a lot because I test many models and providers").
- **Format and date:** text conversation over Reddit DM, Dec 21, 2026, six questions plus one follow-up. He gave permission to be quoted by name.

**Direct quotes**

1. "Hard checks win whenever the answer is verifiable."
2. "A dollar number alone would not convince me."
3. "The lesson for me was to route by task shape, not only by price."
4. "...the biggest savings did not come from the cheapest tasks, they came from the expensive mistakes."

**Most surprising thing he said:** savings were very uneven. A few routine tasks saved a lot, while messy tasks punished a bad route quickly, and for cheap one-shot tasks "verification is overhead".

**What it changed in my product**

- Quality tiers are now explicitly shown next to each option, and the results page says where quality drops, not only where cost drops.
- Every recommendation carries a "test a cheaper model on your own data before you switch" note.
- It confirmed that routing by task type (not by price alone) is the right design for the engine, and made me describe the routing split as an assumption the user can question.
- It moved "show before and after output for one real prompt" (the live spot-check bonus) to the top of my "what I would build next" list.

## Other useful (public) signals, not counted as interviews

Other builders in the same threads said the biggest levers were routing easy steps to small models, caching the stable prefix, trimming tool output, and hard per-run budgets. That is why the engine models those levers and why the AI intake asks about the repeated prefix.
