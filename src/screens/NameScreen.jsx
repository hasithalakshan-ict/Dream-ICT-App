import { useState } from "react";
import { useNav } from "../App.jsx";
import { getProfile, update } from "../lib/store.js";
import { play } from "../lib/sound.js";
import { Emoji, TopBar } from "../components/ui.jsx";

/** Asked once, the first time the app is opened (and from Teacher → Change name). */
export default function NameScreen({ s, fromSettings = false }) {
  const nav = useNav();
  const [name, setName] = useState(getProfile().name || "");
  const [err, setErr] = useState(false);

  const submit = (e) => {
    e?.preventDefault();
    const n = name.trim().replace(/\s+/g, " ").slice(0, 30);
    if (!n) {
      setErr(true);
      play("wrong");
      return;
    }
    update({ name: n });
    play("coin");
    if (fromSettings) nav.back();
    else nav.navigate("medium", {}, { reset: true });
  };

  return (
    <div className="screen">
      {fromSettings ? <TopBar title={s.changeName} onBack={nav.back} /> : <div className="pad-top" />}
      <form className="scroll col" style={{ justifyContent: "center", paddingTop: 20 }} onSubmit={submit}>
        <div className="center">
          <Emoji e="🧑‍🎓" size={84} motion="bounce" />
          <h1 className="mt16" style={{ fontSize: 27 }}>{s.welcomeTitle}</h1>
          <p className="dim" style={{ margin: "10px 6px 0" }}>{s.welcomeSub}</p>
          <p className="faint small" style={{ margin: "6px 0 0" }}>Welcome · සාදරයෙන් පිළිගනිමු</p>
        </div>
        <div className={`mt24 ${err ? "shake" : ""}`} onAnimationEnd={() => setErr(false)}>
          <input
            className="name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`✏️ ${s.nameHint}`}
            maxLength={30}
            autoComplete="given-name"
            enterKeyHint="go"
            aria-label={s.nameHint}
            autoFocus
          />
          {err && <div className="err">{s.nameError}</div>}
        </div>
        <button className="btn gold block mt16" type="submit">
          🚀 {s.letsGo}
        </button>
      </form>
    </div>
  );
}
