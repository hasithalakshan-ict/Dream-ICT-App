// Gamification rules (same numbers as the Android app).

export const XP_PER_CORRECT = 10;
export const COINS_PER_CORRECT = 2;
export const FIFTY_FIFTY_COST = 15;
export const EXTRA_TIME_COST = 20;
export const EXTRA_TIME_SECONDS = 120;
export const MAX_EXTRA_TIME = 2;
export const SECONDS_PER_QUESTION = 90; // 20 questions → 30 minutes

export const xpForLevel = (level) => 50 * (level - 1) * level;
export function levelForXp(xp) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}
export function levelProgress(xp) {
  const lv = levelForXp(xp);
  const start = xpForLevel(lv);
  const end = xpForLevel(lv + 1);
  return Math.min(1, Math.max(0, (xp - start) / Math.max(1, end - start)));
}

const titlesEn = ["Rookie Coder", "Byte Explorer", "Pixel Pro", "Data Ninja", "Logic Wizard", "Code Master", "Cyber Hero", "Network Knight", "ICT Legend", "Dream Champion"];
const titlesSi = ["නවක කෝඩර්", "බයිට් ගවේෂක", "පික්සල් ප්‍රෝ", "දත්ත නින්ජා", "තර්ක මායාකරු", "කේත ශූරයා", "සයිබර් වීරයා", "ජාල රණශූරයා", "ICT පුරාවෘත්තය", "සිහින ශූරයා"];
const levelEmojis = ["🐣", "🧭", "🎨", "🥷", "🧙", "👨‍💻", "🦸", "🛡️", "🏆", "👑"];
const clampIdx = (l) => Math.min(titlesEn.length - 1, Math.max(0, l - 1));
export const levelTitle = (level, medium) => (medium === "si" ? titlesSi : titlesEn)[clampIdx(level)];
export const levelEmoji = (level) => levelEmojis[clampIdx(level)];

export const starsFor = (p) => (p >= 90 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0);

export function xpFor(correct, total, bestCombo, timeLeftRatio) {
  const base = correct * XP_PER_CORRECT;
  const comboBonus = Math.max(0, bestCombo - 2) * 5;
  const accuracy = total === 0 ? 0 : correct / total;
  const speedBonus = accuracy >= 0.6 ? Math.round(Math.min(1, Math.max(0, timeLeftRatio)) * 50) : 0;
  const perfectBonus = total > 0 && correct === total ? 100 : 0;
  return base + comboBonus + speedBonus + perfectBonus;
}
export const coinsFor = (correct, stars) => correct * COINS_PER_CORRECT + stars * 10;

export const mood = (p) => (p === 100 ? "🏆" : p >= 90 ? "🤩" : p >= 75 ? "😎" : p >= 60 ? "😊" : p >= 40 ? "🙂" : "💪");

export const BADGES = [
  ["first_quiz", "🐣", "First Steps", "පළමු පියවර", "Finish your first quiz", "පළමු ප්‍රශ්නාවලිය අවසන් කරන්න"],
  ["perfect", "💯", "Perfect Score", "පූර්ණ ලකුණු", "Get 100% in a quiz", "ප්‍රශ්නාවලියකින් 100% ලබා ගන්න"],
  ["speedster", "⚡", "Speed Star", "වේග තරුව", "Score 80%+ using less than half the time", "අඩක් කාලය තුළ 80%+ ලබා ගන්න"],
  ["combo5", "🔥", "Combo King", "කොම්බෝ රජු", "5 correct answers in a row", "අඛණ්ඩව නිවැරදි පිළිතුරු 5ක්"],
  ["combo10", "🚀", "Unstoppable", "නතර කළ නොහැකි", "10 correct answers in a row", "අඛණ්ඩව නිවැරදි පිළිතුරු 10ක්"],
  ["streak3", "📅", "3-Day Streak", "දින 3ක ධාරාව", "Practise 3 days in a row", "දින 3ක් අඛණ්ඩව පුහුණු වන්න"],
  ["streak7", "🗓️", "Week Warrior", "සති වීරයා", "Practise 7 days in a row", "දින 7ක් අඛණ්ඩව පුහුණු වන්න"],
  ["quizzes10", "🎯", "Quiz Lover", "ප්‍රශ්න ලෝලියා", "Finish 10 quizzes", "ප්‍රශ්නාවලි 10ක් අවසන් කරන්න"],
  ["quizzes50", "🤖", "Quiz Machine", "ප්‍රශ්න යන්ත්‍රය", "Finish 50 quizzes", "ප්‍රශ්නාවලි 50ක් අවසන් කරන්න"],
  ["stars30", "⭐", "Star Collector", "තරු එකතුකරු", "Collect 30 stars", "තරු 30ක් එකතු කරන්න"],
  ["grade_master", "🎓", "Grade Master", "ශ්‍රේණි ශූරයා", "Earn stars in every lesson of a grade", "ශ්‍රේණියක සියලු පාඩම්වලින් තරු ලබා ගන්න"],
  ["comeback", "💪", "Never Give Up", "අත් නොහරින්න", "Retry a lesson and beat your best", "පාඩමක් නැවත කර වැඩි ලකුණු ලබා ගන්න"],
  ["ai_curious", "🧠", "Curious Mind", "කුතුහලය", "Ask Dream Bot 5 questions", "Dream Bot ගෙන් ප්‍රශ්න 5ක් අසන්න"],
  ["night_owl", "🦉", "Night Owl", "රාත්‍රී බකමූණා", "Finish a quiz after 9 PM", "රාත්‍රී 9 න් පසු ප්‍රශ්නාවලියක් කරන්න"],
  ["early_bird", "🌅", "Early Bird", "උදෑසන කුරුල්ලා", "Finish a quiz before 7 AM", "උදේ 7 ට පෙර ප්‍රශ්නාවලියක් කරන්න"],
].map(([id, emoji, titleEn, titleSi, descEn, descSi]) => ({ id, emoji, titleEn, titleSi, descEn, descSi }));

export const badgeById = (id) => BADGES.find((b) => b.id === id);
export const badgeTitle = (b, m) => (m === "si" ? b.titleSi : b.titleEn);
export const badgeDesc = (b, m) => (m === "si" ? b.descSi : b.descEn);

export const GRADE_COLORS = {
  6: ["#22D3EE", "#3B82F6"],
  7: ["#34D399", "#059669"],
  8: ["#F472B6", "#DB2777"],
  9: ["#FBBF24", "#F97316"],
  10: ["#A78BFA", "#7C3AED"],
  11: ["#FF6B6B", "#E11D48"],
};
export const GRADES = [6, 7, 8, 9, 10, 11];

export function formatTime(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
