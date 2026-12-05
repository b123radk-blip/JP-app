// What do these kit calls REALLY do? Runs a few lines of scene code on the real model (scene kit-try,
// vignettes/kit-try.js) and measures the result against the same model with only its clip: how far each body part moved
// and turned, where each prop ended up, how big it is, and how far it is from each hand. For planners (Opus or Qwen):
// check a gesture, a grip or a prop size before writing it into a plan. ~3 s.
// Usage: node scripts/kit-try.mjs --who grandpa --step "a.pose('Idle', t); a.nod(1, v);" --times 4,4.2
//        node scripts/kit-try.mjs --file try.json [--times 1,2]       (try.json: { who, h, at, turn, setup, step, base })
//   --setup: code run once (make props: p.cup = solidProp([[G.cyl(0.04*u, 0.04*u, 0.1*u), 0xffffff]]); p.cup.name = 'cup';
//            group.add(p.cup);), --step: code run every frame (v: seconds into the loop, t: the card's clock),
//   --base: the comparison step (default: the step's first a.pose(...) call), --at x,y,z (u) and --turn deg: where the
//   person stands, --h ADULT|TEEN|KID|number, --card <id> (default w1577670: room to the right of a two-glyph word).
//   In the code: a (the actor: every model-kit call), p, group, u, W(x, y, z) (u -> world), THREE, G, solidProp, many,
//   burst, DROP, PUFF, timeline, inOut, between, bump, lerp, rand, pop, D (degrees -> radians), K (ready props: K.teacup(u),
//   K.bucket(u) ...), mark(name, worldPoint) (a dot; the report gives each hand's gap to it). a.local(x, y, z) is in the
//   person's own heights, not u. Positions in the report are plan coordinates (u from the kanji's right edge / ground).
// Lengths in u (the kanji's height), x from the kanji's right edge, y up from the ground line, z toward the learner.
import { readFileSync } from 'node:fs';
import { launch, serve, watchPage } from './lib/browser.mjs';
import { track } from './lib/motion-page.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
if (process.argv.length < 3 || process.argv.includes('--help')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(0); }
const f = arg('--file') ? JSON.parse(readFileSync(arg('--file'), 'utf8')) : {};
const spec = { type: 'kit-try', loop: Number(arg('--loop', f.loop ?? 8)), who: arg('--who', f.who ?? null), h: arg('--h', f.h ?? 'ADULT'),
  at: arg('--at') ? arg('--at').split(',').map(Number) : f.at ?? [0.7, 0, 0], turn: Number(arg('--turn', f.turn ?? 0)), setup: arg('--setup', f.setup ?? ''), step: arg('--step', f.step ?? '') };
if (!isNaN(Number(spec.h))) spec.h = Number(spec.h);
const base = arg('--base', f.base ?? (spec.step.match(/a\.pose\([^;]*\);?/)?.[0] ?? "a.pose('Idle', t);"));
const times = arg('--times', f.times ?? '1').split(',').map(Number), card = arg('--card', 'w1577670');
const r2 = (v) => Math.round(v * 1000) / 1000, deg = (a, b) => Math.round(2 * Math.acos(Math.min(1, Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]))) * 180 / Math.PI);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const { base: url, server } = await serve(), browser = await launch();
async function run(step) {
  const page = await browser.newPage({ viewport: { width: 640, height: 480 } }), why = watchPage(page);
  const effect = { material: 'ivory', reveal: 'draw', backdrop: 'sky:day', vignette: { ...spec, step } };
  await page.goto(`${url}?preview=1&cards=${card}&card=${card}&t=0&recipe=${encodeURIComponent(JSON.stringify(effect))}`);
  await page.waitForFunction(() => window.__app?.ready === true && window.__app.info().player, null, { timeout: 90000 }).catch((e) => { console.log(why(`never got ready: ${e.message}`)); process.exit(2); });
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; });
  const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  const r = await page.evaluate(track, { times: times.map((x) => end + x) }).catch((e) => ({ error: e.message }));
  const kitError = await page.evaluate(() => globalThis.__kitError ?? null);
  await page.close();
  return { ...r, errs: kitError ? [`your ${kitError}`, ...errs] : errs };
}
try {
  const [W, Bs] = [await run(spec.step), await run(base)];
  if (W.error) { console.log(`ERROR in your code: ${W.error}`); process.exit(1); }
  if (W.errs.length) console.log(`ERROR: ${W.errs[0]} (the numbers below run without the broken part)\n`);
  console.log(`# kit-try: ${spec.who ?? '(no person)'} at ${spec.at.join(', ')}, turned ${spec.turn}°; compared with: ${base}\n`);
  const T0 = W.tracks;
  times.forEach((x, i) => {
    // positions from W(0, 0, 0) (the scene's 'kit origin' dot): plan coordinates, the same in both runs
    const toPlan = (rows, T) => {
      const z0 = rows.find((r) => T[r[0]].name === 'kit origin'), o3 = z0 ? z0.slice(1, 4) : [0, 0, 0];
      return rows.filter((r) => T[r[0]].name !== 'kit origin').map((r) => { const c = r.slice(); for (let j = 0; j < 3; j++) c[1 + j] -= o3[j]; if (c.length >= 16) for (let j = 0; j < 6; j++) c[10 + j] -= o3[j % 3]; return c; });
    };
    const rows = toPlan(W.samples[i].row, T0), b = new Map(Bs.samples?.[i] ? toPlan(Bs.samples[i].row, Bs.tracks).map((r) => [Bs.tracks[r[0]].name, r]) : []), T = W.tracks;
    console.log(`## t+${x}`);
    const hands = rows.filter((r) => T[r[0]].kind === 'bone' && / (right|left) hand$/.test(T[r[0]].name));
    for (const r of rows) {
      const t = T[r[0]];
      if (t.kind === 'bone') {
        const o = b.get(t.name), moved = o ? r2(dist(r.slice(1), o.slice(1))) : null, turned = o ? deg(r.slice(1), o.slice(1)) : null;
        console.log(`  ${t.name}: at ${r.slice(1, 4).map(r2).join(', ')}${o ? `; vs the plain clip: moved ${moved}u, turned ${turned}°` : ''}`);
      } else if (t.kind !== 'body' && r[9]) {
        const bx = r.slice(10, 16), size = bx.length === 6 ? `${r2(bx[3] - bx[0])} x ${r2(bx[4] - bx[1])} x ${r2(bx[5] - bx[2])}` : '?';
        const gaps = hands.map((h) => { const pt = h.slice(1, 4), g = bx.length === 6 ? Math.hypot(Math.max(0, bx[0] - pt[0], pt[0] - bx[3]), Math.max(0, bx[1] - pt[1], pt[1] - bx[4]), Math.max(0, bx[2] - pt[2], pt[2] - bx[5])) : null; return `${T[h[0]].name.replace(/^.* (right|left) hand$/, '$1 hand')} ${g === 0 ? 'inside its box' : `${r2(g)}u`}`; });
        console.log(`  ${t.name}${t.held ? ' (held)' : ''}: middle at ${r.slice(1, 4).map(r2).join(', ')}; size ${size} (w x h x d, u)${gaps.length ? `; from the ${gaps.join(', ')}` : ''}`);
      }
    }
    console.log('');
  });
  if (W.errs.length) console.log(`Page errors: ${W.errs.slice(0, 3).join(' | ')}`);
} finally { await browser.close(); server?.close(); }
