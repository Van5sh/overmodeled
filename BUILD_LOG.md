# Build log

## Day 1 — 2026-12-20
**Hours worked:** TODO (Vansh)
**Shipped today:** First working version, built with Claude Code: price and benchmark catalogue for six providers, cost engine, plain-English intake, report pages with share images, lead capture, rate limits and spend cap, tests and CI. Not deployed yet.
**Learned:** OpenAI, Google, DeepSeek and Groq cache repeated input automatically, so "turn on caching" isn't a saving for most people. OpenAI shuts down GPT-4o and GPT-4.1 on 14 January 2027. Groq no longer publishes prices for Llama, so the open-weight models are gpt-oss and Qwen.
**Stuck on:** No hosting login, database or API keys on this machine, so the app isn't live and the intake prompt has only run against mocked responses. Arena's leaderboard couldn't be read by script, so chat tiers use AA-Briefcase instead.
**Tomorrow:** Deploy, run the intake eval on the real API, and book the customer conversations.

**Assumptions made today:** "A nightly job that tags 200k tickets" means 200k per night. One chat is about four API calls. Committed capacity is 20% off the spend that remains after every other saving. DeepSeek is priced at its peak rate.
