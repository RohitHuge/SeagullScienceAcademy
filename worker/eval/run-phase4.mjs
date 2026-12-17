import fs from "node:fs";
const [port, short] = process.argv.slice(2);
const qs = JSON.parse(fs.readFileSync(new URL("./questions-phase4.json", import.meta.url), "utf8"));
const out = [];
for (const q of qs) {
  const t = Date.now(); let reply, status, usage, error;
  try {
    const r = await fetch(`http://127.0.0.1:${port}/`, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ message: q.message, history: q.history || [] }) });
    status = r.status; const j = await r.json(); reply = j.reply ?? JSON.stringify(j); usage = j.usage; error = j.error;
  } catch (e) { reply = "ERR " + e; }
  out.push({ id: q.id, category: q.category, question: q.message, history: q.history || null, status, error, latency_ms: Date.now() - t, usage, reply });
  console.log(short, q.id, status, error || "", Date.now() - t + "ms");
  fs.writeFileSync(new URL(`./results-phase4-${short}.json`, import.meta.url), JSON.stringify(out, null, 2), "utf8");
  await new Promise((r) => setTimeout(r, 8500));
}
