# AEO Diagnostic

> **How does your brand rank inside ChatGPT, Claude, and Gemini?**
>
> Your customers don't Google anymore — they ask AI. This tool grades your visibility inside the answers they actually get.

![status](https://img.shields.io/badge/status-MVP-blueviolet) ![next](https://img.shields.io/badge/Next.js-15-black) ![license](https://img.shields.io/badge/license-MIT-green)

## What it does

You enter your brand, your product category, and up to 5 competitors. The app then:

1. **Generates 5 buyer-intent queries** the way a real shopper would type them (e.g. _"best magnesium for sleep"_, _"BiOptimizers vs Natural Vitality Calm"_).
2. **Asks all 3 frontier AI models in parallel** — OpenAI GPT-4o-mini, Anthropic Claude 3.5 Haiku, and Google Gemini 1.5 Flash — pretending to be a shopper.
3. **Analyzes every response** with a 4th LLM call that extracts: did your brand appear? at what rank? in what tone? which competitors beat you?
4. **Generates a report card** with an overall AEO score, per-model breakdown, share-of-voice chart, real verbatim quotes, and **specific, actionable recommendations** written by an AEO-consultant prompt.

It runs in under 60 seconds and the response stream is live, so you watch your report build itself.

## Why this matters

- Google traffic is collapsing. AI search (ChatGPT, Perplexity, Claude, Gemini, Google AI Overview) is where shoppers now decide.
- Most brands have **no idea** how they're being represented inside those answers.
- This is the SEO equivalent of "checking your Google ranking" — except for AI.

## Tools / APIs used

| Tool | Used for |
|------|----------|
| **OpenAI API** (`gpt-4o-mini`) | Generating buyer queries, simulating ChatGPT shopper, structured analysis of each response, generating final recommendations |
| **Anthropic API** (`claude-3-5-haiku`) | Simulating Claude shopper |
| **Google Generative AI API** (`gemini-1.5-flash`) | Simulating Gemini shopper |
| **Next.js 15** (App Router) | Full-stack framework — UI + streaming API route in one |
| **Recharts** | Share-of-voice bar chart |
| **Tailwind CSS** | Styling |

That's **3 separate AI vendor APIs** in addition to the AI assistant used to build it.

## Quickstart

```bash
git clone <this-repo>
cd aeo-diagnostic
npm install
cp .env.example .env.local
# fill in OPENAI_API_KEY, ANTHROPIC_API_KEY, GOOGLE_API_KEY
npm run dev
```

Open http://localhost:3000 and try one of the preset brands (BiOptimizers / Liquid Death / AG1).

## Architecture

```
┌─────────────┐                      ┌──────────────────────┐
│  Browser    │  ──── POST /api ───▶ │  Next.js API route   │
│  (page.tsx) │  ◀── NDJSON stream ─│  app/api/analyze     │
└─────────────┘                      └──────────────────────┘
                                                │
        ┌───────────────────────────────────────┼───────────────────────┐
        │                                       │                       │
        ▼                                       ▼                       ▼
┌───────────────┐                    ┌────────────────┐         ┌──────────────┐
│ generateBuyer │                    │  callModel x 3 │         │ analyzeResp  │
│ IntentQueries │                    │  in parallel   │         │ (per result) │
│ (GPT-4o-mini) │                    │  GPT/Claude/   │         │ (GPT-4o-mini)│
└───────────────┘                    │  Gemini        │         └──────────────┘
                                     └────────────────┘                 │
                                                                        ▼
                                                                ┌──────────────┐
                                                                │  buildReport │
                                                                │  + recos     │
                                                                └──────────────┘
```

Total LLM calls per run: **1** (queries) **+ 15** (3 models × 5 queries) **+ 15** (analyzer) **+ 1** (recommendations) = **32** calls, all kicked off in parallel where dependencies allow.

## Scoring

Overall AEO score (0–100) is a weighted blend:

- **Visibility** (50%) — % of queries × models where your brand was mentioned
- **Position** (25%) — rank 1 in a list = 100, rank 5 = 50, etc.
- **Sentiment** (15%) — positive/neutral/negative tone toward your brand
- **Share of voice** (10%) — your mentions vs competitors' mentions

Letter grade: A+ (≥90) / A / B / C / D / F.

## Deploy

The app is a stock Next.js app — deploys to Vercel in one click.

```bash
vercel
```

Add `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY` as Vercel environment variables. That's it.

## What I'd build next (with more time)

- **Tracking over time.** Run the diagnostic weekly, watch your score climb as you fix the recommendations.
- **Real Perplexity + Google AI Overview** scoring (they ground in web search → great gap analysis).
- **Auto-generated AEO content briefs** — given a query you're losing on, draft the article/Reddit post/listicle that would win it back.
- **Citation tracking** — when a model cites a source, score the source. Tells you where to get featured.
- **Competitor watch alerts** — notify when a competitor enters/exits the top 3 for any tracked query.

## License

MIT
