import { Fragment, useEffect, useRef, useState } from "react";
import { askBot } from "../lib/ai.js";
import { countBotQuestion, useProfile } from "../lib/store.js";
import { play } from "../lib/sound.js";
import { badgeTitle } from "../lib/game.js";
import { BackButton, Emoji, useToast } from "../components/ui.jsx";

// chat history lives for this visit only (not saved)
let chatMemory = [];

function Rich({ text }) {
  // **bold** only; keeps line breaks (CSS pre-wrap)
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <Fragment key={i}>{part.replace(/^\s*[*-] /gm, "• ")}</Fragment>
  );
}

export default function ChatTab({ s, onBack }) {
  const p = useProfile();
  const [msgs, setMsgs] = useState(chatMemory);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();
  const listRef = useRef();

  useEffect(() => {
    chatMemory = msgs;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  const send = async (q) => {
    const question = (q ?? text).trim();
    if (!question || busy) return;
    play("tap");
    setText("");
    const history = [...msgs, { user: true, text: question }];
    setMsgs(history);
    setBusy(true);
    const badge = countBotQuestion();
    try {
      const reply = await askBot(history, p.medium, p.name);
      setMsgs((m) => [...m, { user: false, text: reply }]);
      play("correct", 0.4);
    } catch {
      setMsgs((m) => [...m, { user: false, text: s.botOffline, error: true }]);
    } finally {
      setBusy(false);
    }
    if (badge) {
      play("badge");
      showToast(`🏅 ${s.newBadge} ${badge.emoji} ${badgeTitle(badge, p.medium)}`, 3500);
    }
  };

  return (
    <>
      <div className="topbar">
        <BackButton onClick={onBack} label={s.back} />
        <Emoji e="🤖" size={38} motion="float" />
        <div className="grow">
          <div className="title">Dream Bot</div>
          <div className="sub">🟢 {s.botSub}</div>
        </div>
        {msgs.length > 0 && (
          <button className="back" aria-label={s.clearChat} title={s.clearChat} onClick={() => setMsgs([])}>
            🗑️
          </button>
        )}
      </div>
      <div className="chat" ref={listRef}>
        <div className="msg bot">{s.botWelcome}</div>
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.user ? "me" : "bot"}${m.error ? " err" : ""}`}>
            {m.user ? m.text : <Rich text={m.text} />}
          </div>
        ))}
        {busy && (
          <div className="msg bot">
            <span className="dots"><i /><i /><i /></span> <span className="small dim">{s.botThinking}</span>
          </div>
        )}
      </div>
      {msgs.length === 0 && (
        <div className="chips">
          {s.suggestions.map((q) => (
            <button key={q} className="chip press" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
      )}
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={s.chatHint}
          maxLength={800}
          rows={1}
          aria-label={s.chatHint}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className="send" type="submit" disabled={!text.trim() || busy} aria-label="Send">➤</button>
      </form>
      {toast}
    </>
  );
}
