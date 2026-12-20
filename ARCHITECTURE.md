# Architecture

## System

```mermaid
flowchart LR
  subgraph Browser
    T[Description box] 
    F[Workload form<br/>saved in localStorage]
  end
  subgraph Server[Next.js on Vercel]
    I[POST /api/intake]
    R[POST /api/reports]
    L[POST /api/leads]
    P["/r/:id page and share image"]
    E[Cost engine<br/>pure TypeScript]
  end
  C[(Catalogue<br/>prices, scores, tier rules)]
  D[(Postgres<br/>reports, leads,<br/>rate limits, spend)]
  A[Anthropic API]
  M[Resend]

  T --> I --> A
  I -- fields to review --> F
  F --> R --> E
  C --> E
  E --> D
  D --> P
  P --> L --> D
  L --> M
  I -. budget and rate limit .-> D
```

## From a sentence to a report

1. The visitor types a description. `/api/intake` checks its length (2,000 characters) and the visitor's hourly limit.
2. The server reserves the call's worst-case cost from today's budget, then calls the model with a JSON schema.
3. `parseIntake` validates the output again with Zod. It also checks every number the model says the user stated against the text, and marks it as estimated if it isn't there.
4. The fields land in the form with "Estimated, please check" labels. **Nothing has been calculated.** Editing a field clears its label.
5. The visitor submits. The browser validates with the same Zod schema the API uses, and `/api/reports` validates again.
6. The server runs the engine and stores the workload and result. The browser never sends savings, so nobody can publish invented ones.
7. `/r/:id` renders the stored result. Its numbers stay as they were even if prices change, and it shows the pricing date.
8. If saving fails, the browser runs the same engine and shows the results without a link.

## The cost engine

A workload line starts as a *plan*: one model, 100% of traffic, with whatever caching and batching the user already has. Each lever turns the plan into a new plan. A lever's saving is the plan's cost before minus its cost after.

| Order | Lever | Why here |
|---|---|---|
| 1 | Cheaper model | Every later discount is a percentage of some model's price, so the model has to be settled first |
| 2 | Routing | Also decides which model serves a request, and splits traffic, which changes cache hit rates |
| 3 | Prompt caching | Priced with the chosen models' cache rates, minimum sizes and lifetimes |
| 4 | Batch | A discount on whatever the waiting requests still cost |
| Shown apart | Meterline's 20% | Applied to what's left, and never in the headline |

Because each step is measured against the one before, the savings always sum to current minus optimised. Double-counting isn't checked for; it can't be expressed. `tests/engine.test.ts` proves it.

Other choices a budget owner would question:

- **Cache hit rate** comes from traffic. With random arrivals, the chance that a prefix is still cached is `1 − e^(−requests per minute × lifetime)`, capped at 95%. Misses pay the provider's write fee.
- **Easy share for routing** is 10% to 45% by task. RouteLLM needed the strong model for 54% of MMLU to keep 95% of GPT-4's quality, so 46% easy is our ceiling.
- **Output headroom.** Cheaper models may write more, mostly reasoning tokens. Each option shows how many times more output it could write before costing the same as today.
- **Keeping frontier.** If the plan lowers any workload from frontier, the headline also gives the saving without doing that.

## Why this stack

- **Next.js and React.** The product is one interactive form plus public pages that need server-rendered metadata and a generated image per report. Next.js does all of that in one deployment.
- **TypeScript with Zod.** One schema defines a workload for the form, the API and the LLM output.
- **Postgres.** Leads and reports are relational, and atomic upserts cover rate limits and budget.
- **A hand-drawn chart.** The waterfall is an HTML table with bars, so it needs no chart library and screen readers get the data.

## Keeping LLM cost and latency bounded

| Risk | Control |
|---|---|
| Long input | 2,000 characters maximum |
| Long output | 4,000 tokens maximum, including thinking |
| One visitor repeating calls | 8 per hour per IP |
| Many visitors | Daily budget of $3 by default, and code won't accept more than $5 |
| Parallel requests racing the budget | Worst-case cost is reserved in one SQL statement before the call, then the unused part is returned |
| Failed calls | The reservation is kept, since a timed-out call may still be billed. The SDK's retries are off |
| A pricier model set by mistake | Only listed models are accepted; reservations use that model's price |
| Slow responses | 20-second timeout, then the form |
| Database down | No budget check is possible, so no LLM call is made |

A call reserves about $0.004 on Claude Haiku 5.5 at worst. When the budget runs out, the text box says so and gives the reset time (00:00 UTC). Everything else keeps working.

IP limits can be dodged with many addresses, and visitors behind one office network share a limit. The daily budget is the real guarantee.

## Privacy

- Contact details are only in `leads`. No code that renders a report reads that table.
- IP addresses are stored only as keyed hashes, and rate-limit rows are deleted after a day.
- Descriptions are sent to Anthropic's API and aren't stored by us.
- Reports are public to anyone with the link. Ids are random, and search engines are told not to index them.

## At 10,000 reports a day

10,000 a day averages one report every nine seconds, so the engine isn't the problem. In order:

1. **Cache report pages and share images at the CDN.** Reports never change, and one viral link could bring far more reads than writes.
2. **Move emails to a queue** with retries. Today a slow email provider slows the lead form, and a failed send isn't retried.
3. **Move rate limits to Redis or the platform's firewall,** so abusive traffic never reaches Postgres.
4. **Raise the intake budget deliberately.** If half of reports used it at about $0.001 each, that's around $5 a day, which is the current ceiling. I'd add bot protection such as Turnstile first, and cache identical descriptions.
5. **Expire old reports** that nobody has saved, after 12 months.
6. **Version the catalogue in the database,** with an alert when a provider's pricing page changes, so a price fix doesn't need a deploy.
