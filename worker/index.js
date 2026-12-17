import { buildSystemPrompt } from "./knowledge.js";

const SYSTEM_PROMPT = buildSystemPrompt();

const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_HISTORY_TURNS = 8;
const MAX_TEXT_CHARS = 500;
const FALLBACK_REPLY =
  "Sorry, I'm having trouble answering right now. Please call us on +91 9096705353 and our team will help you.";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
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

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "POST") {
      return json({ error: "METHOD_NOT_ALLOWED" }, 405);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "INVALID_PAYLOAD" }, 400);
    }

    if (!payload || typeof payload !== "object" || typeof payload.message !== "string") {
      return json({ error: "EMPTY_MESSAGE" }, 400);
    }
    const userMessage = payload.message.trim().slice(0, MAX_TEXT_CHARS);
    if (!userMessage) {
      return json({ error: "EMPTY_MESSAGE" }, 400);
    }

    const rawHistory = Array.isArray(payload.history) ? payload.history : [];
    const history = [];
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

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.slice(-MAX_HISTORY_TURNS),
      { role: "user", content: userMessage },
    ];

    const model = env.MODEL || DEFAULT_MODEL;

    // Note: AI failures return HTTP 200 + fallback reply so the current frontend
    // (which throws on non-2xx) shows a friendly message, not a raw error.
    let reply = "";
    let rawResult;
    try {
      const result = await env.AI.run(model, {
        messages,
        max_tokens: 300,
        temperature: 0.4,
        chat_template_kwargs: { enable_thinking: false },
      });
      rawResult = result;
      reply = cleanReply(extractText(result));
    } catch (err) {
      console.error("AI_ERROR", model, String(err));
      return json({ error: "AI_ERROR", reply: FALLBACK_REPLY, model });
    }

    if (!reply) {
      console.error("AI_EMPTY", model, JSON.stringify(rawResult).slice(0, 300));
      return json({ error: "AI_ERROR", reply: FALLBACK_REPLY, model });
    }

    return json({ reply, model });
  },
};
