// "What does this teach?": the one question no other check asks. A fresh model that never sees the word, the plan or the
// code says what it thinks an animation teaches; then it must pick the real meaning out of its own wrong guesses.
//   node scripts/guess.mjs <card id> --ideas plan.md --model basalt       (Stage 1: the plan's ideas as text, about 10 s
//        each, before any layout: a story that reads as something else in words will not read better in pictures)
//   node scripts/guess.mjs <card id> --model basalt [--layout layout.json] [--recipe r.json] [--times 0.5,2,4]
//        (the rough layout or the finished scene: the moments in order, from the learner's seat, the word hidden; in
//        a layout, stand-in boxes get their object's name written on them, since nobody can guess a grey box)
//   --quick: guesses only, no picking (many ideas at once, --jobs 3 of them side by side); a layout may carry "payoff": <second>
//   The guesser is told the kind of word (a thing, an action, a quality: the card's `pos`), as a learner is: 戸 "door" was
//   counted LOST for "enter".
//   --dry: only the picture / the prompts, no model; --out dir
// Verdicts: GUESSED (said it without help), PICKED (not said, but chosen over its own guesses, both times), LOST (another
// reading won: the report names it, which is what the scene really says). Exit 1 when LOST.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ideasOf } from './lib/plan-rules.mjs';
import { modelFlags, askModel } from './lib/ask-model.mjs';
import { kindOf } from './lib/idea-stage.mjs';
import { guessPrompt, samePrompt, pickPrompt, verdictOf, wordsOf, momentsOf, exactHits } from './lib/guess.mjs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(k);
const id = process.argv[2];
if (!id || id.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(id ? 2 : 0); }
const card = JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')), meaning = card.meaning, OUT = arg('--out', `.cache/guess/${id}`), DRY = has('--dry');
mkdirSync(OUT, { recursive: true });
const kind = kindOf(card.pos), QUICK = has('--quick'), JOBS = Math.max(1, Number(arg('--jobs', '1')) || 1), leaky = wordsOf(meaning);
const flags = DRY ? null : modelFlags(arg('--model', 'basalt'));

const cases = [];
if (arg('--ideas')) {
  const { pick, ideas } = ideasOf(readFileSync(arg('--ideas'), 'utf8'));
  if (!ideas.length) { console.log('ERROR: no "## Ideas" list in the plan'); process.exit(2); }
  for (const i of ideas) cases.push({ label: `idea ${i.n}${i.n === pick ? ' (your pick)' : ''}`, pick: i.n === pick, text: i.body.replace(/\s*Scores?:.*$/s, '').replace(/\s+/g, ' ').trim() });
} else {
  const raw = arg('--layout') ? JSON.parse(readFileSync(arg('--layout'), 'utf8')) : null, layout = raw?.vignette ?? raw, loop = layout?.loop ?? 7;
  let recipe = arg('--recipe');
  if (layout) { recipe = `${OUT}/layout-effect.json`; writeFileSync(recipe, JSON.stringify({ ...card.effect, vignette: layout })); 
    // (a stand-in box named after the word itself would give it away: no name on it)
    writeFileSync(`${OUT}/tags.json`, JSON.stringify({ ...layout, things: (layout.things ?? []).map((t) => (leaky.some((w) => String(t.object ?? '').includes(w)) ? { ...t, object: undefined } : t)) })); }
  const times = arg('--times') ? arg('--times').split(',').map(Number) : momentsOf(Number.isFinite(layout?.payoff) ? `Payoff: ${layout.payoff}: x` : arg('--plan') && existsSync(arg('--plan')) ? readFileSync(arg('--plan'), 'utf8') : '', loop);
  writeFileSync(`${OUT}/moments.json`, JSON.stringify([{ goal: 'strip', probe: 'strip', choices: ['a', 'b'], answer: 'a', t: times }]));
  const r = spawnSync(process.execPath, ['scripts/probe.mjs', id, '--probes', `${OUT}/moments.json`, '--dry', '--out', OUT, ...(recipe ? ['--recipe', recipe] : []), ...(layout ? ['--tags', `${OUT}/tags.json`] : [])], { encoding: 'utf8' });
  if (r.status !== 0 || !existsSync(`${OUT}/probe-1.png`)) { console.log(`ERROR: no picture: ${(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' ')}`); process.exit(2); }
  cases.push({ label: layout ? 'the rough scene' : 'the scene', pick: true, img: `${OUT}/probe-1.png`, n: times.length, tags: !!layout });
}

const out = [], leaks = leaky;
let lost = false;
const todo = [...cases.entries()];
async function one([k, c]) {
  // a text that already says the word can't be guessed at fairly: the word is blanked out
  const text = c.text?.replace(new RegExp(`\\b(${leaks.join('|')})\\w*`, 'gi'), '___');
  const first = guessPrompt({ ...c, text, kind });
  if (DRY) { writeFileSync(`${OUT}/case-${k + 1}.md`, first); out[k] = `  ${c.label}: ${c.img ?? `${OUT}/case-${k + 1}.md`} (--dry: not asked)`; return; }
  const say = async (prompt, key, img, tag) => { const v = await askModel(flags, prompt, { key, img, log: `${OUT}/case-${k + 1}-${tag}` }); if (v.error) { console.log(`ERROR: ${v.error}`); process.exit(2); } return v; };
  const g = await say(first, 'guesses', c.img, 'guess'), guesses = (Array.isArray(g.guesses) ? g.guesses : []).map(String).filter(Boolean).slice(0, 4);
  if (!guesses.length) { console.log('ERROR: no guesses in the answer'); process.exit(2); }
  const same = await say(samePrompt(meaning, guesses), 'same', null, 'same'), hit = [...new Set([...exactHits(meaning, guesses), ...(Array.isArray(same.same) ? same.same : []).map(Number).filter((n) => n >= 1 && n <= guesses.length)])].sort((p, q) => p - q);
  let picks = [];
  if (!hit.includes(1) && !QUICK) for (const turn of [0, 1]) { const { prompt, order } = pickPrompt({ ...c, text }, meaning, guesses.filter((_, i) => !hit.includes(i + 1)), turn); const v = await say(prompt, 'answer', c.img, `pick${turn + 1}`); picks.push(order['ABCDEFGH'.indexOf(String(v.answer).trim().charAt(0).toUpperCase())] ?? '?'); }
  const v = verdictOf(meaning, guesses, hit, picks);
  if (c.pick && v.verdict === 'LOST') lost = true;
  out[k] = `  ${v.verdict} ${c.label}: ${v.text}${v.verdict === 'LOST' && g.why ? ` What it saw: ${String(g.why).slice(0, 260)}` : ''}`;
}
await Promise.all(Array.from({ length: Math.min(JOBS, cases.length) }, async () => { while (todo.length) await one(todo.shift()); }));
const report = [`## What does it teach? ${DRY ? 'not asked' : lost ? 'LOST' : 'READS'} (a fresh model, the word hidden; the meaning is "${meaning}")`, '', ...out, ''].join('\n');
console.log(report); writeFileSync(`${OUT}/report.txt`, report);
process.exit(lost ? 1 : 0);
