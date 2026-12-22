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
