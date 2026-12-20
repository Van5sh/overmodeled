# Go-to-market

## Target user

The **founding or staff backend engineer at a B2B software company with 10 to 80 people (seed to Series B)** who set up the first LLM integration and now gets asked about the invoice. The company spends $5,000 to $50,000 a month on LLM APIs, has no platform team, and can change a model without a committee.

## The moment they need it

**OpenAI shuts down GPT-4o, GPT-4o mini, GPT-4.1 and GPT-4.1 mini on 14 January 2027.** Anyone using them has to pick a replacement, so the usual excuse ("we'd have to re-test everything") is gone. They search:

- "gpt-4o deprecation replacement"
- "gpt-4o vs gpt-6 luna cost"
- "openai bill too high"

After January the recurring trigger is the monthly invoice, and the CFO's message about it.

## Where they are

- **Hacker News**, especially threads on model launches and price changes
- **Reddit:** r/LLMDevs, r/SaaS
- **OpenAI Developer Community** forum, in deprecation threads
- **Discord:** Latent Space, LangChain
- **Newsletters:** TLDR AI, Latent Space, The Pragmatic Engineer
- **X:** lists of people posting LLM evals and pricing comparisons

## First 100 users in 30 days, no paid budget

| When | Action | Expected users |
|---|---|---|
| Days 1–5 | Message 40 engineers I can reach directly or through alumni. Offer to fill in their workload with them on a call | 15 |
| Days 3–10 | Publish "What to replace GPT-4o with, by task, with costs", built from our own price and benchmark tables. Answer existing forum and Reddit questions with the specific numbers and link it once | 25 |
| Day 10 | Show HN, leading with the method: "I compute LLM savings without double-counting discounts". The open catalogue gives people something to argue with | 40 |
| Days 10–20 | Find public GitHub repos of funded startups that still hardcode `gpt-4o`. Email the maintainer the shutdown date and a ready-made report for their likely workload | 10 |
| Days 15–30 | Send the price-change tables to newsletter writers as a free data source | 10 |

The Show HN figure is the least certain. If it fails, outreach doubles in week three.

**The loop:** each report has a link with the saving in its preview image. A teammate or manager opens it and sees "Check my own bill" and "Start from this workload". The most common share won't be public at all; it will be an engineer pasting the link into Slack to justify a migration. The report is designed for that reader: what changes, why, and what could go wrong.

## The channel only Meterline has

Meterline's gateway sees real traffic. With customers' permission, it can publish a monthly **routing index**: the share of real requests, by task, that a small model handled without a retry. Our routing assumptions come from a 2024 paper. Meterline could replace them with current production data, which no calculator, blog or model provider has. Journalists and engineers would cite it, and each citation links here.

A smaller version needs no customers: add a "compare with your direct bill" report link to every gateway invoice, which customers forward to peers.

## Good week-1 numbers

| Metric | Target |
|---|---|
| Visitors | 1,500 |
| Reports created | 300 (20%) |
| Reports with over $5,000 a month left *after* optimisation | 12 (4%) |
| Reports opened by someone other than the creator | 45 (15%) |
| Emails left | 30 (10%) |
| Calls requested | 2–3 |

The third row matters most. Meterline earns from spend that remains, so a huge saving that leaves a $300 bill is a happy user, not a lead.
