// Which of a plan's three ideas to build, settled before any layout (scripts/qwen-watch.mjs ideaStage). Pure, so tests
// can run it. In the 2026-12-22 trials what an idea read as in words and rough boxes was what the finished scene read as,
// six times out of six, so the cheap test comes first.
const RANK = { GUESSED: 2, PICKED: 1, LOST: 0 };
// guess.mjs --ideas prints "  LOST idea 2 (your pick): reads as ..." -> { 2: { verdict, first, text } }
export function ideaVerdicts(out) {
  const v = {};
  for (const l of String(out).split(/\r?\n/)) { const m = /^\s+(GUESSED|PICKED|LOST) idea (\d+)(?: \(your pick\))?: (.*)$/.exec(l); if (m) v[Number(m[2])] = { verdict: m[1], first: / first$/.test(m[3]), text: m[3] }; }
  return v;
}
// scores: [{ idea, instant, story, life, new, sense, why }] -> { n, ok, why } (ok: it can be planned as it stands)
// who can act in a scene, in plain words, for the idea stage: only models that move and read at a glance from the seat. (The
// static cat, birds and mice are left out on purpose: 難しい and 戸 were planned round a cat that looks like a grey donkey.)
export const ACTORS = 'people: a boy, a girl, a man, a woman, an old man, an old woman, a worker, a chef, a doctor, a man or woman in a suit, a man or woman in a kimono. Animals: a dog (shiba, husky, pug), a fox, a wolf, a deer, a horse, a cow, a pig, a sheep, a llama, an elephant, a chick, fish, a whale, a dolphin, a shark';
// the kind of word a card teaches, from the dictionary's part of speech (the learner always knows this much)
export function kindOf(pos = '') {
  const p = String(pos).split(',')[0];
  if (/^(adj|adj-i|adj-ix|adj-na|adj-no|adj-pn|adj-f)$/.test(p)) return 'a QUALITY: how something or someone is (such as "tall" or "tired"), not what they do';
  if (/^v/.test(p)) return 'an ACTION: what someone or something does';
  if (/^(n|pn)$/.test(p)) return 'the NAME of a thing, a person, a place, a time or an event (a noun), not an action';
  return null;
}
// the ideas worth staging, best first: guessed ones, then the judge's total; a senseless one only when nothing else is left
export function finalists(ideas, verdicts, scores, n = 3) {
  const order = [], left = [...ideas];
  while (left.length && order.length < n) { const s = settle(left, verdicts, scores); order.push(left.splice(left.findIndex((i) => i.n === s.n), 1)[0]); }
  return order;
}
// the plan's Ideas section for the finalists, numbered 1..n, with the judge's own scores (plan_lint wants exactly three)
export function ideasSection(list, scores, pick) {
  const K = ['instant', 'story', 'life', 'new', 'sense'], row = (i, k) => { const s = scores.find((x) => Number(x.idea) === i.n) ?? {}, v = K.map((q) => Number(s[q]) || 0); return `${k + 1}. ${i.body.replace(/\s+/g, ' ').trim()} Scores: ${K.map((q, j) => `${q} ${v[j]}`).join(', ')} = ${v.reduce((a, b) => a + b, 0)}`; };
  return setPick(`## Ideas\n${list.map(row).join('\n')}\n`, pick);
}
// staged versions: [{ n, verdict, first }] -> the indexes that tie for best (a picture comparison settles those)
export function leaders(list) {
  const r = (x) => (x.verdict ? RANK[x.verdict] + (x.first ? 0.5 : 0) : -1), top = Math.max(...list.map(r));
  return list.map((x, i) => (r(x) === top ? i : -1)).filter((i) => i >= 0);
}
export function settle(ideas, verdicts, scores) {
  const total = (s) => ['instant', 'story', 'life', 'new', 'sense'].reduce((a, k) => a + (Number(s?.[k]) || 0), 0);
  const rows = ideas.map(({ n }) => { const v = verdicts[n], s = scores.find((x) => Number(x.idea) === n); return { n, v, s, sense: Number(s?.sense ?? 0), rank: v ? RANK[v.verdict] + (v.first ? 0.5 : 0) : 0, total: total(s) }; })
    .sort((a, b) => (b.sense >= 2) - (a.sense >= 2) || Math.floor(b.rank) - Math.floor(a.rank) || b.total - a.total || b.rank - a.rank);
  const b = rows[0];
  return { n: b.n, ok: b.sense >= 2 && b.rank >= 1, why: rows.map((r) => `idea ${r.n}: ${r.v ? `${r.v.verdict}, ${r.v.text}` : 'not asked'}; judge ${r.total} of 15${r.s?.why ? ` (${r.s.why})` : ''}`) };
}
// the pick and a line that says it was settled by the tests (plan_lint then lets the planner's own scores disagree)
export function setPick(md, n) {
  const line = `**Pick: idea ${n}**`, old = /^\*{0,2}Pick:\s*idea\s*\d+\*{0,2}[ \t]*$/mi, t = md.replace(/^Settled: idea \d+.*\n?/gm, '');
  return `${(old.test(t) ? t.replace(old, line) : `${t.trimEnd()}\n\n${line}`).trimEnd()}\n\nSettled: idea ${n} (tested on a fresh model before the plan)\n`;
}
