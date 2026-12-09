// Talks to the Vercel function at /api/chat (which holds the API key on the server).

let statusPromise = null;

/** true when the server has Dream Bot switched on. */
export function botEnabled() {
  if (!statusPromise) {
    statusPromise = fetch("/api/chat", { method: "GET" })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((j) => !!j.enabled)
      .catch(() => false);
  }
  return statusPromise;
}

export async function askBot(history, medium, name) {
  const messages = history
    .filter((m) => !m.error)
    .slice(-16)
    .map((m) => ({ role: m.user ? "user" : "model", text: m.text }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 60000);
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, medium, name }),
      signal: ctrl.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.reply) throw new Error(j.error || `HTTP ${r.status}`);
    return j.reply;
  } finally {
    clearTimeout(t);
  }
}
