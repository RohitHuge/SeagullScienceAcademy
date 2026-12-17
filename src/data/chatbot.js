const WORKER_URL = import.meta.env.VITE_CHATBOT_WORKER_URL || "https://seagull-chatbot.seagullwebsite25.workers.dev";

const PHONE = "+91 9096705353";
const TIMEOUT_MS = 30000;
const MAX_HISTORY = 8;

const fallback = (text) => ({ role: "model", text, timestamp: new Date(), error: "NETWORK_ERROR" });

// messages: the widget's current conversation (before the new user message).
// Messages flagged `canned` (greeting) or `error` are never sent to the Worker.
export async function askBot(userMessage, messages = []) {
  const history = messages
    .filter((m) => (m.role === "user" || m.role === "model") && !m.canned && !m.error && typeof m.text === "string")
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, text: m.text }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage, history }),
      signal: controller.signal,
    });

    const body = await response.json().catch(() => null);

    if (body && typeof body.reply === "string" && body.reply.trim()) {
      return {
        role: "model",
        text: body.reply,
        timestamp: new Date(),
        error: typeof body.error === "string" ? body.error : undefined,
      };
    }

    return fallback(
      `Sorry, I couldn't get an answer right now. Please try again in a moment, or call us on ${PHONE}.`
    );
  } catch (err) {
    const timedOut = err && err.name === "AbortError";
    return fallback(
      timedOut
        ? `Sorry, that took too long. Please try again, or call us on ${PHONE}.`
        : `Sorry, I can't connect right now. Please check your internet connection and try again, or call us on ${PHONE}.`
    );
  } finally {
    clearTimeout(timer);
  }
}
