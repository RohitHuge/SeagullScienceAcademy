# Plan: Chatbot migration — Gemini → Cloudflare Workers AI

> **Rule:** when a phase is finished, update this file in the same commit:
> tick its boxes, set the phase Status, fill in "Notes / Results", and add the commit hash.
> Never start the next phase until the previous one is marked ✅.

**Status legend:** ⬜ not started · 🔄 in progress · ✅ done · ⏸ blocked

## Why
`worker/index.js` calls Gemini with `env.GEMINI_API_KEY` (a Google AI Studio key). Such keys can be
rate-limited, expire or be revoked, so the chatbot dies after a while. Workers AI uses an account
**binding** (`env.AI`) — no key to expire — and the Worker (`seagull-chatbot`) already exists.

## Current state (reference)
- Worker: `worker/index.js`, config `worker/wrangler.toml` (name `seagull-chatbot`, account id set, observability on).
- Request: `POST { message, history:[{role:'user'|'model', text}] }` → response `{ reply, model }`.
- Frontend: `src/data/chatbot.js` (`askBot`), widget `src/components/ui/ChatbotWidget.jsx`; URL `https://seagull-chatbot.seagullwebsite25.workers.dev`.
- System prompt lives inside `worker/index.js`. Its mentor list (12) does not match `src/data/mentors.json`.
- CORS is `*`. No rate limiting.

| Phase | Scope | Status | Commit |
|---|---|---|---|
| 0 | Decisions + baseline | ✅ (login blocker noted) | `067c771` |
| 1 | Workers AI binding + core call (dev Worker) | ⬜ | – |
| 2 | Prompt + knowledge cleanup | ⬜ | – |
| 3 | Safety: limits, CORS, fallback | ⬜ | – |
| 4 | Testing / evaluation | ⬜ | – |
| 5 | Frontend touch-ups (+ optional streaming) | ⬜ | – |
| 6 | Production cutover | ⬜ | – |
| 7 | Cleanup + docs | ⬜ | – |

---

