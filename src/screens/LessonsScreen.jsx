import { useEffect, useState } from "react";
import { useBackHandler, useNav } from "../App.jsx";
import { useProfile } from "../lib/store.js";
import { GRADE_COLORS, SECONDS_PER_QUESTION } from "../lib/game.js";
import { loadGrade } from "../lib/questions.js";
import { play } from "../lib/sound.js";
import { Emoji, Modal, StarsRow, TopBar } from "../components/ui.jsx";

export default function LessonsScreen({ s, grade }) {
  const nav = useNav();
  const p = useProfile();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [pick, setPick] = useState(null);
  const [c1, c2] = GRADE_COLORS[grade];

  useEffect(() => {
    let alive = true;
    loadGrade(p.medium, grade)
      .then((d) => alive && setData(d))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [p.medium, grade]);

  useBackHandler(() => {
    if (pick) {
      setPick(null);
      return true;
    }
    return false;
  });

  const totalStars = data ? data.lessons.reduce((sum, l) => sum + (p.lessons[l.id]?.bestStars || 0), 0) : 0;

  return (
    <div className="screen">
      <TopBar
        title={s.gradeLabel(grade)}
        sub={data ? `${s.lessonsCount(data.lessons.length)} · ⭐ ${totalStars}/${data.lessons.length * 3}` : s.loading}
        onBack={nav.back}
        backLabel={s.back}
        right={grade >= 10 ? <span className="pill">🎓 {s.olBadge}</span> : null}
      />
      <div className="scroll">
        {!data && !error && <div className="spinner" />}
        {error && (
          <div className="card center mt16">
            <Emoji e="📡" size={44} />
            <p>{s.botOffline}</p>
          </div>
        )}
        {data?.lessons.map((l, i) => {
          const lp = p.lessons[l.id];
          return (
            <button
              key={l.id}
              className="card lesson press slide-up"
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => {
                play("tap");
                setPick(l);
              }}
            >
              <span className="le" style={{ background: `linear-gradient(145deg, ${c1}, ${c2})` }}>{l.emoji}</span>
              <span className="grow">
                <span className="small dim" style={{ fontWeight: 800 }}>{s.lessonN(l.number)} · {s.questionsCount(l.questions.length)}</span>
                <span className="lt" style={{ display: "block" }}>{l.title}</span>
                <span className="row mt8" style={{ gap: 8 }}>
                  <StarsRow n={lp?.bestStars || 0} size={15} />
                  <span className="small faint">{lp ? s.best(lp.bestPercent) : s.notStarted}</span>
                </span>
              </span>
              <span style={{ fontSize: 22, opacity: 0.8 }}>▶️</span>
            </button>
          );
        })}
      </div>

      {pick && (
        <Modal onClose={() => setPick(null)}>
          <div className="center">
            <Emoji e={pick.emoji} size={56} motion="bounce" />
            <div className="small dim mt8" style={{ fontWeight: 800 }}>{s.gradeLabel(grade)} · {s.lessonN(pick.number)}</div>
            <h2 style={{ fontSize: 22 }}>{pick.title}</h2>
          </div>
          <h3 className="mt16">📜 {s.quizRules}</h3>
          <ul className="rules">
            {s.rulesBody(pick.questions.length, Math.round((pick.questions.length * SECONDS_PER_QUESTION) / 60)).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="row mt16">
            <button className="btn ghost sm" onClick={() => setPick(null)}>{s.cancel}</button>
            <button
              className="btn gold sm grow"
              onClick={() => {
                play("coin");
                const id = pick.id;
                setPick(null);
                nav.navigate("quiz", { grade, lessonId: id, run: Date.now() });
              }}
            >
              🚀 {s.startQuiz}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
