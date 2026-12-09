import { useEffect, useState } from "react";
import { useBackHandler, useNav } from "../App.jsx";
import { botEnabled } from "../lib/ai.js";
import { play } from "../lib/sound.js";
import HomeTab from "./HomeTab.jsx";
import ChatTab from "./ChatTab.jsx";
import TrophiesTab from "./TrophiesTab.jsx";
import TeacherTab from "./TeacherTab.jsx";

export default function MainScreen({ s }) {
  const nav = useNav();
  const [tab, setTabState] = useState(nav.shared.tab || "home");
  const [botOn, setBotOn] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);

  const setTab = (t) => {
    nav.shared.tab = t;
    setTabState(t);
  };

  useEffect(() => {
    let alive = true;
    botEnabled().then((on) => alive && setBotOn(on));
    return () => {
      alive = false;
    };
  }, []);

  // hide the tab bar while the phone keyboard is open (chat)
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setKbOpen(window.innerHeight - vv.height > 150);
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  useBackHandler(() => {
    if (tab !== "home") {
      setTab("home");
      return true;
    }
    nav.navigate("medium", {}, { reset: true });
    return true;
  });

  const tabs = [
    ["home", "🏠", s.tabHome],
    ...(botOn ? [["bot", "🤖", s.tabBot]] : []),
    ["trophies", "🏆", s.tabTrophies],
    ["teacher", "👨‍🏫", s.tabTeacher],
  ];
  const toHome = () => setTab("home");

  return (
    <div className="screen">
      <div className="col grow" style={{ minHeight: 0 }} key={tab}>
        {tab === "home" && <HomeTab s={s} botOn={botOn} onOpenBot={() => setTab("bot")} />}
        {tab === "bot" && botOn && <ChatTab s={s} onBack={toHome} />}
        {tab === "trophies" && <TrophiesTab s={s} onBack={toHome} />}
        {tab === "teacher" && <TeacherTab s={s} onBack={toHome} botOn={botOn} />}
      </div>
      {!kbOpen && (
        <nav className="tabbar" aria-label="Main">
          {tabs.map(([id, e, label]) => (
            <button
              key={id}
              className={`tab${tab === id ? " on" : ""}`}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => {
                play("tap");
                setTab(id);
              }}
            >
              <span className="ti">{e}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
