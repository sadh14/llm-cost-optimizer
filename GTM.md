# Go-to-market

## Exact target user

A **founding engineer or head of engineering at a seed to Series A startup (5 to 40 engineers)** that ships an LLM feature and pays OpenAI, Anthropic or Google $2,000 to $30,000 a month. One person usually owns the bill and nobody has time to compare models.

## The moment they need it

The invoice grows two months in a row, or finance or a founder asks "why is this $9k?". They search for things like "reduce OpenAI API cost", "LLM cost calculator", "is prompt caching worth it" and "cheaper alternative to GPT". They want an answer they can defend in a meeting, not a sales call.

## Where they spend time

- Reddit: r/LLMDevs, r/AI_Agents, r/SideProject, r/indiehackers (I already got useful replies in the first two)
- Hacker News (Show HN and "Ask HN: how do you control LLM costs?")
- X: replies under posts about surprise API bills, plus builder lists
- Indie Hackers, dev.to, and the LangChain and Hugging Face Discords
- Engineering newsletters that cover AI tooling

## First 100 users in 30 days, no budget

1. **Week 1: show the work, not an ad.** Post a write-up of what I learned building it ("I checked every provider's pricing page: Groq raised GPT-OSS prices in December and most blogs still show the old price"). Put the tool at the end. Post it in r/LLMDevs and r/AI_Agents, and a Show HN.
2. **Week 1: close the loop with real people.** I already have a research thread where practitioners shared their routing and caching experience. I will DM the people who engaged, offer a free report for their stack, and ask for feedback. Target: 20 DMs, 8 reports.
3. **Week 2: answer questions where they are asked.** Find 5 threads a day about LLM bills and give a real answer with numbers, linking a report only when it is useful. Target: 30 helpful replies, 25 reports.
4. **Week 3: the share loop.** Every report has a preview card showing the annual savings. Ask users to share it with their finance or CTO. Target: 20 shared links, 2 new reports per 10 link views.
5. **Week 4: a "price changes" post.** Publish a short monthly price-change summary (the engine data is already collected). Offer the "tell me when prices drop" signup. Target: 30 signups.

Expected total: about 100 reports and 25 to 40 emails in 30 days.

## One channel only Meterline can use

Meterline already runs a routing gateway, so it holds real request logs for its customers. It can **prefill the calculator from actual token counts** for any gateway user and show a "you could save $X" banner in its own console. No competitor that only publishes a calculator can show real, personalised savings from live traffic. It also removes the hardest input (token counts) completely.

## What good week-1 numbers look like

- 1,000 visitors, 250 reports generated (25%)
- 40 emails saved (16% of reports)
- 5 reports with over $1,000 a month savings
- 1 call booked
- 15 shared links and 20 visitors arriving from shared links
