// Student profile & progress, kept only in this browser (localStorage).
import { useSyncExternalStore } from "react";
import { BADGES, badgeById, coinsFor, levelForXp, starsFor, xpFor } from "./game.js";

const KEY = "dreamict.profile.v1";
const MAX_HISTORY = 30;

const DEFAULT = {
  name: "",
  medium: null, // "en" | "si"
  xp: 0,
  coins: 50,
  quizzesDone: 0,
  streak: 0,
  lastPlayDay: -1,
  badges: [],
  lessons: {}, // lessonId -> { bestPercent, bestStars, attempts }
  history: [], // { grade, lessonId, lessonTitle, percent, stars, at }
  botQuestions: 0,
  soundOn: true,
  musicOn: false,
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    /* private mode or blocked storage – fall back to memory */
  }
  return { ...DEFAULT };
}

let state = load();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function getProfile() {
  return state;
}

export function update(patch) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  persist();
  listeners.forEach((l) => l());
}

export function useProfile() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state
  );
}

export const level = (p) => levelForXp(p.xp);
export const totalStars = (p) => Object.values(p.lessons).reduce((s, l) => s + (l.bestStars || 0), 0);

const todayDay = () => {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
};

export function spendCoins(n) {
  if (state.coins < n) return false;
  update({ coins: state.coins - n });
  return true;
}

export function resetProgress() {
  update({ ...DEFAULT, name: state.name, medium: state.medium, soundOn: state.soundOn, musicOn: state.musicOn });
}

/** Saves a finished quiz and returns the rewards (XP, coins, stars, new badges, level-up). */
export function recordQuiz({ grade, lessonId, lessonTitle, lessonIdsInGrade, correct, total, bestCombo, timeLeftRatio, usedHalfTimeOrLess }) {
  const p = state;
  const percent = total === 0 ? 0 : Math.floor((correct * 100) / total);
  const stars = starsFor(percent);
  const xp = xpFor(correct, total, bestCombo, timeLeftRatio);
  const coins = coinsFor(correct, stars);

  const today = todayDay();
  const streak = p.lastPlayDay === today ? Math.max(1, p.streak) : p.lastPlayDay === today - 1 ? p.streak + 1 : 1;

  const old = p.lessons[lessonId] || { bestPercent: 0, bestStars: 0, attempts: 0 };
  const improved = old.attempts > 0 && percent > old.bestPercent;
  const lessons = {
    ...p.lessons,
    [lessonId]: { bestPercent: Math.max(old.bestPercent, percent), bestStars: Math.max(old.bestStars, stars), attempts: old.attempts + 1 },
  };
  const quizzes = p.quizzesDone + 1;
  const newXp = p.xp + xp;
  const oldLevel = levelForXp(p.xp);
  const newLevel = levelForXp(newXp);

  const earned = new Set(["first_quiz"]);
  if (percent === 100) earned.add("perfect");
  if (percent >= 80 && usedHalfTimeOrLess) earned.add("speedster");
  if (bestCombo >= 5) earned.add("combo5");
  if (bestCombo >= 10) earned.add("combo10");
  if (streak >= 3) earned.add("streak3");
  if (streak >= 7) earned.add("streak7");
  if (quizzes >= 10) earned.add("quizzes10");
  if (quizzes >= 50) earned.add("quizzes50");
  if (Object.values(lessons).reduce((s, l) => s + l.bestStars, 0) >= 30) earned.add("stars30");
  if (lessonIdsInGrade.length && lessonIdsInGrade.every((id) => (lessons[id]?.bestStars || 0) > 0)) earned.add("grade_master");
  if (improved) earned.add("comeback");
  const hour = new Date().getHours();
  if (hour >= 21) earned.add("night_owl");
  if (hour < 7) earned.add("early_bird");
  const newBadgeIds = [...earned].filter((id) => !p.badges.includes(id));

  update({
    xp: newXp,
    coins: p.coins + coins,
    quizzesDone: quizzes,
    streak,
    lastPlayDay: today,
    badges: [...p.badges, ...newBadgeIds],
    lessons,
    history: [{ grade, lessonId, lessonTitle, percent, stars, at: Date.now() }, ...p.history].slice(0, MAX_HISTORY),
  });

  return { xp, coins, stars, percent, newBadges: newBadgeIds.map(badgeById), leveledUp: newLevel > oldLevel, newLevel };
}

/** Counts a Dream Bot question; returns a newly earned badge, if any. */
export function countBotQuestion() {
  const n = state.botQuestions + 1;
  const earn = n >= 5 && !state.badges.includes("ai_curious");
  update({ botQuestions: n, badges: earn ? [...state.badges, "ai_curious"] : state.badges });
  return earn ? badgeById("ai_curious") : null;
}

export { BADGES };
