import { checkedGoals } from './lib/input-json.mjs';
// A card's scene checked for how it MOVES, which still pictures and inspect.mjs's 0.5 s scan can't see: snaps (a head,
// hand or prop that jumps in one frame), a loop whose end doesn't meet its start, a setup pose that jumps when the strokes
// finish; plus a beat timeline (what moves when, by how much) to hold against the plan's beats, and motion goals
// ("moves", "turns", "still") from a plan's goals file. Numbers only, no pictures: about 10-20 s.
// Usage: node scripts/motion.mjs <card id> [--loop 8] [--goals g.json] [--what door,hand] [--step 0.033] [--all]
//   --loop: the action's loop in s (default: found by the script, up to 12 s); --goals: the plan's goals file (only its
//   moves / turns / still goals are checked here, the rest by inspect.mjs); --what: timeline lines that mention any of
//   the words; --all: also unnamed meshes in the timeline. Exit 1 on a snap or a failing motion goal.
// Times are seconds after the last stroke (t+0 = the action starts), lengths in u (the kanji's height): x from the
// kanji's right edge (- is toward the kanji), y up, z toward the viewer. A part may opt out of the snap check on purpose
// (a raindrop that jumps back up, a cut) with `mesh.userData.snaps = true`; kit effects that fly (userData.flies) are skipped.
// Motion goals (in the same goals file as inspect's; "t": [from, to] is required):
//   { "goal": "the door swings open", "turns": "door", "min": 60, "t": [2.3, 3.3] }          (degrees between t0 and t1)
//   { "goal": "the key goes in", "moves": "key", "min": 0.1, "dir": "left", "t": [1.0, 1.7] } (u between t0 and t1;
//      "dir": up down left right toward away: only that part of the move counts; "max": at most)
//   { "goal": "the key stays in the lock", "still": "key", "t": [1.9, 3.3], "max": 0.02, "maxTurn": 5 }
// A name is a person or animal ("grandpa"), one of its parts ("grandpa right hand", "head", "left hand", "right foot",
// "hips", "chest"), or a prop or group by (part of) the name its code gives it (mesh.name = 'door').
import { readFileSync } from 'node:fs';
import { launch, serve, watchPage, quiet } from './lib/browser.mjs';
import { track } from './lib/motion-page.mjs';
import { analyse } from './lib/motion.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const id = process.argv[2];
if (!id || id.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(id ? 2 : 0); }
const goals = checkedGoals(arg('--goals'));
const step = Number(arg('--step', String(1 / 30))), given = arg('--loop') ? Number(arg('--loop')) : null, MAXLOOP = given ?? 12;

if (!(step >= 0.001 && Number.isFinite(step) && MAXLOOP > 0 && MAXLOOP / step <= 100000)) {
  console.error('SHAPE motion: use a positive loop and step, at most 100000 samples'); process.exit(2);
}
const { base, server } = await serve(), browser = await launch();
let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 480 } }), why = watchPage(page);
  const recipe = arg('--recipe') ? readFileSync(arg('--recipe'), 'utf8') : null;   // a JSON effect instead of the card's own (plan-check: the layout)
  await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0${recipe ? `&recipe=${encodeURIComponent(JSON.stringify(JSON.parse(recipe)))}` : ''}`);
  await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 })
    .catch((e) => { console.log(why(`card ${id} never got ready: ${e.message}`)); process.exit(2); });
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; });   // only the script moves the scene
  await quiet(page);
  const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
  // from just before the strokes finish to past the loop's wrap (and past a second wrap for short loops)
  const dts = []; for (let dt = -0.5; dt <= MAXLOOP + 0.5 + 1e-9; dt += step) dts.push(Math.round(dt * 1000) / 1000);
  const r = await page.evaluate(track, { times: dts.map((d) => end + d) });
  if (r.error) { console.log(`ERROR: ${r.error}`); process.exit(2); }
  const notes = await page.evaluate(() => Object.values(globalThis.__kitNotes ?? {}));   // model-kit.js: hands sent to impossible places
  r.samples.forEach((s, i) => { s.dt = dts[i]; });
  const out = analyse(r, { loop: given, maxLoop: MAXLOOP, goals, step, notes, what: (arg('--what') ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean), all: process.argv.includes('--all') });
  console.log(`# Motion: card ${id}\n\n${out.text}`);
  code = out.bad ? 1 : 0;
} finally { await browser.close(); server?.close(); }
process.exit(code);
