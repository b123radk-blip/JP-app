// What the learner sees, in numbers instead of a picture: for each moment, where the kanji, the meaning label, every
// person or animal and every named prop sit on the picture (0-100 from the left and from the top), how big against the
// kanji, what overlaps what, whether a face's eyes or a named thing can be seen from the seat (rays), and how a pool of
// many things (rain) is spread. Plus seat goals from a plan's goals file. About 3-8 s; no pictures.
// Usage: node scripts/seat.mjs <card id> [--times 1,3.5 (or --t)] [--goals g.json] [--sees "grandpa eyes,lenses"] [--pools rain]
//   [--touches "handle:guy2 right hand,book:gal2 left hand"]
//   --times: the moments to print (seconds after the last stroke; default 0.5 and the middle of the loop);
//   --goals: checks its sees / apart / spread / under goals every 0.25 s and at each window's ends and middle (exit 1 on a FAIL)
// Seat goals (in the plan's goals file, next to inspect's and motion's):
//   { "goal": "his eyes show through the lenses", "sees": "grandpa eyes", "min": 60, "t": [3, 5] }
//      (% of his eyes (or "<who> face", or a named thing) that really shows in the learner's picture: rendered, with
//      whatever is in front of it, panes veiling by what they really let through; the rays' answer and what covers it too)
//   { "goal": "his right hand holds the handle", "touches": "handle", "by": "guy2 right hand", "within": 0.015, "t": [4, 6] }
//      (the least distance from the hand's skin to the prop's surface, in u; a FAIL says which way to move the prop)
//   { "goal": "two separate rings", "apart": ["lensL", "lensR"], "min": 0.5 }
//      (their boxes on the picture are at least this far apart, in % of the picture's height; negative = overlapping)
//   { "goal": "rain all over, not in a line", "spread": "rain", "x": 0.6, "z": 0.25, "line": 0.8, "min": 20, "t": [1, 2] }
//      (the shown pieces of a many() pool cover at least x / y / z u, and don't line up: |correlation| ≤ line, default 0.6)
//   { "goal": "she stays dry", "under": "canopy", "pool": "rain", "max": 0, "t": [2.6, 6] }
//      (pieces of the pool inside the named thing's round footprint seen from above and below its middle)
import { readFileSync } from 'node:fs';
import { launch, serve, watchPage } from './lib/browser.mjs';
import { seatMap } from './lib/seat-page.mjs';
import { pixelTruth } from './lib/pixel-page.mjs';
import { mapText, judgeSeat, SEAT_GOAL } from './lib/seat.mjs';
import { goalShapes, shapeText } from './lib/plan-shapes.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const id = process.argv[2];
if (!id || id.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(id ? 2 : 0); }
const goals = (arg('--goals') ? JSON.parse(readFileSync(arg('--goals'), 'utf8')) : []).filter(SEAT_GOAL);
if (arg('--goals')) { const bad = goalShapes(JSON.parse(readFileSync(arg('--goals'), 'utf8')), 99); if (bad.length) { console.log(shapeText(bad, arg('--goals'))); console.log('stopped before measuring: fix the goals file\'s shapes, then rerun'); process.exit(2); } }
const list = (s) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const sees = [...new Set([...list(arg('--sees')), ...goals.filter((g) => g.sees).map((g) => g.sees)])];
const touches = [...list(arg('--touches')).map((x) => { const [thing, by] = x.split(':'); return { thing, by }; }), ...goals.filter((g) => g.touches).map((g) => ({ thing: g.touches, by: g.by }))]
  .filter((x, i, a) => x.thing && x.by && a.findIndex((y) => y.thing === x.thing && y.by === x.by) === i);
const pools = [...new Set([...list(arg('--pools')), ...goals.filter((g) => g.spread).map((g) => g.spread), ...goals.filter((g) => g.under).map((g) => g.pool)])];

const { base, server } = await serve(), browser = await launch();
let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 720 } }), why = watchPage(page);
  const recipe = arg('--recipe') ? readFileSync(arg('--recipe'), 'utf8') : null;   // a JSON effect instead of the card's own (plan-check: the layout)
  await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0${recipe ? `&recipe=${encodeURIComponent(JSON.stringify(JSON.parse(recipe)))}` : ''}`);
  await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 })
    .catch((e) => { console.log(why(`card ${id} never got ready: ${e.message}`)); process.exit(2); });
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; });
  const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
  const cam = await page.evaluate(() => { const { kit } = window.__app.app; return { pos: kit.camera.position.toArray(), target: kit.controls.target.toArray() }; });
  const loop = await page.evaluate((t) => { window.__app.seek(t); return window.__app.app.kit.scene.getObjectByName('vignette')?.userData.inspect?.loop ?? 7; }, end + 0.1);
  const times = arg('--times') ?? arg('--t'), show = times ? list(times).map(Number) : [0.5, Math.round(loop * 5) / 10];
  const check = []; if (goals.length) { for (let dt = 0; dt < loop - 1e-9; dt += 0.25) check.push(Math.round(dt * 100) / 100); for (const g of goals) if (Array.isArray(g.t) && g.t.length === 2) check.push(g.t[0], Math.round((g.t[0] + g.t[1]) * 50) / 100, g.t[1]); }
  const all = [...new Set([...show, ...check])].sort((a, b) => a - b);
  // a goal's rays, pixels and skin are measured only inside its window (its ends included); printed moments get everything
  const inWin = (g, dt) => !g.t || (dt >= g.t[0] - 1e-6 && dt <= g.t[1] + 1e-6), cliSees = list(arg('--sees')), cliTouch = list(arg('--touches')).length;
  const need = all.map((dt) => show.includes(dt) ? null : {
    sees: [...cliSees, ...goals.filter((g) => g.sees && inWin(g, dt)).map((g) => g.sees)],
    touches: touches.map((q, i) => i).filter((i) => i < cliTouch || goals.some((g) => g.touches && inWin(g, dt) && g.touches === touches[i].thing && g.by === touches[i].by)),
  });
  const r = await page.evaluate(seatMap, { times: all.map((d) => end + d), cam, sees, pools, need });
  if (r.error) { console.log(`ERROR: ${r.error}`); process.exit(2); }
  // what the picture really shows (pixels) and where hands really meet props (skin to surface): see lib/pixel-page.mjs
  const px = await page.evaluate(pixelTruth, { times: all.map((d) => end + d), cam, sees, touches, need });
  if (px.error) { console.log(`ERROR: ${px.error}`); process.exit(2); }
  r.moments.forEach((m, i) => { m.px = px.moments[i].seen; m.touch = px.moments[i].touch; });
  r.moments.forEach((m, i) => { m.dt = all[i]; m.aspect = 900 / 720; });
  const out = [`# Seat: card ${id} (loop ${loop} s)`, ''];
  for (const m of r.moments.filter((x) => show.includes(x.dt))) out.push(mapText(m), '');
  if (goals.length) {
    const res = judgeSeat(goals, r.moments);
    out.push(`## Seat goals: ${res.filter((x) => x[0]).length} of ${res.length} PASS`, '', ...res.map(([ok, l, w]) => `  ${ok ? 'PASS' : 'FAIL'} ${l}: ${w}`), '');
    if (res.some((x) => !x[0])) code = 1;
  }
  console.log(out.join('\n'));
} finally { await browser.close(); server?.close(); }
process.exit(code);
