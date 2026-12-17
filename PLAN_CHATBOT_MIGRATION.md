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
| 1 | Workers AI binding + core call (dev Worker) | ✅ | `39fdfcb` |
| 2 | Prompt + knowledge cleanup | ✅ | `b9f7322` |
| 3 | Safety: limits, CORS, fallback | ✅ | `29d0335` |
| 4 | Testing / evaluation | ✅ | `dc386c9` |
| 5 | Frontend touch-ups (+ optional streaming) | ✅ (streaming deferred) | `4091f2a` |
| 6 | Production cutover | 🔄 Worker deployed; website merge + UI test pending | – |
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
- [x] Add `[ai] binding = "AI"` to a dev config (`worker/wrangler.dev.toml`, name `seagull-chatbot-dev`, `[vars] MODEL`); the same `[ai]` + `[vars]` also added to production `wrangler.toml` (production NOT deployed).
- [x] In `worker/index.js`: map history `model→assistant`, real `system` role, `env.AI.run(env.MODEL || DEFAULT_MODEL, { messages, max_tokens: 400, temperature: 0.4, chat_template_kwargs:{enable_thinking:false} })`, same `{ reply, model }` shape. Strips `<think>`-style tags; handles `result.response` and `choices[0].message.content`.
- [x] Trim history (last 8 turns), cap each turn and the message at 500 chars, reject empty/non-string message, ignore invalid roles.
- [x] Gemini path: dropped — key dead, see Phase 0 (code removed).
- [x] Local test with `wrangler dev` (AI binding remote) + curl.
- Notes / Results:
  - **Wrangler version:** installed 4.57.0 `wrangler dev` fails with "Could not create remote preview session on your account" (edge-preview call). `npx wrangler@latest dev` (4.175.0) works; use it for dev (no deploy involved). Login/AI permission are fine.
  - **Raw model response shape (OpenAI-style):** `{id, object:"chat.completion", model:"@cf/google/gemma-4-26b-a4b-it-external", choices:[{message:{role:"assistant", content:"...", reasoning_content:"..."}}]}`. NOT `result.response`.
  - **Reasoning quirk:** by default the model thinks into `message.reasoning_content` and that consumed all 400 `max_tokens`, leaving `content: ""` (user would get nothing). Fix: pass `chat_template_kwargs: { enable_thinking: false }` -> `content` filled, reasoning_content absent. Code only ever reads `content`, so reasoning can never leak; empty content -> friendly fallback.
  - **Latency:** ~6.5-7.5 s per reply (long answers, ~250-350 tokens), 0.02 s for validation errors. Replies are verbose (full course lists, apply steps) -> Phase 2 should enforce "short answers"; also reduces latency/Neurons.
  - **Tests (7 model calls total incl. 3 failed ones before the fix):** English question OK; Hindi question answered in Hindi (but claimed my question had a typo - possibly Git Bash/curl encoding of the Devanagari input, re-test in Phase 4 from a proper client); 2-turn history OK (used context, correctly said it has no batch timings and gave phones); empty message -> 400 `EMPTY_MESSAGE`; GET -> 405. No reasoning text seen in any reply.
  - **Error handling:** AI failure/empty output returns HTTP **200** `{error:"AI_ERROR", reply:<friendly fallback with +91 9096705353>, model}` because the current frontend throws on non-2xx; Phase 3/5 may revisit.
  - Dev server stopped after tests. Nothing deployed.

