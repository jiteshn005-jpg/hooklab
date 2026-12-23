# HookLab

Paste a gaming clip description → get 5 ranked hooks/titles, hashtags and an
either/or engagement comment. Built for the **Build with Adaption** hack sprint
by Jitesh Kumar, from the real @Shortsrizz0700 Shorts pipeline (4 permission-verified
gaming commentary Shorts a day).

## How Adaption powers it
- **Invent a Dataset** generated a 1,200-row instruction (SFT) dataset
  (clip description → hook title | hashtags | engagement question), seeded by
  10 real examples from the @Shortsrizz0700 pipeline (`data/seed.jsonl`) and a
  written objective encoding what actually retained viewers (visible unexpected
  consequence in the first 2 seconds, "ONE cause → big consequence" titles).
  Cost was estimated first with `estimate=True` (120 credits) before launching.
- **AutoScientist** fine-tuned `google/gemma-3-4b-pt` on that dataset
  (1 iteration, best win rate 58.74%, checkpoint downloadable; SFT minimum is
  1,000 effective rows, DPO needs 12,000 pairs, so SFT-only).
- The web demo calls Adaption's Responses API when `ADAPTION_API_KEY` and
  `ADAPTION_MODEL_ID` (a hosted model or `stack:<slug>`) are set, prompted with
  the patterns the dataset surfaced. Without them it runs a local pattern
  engine encoding the same rules, so the demo never breaks. It does not claim
  to serve the fine-tuned checkpoint, which Adaption provides as a download.

## Run locally
```bash
cp .env.example .env   # optional: ADAPTION_API_KEY + hosted ADAPTION_MODEL_ID
npm start              # http://localhost:3000
```
No dependencies. Node >= 18.

## Deploy
Vercel: import this repo and deploy — no environment variables are required
(the local pattern engine runs by default). Optionally set `ADAPTION_API_KEY`
and a hosted `ADAPTION_MODEL_ID` to use Adaption's Responses API instead.
`vercel.json` is included. Render/Railway also work with start command
`npm start`.

## Data notes
Seed examples are Jitesh's own titles/hooks and aggregate outcomes only.
No streamer footage or private data.
