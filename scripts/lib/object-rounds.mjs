// When is an object good enough for its card, and which version of it is kept? (object tasks, scripts/qwen-watch.mjs)
// brad, 2026-12-21: two cards were held although their objects were recognised, one over a part the card view can't
// show, one over a part a few pixels wide. So: what the object IS always counts; a part of it gets ONE
// repair round, then the card goes ahead with a note. And the best version is kept, not the last one.
export const SOFT_ROUNDS = 1;

// One round's findings -> 'done' (nothing wrong), 'accept' (only parts, and they had their repair round) or 'again'.
// measured: the numbers (size, resting, draw calls); hard: not recognised / wrong state; soft: a part no view shows.
export function verdict({ measured = [], hard = [], soft = [] }, round) {
  if (measured.length || hard.length) return 'again';
  if (!soft.length) return 'done';
  return round > SOFT_ROUNDS ? 'accept' : 'again';
}

// The versions tried, worst things first: failed numbers, then not recognised, then the describe-it check, then parts.
const rank = (v) => [v.measured?.length ?? 0, v.asked === false ? 1 : 0, v.hard?.length ?? 0, v.odd?.length ?? 0, v.soft?.length ?? 0];
export function best(tries) {
  let b = null;
  for (const t of tries) {   // a tie goes to the later version
    const c = b && rank(t).map((x, i) => x - rank(b)[i]).find((d) => d !== 0);
    if (!b || c === undefined || c < 0) b = t;
  }
  return b;
}
// good enough for the card although not perfect: measured, recognised, nothing odd; only parts missing
export const usable = (t) => !!t && t.asked !== false && !t.measured?.length && !t.hard?.length && !t.odd?.length;

// Not recognised on its own, but whole and measured: a gold ring on the ground or a hood is hard to name with nothing round
// it (2026-12-22: みんな and 顔 stopped on those). The scene goes ahead and says what it is; the finished scene has its own test.
export const passable = (t) => !!t && t.asked !== false && !t.measured?.length;

// The real object stands where the plan had a plain box, and a rounded thing covers less of the picture than its box.
// 192's object showed 9.6% where the plan, tuned on a box, asked 12; the card rule (plan-a-card "The key things show") is
// 8. A size goal above the rule that the real object misses becomes the rule's own number. Returns the goals changed.
export const BIG_RULE = 8;
export function easeBig(goals, fails) {
  const eased = [];
  for (const g of goals) if (g?.big && g.min > BIG_RULE && fails.some((l) => l.trim().startsWith(`FAIL ${g.goal ?? JSON.stringify(g)}`))) { eased.push(`"${g.goal}": ${g.min} -> ${BIG_RULE}`); g.min = BIG_RULE; }
  return eased;
}
