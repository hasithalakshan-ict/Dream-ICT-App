// Loads the question banks from /questions/{en|si}/gradeN.json.
// Format: { grade, lessons: [{ id, emoji, title, questions: [[q, correct, w1, w2, w3, explanation], ...] }] }

const cache = new Map();

export async function loadGrade(medium, grade) {
  const key = `${medium}/${grade}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      fetch(`/questions/${medium}/grade${grade}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((d) => ({
          grade: d.grade,
          lessons: d.lessons.map((l, i) => ({
            id: l.id,
            number: i + 1,
            emoji: l.emoji,
            title: l.title,
            questions: l.questions.map((q, qi) => ({
              id: `${l.id}q${qi}`,
              text: q[0],
              correct: q[1],
              wrong: [q[2], q[3], q[4]],
              explanation: q[5],
            })),
          })),
        }))
        .catch((e) => {
          cache.delete(key);
          throw e;
        })
    );
  }
  return cache.get(key);
}

export function preloadAll(medium) {
  [6, 7, 8, 9, 10, 11].forEach((g) => loadGrade(medium, g).catch(() => {}));
}
