import { useEffect, useState } from "react";
import { useBackHandler, useNav } from "../App.jsx";
import { useProfile } from "../lib/store.js";
import { badgeDesc, badgeTitle, formatTime, levelEmoji, levelTitle, mood } from "../lib/game.js";
import { play } from "../lib/sound.js";
import { BackButton, Confetti, CountUp, Emoji, Ring, StarsRow } from "../components/ui.jsx";

function Reward({ e, v, label, color, delay }) {
  return (
    <div className="card reward slide-up" style={{ animationDelay: `${delay}ms` }}>
      <span style={{ fontSize: 28 }}>{e}</span>
      <div className="grow">
        <div className="rv" style={{ color }}>{v}</div>
        <div className="small dim">{label}</div>
      </div>
    </div>
  );
}

export default function ResultScreen({ s }) {
  const nav = useNav();
  const p = useProfile();
  const r = nav.shared.result;
  const [step, setStep] = useState(0); // 0 = none, 1.. = popup index + 1

  const popups = r ? [...(r.leveledUp ? ["level"] : []), ...r.newBadges.map((b) => b.id)] : [];

  useEffect(() => {
    if (!r) {
      nav.navigate("main", {}, { reset: true });
      return;
    }
    play("finish");
    const t = setTimeout(() => popups.length && setStep(1), 1700);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = popups[step - 1];
    if (key) play(key === "level" ? "levelup" : "badge");
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  useBackHandler(() => {
    if (step > 0) {
      setStep(0);
      return true;
    }
    return false;
  });

  if (!r) return null;
  const good = r.percent >= 60;
  const ringColors = r.percent >= 75 ? ["#22c55e", "#34d399", "#22d3ee"] : r.percent >= 50 ? ["#ffc83d", "#ff8a3d"] : ["#ff4d6d", "#ff8a3d"];
  const key = popups[step - 1];
  const badge = key && key !== "level" ? r.newBadges.find((b) => b.id === key) : null;

  return (
    <div className="screen">
      <div className="topbar">
        <BackButton onClick={nav.back} label={s.back} />
        <div className="grow">
          <div className="title">{s.resultTitle}</div>
          <div className="sub">
            {s.gradeLabel(r.grade)} · {s.lessonN(r.lessonNumber)} · {r.lessonTitle}
          </div>
        </div>
      </div>
      <div className="scroll center">
        <div className="ring-wrap" style={{ "--halo": good ? "rgba(255,200,61,.45)" : "rgba(124,58,237,.45)" }}>
          <div className="halo" />
          <Ring value={r.percent / 100} colors={ringColors}>
            <div className="col" style={{ alignItems: "center", position: "relative" }}>
              <Emoji e={mood(r.percent)} size={50} motion={good ? "bounce" : "pulse"} />
              <div className="big-pct">
                <CountUp to={r.percent} suffix="%" />
              </div>
              <div className="small dim" style={{ fontWeight: 800 }}>{s.scoreLine(r.correctCount, r.total)}</div>
            </div>
          </Ring>
        </div>
        <div className="mt8">
          <StarsRow n={r.stars} size={40} animate />
        </div>
        <h2 className="mt8 pop-in" style={{ animationDelay: ".5s" }}>{s.moodMessage(r.percent)}</h2>

        <div className="rewards" style={{ textAlign: "left" }}>
          <Reward e="✨" v={`+${r.xpEarned}`} label={s.xpEarned} color="var(--cyan)" delay={200} />
          <Reward e="🪙" v={`+${r.coinsEarned}`} label={s.coinsEarned} color="var(--gold)" delay={320} />
          <Reward e="🔥" v={`${r.bestCombo}×`} label={s.bestCombo} color="var(--orange)" delay={440} />
          <Reward e="⏱️" v={formatTime(r.totalTimeSec)} label={s.timeTaken} color="var(--pink)" delay={560} />
        </div>

        <button
          className="btn gold block mt24"
          onClick={() => {
            play("tap");
            nav.navigate("report");
          }}
        >
          📄 {s.viewReport}
        </button>
        <div className="row mt12">
          <button
            className="btn sm grow"
            onClick={() => {
              play("tap");
              nav.navigate("quiz", { grade: r.grade, lessonId: r.lessonId, run: Date.now() }, { replace: true });
            }}
          >
            🔁 {s.tryAgain}
          </button>
          <button className="btn green sm grow" onClick={nav.back}>
            📚 {s.backToLessons}
          </button>
        </div>
        <button
          className="mt12 dim"
          style={{ padding: 10, fontWeight: 800 }}
          onClick={() => {
            play("tap");
            nav.shared.tab = "home";
            nav.popTo("main");
          }}
        >
          🏠 {s.home}
        </button>
      </div>

      {good && <Confetti trigger={r.finishedAt} emojis={r.percent === 100 ? ["🏆", "⭐", "🎉", "💯"] : ["⭐", "🎉"]} />}

      {key && (
        <div className="overlay" onClick={() => setStep(step < popups.length ? step + 1 : 0)}>
          <div className="modal center" style={{ border: "2px solid var(--gold)" }}>
            {key === "level" ? (
              <>
                <Emoji e={levelEmoji(r.newLevel)} size={80} motion="bounce" />
                <h2 className="mt8">{s.levelUp(r.newLevel)}</h2>
                <div className="head mt8" style={{ color: "var(--gold)", fontSize: 22 }}>{levelTitle(r.newLevel, p.medium)}</div>
              </>
            ) : (
              <>
                <div className="head" style={{ color: "var(--gold)" }}>{s.newBadge}</div>
                <div className="mt8">
                  <Emoji e={badge?.emoji || "🎖️"} size={80} motion="spin" />
                </div>
                <h2 className="mt8">{badge ? badgeTitle(badge, p.medium) : ""}</h2>
                <p className="dim">{badge ? badgeDesc(badge, p.medium) : ""}</p>
              </>
            )}
            <div className="small faint mt12">👆 {s.tapToContinue}</div>
          </div>
          <Confetti trigger={key} pieces={70} />
        </div>
      )}
    </div>
  );
}
