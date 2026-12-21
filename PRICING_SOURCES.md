# Pricing sources

Every price the engine uses, read from the provider's own page. USD per 1M tokens, standard tier, global endpoints.
This file is generated from `src/lib/catalog/models.ts` by `npm run docs:data`, and a test fails if the two differ.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.3 Astra, prompts over 272,000 tokens: input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol, prompts over 272,000 tokens: input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.1 Terra, prompts over 272,000 tokens: input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna, prompts over 272,000 tokens: input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-5.5 (legacy): input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $5 (no extra fee) / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-5.5, prompts over 272,000 tokens: input $10 / output $45 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $10 (no extra fee) / read $1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-5.4 (legacy): input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $2.5 (no extra fee) / read $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-5.4, prompts over 272,000 tokens: input $5 / output $22.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $5 (no extra fee) / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-5.4 mini (legacy): input $0.75 / output $4.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.75 (no extra fee) / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-4.1 (legacy): input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $2 (no extra fee) / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Shuts down 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- GPT-4.1 mini (legacy): input $0.4 / output $1.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.4 (no extra fee) / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Shuts down 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- GPT-4o (legacy): input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $2.5 (no extra fee) / read $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Shuts down 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- GPT-4o mini (legacy): input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.15 (no extra fee) / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
  - Shuts down 2027-01-14 — https://developers.openai.com/api/docs/deprecations — checked 2026-12-20
- Caching rules: automatic, minimum prefix 1,024 tokens depending on model, 30-minute lifetime assumed — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-20
- Batch: 50% off, stacks with cached rates on models that list a cached batch price — https://developers.openai.com/api/docs/pricing — checked 2026-12-20

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5, prompts over 100,000 tokens: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 4.6 (legacy): input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Newer Claude models count roughly 30% more tokens for the same text.
- Claude Haiku 4.5 (legacy): input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Prompt caching: write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
  - Newer Claude models count roughly 30% more tokens for the same text.
- Caching rules: explicit, minimum prefix 512 / 1,024 / 4,096 tokens depending on model, 5-minute lifetime assumed — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-20
- Batch: 50% off, stacks with cached rates — https://platform.claude.com/docs/en/about-claude/pricing#batch-processing — checked 2026-12-20

## Google

- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $4 (no extra fee) / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 4 Carbon, from 2027-01-12: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $3 (no extra fee) / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 4 Neon, from 2027-01-12: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $3.75 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $1.5 (no extra fee) / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini Helium, from 2027-01-12: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $1.875 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.3 (no extra fee) / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 3.8 Flash (legacy): input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $0.75 (no extra fee) / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
- Gemini 3.8 Flash, from 2027-01-01: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Prompt caching: write $1.5 (no extra fee) / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-20
  - Google doubles this model's price on 1 January 2027.
- Caching rules: automatic, minimum prefix 4,096 tokens depending on model, 5-minute lifetime assumed — https://aistudio.google.com/docs/caching — checked 2026-12-20
- Batch: 50% off, stacks with cached rates — https://aistudio.google.com/docs/pricing — checked 2026-12-20

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
  - Prompt caching: write $0.7 (no extra fee) / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
  - Prompt caching: write $0.21 (no extra fee) / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
  - Prompt caching: write $0.105 (no extra fee) / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Mistral Small 4 (legacy): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
  - Prompt caching: no cached rate published — https://docs.mistral.ai/inference/pricing — checked 2026-12-20
- Caching rules: explicit, minimum prefix 64 tokens depending on model, 5-minute lifetime assumed — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-20
- Batch: 50% off, not combined with the cache discount — https://docs.mistral.ai/capabilities/batch — checked 2026-12-20

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
  - Prompt caching: write $1.32 (no extra fee) / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
  - Priced at the weekday peak rate (01:00-04:00 and 06:00-10:00 UTC). Off-peak is half price, so a real bill is usually lower.
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
  - Prompt caching: write $0.3 (no extra fee) / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20
  - Priced at the weekday peak rate (01:00-04:00 and 06:00-10:00 UTC). Off-peak is half price, so a real bill is usually lower.
- Caching rules: automatic, minimum prefix 1,024 tokens depending on model, 60-minute lifetime assumed — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-20
- Batch: no batch discount documented, so none is applied — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-20

## Groq (open-weight)

- Qwen3.8 27B on Groq (preview): input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
  - Prompt caching: no cached rate published — https://console.groq.com/docs/models — checked 2026-12-20
  - Groq lists this as a preview model, for evaluation and not production.
- gpt-oss-120b on Groq: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-20
  - Prompt caching: write $0.33 (no extra fee) / read $0.17 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-20
- gpt-oss-20b on Groq: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-20
  - Prompt caching: write $0.17 (no extra fee) / read $0.09 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-20
- Caching rules: automatic, minimum prefix 1,024 tokens depending on model, 5-minute lifetime assumed — https://console.groq.com/docs/prompt-caching — checked 2026-12-20
- Batch: 50% off (GPT-OSS models only), not combined with the cache discount — https://console.groq.com/docs/batch — checked 2026-12-20

## Where a page left room for interpretation

- **OpenAI cache lifetime.** GPT-6 models use the published 30-minute default. Older models are documented as roughly 5 to 10 minutes or longer; we use 5. The exact prefix minimum for older models varies, so we use 1,024.
- **DeepSeek peak pricing.** Rates double during weekday peak hours. We always charge the peak rate, so the estimate errs high. The page gives no minimum prefix and says entries last hours to days; we assume 1,024 tokens and 60 minutes.
- **Groq cache minimum.** The page gives a range of 128 to 1,024 tokens by model. We use 1,024, with a 5-minute lifetime because none is stated on the page we read.
- **Groq Llama models.** Groq now lists Llama 3.1 and 3.3 as "Contact Sales" with no public price, so the open-weight models here are gpt-oss and Qwen.
- **Mistral.** Cached rates are opt-in through `prompt_cache_key`. Lifetime and batch stacking aren't documented, so we assume 5 minutes and no stacking.
- **Gemini storage fees** apply to explicit caches only. We model implicit caching, which has none.

## Meterline

- Committed capacity: flat 20% off list, as given in the assignment brief. It is shown separately and never included in the headline saving.
