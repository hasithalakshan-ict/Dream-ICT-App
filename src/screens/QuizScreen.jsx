import { useEffect, useMemo, useRef, useState } from "react";
import { useBackHandler, useNav } from "../App.jsx";
import { getProfile, recordQuiz, spendCoins, useProfile } from "../lib/store.js";
import {
  EXTRA_TIME_COST,
  EXTRA_TIME_SECONDS,
  FIFTY_FIFTY_COST,
  MAX_EXTRA_TIME,
  SECONDS_PER_QUESTION,
  formatTime,
  shuffle,
} from "../lib/game.js";
import { loadGrade } from "../lib/questions.js";
import { play } from "../lib/sound.js";
import { BackButton, Bar, Confetti, Emoji, Modal, useToast } from "../components/ui.jsx";

const LETTERS = ["A", "B", "C", "D"];
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

export default function QuizScreen({ s, grade, lessonId }) {
  const nav = useNav();
  const p = useProfile();
  const [lesson, setLesson] = useState(null);
  const [allIds, setAllIds] = useState([]);
  const [items, setItems] = useState([]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [limit, setLimit] = useState(0);
  const [extraUsed, setExtraUsed] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [comboPop, setComboPop] = useState(null);
  const [shout, setShout] = useState("");
  const [askQuit, setAskQuit] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [toast, showToast] = useToast();
  const qStart = useRef(Date.now());
  const startedAt = useRef(Date.now());
  const finished = useRef(false);
  const scrollRef = useRef();

  // build the quiz
  useEffect(() => {
    let alive = true;
    loadGrade(p.medium, grade).then((d) => {
      if (!alive) return;
      const l = d.lessons.find((x) => x.id === lessonId) || d.lessons[0];
      setLesson(l);
      setAllIds(d.lessons.map((x) => x.id));
      const qs = shuffle(l.questions).map((q) => {
        const options = shuffle([q.correct, ...q.wrong]);
        return { q, options, correctIndex: options.indexOf(q.correct), selected: null, hidden: [], timeSpent: 0, usedFifty: false };
      });
      setItems(qs);
      const lim = qs.length * SECONDS_PER_QUESTION;
      setLimit(lim);
      setTimeLeft(lim);
      startedAt.current = Date.now();
      qStart.current = Date.now();
    });
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // timer
  useEffect(() => {
    if (!items.length || timeUp) return;
    const t = setInterval(() => {
      setTimeLeft((v) => {
        const n = v - 1;
        if (n === 60) play("alarm", 0.6);
        if (n <= 10 && n > 0) play("tick", 0.5);
        if (n <= 0) {
          clearInterval(t);
          setTimeUp(true);
          return 0;
        }
        return n;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [items.length, timeUp]);

  useEffect(() => {
    if (timeUp) {
      play("alarm");
      const t = setTimeout(() => finish(items), 1800);
      return () => clearTimeout(t);
    }
  }, [timeUp]); // eslint-disable-line react-hooks/exhaustive-deps

  useBackHandler(() => {
    setAskQuit((v) => !v);
    return true;
  });

  const item = items[idx];
  const answered = item && item.selected != null;
  const isLast = idx === items.length - 1;

  const choose = (i) => {
    if (answered || timeUp) return;
    const spent = Math.round((Date.now() - qStart.current) / 1000);
    const right = i === item.correctIndex;
    setItems((arr) => arr.map((it, k) => (k === idx ? { ...it, selected: i, timeSpent: spent } : it)));
    if (right) {
      const c = combo + 1;
      setCombo(c);
      setBestCombo((b) => Math.max(b, c));
      setShout(pickOne(s.correctShout));
      if (c >= 3) {
        setComboPop({ n: c, k: Date.now() });
        play("combo");
      } else play("correct");
    } else {
      setCombo(0);
      setShout(pickOne(s.wrongShout));
      play("wrong");
      if (navigator.vibrate) navigator.vibrate(120);
    }
    setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }), 80);
  };

  const next = () => {
    play("tap");
    if (isLast) finish(items);
    else {
      setIdx(idx + 1);
      qStart.current = Date.now();
      scrollRef.current?.scrollTo({ top: 0 });
    }
  };

  const fifty = () => {
    if (answered || item.usedFifty) return;
    if (!spendCoins(FIFTY_FIFTY_COST)) {
      showToast(s.notEnoughCoins);
      play("wrong");
      return;
    }
    play("coin");
    const wrongIdx = shuffle([0, 1, 2, 3].filter((k) => k !== item.correctIndex)).slice(0, 2);
    setItems((arr) => arr.map((it, k) => (k === idx ? { ...it, hidden: wrongIdx, usedFifty: true } : it)));
  };

  const extra = () => {
    if (extraUsed >= MAX_EXTRA_TIME) return;
    if (!spendCoins(EXTRA_TIME_COST)) {
      showToast(s.notEnoughCoins);
      play("wrong");
      return;
    }
    play("coin");
    setExtraUsed((n) => n + 1);
    setLimit((l) => l + EXTRA_TIME_SECONDS);
    setTimeLeft((t) => t + EXTRA_TIME_SECONDS);
    showToast("⏳ +2:00");
  };

  function finish(finalItems) {
    if (finished.current || !lesson) return;
    finished.current = true;
    const total = finalItems.length;
    const correct = finalItems.filter((it) => it.selected === it.correctIndex).length;
    const used = Math.round((Date.now() - startedAt.current) / 1000);
    const totalTime = Math.min(used, limit);
    const reward = recordQuiz({
      grade,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      lessonIdsInGrade: allIds,
      correct,
      total,
      bestCombo,
      timeLeftRatio: limit ? Math.max(0, timeLeft) / limit : 0,
      usedHalfTimeOrLess: totalTime <= limit / 2,
    });
    const items2 = finalItems.map((it) => ({ ...it, isCorrect: it.selected === it.correctIndex }));
    nav.shared.result = {
      medium: getProfile().medium,
      grade,
      lessonId: lesson.id,
      lessonNumber: lesson.number,
      lessonTitle: lesson.title,
      lessonEmoji: lesson.emoji,
      items: items2,
      total,
      correctCount: correct,
      wrongCount: items2.filter((it) => it.selected != null && !it.isCorrect).length,
      skippedCount: items2.filter((it) => it.selected == null).length,
      percent: reward.percent,
      totalTimeSec: totalTime,
      timeLimitSec: limit,
      timedOut: timeUp,
      xpEarned: reward.xp,
      coinsEarned: reward.coins,
      stars: reward.stars,
      bestCombo,
      newBadges: reward.newBadges,
      leveledUp: reward.leveledUp,
      newLevel: reward.newLevel,
      finishedAt: Date.now(),
    };
    nav.navigate("result", {}, { replace: true });
  }

  const progress = useMemo(() => (items.length ? (idx + (answered ? 1 : 0)) / items.length : 0), [idx, answered, items.length]);

  if (!item) {
    return (
      <div className="screen">
        <div className="quiz-top">
          <BackButton onClick={nav.back} label={s.back} />
        </div>
        <div className="spinner" />
      </div>
    );
  }

  const right = item.selected === item.correctIndex;
  const warn = timeLeft <= 60;

  return (
    <div className="screen">
      <div className="quiz-top">
        <BackButton onClick={() => setAskQuit(true)} label={s.back} />
        <div className="grow">
          <div className="small dim" style={{ fontWeight: 800 }}>{s.questionOf(idx + 1, items.length)}</div>
          <div className="mt8" style={{ marginTop: 4 }}>
            <Bar value={progress} />
          </div>
        </div>
        <div className={`timer${warn ? " warn" : ""}`} aria-live="off">⏱ {formatTime(timeLeft)}</div>
      </div>

      <div className="scroll" ref={scrollRef}>
        <div className="row mt8" style={{ justifyContent: "space-between" }}>
          <span className="pill">{lesson.emoji} {s.lessonN(lesson.number)}</span>
          <span className="row" style={{ gap: 6 }}>
            {combo >= 2 && <span className="pill" style={{ color: "var(--gold)" }}>🔥 {combo}</span>}
            <span className="pill">🪙 {p.coins}</span>
          </span>
        </div>

        <div className="qcard slide-up" key={idx}>
          <div className="qtext">{item.q.text}</div>
          <div className="opts">
            {item.options.map((o, i) => {
              let cls = "opt";
              if (item.hidden.includes(i)) cls += " hidden";
              if (answered) {
                if (i === item.correctIndex) cls += " right";
                else if (i === item.selected) cls += " wrongpick";
                else cls += " dim";
              }
              return (
                <button key={i} className={cls} disabled={answered || timeUp} onClick={() => choose(i)}>
                  <span className="letter">{answered && i === item.correctIndex ? "✓" : answered && i === item.selected ? "✗" : LETTERS[i]}</span>
                  <span className="grow">{o}</span>
                </button>
              );
            })}
          </div>
        </div>

        {answered && (
          <div className={`feedback ${right ? "ok" : "no"}`}>
            <div className="row">
              <Emoji e={right ? "🎉" : "😅"} size={30} motion={right ? "bounce" : "wiggle"} />
              <span className="shout">{shout}</span>
            </div>
            {!right && (
              <div className="mt8">
                <span className="dim">{s.correctAnswerIs}</span> <b style={{ color: "#86efac" }}>{item.q.correct}</b>
              </div>
            )}
            <div className="mt8">
              <b>💡 {s.explanation}</b> <span className="dim">{item.q.explanation}</span>
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: "8px 16px max(14px, env(safe-area-inset-bottom))" }}>
        {answered ? (
          <button className={`btn block ${isLast ? "gold" : "green"}`} onClick={next}>
            {isLast ? `🏁 ${s.finish}` : `${s.next} ➜`}
          </button>
        ) : (
          <div className="powers">
            <button className="power press" onClick={fifty} disabled={item.usedFifty}>
              ✂️ {s.fiftyFifty} <small>🪙{FIFTY_FIFTY_COST}</small>
            </button>
            <button className="power press" onClick={extra} disabled={extraUsed >= MAX_EXTRA_TIME}>
              ⏳ {s.extraTime} <small>🪙{EXTRA_TIME_COST}</small>
            </button>
          </div>
        )}
      </div>

      {comboPop && <div className="combo-pop" key={comboPop.k}>🔥 {s.combo(comboPop.n)}</div>}
      {comboPop && <Confetti trigger={comboPop.k} pieces={40} emojis={["🔥", "⭐"]} />}
      {toast}

      {timeUp && (
        <div className="overlay">
          <div className="center pop-in">
            <Emoji e="⏰" size={90} motion="wiggle" />
            <h1 className="mt12">{s.timeUp}</h1>
          </div>
        </div>
      )}

      {askQuit && !timeUp && (
        <Modal onClose={() => setAskQuit(false)}>
          <div className="center">
            <Emoji e="🥺" size={60} motion="wiggle" />
            <h2 className="mt8">{s.quitTitle}</h2>
            <p className="dim">{s.quitBody}</p>
          </div>
          <div className="row mt12">
            <button
              className="btn red sm"
              onClick={() => {
                finished.current = true;
                nav.back();
              }}
            >
              {s.quitYes}
            </button>
            <button className="btn green sm grow" onClick={() => setAskQuit(false)}>
              💪 {s.keepPlaying}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
