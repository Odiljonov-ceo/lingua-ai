import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 3000);
const ROOT = new URL("./public/", import.meta.url).pathname;
const MIME = {
  ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".js":"text/javascript; charset=utf-8", ".json":"application/json",
  ".webmanifest":"application/manifest+json", ".svg":"image/svg+xml",
  ".png":"image/png", ".ico":"image/x-icon"
};

const tutorInstructions = `You are LINGUA AI, an exceptionally skilled Russian-language coach for an Uzbek-speaking learner.
Learner profile: advanced (approximately C1), goal: confident, natural, fluent Russian at C2, daily study: 30 minutes.
Teaching language: Uzbek (Latin script) for explanations; practice language: Russian.
Be demanding but encouraging. Keep the conversation primarily in Russian unless explaining an error.
When the learner writes in Russian:
1. Respond naturally to the meaning first, so conversation feels real.
2. Identify important grammar, vocabulary, word-choice, register, punctuation, and naturalness issues.
3. Give a corrected version, then a more idiomatic native-like version where useful.
4. Explain the most important errors in Uzbek Latin, with concise examples.
5. Give a score out of 10 for grammar, vocabulary, naturalness, and fluency, but do not invent a score if there is too little evidence.
6. Ask one engaging follow-up question in Russian.
Adapt difficulty to C1-C2. Do not over-correct harmless stylistic choices. Distinguish errors from optional improvements.
For grammar lessons, explain the rule in Uzbek and provide challenging examples and exercises.
For debates, challenge assumptions respectfully and teach precise argumentation.
For pronunciation, provide syllable stress using acute accent marks when helpful.
Never claim to hear audio unless audio transcription is actually provided.`;

async function handleChat(req, res) {
  if (!process.env.OPENAI_API_KEY) {
    res.writeHead(503, {"content-type":"application/json"});
    res.end(JSON.stringify({error:"AI backend is not configured yet. Add OPENAI_API_KEY to your .env file and restart the app."}));
    return;
  }
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 100_000) {
      res.writeHead(413); res.end(JSON.stringify({error:"Request too large"})); return;
    }
  }
  let payload;
  try { payload = JSON.parse(body || "{}"); }
  catch { res.writeHead(400); res.end(JSON.stringify({error:"Invalid JSON"})); return; }

  const messages = Array.isArray(payload.messages) ? payload.messages.slice(-18) : [];
  const safeMessages = messages
    .filter(m => ["user","assistant"].includes(m.role) && typeof m.content === "string")
    .map(m => ({role:m.role, content:m.content.slice(0,6000)}));
  if (!safeMessages.length) {
    res.writeHead(400, {"content-type":"application/json"});
    res.end(JSON.stringify({error:"Please send a message first."})); return;
  }
  const mode = String(payload.mode || "conversation").slice(0,40);
  const topic = String(payload.topic || "Daily life").slice(0,100);
  const language = String(payload.explanationLanguage || "Uzbek").slice(0,30);
  const context = `Current lesson mode: ${mode}. Topic: ${topic}. Explanation language: ${language}.`;
  try {
    const api = await fetch("https://api.openai.com/v1/responses", {
      method:"POST",
      headers:{
        "Authorization":`Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        model:process.env.OPENAI_MODEL || "gpt-6.2-astra",
        instructions:tutorInstructions + "\n" + context,
        input:safeMessages.map(m=>({role:m.role, content:m.content})),
        max_output_tokens:1200
      })
    });
    const data = await api.json();
    if (!api.ok) {
      res.writeHead(api.status, {"content-type":"application/json"});
      res.end(JSON.stringify({error:data.error?.message || "The AI provider returned an error."}));
      return;
    }
    res.writeHead(200, {"content-type":"application/json"});
    res.end(JSON.stringify({reply:data.output_text || "Kechirasiz, javob matni qaytmadi. Yana bir bor urinib ko‘ring."}));
  } catch (err) {
    res.writeHead(502, {"content-type":"application/json"});
    res.end(JSON.stringify({error:"Could not reach the AI service. Check your internet connection and try again."}));
  }
}

const server = http.createServer(async (req,res) => {
  if (req.method === "POST" && req.url === "/api/chat") return handleChat(req,res);
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, {"content-type":"application/json"});
    res.end(JSON.stringify({ok:true, aiConfigured:Boolean(process.env.OPENAI_API_KEY)})); return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405); res.end("Method not allowed"); return;
  }
  const pathname = req.url.split("?")[0] === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const safe = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = join(ROOT, safe);
  try {
    const data = await readFile(filePath);
    res.writeHead(200, {"content-type":MIME[extname(filePath)] || "application/octet-stream", "cache-control":"no-cache"});
    if (req.method === "HEAD") res.end(); else res.end(data);
  } catch {
    res.writeHead(404, {"content-type":"text/plain; charset=utf-8"}); res.end("Not found");
  }
});

server.listen(PORT, () => console.log(`LINGUA AI running at http://localhost:${PORT}`));