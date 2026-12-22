# Unit economics

All numbers below are **assumptions** for a fictional company. They are rough on purpose so the logic can be checked and changed.

## What a converted customer is worth

- Average committed spend: **$5,000 a month** ($60,000 a year of capacity resold).
- Meterline gives the customer 20% off list, and keeps an assumed **10% gross margin on the committed spend** after buying capacity: $500 a month.
- Assumed life of a customer: **18 months**. Gross profit per customer = $500 x 18 = **$9,000**.

## Funnel (per 1,000 visitors)

| Step | Rate | Count |
|---|---|---|
| Visitor to report | 25% | 250 |
| Report to email saved | 15% | 37.5 |
| Email with savings over $1,000 a month | 20% | 7.5 |
| High-savings lead to call booked | 25% | 1.9 |
| Call to paying customer | 20% | 0.375 |

0.375 customers x $9,000 = **$3,375 of gross profit per 1,000 visitors, or $3.38 per visitor**. As long as a visitor costs less than about $3.38, the channel is profitable.

## Customer acquisition cost by channel

I value my time at $50 an hour. No cash is spent on ads.

| Channel | Monthly time | Cost | Visitors | Cost per visitor | CAC (per customer, at 0.375 per 1,000) |
|---|---|---|---|---|---|
| Reddit and HN posts and replies | 30 h | $1,500 | 1,500 | $1.00 | about $2,670 |
| Write-ups and monthly price post | 15 h | $750 | 1,000 | $0.75 | about $2,000 |
| Share-link loop (referral) | 2 h upkeep | $100 | 500 | $0.20 | about $530 |
| Meterline gateway banner (only Meterline) | 10 h build | $500 | 300 users, higher intent (assume 5x conversion) | $1.67 | about $890 |

All four are far below the $9,000 gross profit per customer, so the maths works with room for error.

## Conversion rates needed to be profitable

Break-even CAC is $9,000. With the blended cost per visitor of about $1.00:
- Break-even needs 1 customer per 9,000 visitors, or **0.011% visitor to customer**.
- My model assumes 0.0375%, about 3.4 times the break-even rate. The three key rates are report to email (15%), call booked (25% of high-savings leads) and call to customer (20%). If each of those three rates were 30% worse, the overall rate would fall to about 0.013% (0.7 x 0.7 x 0.7 = 0.34 of the original), which is roughly break-even.

## What would have to be true for $1M ARR in 18 months

"ARR" here means committed capacity revenue. One customer is $60,000 a year, so $1M needs **about 17 customers**.

- 17 customers at 0.375 per 1,000 visitors = **about 45,000 visitors** in 18 months (2,500 a month).
- That needs the share loop to work: each report must bring in about 0.3 new reports, which turns 1,000 initial visitors into about 1,430.
- And it needs the funnel to hold: about 7.5 high-savings leads per 1,000 visitors, so roughly 340 qualified leads and 85 calls over 18 months.
- Gross profit at that point would be about $100,000 a year, so $1M ARR is a revenue milestone, not a profit milestone. The risks are the call-to-customer rate and whether teams with $5,000 a month of spend actually find this tool.
