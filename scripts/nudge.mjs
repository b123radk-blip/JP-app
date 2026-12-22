// Auto-nudge: the last few failing checks of a layout, solved by trying many small moves instead of by hand. The model
// plans the scene; this finds the numbers. (brad, 2026-12-21: half of all plan-check runs were 0.01u nudges on plans that
// were 1-3 goals short, each fix breaking another goal.)
// Usage: node scripts/nudge.mjs <card id> <layout.json> --goals g.json [--keep "desk,gal2"] [--reach 0.12] [--seconds 60]
//        [--workers 6] [--write]
//   Moves: every thing's and person's places (x, z, and y when held up), pitches, points hands go to, and the scale of
//   things with a size goal (12% at most). Never: timing, clips, what is in the scene, the goals. --keep: things that stay.
//   --reach: the most anything moves, in u. The result goes to <layout>.nudged.json (--write: over the layout itself), with
//   a list of what moved. It stops as soon as everything passes. Exit 0: all goals pass; 1: better, or no better: then the
//   goals named last can't all hold with this staging, so change the staging (or a goal), not the numbers.
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { checkedGoals, readJSON } from './lib/input-json.mjs';
import { openEngine } from './lib/check-engine.mjs';
import { knobs, cost, strategy } from './lib/nudge.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(k);
const [id, file] = process.argv.slice(2);
if (!id || !file || file.startsWith('--') || !arg('--goals')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(id ? 2 : 0); }
const T0 = Date.now(), SECONDS = Number(arg('--seconds', 60)), left = () => SECONDS * 1000 - (Date.now() - T0);
const text = readJSON(file), layout = text.vignette ?? text, goals = checkedGoals(arg('--goals')), loop = Number(layout.loop ?? 7);
const effect = { ...JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')).effect, ...(text.vignette ? text : {}), vignette: layout };
const keep = String(arg('--keep', '')).split(',').map((s) => s.trim()).filter(Boolean), names = layout.things.map((t) => String(t.name ?? t.model).toLowerCase());
const lost = keep.filter((k) => !names.includes(k.toLowerCase())); if (lost.length) { console.log(`--keep: not in the layout: ${lost.join(', ')} (it has ${names.join(', ')})`); process.exit(2); }
const { list, build } = knobs(layout.things, { keep: [...keep, ...layout.things.filter((t) => t.weather).map((t) => String(t.name).toLowerCase())], big: goals.filter((g) => g.big).map((g) => g.big), reach: Number(arg('--reach', 0.12)) });
if (!list.length) { console.log('nothing may move'); process.exit(2); }

// (a worker is a browser of its own: a page's work runs on one core. Two cores stay free for the model and the server)
const N = Math.max(1, Math.min(8, Number(arg('--workers', Math.max(1, Math.min(8, Number(process.env.JP_CPUS) || Math.floor(cpus().length / 2)))))));
const crew = await Promise.all([...Array(N)].map(() => openEngine({ id, effect, goals, loop })));
const zero = list.map(() => 0), short = (rows) => rows.filter((r) => !r.ok).map((r) => `  FAIL ${r.goal}`);
let tried = 0;
// every moment, shared out over the crew would need merging; one worker does the full check, the others go on searching
const full = async (w, x) => { tried++; const r = await w.check(build(x)); return { x, r, c: cost(r, x, base) }; };
let base = null; const start = await full(crew[0], zero); base = start.r.faults; start.c = cost(start.r, zero, base);
console.log(`Start: ${start.r.rows.length - start.r.fails} of ${start.r.rows.length} pass; ${list.length} numbers may move, ${N} worker${N > 1 ? 's' : ''}`);
let bestFull = start;
if (start.r.fails) {
  // Every try gets the short look: the worst moments of the goals that fail and the middle of every window. Only a try that
  // clears those, or beats the best so far, is measured in full; a moment that then fails joins the short look.
  const worst = (r, n) => r.rows.filter((w) => !w.ok).flatMap((w) => [...w.text.matchAll(/t\+(\d+(?:\.\d+)?):/g)].slice(0, n).map((m) => +m[1]));
  const quick = new Set(worst(start.r, 2));
  for (const g of goals) if (Array.isArray(g.t) && g.probe == null && !g.moves && !g.turns && !g.still) { const mid = (g.t[0] + g.t[1]) / 2; if (![...quick].some((q) => q >= g.t[0] && q <= g.t[1])) quick.add(Math.round(mid * 100) / 100); }
  if (!quick.size) quick.add(1);
  const looks = () => ({ moments: [...quick].sort((a, b) => a - b), fine: false });
  // passing beats everything; then no fault the start did not have
  const fresh = (f) => [...f.r.faults.keys()].filter((k) => !base.has(k)).length, better = (a, b) => !!a.r.fails !== !!b.r.fails ? !a.r.fails : a.c < b.c;
  let done = false, at = zero, atC = Infinity;
  const look = async (w, x) => { const r = await w.check(build(x), looks()); tried++; return { x, r, c: cost(r, x, base) }; };
  // a full check of a promising try; true when it settles the matter
  const settle = async (w, t) => {
    const f = await full(w, t.x);
    if (f.r.fails) for (const dt of worst(f.r, 1)) if (quick.size < 16) quick.add(dt);
    if (better(f, bestFull)) bestFull = f;
    if (!f.r.fails && !fresh(f)) done = true;
    return done;
  };
  const crewDo = async (tries) => { const out = []; let k = 0; await Promise.all(crew.map(async (w) => { while (k < tries.length && !done && left() > 0) { const t = await look(w, tries[k++]); out.push(t); if (!t.r.fails) await settle(w, t); } })); return out.sort((a, b) => a.c - b.c); };
  // First plain moves, one more per round, whole things before single places: most stuck plans are one or two of them away,
  // and a short list of moves is easy to read. The three best layouts go on side by side, no two short of the same goals:
  // clearing the easy goal first is often the road that never clears the hard one.
  const lacks = (t) => t.r.rows.filter((w) => !w.ok).map((w) => w.goal).sort().join('|'), key = (x) => x.map((v) => v.toFixed(2)).join();
  for (const pool of [(k) => k.whole, () => true]) {
    let beam = [await look(crew[0], at)], size = [0.35, 0.8], known = new Set([key(at)]);
    for (let round = 0; round < 6 && !done && left() > 0; round++) {
      const tries = [];
      for (const b of beam) list.forEach((k, n) => { if (pool(k)) for (const s of size) for (const d of [-s, s]) { const v = Math.max(-1, Math.min(1, b.x[n] + d)), x = b.x.map((o, m) => (m === n ? v : o)), id = key(x); if (!known.has(id)) { known.add(id); tries.push(x); } } });
      const was = beam[0].c, got = await crewDo(tries); if (done) break;
      const next = []; for (const t of [...got, ...beam].sort((a, b) => a.c - b.c)) { if (next.length < 3 && !next.some((o) => lacks(o) === lacks(t))) next.push(t); }
      beam = next; if (beam[0].c < was - 0.01) await settle(crew[0], beam[0]);
      if (beam[0].c > was - 0.03) { if (size[0] < 0.1) break; size = size.map((v) => v / 2.5); }
    }
    at = beam[0].x; atC = beam[0].c;
    if (done || left() <= 0) break;
  }
  // what is left needs several things to move at once
  const es = strategy(list.length, { lambda: Math.max(10, N * 2), sigma: 0.2 }); es.centre(at);
  let batch = [], bar = atC;
  await Promise.all(crew.map(async (w) => {
    while (!done && left() > 0) {
      const t = await look(w, es.ask()); batch.push(t);
      if (batch.length >= es.lambda) { es.tell(batch); batch = []; }
      if (!done && (!t.r.fails || t.c < bar - 0.03)) { bar = Math.min(bar, t.c); await settle(w, t); }
    }
  }));
  // fewer and smaller moves when they do as well: drop the small ones
  if (!bestFull.r.fails) for (const cut of [0.35, 0.15]) { const f = await full(crew[0], bestFull.x.map((v) => (Math.abs(v) < cut ? 0 : v))); if (!f.r.fails && fresh(f) <= fresh(bestFull)) { bestFull = f; break; } }
}
await Promise.all(crew.map((w) => w.close()));

const { x, r } = bestFull, out = has('--write') ? file : file.replace(/\.json$/, '.nudged.json'), things = build(x);
const moved = list.map((k, i) => [k, Math.max(-1, Math.min(1, x[i])) * k.max]).filter(([k, v]) => Math.abs(v) >= (k.max > 1 ? 0.5 : 0.004)).sort((a, b) => Math.abs(b[1] / b[0].max) - Math.abs(a[1] / a[0].max));
if (bestFull !== start) { const next = { ...layout, things }; writeFileSync(out, `${JSON.stringify(text.vignette ? { ...text, vignette: next } : next, null, 1)}\n`); }
console.log(`${r.fails ? (bestFull === start ? 'No better' : 'Better') : 'All pass'}: ${r.rows.length - r.fails} of ${r.rows.length} (${tried} layouts tried in ${Math.round((Date.now() - T0) / 1000)} s)${bestFull === start ? '' : `; saved to ${out}`}`);
if (moved.length) console.log(`Moved: ${moved.map(([k, v]) => `${k.name} ${v > 0 ? '+' : ''}${k.max > 1 ? `${Math.round(v)}°` : / scale$/.test(k.name) ? `${Math.round(v * 100)}%` : `${v.toFixed(3)}u`}`).join(', ')}`);
if (r.fails) console.log(`Still short, and no small move clears ${r.fails > 1 ? 'them all' : 'it'}: change the staging or the goal, not the numbers:\n${r.rows.filter((w) => !w.ok).map((w) => `  ${w.text.slice(0, 260)}`).join('\n')}`);
process.exit(r.fails ? 1 : 0);
