// Vercel serverless function for Dream Bot.
// The API key stays here on the server – it is never sent to the browser.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   AI_ENABLED      = true            (Dream Bot is OFF unless this is exactly "true")
//   GEMINI_API_KEY  = your key
//   GEMINI_MODEL    = gemini-flash-lite-latest   (optional)
//
// NOTE: check your AI provider's terms before switching this on for school students.
// Google's Gemini API terms do not allow apps aimed at, or likely used by, under-18s.

const FALLBACK_MODELS = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-flash-latest"];
const RETRYABLE = new Set([404, 429, 500, 503, 504]);
const MAX_MSG_CHARS = 1500;
const MAX_MESSAGES = 16;

// Best-effort per-instance rate limit: 20 requests / 10 minutes per IP.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 20;
}

function systemPrompt(medium, name) {
  const lang =
    medium === "si"
      ? "Always reply in simple, natural Sinhala (Unicode). Keep common technical terms in English inside brackets when helpful, e.g. මධ්‍ය සැකසුම් ඒකකය (CPU)."
      : "Always reply in simple, clear English.";
  return `You are "Dream Bot", the friendly AI ICT tutor inside the Dream ICT app by Sri Lankan ICT teacher Hasitha Lakshan (සිහින වලට ICT).
You help Sri Lankan school students in Grades 6–11 (O/L) with Information and Communication Technology, following the Sri Lankan government ICT syllabus and textbooks.
The student's name is ${String(name || "student").slice(0, 40)}.
${lang}
Rules:
- Explain step by step with short paragraphs, small examples and the occasional emoji. Keep answers under about 200 words unless a worked example (number conversions, truth tables, Pascal code) needs more.
- For calculations (binary/octal/hex conversions, logic gates, spreadsheet formulas) show the working clearly.
- Write plain text with simple markdown (**bold**, bullet lists). Never use LaTeX or $ signs for maths – write 25 ÷ 2 = 12 remainder 1.
- Stay on ICT and study topics. If asked about something unrelated, gently bring the student back to ICT.
- Be encouraging and age-appropriate. Never ask for personal information.
- If you are not sure, say so and suggest checking the textbook or asking Hasitha Sir.`;
}

function clean(text) {
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  return text
    .replace(/\$\$?([^$\n]{1,80}?)\$\$?/g, "$1")
    .replace(/\\div/g, "÷")
    .replace(/\\times/g, "×")
    .replace(/\\rightarrow/g, "→")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/([0-9A-Fa-f]+)_\{?(2|8|10|16)\}?/g, (_, n, b) => n + [...b].map((d) => SUB[+d]).join(""));
}

async function callGemini(model, key, body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 35000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(j?.error?.message || `HTTP ${r.status}`);
      err.status = r.status;
      throw err;
    }
    const parts = j?.candidates?.[0]?.content?.parts || [];
    const text = parts.filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
    if (!text) throw Object.assign(new Error("Empty answer"), { status: 503 });
    return text;
  } finally {
    clearTimeout(t);
  }
}

export default async function handler(req, res) {
  const enabled = process.env.AI_ENABLED === "true" && !!process.env.GEMINI_API_KEY;
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") return res.status(200).json({ enabled });
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!enabled) return res.status(503).json({ error: "Dream Bot is not enabled" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "Too many questions – please wait a few minutes." });

  let payload = req.body;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = null;
    }
  }
  const messages = Array.isArray(payload?.messages) ? payload.messages.slice(-MAX_MESSAGES) : [];
  const contents = messages
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text.slice(0, MAX_MSG_CHARS) }] }));
  while (contents.length && contents[0].role !== "user") contents.shift();
  if (!contents.length) return res.status(400).json({ error: "No question" });

  const body = {
    system_instruction: { parts: [{ text: systemPrompt(payload.medium, payload.name) }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 2048 },
  };

  const models = [...new Set([process.env.GEMINI_MODEL, ...FALLBACK_MODELS].filter(Boolean))];
  let last = null;
  for (const model of models) {
    try {
      const reply = await callGemini(model, process.env.GEMINI_API_KEY, body);
      return res.status(200).json({ reply: clean(reply) });
    } catch (e) {
      last = e;
      if (e.name !== "AbortError" && !RETRYABLE.has(e.status)) break;
    }
  }
  return res.status(502).json({ error: last?.message || "AI service unavailable" });
}
