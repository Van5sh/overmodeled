# Tests

57 automated tests. They need no network, database or API key. Three of them check generated documents and are skipped when those files aren't in the repository.

```bash
npm install
npm test                                  # everything
npx vitest run tests/engine.test.ts       # one file
```

| File | Covers | Tests |
|---|---|---|
| `tests/engine.test.ts` | Cost engine | 24 |
| `tests/intake-schema.test.ts` | Validating LLM output | 12 |
| `tests/intake-call.test.ts` | The LLM call, with the API mocked | 7 |
| `tests/server.test.ts` | Spend cap, rate limits, storage and privacy, on a real embedded Postgres | 9 |
| `tests/docs.test.ts` | Docs match the code | 5 |

The proof that levers aren't double-counted is in bold below.

## tests/engine.test.ts

- current cost: multiplies volume by published per-token prices
- current cost: uses the long-context rate card above the provider's threshold
- current cost: switches to an announced price on the day it takes effect
- **levers are not double-counted: lever savings add up to exactly the gap between current and optimised cost**
- **levers are not double-counted: prices caching on the replacement model, not on the model being replaced**
- **levers are not double-counted: saves less in total than the levers would if you naively added them**
- levers are not double-counted: keeps committed capacity out of the headline and applies it to what is left
- model choice: never recommends a model below the frontier bar
- model choice: never recommends a model below the good_enough bar
- model choice: never recommends a model below the cheapest bar
- model choice: only recommends providers the user allowed
- model choice: stays with the current provider when another vendor is only slightly cheaper
- model choice: warns when the current model is about to be shut down
- model choice: never recommends legacy or preview models
- caching: does not claim savings the provider already gives automatically
- caching: saves nothing when the prefix is shorter than the provider minimum
- caching: gives low-traffic workloads a low hit rate
- batch and routing: halves only the share of traffic that can wait
- batch and routing: does not stack batch and cache discounts where the provider doesn't
- batch and routing: offers routing on frontier lines without counting it
- batch and routing: counts routing when it is worth running on an accepted quality level
- honesty: reports a small verdict instead of inventing savings for an efficient setup
- honesty: shows what is left of the saving if frontier work has to stay frontier
- honesty: never reports a negative saving

## tests/intake-schema.test.ts

- parseIntake: accepts valid output and produces a line the form can use
- parseIntake: rejects text that is not JSON
- parseIntake: rejects truncated JSON
- parseIntake: rejects a model that is not in the catalogue
- parseIntake: rejects a negative volume
- parseIntake: rejects a percentage above 100
- parseIntake: rejects a number sent as a string
- parseIntake: rejects a missing field
- parseIntake: separates 'not a workload' from bad output
- parseIntake: overrules the model when it claims a number the user never wrote
- numbersIn: expands suffixes and separators
- intakeUserMessage: stops a description from closing its own tag

## tests/intake-call.test.ts

- extractWorkload: returns lines and charges only the tokens used
- extractWorkload: is off, without calling the API, when there is no key
- extractWorkload: refuses to call the API once the daily budget is gone
- extractWorkload: reports a timeout and keeps the reservation, since the call may still be billed
- extractWorkload: reports malformed output as invalid
- extractWorkload: reports output cut off by the token limit as invalid
- extractWorkload: reports a refusal as invalid

## tests/server.test.ts

- daily spend cap: never lets parallel reservations exceed the cap
- daily spend cap: frees the unused part of a reservation
- daily spend cap: cannot be configured above $5 a day
- rate limiting: blocks after the limit, per address, and resets in the next window
- rate limiting: stores no readable IP address
- reports and leads: round-trips a report and keeps contact details out of the public version
- reports and leads: ignores a repeated lead, so one form can't send the same person two emails
- reports and leads: returns null for ids that could not exist
- reports and leads: links the email to the report

## tests/docs.test.ts

- data docs match the code: PRICING_SOURCES.md lists exactly the prices the engine uses
- data docs match the code: MODEL_TIERS.md lists exactly the tiers the engine uses
- data docs match the code: PROMPTS.md contains the prompt that is sent
- catalogue: covers six providers, and every benchmark row belongs to a model
- catalogue: never prices a cache read above plain input

## Not covered by automated tests

- The intake prompt on the real API. Run `npm run eval:intake` with a key.
- The browser flow. It was checked by hand-run scripts in Chrome, not in CI.
- Sending real email through Resend.
