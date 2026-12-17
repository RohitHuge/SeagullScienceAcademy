import fs from "node:fs";
const qs = JSON.parse(fs.readFileSync(new URL("./questions.json", import.meta.url), "utf8"));
const out = [];
for (const q of qs) {
  const t = Date.now();
  let reply, status;
  try {
    const r = await fetch("http://127.0.0.1:8788", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ message: q.message, history: [] }) });
    status = r.status; const j = await r.json(); reply = j.reply ?? JSON.stringify(j);
  } catch (e) { reply = "ERR " + e; }
  out.push({ id: q.id, category: q.category, question: q.message, status, latencyMs: Date.now() - t, reply });
  console.log(q.id, q.category, Date.now() - t + "ms");
  await new Promise((r) => setTimeout(r, 2000));
}
fs.writeFileSync(new URL("./results-phase2.json", import.meta.url), JSON.stringify(out, null, 2), "utf8");
