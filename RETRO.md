# Retro

> **NOT WRITTEN YET. TODO (Vansh).** These answers have to be yours, 150 to 400 words each. Under each question are facts from the first day's work that may help. Replace them with your own account.

## 1. The hardest bug

Notes: nothing from day 1 counts as a hard bug. Use one you hit yourself, most likely while deploying or testing the intake on the real API.

## 2. A decision reversed

Notes: the first version of the engine always recommended the cheapest acceptable model. On a sample workload it moved a GPT-4o user to a new vendor to save about $2 a month over GPT-6 Luna, and suggested a router to save $6. The rule became: any change of model or vendor must save at least $25 a month and 10% of that workload's cost. See `choosePlan` in `src/lib/engine/optimise.ts`.

## 3. How the intake prompt evolved

Notes: run `npm run eval:intake` and keep the output. Show one input that broke and what you changed. The prompt hadn't been run on the real API when this was written.

## 4. How I used AI coding tools

Notes to include: Claude Code (Claude Opus 5.5) wrote the first version of the code, tests and most documents on day 1, from the brief, in one session. It read prices and benchmark scores from the providers' and Artificial Analysis pages and checked them against the raw page text. It did not write customer conversations or these answers. Add what you reviewed, changed and didn't trust, and one time it was wrong and you caught it.

## 5. Self-rating

| | Score (1–10) | Why, in one sentence |
|---|---|---|
| Discipline | | |
| Code quality | | |
| Design sense | | |
| Problem-solving | | |
| Product thinking | | |