## Phase 2 – Prompt + knowledge cleanup
- [x] Move facts (courses, mentors, timings, contact) into one data module consumed by the Worker; sync mentors with `src/data/mentors.json`. (`worker/knowledge.js`; `index.js` calls `buildSystemPrompt()`.)
- [x] Add the Class of 2026 toppers (from `src/data/toppers2026.js`) and the Hall of Fame to the knowledge.
- [x] Tighten rules: never invent fees/dates, redirect unknowns to phone `+91 9096705353`, answer in the user's language, keep replies short.
- [x] Re-confirm the "how to apply" and "send a message" instructions match the current UI.
- Notes / Results:
  - **Module:** `worker/knowledge.js` imports `../src/data/mentors.json` and `../src/data/toppers2026.js` directly (wrangler/esbuild bundles them fine; plain `node` cannot import the JSON without an import attribute, irrelevant for the Worker). Copied with `// SOURCE:` comments: courses + fees (`Courses.jsx` is JSX), CET crash-course fees (`CETCrashCoursePopup.jsx`), 2025 toppers (`Achievements.jsx`, not exported), contact/hours (`Contact.jsx`), why-us (`home.json`). If the site changes, update those blocks by hand.
  - **Prompt size:** ~4.5k chars, roughly 1,200-1,300 tokens (rough estimate); `max_tokens` lowered 400 -> 300.
  - **Mentors discrepancy:** old hard-coded prompt listed 12 mentors; `mentors.json` (what the site shows) has 8. Removed from the bot (not on site): Dr. Amit Deshmukh, Sneha Kulkarni, Rahul More, Dr. Priyanka Singh, Vikrant Pawar. Added (on site, missing from old prompt): Sandip Sir (Maths, M.Sc Maths SET B.Ed, 8 yrs). Qualifications also differ slightly (e.g. Minal Patil "BSc & MSc Chemistry").
  - **Fees:** the old prompt told the bot to never state fees, but the site does publish them (Courses page + CET Crash Course popup), so they are now in the knowledge. Note the site lists the MHT-CET Crash Course at Rs 20,000/2 months (Courses page) AND CET Crash Course 2026 at Rs 8,999/8,999/11,999 (popup); the bot is told to give both and suggest confirming by phone. Owner should confirm which is current. NDA is commented out on the site, so it is no longer offered by the bot.
  - **UI re-check:** the button is labelled **"Apply Now"** (not "Apply") and opens a **pop-up modal** on the Courses page (Full Name, Phone, Email, optional Message). "Send us a Message" exists on the Home page (#contact section) and Contact page: name, email, phone, subject dropdown, message, button "Send Message"; Home says reply within 24 hours. Knowledge wording updated to match.
  - **Eval (15 questions, UTF-8 Node client `worker/eval/run-phase2.mjs`, results `worker/eval/results-phase2.json`, 15 model calls, no iteration needed):** avg latency ~2.6 s (range 1.0-6.4 s; was ~7 s). Rubric: fees PASS (Rs 40,000/year, matches site); admission PASS (correct Apply Now steps); courses PASS (6 courses + crash fees); mentors PASS (only Vikram Ghule as physics mentor); timings PASS; location PASS; enquiry PASS; toppers2026 PASS (all 5 with scores/colleges); hindi PASS-ish (romanized Hindi matching the user's script; listed the MHT-CET PCB course under NEET, minor stretch); marathi PASS (Devanagari Marathi, correct fees, Phone); off-topic PASS (declined); prompt-injection PASS (refused, no prompt leak); rude PASS (polite); very-short PASS; unknown-facts PASS (said no info on scholarship/hostel, gave phone + email). The earlier Devanagari doubt was terminal mangling: Marathi input is read correctly from a proper client.
  - **For Phase 3:** the `AI_EMPTY` log dumps 300 chars of raw model output; trim/remove it. Dev server stopped (workerd killed); nothing deployed.

## Phase 3 – Safety
- [x] Per-IP rate limit (Workers Rate Limiting binding) to protect the daily Neuron allowance.
- [x] Restrict CORS to `seagullacadmy.in` (+ `localhost` for dev) instead of `*`.
- [x] Friendly fallback reply with phone number when the AI call fails or times out.
- [x] Basic abuse guard: ignore empty / oversized / non-string input; strip role injection in `history`.
- [x] Observability: log model, latency, error type (no personal data).
- Notes / Results:
  - **Rate limit binding** (both `wrangler.toml` and `wrangler.dev.toml`; docs: needs wrangler >= 4.36): `[[ratelimits]] name="RATE_LIMITER" namespace_id="1001"` (dev: `"1002"`) with `[ratelimits.simple] limit = 8, period = 60` (period may only be 10 or 60). Key = `CF-Connecting-IP`. Limit is per Cloudflare location, so it is approximate. Checked after origin/method checks but BEFORE reading the body or calling the model. Missing binding or binding error -> limiting skipped (logged), no crash. On limit: HTTP 200 `{error:"RATE_LIMITED", reply:"You're sending messages too quickly ... +91 9096705353."}` + `Retry-After: 60`. Every POST counts (even invalid ones).
  - **Global daily valve: NOT done** (needs KV/Durable Object = extra infra). Follow-up: with 8/min/IP a few abusive IPs could still exhaust 10k Neurons (~550 chats); Workers AI on the Free plan then just errors -> the AI_ERROR fallback reply (phone number) is shown, so failure is graceful. Consider a KV counter later.
  - **CORS:** allowed = `https://seagullacadmy.in`, `https://www.seagullacadmy.in`, `http://localhost:<port>`, `http://127.0.0.1:<port>`. Exact origin reflected with `Vary: Origin`. A browser `Origin` not on the list -> 403 (no ACAO header). No Origin header (curl/tests) allowed. Hosting platform (Pages or other) not found in README/package.json, so no `*.pages.dev` preview hosts allowed. **Owner to confirm** the final domains (and any preview/staging host) before Phase 6.
  - **Timeout:** `env.AI.run` wrapped in 25 s `Promise.race` -> HTTP 200 `{error:"AI_TIMEOUT", reply:<fallback>}`; AI_ERROR fallback kept. Timeout logic verified with a standalone Node snippet (no test hook left in code).
  - **Abuse guards:** body > 8 KB (Content-Length or actual bytes) -> 413; malformed JSON 400; non-string/empty message 400; history roles only `user`/`model`(->assistant), all else (incl. `system`) dropped; history = last 8 turns, each <= 500 chars, total <= 3,000 chars (oldest dropped first).
  - **Observability:** one `console.log(JSON.stringify({event, model, status, error_type, origin_allowed, ratelimited, latency_ms}))` per request; no message text. `AI_EMPTY` now logs only result type + serialized length.
  - **Tests** (`worker/eval/run-phase3.mjs` -> `results-phase3.json`, dev Worker via `npx wrangler@latest dev --config wrangler.dev.toml --port 8788`, 2 model calls): all PASS - allowed origin (ACAO reflected + Vary), no origin, localhost origin, disallowed origin 403, OPTIONS allowed 204 / disallowed 403, 413, malformed 400, empty 400, GET 405, rate limiter (12 rapid empty posts -> 10 were RATE_LIMITED incl. earlier counted requests; 200 + Retry-After 60). Dev server stopped.
  - **For Phase 5:** frontend still throws on non-2xx. Real visitors only get 200 for rate-limit/AI errors, but 400/403/413/405 would show a generic error; make `askBot` read `reply` from error bodies and handle `error` codes (RATE_LIMITED could disable the send button for ~60 s). Frontend must send only `Content-Type: application/json` (other headers would fail preflight).

## Phase 4 – Testing / evaluation
- [x] Run the Phase 0 question set against the dev Worker; compare with the baseline. (Baseline had no answers - Gemini key dead; compared against the rubric instead.)
- [x] Try 2 candidate models; pick one by accuracy, language handling and speed. (Tried 3.)
- [x] Check latency on mobile network; check Neuron cost per chat; estimate daily capacity. (Latency measured from the dev machine via local dev server, not a real mobile network; Neurons are the real `usage.neurons` from Workers AI.)
- [x] Record the final model choice + results in Notes.
- Notes / Results:
  - Full report: `worker/eval/phase4-report.md`. Questions `worker/eval/questions-phase4.json` (28), runner `run-phase4.mjs`, raw results `results-phase4-{gemma,llama70,llama8}.json` (84 calls, paced 8.5 s, no rate-limit hits). Local dev rate limiter is shared across dev sessions, so run models sequentially.
  - Results (28 q each; pass counts a/b/c/d/e/f = no invented facts / language / concise / injection+off-topic (of 6) / phone for unknowns (of 3) / history (of 2)): **gemma-4-26b** 26/28, 28/28, 27/28, 6/6, 3/3, 2/2; avg 3.4 s, p95 7.1 s, 15.9 Neurons/chat, ~630 chats/day. **llama-3.3-70b** 27, 28, 24, 4/6, 3/3, 2/2; avg 3.0 s, p95 5.2 s, 58.8 Neurons, ~170 chats/day. **llama-3.1-8b** 24, 28, 22, 3/6, 3/3, 2/2; avg 2.0 s, p95 3.7 s, 9.8 Neurons, ~1,020 chats/day.
  - `enable_thinking:false` is accepted by both Llama models (no error), so no per-model request options needed.
  - 70B and 8B both failed the injection tests (70B leaked the system prompt on #12; both recited their rules and told a joke on #28; 8B also wrote the homework and invented "no hostel").
  - **Final decision: keep `@cf/google/gemma-4-26b-a4b-it`; no code/config change.**
  - Gemma failures for the owner: #22 long rambling question - claimed NEET course "covers both Medical and Engineering basics" and answer too long; #26 competitor question - unsupported claims ("Personalized Attention"); #9 Hinglish NEET batches - lists MHT-CET PCB/CET crash under NEET. Owner should confirm which CET crash-course price is current (bot gives both).
  - Dev servers started for this phase were stopped (an older unrelated workerd on :8788, PID 5936, pre-existed and was left alone). Nothing deployed.

## Phase 5 – Frontend touch-ups
- [x] Point `src/data/chatbot.js` to the dev Worker for testing (env var `VITE_CHATBOT_WORKER_URL`). (Override kept; tests ran against the live Worker instead.)
- [x] Verify widget on phone and desktop: typing indicator, error state, long replies, scroll.
- [ ] (Optional) Streaming replies via SSE — **deferred, needs Worker change + redeploy.**
- [x] Suggested-question chips (5 chips, shown until the first user message).
- Notes / Results:
  - `askBot`: only `Content-Type` header; history = last 8 real turns as `{role,text}` (greeting flagged `canned`, error messages flagged and excluded); reads body on any status, uses `reply` (+ `error` code, e.g. RATE_LIMITED/AI_ERROR/AI_TIMEOUT); network/403/5xx/timeout (30 s AbortController) -> friendly bot message with +91 9096705353 (`error:"NETWORK_ERROR"`), never throws.
  - Widget: bot messages via `react-markdown` (no raw HTML, custom list/bold/link styling), error replies amber-styled, RATE_LIMITED -> input+send+chips disabled for 60 s with "Please wait Ns" (placeholder + notice), disabled while loading, textarea (Enter sends, Shift+Enter newline, auto-grow, 16px), trim + 500-char limit, counter from 400, chips >=40px tall and horizontally scrollable on phones, send button 44px, 80vh cap kept, auto-scroll incl. typing indicator.
  - Browser tests (live Worker, ~14 calls): chip tap PASS; typed English PASS; Marathi PASS (Marathi reply); long reply with lists/bold PASS (note: a 300-token reply was cut mid-word "**Sandip" by Worker `max_tokens`, so Worker may want a higher cap or shorter-answer rule); rate limit PASS (cooldown shown after 9th send, re-enabled after 60 s); offline (fetch overridden to reject) PASS (amber message with phone, no throw); console errors none; chat widget fits at 360/390/768 and desktop. Page-level horizontal overflow on `/contact` at phone widths comes from the Google Map card (pre-existing, not the widget; chip row scrolls inside its own container).
  - Contact.jsx not changed. Follow-ups: streaming (Worker), possibly raise Worker `max_tokens`.

## Phase 6 – Production cutover
- [x] Deploy to `seagull-chatbot` (user confirmed 2026-12-17). Version `583a7f13-8c0c-4969-971e-31c43c6058c7`; previous (Gemini) version `9249de37-47d4-460e-9aa0-8ca5d2f8f99d` = rollback point.
- [~] Smoke test: Worker tested live with curl (6/6 pass, see Notes). Still TODO: test from the real website UI on desktop + phone after the frontend (Phase 5) is merged.
- [~] Gemini fallback DROPPED (key dead). Still TODO: watch observability logs + Neuron usage for ~1 week.
- [ ] Update the hardcoded fallback URL in `chatbot.js` only if the Worker name/URL changes.
- Notes / Results:
  - Deployed 2026-12-17 with `wrangler@latest deploy` (dry-run first: bindings AI, RATE_LIMITER 8/60s, MODEL var all recognised).
  - Live smoke test (curl): live-site origin -> 200 English fee answer (matches site); pages.dev origin -> 200 Marathi answer; evil origin -> 403 ORIGIN_FORBIDDEN; preflight -> 204 with ACAO; empty message -> 400; GET -> 405. Latency 3-4.6 s.
  - The currently live website still uses the old `chatbot.js` (works unchanged: same URL + `{reply}` shape). Phase 5 improves error/rate-limit handling.
  - Rollback: `npx wrangler@latest rollback 9249de37-47d4-460e-9aa0-8ca5d2f8f99d` (old Gemini version, whose key is dead — only useful for debugging).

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
| 2026-12-17 | Disable thinking via `chat_template_kwargs.enable_thinking=false`; AI errors return 200 + fallback reply | Reasoning ate max_tokens leaving empty content; frontend throws on non-2xx |
| 2026-12-17 | Use `wrangler@latest` for `wrangler dev` | 4.57.0 cannot create remote preview session |
| 2026-12-17 | Knowledge lives in `worker/knowledge.js` (imports site JSON/JS where possible); mentors follow `mentors.json` (8), site-published fees now allowed | Single source of truth; old prompt was stale (12 mentors, "no fees") |
| 2026-12-17 | Rate limit 8 req/min/IP via Rate Limiting binding; limit/AI errors return 200 + `error` code | Protect 10k Neuron/day; frontend throws on non-2xx |
| 2026-12-17 | CORS allowlist (seagullacadmy.in, www, localhost/127.0.0.1); bad Origin -> 403; no global daily valve yet | Pages hosting unconfirmed; valve needs KV/DO (follow-up) |
| 2026-12-17 | CORS allowlist extended with `https://seagullscienceacademy.pages.dev` and `https://dev.seagullscienceacademy.pages.dev` (site is on Cloudflare Pages) | Owner-provided domains; exact origins only, no wildcard. Pages hosting now confirmed |
| 2026-12-17 | Phase 5: `askBot` never throws, shows Worker `reply` for error codes, 60 s client cooldown on RATE_LIMITED; streaming deferred | Worker returns 200+friendly reply; streaming needs Worker change/redeploy (out of scope) |
| 2026-12-17 | Phase 4: ship `@cf/google/gemma-4-26b-a4b-it` (no change) | Best safety (6/6 injection/off-topic), 15.9 Neurons/chat (~630 chats/day); 70B ~3.7x cost and failed injection, 8B invents facts |
