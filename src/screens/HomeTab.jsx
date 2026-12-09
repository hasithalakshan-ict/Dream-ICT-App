import { useEffect, useState } from "react";
import { useNav } from "../App.jsx";
import { useProfile, totalStars } from "../lib/store.js";
import { GRADES, GRADE_COLORS, levelEmoji, levelForXp, levelProgress, levelTitle, xpForLevel } from "../lib/game.js";
import { loadGrade } from "../lib/questions.js";
import { play } from "../lib/sound.js";
import { BackButton, Bar, Emoji } from "../components/ui.jsx";
import { YouTubeCard } from "../components/brand.jsx";
import { useInstallPrompt } from "../lib/install.js";
import PromoPopup from "../components/PromoPopup.jsx";

export default function HomeTab({ s, botOn, onOpenBot }) {
  const nav = useNav();
  const p = useProfile();
  const lv = levelForXp(p.xp);
  const [gradeLessons, setGradeLessons] = useState({});
  const [install, doInstall] = useInstallPrompt();

  useEffect(() => {
    let alive = true;
    GRADES.forEach((g) =>
      loadGrade(p.medium, g)
        .then((d) => alive && setGradeLessons((m) => ({ ...m, [g]: d.lessons.map((l) => l.id) })))
        .catch(() => {})
    );
    return () => {
      alive = false;
    };
  }, [p.medium]);

  return (
    <div className="scroll pad-top">
      <div className="hero">
        <BackButton onClick={() => nav.navigate("medium", {}, { reset: true })} label={s.back} />
        <div className="grow">
          <h2 style={{ fontSize: 24 }}>{s.hello(p.name)}</h2>
          <div className="dim small">{s.homeSub}</div>
        </div>
        <div className="avatar" aria-hidden="true">
          <Emoji e={levelEmoji(lv)} size={30} motion="wiggle" />
        </div>
      </div>

      <div className="card level-card slide-up">
        <div className="row">
          <span className="pill" style={{ background: "linear-gradient(135deg,#ffd95e,#ff9f1c)", color: "#1b1446", border: 0 }}>
            {s.level} {lv}
          </span>
          <span className="head grow" style={{ fontSize: 18 }}>{levelTitle(lv, p.medium)}</span>
          <span className="small dim" style={{ fontWeight: 800 }}>
            {p.xp - xpForLevel(lv)}/{xpForLevel(lv + 1) - xpForLevel(lv)} XP
          </span>
        </div>
        <div className="mt8">
          <Bar value={levelProgress(p.xp)} />
        </div>
        <div className="stats">
          <div className="stat">
            <b>🪙 {p.coins}</b>
            <span>{s.coins}</span>
          </div>
          <div className="stat">
            <b>🔥 {p.streak}</b>
            <span>{s.dayStreak(p.streak)}</span>
          </div>
          <div className="stat">
            <b>⭐ {totalStars(p)}</b>
            <span>{s.stars}</span>
          </div>
        </div>
      </div>

      {install && (
        <button className="promo press slide-up" style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)" }} onClick={doInstall}>
          <Emoji e="📲" size={36} motion="bounce" />
          <span className="grow">
            <span className="head" style={{ display: "block", fontSize: 18 }}>{s.install}</span>
            <span className="small">{s.installSub}</span>
          </span>
        </button>
      )}

      <h3 className="mt24">{s.chooseGrade}</h3>
      <div className="grades">
        {GRADES.map((g, i) => {
          const ids = gradeLessons[g] || [];
          const earned = ids.reduce((sum, id) => sum + (p.lessons[id]?.bestStars || 0), 0);
          const max = ids.length * 3;
          const [c1, c2] = GRADE_COLORS[g];
          return (
            <button
              key={g}
              className="grade press slide-up"
              style={{ background: `linear-gradient(145deg, ${c1}, ${c2})`, animationDelay: `${i * 70}ms` }}
              onClick={() => {
                play("tap");
                nav.navigate("lessons", { grade: g });
              }}
            >
              <span className="shine" />
              {g >= 10 && <span className="ol">{s.olBadge}</span>}
              <span className="num">{g}</span>
              <span>
                <span className="gl" style={{ display: "block" }}>{s.gradeLabel(g)}</span>
                <span className="meta">
                  {ids.length ? s.lessonsCount(ids.length) : "…"} · ⭐ {earned}/{max || "–"}
                </span>
                <span className="mini" style={{ display: "block" }}>
                  <span style={{ width: `${max ? (earned / max) * 100 : 0}%` }} />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {botOn && (
        <button className="promo press" onClick={onOpenBot}>
          <Emoji e="🤖" size={42} motion="float" />
          <span className="grow">
            <span className="head" style={{ display: "block", fontSize: 19 }}>{s.askDreamBot}</span>
            <span className="small">{s.askDreamBotSub}</span>
          </span>
        </button>
      )}
      <YouTubeCard s={s} />
      <div style={{ height: 12 }} />
      <PromoPopup s={s} />
    </div>
  );
}
