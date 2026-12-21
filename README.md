# Overmodeled

Overmodeled tells engineers and founders what their LLM API bill should be. You describe a workload in plain English or fill in a form, and it shows which cheaper models pass your quality bar, which discounts you're missing, and what you'd save, with a source for every price. It's built for the engineer who owns the LLM bill at a small software company, and it brings leads to Meterline (a fictional company).

- **Live app:** TODO (Vansh): add the deployed URL
- **Demo video:** TODO (Vansh): add the link

| Report | Landing page |
|---|---|
| ![Report showing the yearly saving and current against optimised monthly spend](docs/screenshots/report.png) | ![Landing page with a corrected example bill](docs/screenshots/home.png) |

| Link preview, generated per report | Workload form |
|---|---|
| ![Share card with the saving](docs/screenshots/share-card.png) | ![Form with two workloads](docs/screenshots/form.png) |

## Quick start

You need Node 20.9 or newer. No database or API key is needed to run it locally.

```bash
npm install
npm run dev        # http://localhost:3000
```

Without `DATABASE_URL`, development uses an embedded Postgres stored in `.data/`. Without `ANTHROPIC_API_KEY`, the text box says it's switched off and the form still works.

```bash
npm run lint && npm run typecheck && npm test   # what CI runs
npm run docs:data                               # rebuild PRICING_SOURCES.md and MODEL_TIERS.md
npm run eval:intake                             # test the intake prompt on the real API (needs a key)
```

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Needed for | If missing |
|---|---|---|
| `DATABASE_URL` | Production | Reports can't be saved; results still show on the page without a link |
| `IP_HASH_SECRET` | Production | IP hashes use a known default key, so set a long random string |
| `NEXT_PUBLIC_SITE_URL` | Production | Falls back to the Vercel production domain |
| `ANTHROPIC_API_KEY` | Plain-English intake | The form still works |
| `INTAKE_MODEL` | Optional | `claude-haiku-5-5` |
| `INTAKE_DAILY_CAP_USD` | Optional | $3 a day; never more than $5 |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report emails | Leads are stored and the user is told no email was sent |

## Deploy to Vercel

1. Create a Postgres database on [Neon](https://neon.tech) and copy the pooled connection string.
2. Import this repo in Vercel and add the variables above.
3. Deploy. Tables are created on first use, or run `npm run db:migrate` with `DATABASE_URL` set.
4. Verify a sending domain in Resend before setting `EMAIL_FROM`.

## Decisions

1. **Quality tiers are calculated, not chosen.** Each task has a minimum score on a public benchmark, and code applies it to every model. I gave up nuance: a good model with no published score is "unproven" and never recommended. In return every recommendation can be checked, and nobody can quietly favour a model.
2. **Automatic caching isn't a saving.** OpenAI, Google, DeepSeek and Groq already discount repeated input. Counting it would make the numbers bigger and wrong, so for those users the caching lever usually reads $0.
3. **Changing vendor has to pay for itself.** A switch needs to save at least $25 a month and 10% of that workload's cost. The result is sometimes a slightly more expensive pick from the provider you already use, because a new contract and data review cost more than $9 a month.
4. **Routing isn't counted for "must stay frontier".** Sending easy requests to a small model would break what the user asked for. The report shows the figure and leaves it out of the total.
5. **Rate limits and the spend cap live in Postgres, not Redis.** It's slower than an in-memory counter, but it's one less service, and a single SQL statement can check and reserve budget atomically, so parallel requests can't overspend.

## Documentation

| Engineering | Product |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | [GTM.md](GTM.md) |
| [TESTS.md](TESTS.md) | [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | [METRICS.md](METRICS.md) |
| [MODEL_TIERS.md](MODEL_TIERS.md) | [LANDING_COPY.md](LANDING_COPY.md) |
| [PROMPTS.md](PROMPTS.md) | [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) |
| [BUILD_LOG.md](BUILD_LOG.md) | [RETRO.md](RETRO.md) |
