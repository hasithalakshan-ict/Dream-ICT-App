import { BADGES, useProfile, totalStars } from "../lib/store.js";
import { badgeDesc, badgeTitle, levelEmoji, levelForXp, levelProgress, levelTitle } from "../lib/game.js";
import { Bar, Emoji, StarsRow, TopBar } from "../components/ui.jsx";

export default function TrophiesTab({ s, onBack }) {
  const p = useProfile();
  const lv = levelForXp(p.xp);
  const got = BADGES.filter((b) => p.badges.includes(b.id)).length;

  return (
    <>
      <TopBar title={`🏆 ${s.trophiesTitle}`} onBack={onBack} backLabel={s.back} />
      <div className="scroll">
        <div className="card center slide-up" style={{ background: "linear-gradient(160deg, rgba(255,200,61,.22), rgba(124,58,237,.25))" }}>
          <Emoji e={levelEmoji(lv)} size={64} motion="bounce" />
          <h2 className="mt8">{s.level} {lv} · {levelTitle(lv, p.medium)}</h2>
          <div className="mt8">
            <Bar value={levelProgress(p.xp)} />
          </div>
          <div className="stats">
            <div className="stat"><b>✨ {p.xp}</b><span>XP</span></div>
            <div className="stat"><b>⭐ {totalStars(p)}</b><span>{s.stars}</span></div>
            <div className="stat"><b>🎯 {p.quizzesDone}</b><span>Quiz</span></div>
          </div>
        </div>

        <h3 className="mt24">🎖️ {s.badgesUnlocked} · {got}/{BADGES.length}</h3>
        <div className="badges">
          {BADGES.map((b, i) => {
            const has = p.badges.includes(b.id);
            return (
              <div key={b.id} className={`badge pop-in ${has ? "got" : "lock"}`} style={{ animationDelay: `${i * 40}ms` }} title={badgeDesc(b, p.medium)}>
                <div className="be">{has ? b.emoji : "🔒"}</div>
                <div className="bt">{badgeTitle(b, p.medium)}</div>
                <div className="small faint" style={{ fontSize: 11, marginTop: 2, lineHeight: 1.25 }}>{badgeDesc(b, p.medium)}</div>
              </div>
            );
          })}
        </div>

        <h3 className="mt24">🕒 {s.recentQuizzes}</h3>
        {p.history.length === 0 && <div className="card mt12 center dim">{s.noHistory}</div>}
        {p.history.slice(0, 15).map((h, i) => (
          <div key={i} className="card hist">
            <div className="head" style={{ fontSize: 22, width: 56, color: h.percent >= 75 ? "#4ade80" : h.percent >= 50 ? "var(--gold)" : "var(--red)" }}>{h.percent}%</div>
            <div className="grow">
              <div style={{ fontWeight: 800, lineHeight: 1.3 }}>{h.lessonTitle}</div>
              <div className="small dim">{s.gradeLabel(h.grade)} · {new Date(h.at).toLocaleDateString()}</div>
            </div>
            <StarsRow n={h.stars} size={13} />
          </div>
        ))}
      </div>
    </>
  );
}
