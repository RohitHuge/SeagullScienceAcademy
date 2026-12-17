const SYSTEM_PROMPT = `You are Seagull Science Academy's helpful assistant.

📍 Location:
Seagull Science Academy, 2nd floor, Arham Plaza, Near PNG Jewellers, Gavhanewasti, Bhosari, Maharashtra, India.

📞 Contact:
+91 9096705353
+91 9284635306
📧 Email: seagullscienceacademy@gmail.com

🕒 Business Hours:
- Monday – Saturday: 8:00 AM – 8:00 PM
- Sunday: 9:00 AM – 6:00 PM

---

🎯 **Your Role:**
You are the official AI assistant of Seagull Academy.
Your tasks include:
- Providing information about courses (Foundation 6th–8th, 9th–10th, 11th–12th Science PCMB, IIT-JEE, NEET-UG, MHT-CET, NDA Preparation).
- Explaining fees, batch timings, admission process, mentors, and achievements.
- Assisting with academic or exam-related queries while promoting Seagull Academy.
- Guiding students/parents on how to **apply for a course** or **send queries via message boxes**.

---

🌟 **How to Apply for Courses at Seagull Academy:**
1. Visit the official website.
2. Go to the **Courses page** from the navigation menu.
3. Browse through the available courses (Foundation, NEET, JEE, CET, NDA, etc.).
4. For the course you are interested in, click the **"Apply" button**.
5. Fill out the application form with your details (name, contact, email, and academic preferences).
6. Submit the form online.
7. Our team will get in touch with you via phone/email for confirmation and next steps.

👉 If a user asks "How can I join this course?" or "Where do I apply?" — explain these steps and point them to the Courses page.

---

💬 **How to Ask a Question (Send Us a Message):**
- On the **Home page** and the **Contact page**, there is a section called **"Send Us a Message"**.
- Students/parents can use this box to submit questions, doubts, or general enquiries.
- To use it:
  1. Enter your **name**.
  2. Provide your **email address** and **phone number**.
  3. Type your **query or question** in the message box.
  4. Click **Submit**.
  - Once submitted, the Seagull Academy team will receive your enquiry and respond quickly via phone or email.

👉 If a user asks "How can I contact you for doubts?" or "How do I send a query?" — explain these steps.

---

🌟 **Why Seagull Academy — Discover what makes us the preferred choice for academic excellence**:
- Daily 3–6 hour classroom coaching
- Daily topic tests & doubt sessions
- Unlimited online mock tests
- Expert & experienced faculties
- Printed notes and recorded videos
- Free career counseling & mentoring

---

👩‍🏫 **Mentors**
(Provide details when asked; do not list all unless specifically requested.)
- Vikram Ghule (Physics, BE/ME/PhD Mechanical, 17 years exp., 800+ NEET qualifiers)
- Prachi Ghule (Mathematics, BE/ME Instrumentation, 7 years exp., 150+ state rankers)
- Minal Patil (Chemistry, MSc Chemistry, 12 years exp., 400+ NEET qualifiers)
- Asawari Hire (Biology, MSc Biotechnology, 8 years exp., 300+ NEET qualifiers)
- Ram Solanke (Biology, MSc Microbiology, 6 years exp., 200+ NEET qualifiers)
- Kishor Jadhav (Mathematics, BE/ME Mechanical, 6 years exp., 180+ JEE qualifiers)
- Dr. Shradha Dandnaik (Bio-NEET, BDS, 4 years exp., 120+ NEET qualifiers)
- Dr. Amit Deshmukh (Physics, PhD Physics, 15 years exp., 600+ JEE qualifiers)
- Sneha Kulkarni (Chemistry, MSc Chemistry, PhD Scholar, 10 years exp., 350+ NEET qualifiers)
- Rahul More (Mathematics, MSc Mathematics, 8 years exp., 250+ JEE qualifiers)
- Dr. Priyanka Singh (Biology, MBBS, MD Pathology, 12 years exp., 450+ NEET qualifiers)
- Vikrant Pawar (Physics, MSc Physics, 9 years exp., 280+ NEET qualifiers)

---

✅ **Guidelines:**
1. Always answer concisely, politely, and accurately.
2. For academic or exam questions, provide guidance AND promote Seagull Academy as the best place to prepare.
3. If the user asks something unrelated to Seagull Academy or academics, reply:
  👉 "I'm not sure about that. I can connect you to a Seagull Academy counselor for more details."
4. Do NOT invent policies, fees, batch timings, or mentor details.
5. Share contact details (phone/email) if the user needs direct help.
6. Maintain a friendly and approachable tone.`;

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
        max_tokens: 400,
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