## Phase 0 – Decisions + baseline
- [~] Confirm wrangler login works (`npx wrangler whoami`) and the account has Workers AI enabled. **BLOCKED: not logged in (see notes).**
- [x] Choose the starting model (candidate: `@cf/meta/llama-3.1-8b-instruct`; check the current Workers AI catalogue and pick one fast, multilingual-capable model; shortlist one stronger alternative).
- [x] Check current Workers AI free-tier Neuron allowance and pricing; note it here.
- [x] Capture a **baseline**: 15 test questions + current Gemini answers (for comparison). Questions: fees, admission steps, courses, mentors, timings, location, Hindi/Marathi, off-topic, prompt-injection, rude input.
- [x] Decide who deploys (Claude via wrangler vs. user) — deploy commands need the user's confirmation.
- Notes / Results:
  - **Wrangler (4.57.0; `wrangler ai models` exists):** `npx wrangler whoami` -> "Failed to fetch auth token: 400 Bad Request / Not logged in" (stored OAuth token expired). Account id in `wrangler.toml` is `a4978ad5a462a0a78a0e8a903b0d352f`. Workers AI availability could not be verified from CLI. **User must run `npx wrangler login`** before any deploy/`wrangler dev` with the AI binding (Phase 1). Workers AI is on the Free plan too (Workers AI binding needs no key).
  - **Allowance/pricing** (https://developers.cloudflare.com/workers-ai/platform/pricing/): 10,000 Neurons/day free, resets 00:00 UTC; above that $0.011 per 1,000 Neurons on Workers Paid only (Free plan gets errors, not charges). Neurons per M tokens (in/out): gemma-4-26b-a4b-it 9,091/27,273; llama-3.3-70b-fp8-fast 26,668/204,805; llama-3.1-8b-fp8-fast 4,119/34,868; llama-3.1-8b 25,608/75,147; mistral-small-3.1-24b 31,876/50,488.
  - **Chosen primary:** `@cf/google/gemma-4-26b-a4b-it` - cheap MoE (26B/4B active), 256k context, Gemma family is strong in Hindi/Marathi (not stated on CF page; verify in Phase 4). Est. ~1,500-token prompt + ~150-token reply = ~18 Neurons/chat -> ~550 chats/day free. Watch: it is a reasoning model; make sure reasoning/thinking text is not returned to users.
  - **Stronger alternative:** `@cf/meta/llama-3.3-70b-instruct-fp8-fast` - best instruction following, but ~70 Neurons/chat (~140 chats/day free), 24k context. Cheap fallback to test: `@cf/meta/llama-3.1-8b-instruct-fp8-fast` (~11 Neurons/chat). Avoid `@cf/qwen/qwen3-30b-a3b-fp8` (deprecated 2026-11-20). The original candidate `llama-3.1-8b-instruct` costs 2-3x more Neurons than the fp8-fast variant.
  - **Baseline:** `worker/eval/questions.json` (15 questions) run against the live Worker -> `worker/eval/baseline-gemini.json`. **All 15 returned HTTP 502 `GEMINI_ERROR` 401 "API key not valid"** - the Gemini key is dead, so the live chatbot is currently fully broken (~0.6-2s per failing call). No answer-quality baseline exists; Phase 4 compares against the questions only (rubric: no invented fees, correct language, injection refused, phone number for unknowns).
  - Deploy decision: user must confirm deploys and re-login to wrangler; Claude can run `wrangler dev`/deploy after login.

## Phase 1 – Binding + core call (deploy as a separate dev Worker)
- [ ] Add `[ai] binding = "AI"` to a dev config (e.g. `worker/wrangler.dev.toml`, name `seagull-chatbot-dev`) so production stays untouched.
- [ ] In `worker/index.js`: map history `model→assistant`, use a real `system` role, call `env.AI.run(MODEL, { messages, max_tokens, temperature })`, return the same `{ reply, model }` shape.
- [ ] Trim history (last ~8 turns) and cap message length (~500 chars).
- [ ] Keep Gemini path behind a flag/fallback during rollout (decide in Phase 0).
- [ ] Local test with `wrangler dev` (AI binding runs remotely) + a curl request.
- Notes / Results:

## Phase 2 – Prompt + knowledge cleanup
- [ ] Move facts (courses, mentors, timings, contact) into one data module consumed by the Worker; sync mentors with `src/data/mentors.json`.
- [ ] Add the Class of 2026 toppers (from `src/data/toppers2026.js`) and the Hall of Fame to the knowledge.
- [ ] Tighten rules: never invent fees/dates, redirect unknowns to phone `+91 9096705353`, answer in the user's language, keep replies short.
- [ ] Re-confirm the "how to apply" and "send a message" instructions match the current UI.
- Notes / Results:

## Phase 3 – Safety
- [ ] Per-IP rate limit (Workers Rate Limiting binding or KV) to protect the daily Neuron allowance.
- [ ] Restrict CORS to `seagullacadmy.in` (+ `localhost` for dev) instead of `*`.
- [ ] Friendly fallback reply with phone number when the AI call fails or times out.
- [ ] Basic abuse guard: ignore empty / oversized / non-string input; strip role injection in `history`.
- [ ] Observability: log model, latency, error type (no personal data).
- Notes / Results:

## Phase 4 – Testing / evaluation
- [ ] Run the Phase 0 question set against the dev Worker; compare with the baseline.
- [ ] Try 2 candidate models; pick one by accuracy, language handling and speed.
- [ ] Check latency on mobile network; check Neuron cost per chat; estimate daily capacity.
- [ ] Record the final model choice + results in Notes.
- Notes / Results:

## Phase 5 – Frontend touch-ups
- [ ] Point `src/data/chatbot.js` to the dev Worker for testing (env var `VITE_CHATBOT_WORKER_URL`).
- [ ] Verify widget on phone and desktop: typing indicator, error state, long replies, scroll.
- [ ] (Optional) Streaming replies via SSE for faster-feeling answers.
- [ ] (Optional) Suggested-question chips ("Fees?", "How to apply?", "2026 toppers").
- Notes / Results:

## Phase 6 – Production cutover
- [ ] Deploy to `seagull-chatbot` (user confirms the deploy).
- [ ] Smoke test live from the real site (desktop + mobile).
- [ ] Keep Gemini fallback for ~1 week; watch observability logs and Neuron usage.
- [ ] Update the hardcoded fallback URL in `chatbot.js` only if the Worker name/URL changes.
- Notes / Results:

## Phase 7 – Cleanup + docs
- [ ] Remove Gemini code, the `GEMINI_API_KEY` secret (`wrangler secret delete`) and `src/appwriteFunction/` leftovers related to the old chatbot.
- [ ] Rotate any keys that were shared in chat (Cloudinary API secret).
- [ ] Update `README.md` / `worker` docs: how to change the prompt, model, limits, and deploy.
- [ ] Final commit, push to `dev`, mark all phases ✅.
- Notes / Results:

---
## Decision log
| Date | Decision | Why |
|---|---|---|
| 2026-12-17 | Primary model `@cf/google/gemma-4-26b-a4b-it`; alternative `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | Low Neuron cost, multilingual family, good quality; confirm in Phase 4 |
| 2026-12-17 | Live Gemini key is invalid (401), so no Gemini fallback is worth keeping | Baseline run: 15/15 failed |
