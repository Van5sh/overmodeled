# Unit economics

All inputs are my assumptions unless marked.

## The uncomfortable part first

This tool shrinks the thing Meterline sells. One sample workload drops from $13,691 to $285 a month, and 20% off $285 isn't a business. **A good lead is a company whose bill is still large after optimisation**: agents, code, long context, work that has to stay on frontier models. So I qualify on optimised spend, not on savings.

## What a customer is worth

| | |
|---|---|
| Optimised spend at list price | $8,000 a month |
| Customer pays (20% off, from the brief) | $6,400 a month = **$76,800 a year** |
| Meterline's cost (assume it buys at 35% off list) | $5,200 a month |
| Gross profit | $1,200 a month = **$14,400 a year** (18.75% margin) |
| Lifetime | 24 months |
| **Lifetime gross profit** | **$28,800** |

The margin is thin because this is resale. If Meterline buys at 30% off instead, gross profit falls by a third.

## Funnel

| Step | Rate | Per 1,000 reports |
|---|---|---|
| Report created | | 1,000 |
| Qualified: over $5,000 a month left after optimisation | 4% | 40 |
| Qualified → call booked | 20% | 8 |
| Call → paying customer | 20% | 1.6 |

Overall: **0.16% of reports become customers**, or one in 625.

## Acquisition cost by channel

Time is costed at $60 an hour. Every win also costs $1,050 in sales and onboarding: five calls at 1.5 hours ($450) plus 10 hours of setup ($600).

| Channel | Cost | Reports | Customers | Channel cost each | Total CAC |
|---|---|---|---|---|---|
| Show HN and the migration article | 30 h = $1,800 | 1,000 | 1.6 | $1,125 | **$2,175** |
| Communities, per month | 16 h = $960 | 150 | 0.24 | $4,000 | **$5,050** |
| Direct outreach (hand-picked, 30% qualify) | 40 h = $2,400 | 60 | 0.72 | $3,333 | **$4,383** |
| Shared reports | about $0 | 15% extra | 0.16% of those | about $0 | **$1,050** |
| Routing index, per issue | 25 h = $1,500 | 400 | 0.64 | $2,344 | **$3,394** |

Running the tool costs about $45 a month, plus an LLM budget capped at $90.

The worst channel returns $28,800 on $5,050, or 5.7 times, with payback in 4.2 months.

## Conversion needed to be profitable

Each win contributes $28,800 − $1,050 = $27,750 before channel cost.

| Channel | Cost per report | Break-even report → customer | Assumed |
|---|---|---|---|
| Show HN | $1.80 | 0.0065% | 0.16% |
| Communities | $6.40 | 0.023% | 0.16% |
| Outreach | $40 | 0.144% | 1.2% |

With 4% qualified, communities break even even if only 7.6% of qualified reports book a call and 7.6% of calls close. The risk isn't cost per lead. It's whether enough qualified companies exist.

## What has to be true for $1M ARR in 18 months

- $1,000,000 ÷ $76,800 = 13.02, so **14 customers**, or 16 allowing for two leaving.
- 16 ÷ 0.16% = **10,000 reports.**
- Deals take about three months, so those reports must arrive in the first 15 months: **667 a month.**
- At 20% of visitors creating a report, that's about **3,300 visitors a month.**

So four things must hold:

1. **Traffic lasts beyond launch.** One Show HN gives 1,000 reports, a tenth of the need. Search and the routing index have to carry the rest.
2. **4% of reports are truly large.** At 1%, we'd need 40,000 reports and this becomes a brand project.
3. **Meterline keeps a 15-point spread** between its buying discount and the customer's.
4. **Companies will commit.** Prices drop often, so a customer signing for a year will want price protection.

$1M of ARR is also only about **$187,500 in yearly gross profit**. Charging for the routing gateway as software would improve that faster than more leads would.
