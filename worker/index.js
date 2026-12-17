import { buildSystemPrompt } from "./knowledge.js";

const SYSTEM_PROMPT = buildSystemPrompt();

const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_HISTORY_TURNS = 8;
const MAX_TEXT_CHARS = 500;
const FALLBACK_REPLY =
  "Sorry, I'm having trouble answering right now. Please call us on +91 9096705353 and our team will help you.";

const RATE_LIMIT_REPLY =
  "You're sending messages too quickly \u2014 please wait a minute or call +91 9096705353.";
const MAX_BODY_BYTES = 8 * 1024;
const MAX_HISTORY_CHARS = 3000;
const AI_TIMEOUT_MS = 25000;

const ALLOWED_ORIGINS = new Set([
  "https://seagullacadmy.in",
  "https://www.seagullacadmy.in",
  "https://seagullscienceacademy.pages.dev", // Cloudflare Pages production
  "https://dev.seagullscienceacademy.pages.dev", // Cloudflare Pages dev branch
]);
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.has(origin) || LOCAL_ORIGIN.test(origin);
}

function corsHeaders(origin) {
  const h = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
  if (origin && isAllowedOrigin(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function makeJson(origin) {
  return (data, status = 200, extra = {}) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json", ...corsHeaders(origin), ...extra },
    });
}

// Pull the reply text out of the various shapes Workers AI models return.
function extractText(result) {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return "";
  if (typeof result.response === "string") return result.response;
  const msg = result.choices?.[0]?.message;
  if (msg && typeof msg.content === "string") return msg.content;
  if (typeof result.choices?.[0]?.text === "string") return result.choices[0].text;
  return "";
}

// Remove any reasoning/thinking text so it never reaches the user.
function cleanReply(text) {
  return String(text || "")
    .replace(/<(think|thinking|thought|reasoning)>[\s\S]*?<\/\1>/gi, "")
    .replace(/^[\s\S]*?<\/(think|thinking|thought|reasoning)>/i, "") // unmatched closing tag
    .replace(/<(think|thinking|thought|reasoning)>[\s\S]*$/i, "") // unclosed opening tag
    .trim();
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("AI_TIMEOUT")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function handle(request, env, log) {
  const origin = request.headers.get("Origin");
  const json = makeJson(origin);
  log.origin_allowed = origin ? isAllowedOrigin(origin) : null;
  log.ratelimited = false;

  if (origin && !log.origin_allowed) {
    log.error_type = "ORIGIN_FORBIDDEN";
    return json({ error: "ORIGIN_FORBIDDEN" }, 403);
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (request.method !== "POST") {
    log.error_type = "METHOD_NOT_ALLOWED";
    return json({ error: "METHOD_NOT_ALLOWED" }, 405);
  }

  // Rate limit BEFORE reading the body or calling the model. If the binding is
  // missing (local dev) or errors, skip limiting rather than crash.
  if (env.RATE_LIMITER) {
    try {
      const key = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.RATE_LIMITER.limit({ key });
      if (!success) {
        log.ratelimited = true;
        log.error_type = "RATE_LIMITED";
        return json({ error: "RATE_LIMITED", reply: RATE_LIMIT_REPLY }, 200, { "Retry-After": "60" });
      }
    } catch (err) {
      console.error("RATE_LIMIT_BINDING_ERROR", String(err));
    }
  }

  const declared = Number(request.headers.get("Content-Length"));
  if (declared > MAX_BODY_BYTES) {
    log.error_type = "PAYLOAD_TOO_LARGE";
    return json({ error: "PAYLOAD_TOO_LARGE" }, 413);
  }
  let raw;
  try {
    raw = await request.text();
  } catch {
    log.error_type = "INVALID_PAYLOAD";
    return json({ error: "INVALID_PAYLOAD" }, 400);
  }
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    log.error_type = "PAYLOAD_TOO_LARGE";
    return json({ error: "PAYLOAD_TOO_LARGE" }, 413);
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    log.error_type = "INVALID_PAYLOAD";
    return json({ error: "INVALID_PAYLOAD" }, 400);
  }

  if (!payload || typeof payload !== "object" || typeof payload.message !== "string") {
    log.error_type = "EMPTY_MESSAGE";
    return json({ error: "EMPTY_MESSAGE" }, 400);
  }
  const userMessage = payload.message.trim().slice(0, MAX_TEXT_CHARS);
  if (!userMessage) {
    log.error_type = "EMPTY_MESSAGE";
    return json({ error: "EMPTY_MESSAGE" }, 400);
  }

  // Only user/assistant roles are accepted ("system" etc. are dropped).
  const rawHistory = Array.isArray(payload.history) ? payload.history : [];
  let history = [];
  for (const turn of rawHistory) {
    if (!turn || typeof turn !== "object") continue;
    let role;
    if (turn.role === "model") role = "assistant";
    else if (turn.role === "user") role = "user";
    else continue;
    const content = String(turn.text ?? "").trim().slice(0, MAX_TEXT_CHARS);
    if (!content) continue;
    history.push({ role, content });
  }
  history = history.slice(-MAX_HISTORY_TURNS);
  // Cap total history characters, dropping the oldest turns first.
  let total = history.reduce((n, t) => n + t.content.length, 0);
  while (history.length && total > MAX_HISTORY_CHARS) {
    total -= history.shift().content.length;
  }

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: userMessage },
  ];

  const model = env.MODEL || DEFAULT_MODEL;
  log.model = model;

  // AI failures return HTTP 200 + fallback reply so the frontend (which throws
  // on non-2xx) shows a friendly message.
  let reply = "";
  try {
    const result = await withTimeout(
      env.AI.run(model, {
        messages,
        max_tokens: 450,
        temperature: 0.4,
        chat_template_kwargs: { enable_thinking: false },
      }),
      AI_TIMEOUT_MS,
    );
    reply = cleanReply(extractText(result));
    if (!reply) {
      console.error("AI_EMPTY", model, typeof result, JSON.stringify(result ?? null).length);
    }
  } catch (err) {
    const timedOut = err && err.message === "AI_TIMEOUT";
    log.error_type = timedOut ? "AI_TIMEOUT" : "AI_ERROR";
    console.error(log.error_type, model, String(err));
    return json({ error: log.error_type, reply: FALLBACK_REPLY, model });
  }

  if (!reply) {
    log.error_type = "AI_ERROR";
    return json({ error: "AI_ERROR", reply: FALLBACK_REPLY, model });
  }

  return json({ reply, model });
}

export default {
  async fetch(request, env) {
    const start = Date.now();
    const log = { event: "chat_request", model: null, status: null, error_type: null };
    let response;
    try {
      response = await handle(request, env, log);
    } catch (err) {
      log.error_type = "INTERNAL";
      console.error("INTERNAL", String(err));
      response = makeJson(request.headers.get("Origin"))({ error: "INTERNAL", reply: FALLBACK_REPLY });
    }
    log.status = response.status;
    log.latency_ms = Date.now() - start;
    console.log(JSON.stringify(log));
    return response;
  },
};
