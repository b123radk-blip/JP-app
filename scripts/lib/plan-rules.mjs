// Rules of the skill plan-a-card that used to be advice only, made checks (scripts/plan-lint.mjs). Qwen meets what is
// checked and talks its way past what is only written (092 listed no objects "on purpose"; 091 scored a dog waiting for
// a bus 3 on instant). Pure: planRules(plan, goals, results, { meaning }) -> [{ level, rule, msg, fix }].
const yn = (g) => g.choices?.length === 2 && g.choices.every((c) => /^(yes|no)$/i.test(c));
const KEYS = ['instant', 'story', 'life', 'new', 'sense'];

// the Ideas section: each numbered idea's text and its scores (instant 3, story 2, ... sense 1)
export function ideasOf(plan) {
  const sec = plan.match(/^##\s*Ideas\b[^\n]*\n([\s\S]*?)(?=^##\s|\n\*\*Pick|^Pick|^Payoff:)/m)?.[1] ?? '';
  // top-level items: "1. ...", "- ...", "* ..." (the skill shows "- [no person]"); sub-bullets stay with their idea
  const items = sec.split(/\n(?=(?:\d+[.)]|[-*])\s)/).filter((x) => /^(?:\d+[.)]|[-*])\s/.test(x.replace(/^\n+/, '')));
  const pick = Number(plan.match(/\*{0,2}Pick:?\*{0,2}:?\s*(?:idea\s*)?(\d)/i)?.[1] ?? NaN);
  return { pick, ideas: items.map((t, i) => {
    t = t.replace(/^\n+/, '');
    const n = Number(t.match(/^(\d+)[.)]/)?.[1] ?? t.match(/\bidea\s*(\d)\b/i)?.[1] ?? i + 1);
    const body = t.split(/\bScores?\b\s*:/i)[0].replace(/^(?:\d+[.)]|[-*])\s*/, '').replace(/^\*{0,2}idea\s*\d\*{0,2}[:.]?\s*/i, '').trim();
    const sc = {}; for (const k of KEYS) { const m = t.match(new RegExp(`\\b${k}\\s*(\\d+)\\b`, 'i')); if (m) sc[k] = Number(m[1]); }
    return { n, body, scores: sc, total: KEYS.reduce((s, k) => s + (sc[k] ?? 0), 0) };
  }) };
}

export function planRules(plan, goals, results, { meaning = '' } = {}) {
  const out = [], say = (level, rule, msg, fix) => out.push({ level, rule, msg, fix });
  // 1. ideas: five scores each (sense too), the pick is the best total and makes sense
  const { pick, ideas } = ideasOf(plan);
  if (!/^##\s*Ideas\b/m.test(plan)) say('error', 'ideas', 'missing ## Ideas', 'supply three numbered ideas and a pick');
  if (ideas.length >= 3 && (ideas.length !== 3 || new Set(ideas.map(i => i.n)).size !== 3 ||
      ideas.some(i => ![1,2,3].includes(i.n) || !i.body || KEYS.some(k => i.scores[k] > 3))))
    say('error','ideas','use ideas 1, 2, 3 exactly once with scores 0 to 3','');
  if (/^##\s*Ideas\b/m.test(plan) && ideas.filter((i) => Object.keys(i.scores).length).length < 3)
    say('error', 'ideas', `read ${ideas.length} idea${ideas.length === 1 ? '' : 's'} with ${ideas.filter((i) => Object.keys(i.scores).length).length} scored: the ideas are not in the checked form (one free "score 9" is not five scores), so neither the scores nor the fresh judge can check the pick`, 'under ## Ideas write exactly "1. <idea> Scores: instant N, story N, life N, new N, sense N = total", "2. ...", "3. [no person] ..." (one numbered line each, no other items), then "**Pick: idea N**"');
  if (ideas.length >= 3) {
    const miss = ideas.filter((i) => KEYS.some((k) => i.scores[k] == null));
    if (miss.length) say('error', 'ideas', `idea ${miss.map((i) => i.n).join(', ')} lacks a score for ${KEYS.filter((k) => miss.some((i) => i.scores[k] == null)).join(', ')}`, 'score every idea "Scores: instant N, story N, life N, new N, sense N = total" (sense: does each actor have a real-life reason for what it does?)');
    if (!Number.isFinite(pick)) say('error', 'ideas', 'no "Pick: idea N" line', 'write "**Pick: idea N**" after the ideas');
    else {
      const p = ideas.find((i) => i.n === pick), best = Math.max(...ideas.map((i) => i.total));
      if (!p) say('error', 'ideas', `the pick, idea ${pick}, is not in the list`, '');
      else {
        if (p.total < best && !new RegExp(`^Settled: idea ${pick}\\b`, 'm').test(plan)) say('error', 'ideas', `the pick, idea ${pick}, scores ${p.total}, below the best (${best})`, 'pick the best total, or rescore honestly');
        if ((p.scores.sense ?? 3) < 2) say('error', 'ideas', `the pick, idea ${pick}, scores ${p.scores.sense} on sense`, 'pick an idea whose actors do what they would really do, for a reason a child knows (a cat does not read a newspaper)');
      }
    }
  }
  // 2. picture questions: the key thing and the payoff as a strip, at least 4 choices, never the word or its meaning
  const probes = goals.filter((g) => g.probe != null), words = meaning.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !/^(something|someone|thing|make|have|oneself)$/.test(w));
  if (probes.length < 2) say('error', 'probe', `${probes.length} picture question${probes.length === 1 ? '' : 's'}: the build is asked whether its key thing and its payoff read without the word`, 'one for the key thing ("What is on the stand?", t one second) and one for the payoff as a strip (t [a, b, c]: "What arrives?")');
  else if (!probes.some((g) => Array.isArray(g.t) && g.t.length >= 2 && !yn(g))) say('error', 'probe', 'no picture question about the payoff as a strip of moments', '{ "probe": "What arrives?", "choices": [...], "answer": ..., "t": [1.5, 3.2, 4.5] }');
  for (const g of probes) {
    if (!yn(g) && (g.choices?.length ?? 0) < 4) say('error', 'probe', `"${g.goal ?? g.probe}": ${g.choices?.length ?? 0} choices`, 'at least 4: the answer and what a weak build could look like');
    const leak = words.find((w) => String(g.probe).toLowerCase().includes(w));
    if (leak) say('error', 'probe', `"${g.goal ?? g.probe}" says "${leak}", a word of the card's meaning`, 'never the word or its meaning in a picture question');
  }
  // 3. warnings: fixed, or each one answered in a "## Lint notes" section (rule name + why it is fine)
  const notes = plan.match(/^##\s*Lint notes\b[^\n]*\n([\s\S]*?)(?=^##\s|$(?![\s\S]))/m)?.[1] ?? '';
  const open = [...new Set(results.filter((r) => r.level === 'warn').map((r) => r.rule))].filter((rule) => !new RegExp(`\\b${rule}\\b`, 'i').test(notes));
  for (const rule of open) say('error', 'unanswered', `the warning "${rule}" is neither fixed nor answered`, `fix it, or add under "## Lint notes" a line "- ${rule}: <why it is fine here>"`);
  return out;
}
