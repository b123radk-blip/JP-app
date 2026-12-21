import { readJSON } from './lib/input-json.mjs';
// A plan checked before any builder starts: its layout (rough shapes and the real models, vignettes/blockout.js) measured
// against its goals, so numbers that can't work (a gap narrower than the man, a door lower than the girl, a hand that
// can't reach the jug, a cake top seen from below) show up while they are still cheap to change. For Opus, per plan.
// Usage: node scripts/plan-check.mjs <card id> <layout.json> [--goals g.json] [--loop 7] [--times 1,3,5] [--out dir]
//   layout.json: the card's effect with a blockout scene ({ ..., "vignette": { "type": "blockout", "things": [...] } }),
//   or just the scene ({ "type": "blockout", ... }), which then replaces the card's own scene. See vignettes/blockout.js.
// Prints: 1. the models' real sizes (facing you and sideways), body heights, arm reach and how high each clip lifts them;
// 2. the goals, PASS / FAIL over the whole loop, with goals about things the blockout doesn't have (labels, stars, a
// gesture) set apart as BUILD (they can only be checked once built); 3. the measured faults; 4. a picture from the
// learner's seat at --times (<out>/seat.jpg). A plan is ready when every goal it can check passes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
// a child script, run alongside the others (each opens its own browser): { status, stdout, stderr } like spawnSync
const child = (args) => new Promise((ok) => { const c = spawn(process.execPath, args), o = [], e = []; c.on('error', err => e.push(Buffer.from(err.message))); c.stdout.on('data', (d) => o.push(d)); c.stderr.on('data', (d) => e.push(d)); c.on('close', (status) => ok({ status, stdout: Buffer.concat(o).toString('utf8'), stderr: Buffer.concat(e).toString('utf8') })); });
import { launch, serve, watchPage } from './lib/browser.mjs';
import { goalShapes, layoutShapes, shapeText } from './lib/plan-shapes.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const [id, file] = process.argv.slice(2);
if (!id || !file || file.startsWith('--')) { console.log('usage: node scripts/plan-check.mjs <card id> <layout.json> [--goals g.json] [--loop 7] [--times 1,3,5] [--out dir]'); process.exit(1); }
const OUT = arg('--out', `.cache/plan-check/${id}`), goalsFile = arg('--goals'), times = arg('--times', '1,3,5');
mkdirSync(OUT, { recursive: true });
const raw = readJSON(file), card = readJSON(`content/cards/${id}.json`);
const effect = raw?.type === 'blockout' ? { ...(typeof card.effect === 'object' ? card.effect : {}), emblem: null, motion: 'none', vignette: raw } : raw;
if (effect?.vignette?.type !== 'blockout') { console.log(`${file}: its scene is not a blockout (vignette.type "blockout")`); process.exit(1); }
const LOOP = arg('--loop', String(effect.vignette.loop ?? 7)), things = effect.vignette.things ?? [];
{ // wrong shapes crash the checks deep inside: say so here, plainly, and stop
  let gl = []; if (goalsFile) { try { gl = readJSON(goalsFile); } catch (e) { console.log(`SHAPE ${goalsFile}: not JSON: ${e.message}`); process.exit(2); } }
  const bad = [...layoutShapes(effect.vignette).map((p) => ({ ...p, f: file })), ...goalShapes(gl, +LOOP).map((p) => ({ ...p, f: goalsFile }))];
  if (bad.length) { console.log(bad.map((p) => shapeText([p], p.f)).join('\n')); console.log(`plan-check stopped before measuring: ${bad.length} shape problem${bad.length > 1 ? 's' : ''} in the files (fix them, then rerun)`); process.exit(2); }
}
if (!(+LOOP > 0 && +LOOP <= 99) || !times.split(',').every(x => x.trim() && Number.isFinite(+x))) {
  console.log('SHAPE invalid loop or moments'); process.exit(2);
}
const recipeFile = `${OUT}/layout-effect.json`;
writeFileSync(recipeFile, JSON.stringify(effect));
const out = [`# Plan check of card ${id} (${card.kanji ?? ''} ${card.meaning ?? ''}) with ${file}`, ''];

// 1. the models' real sizes, in u
const { base: BASE, server } = await serve(), browser = await launch();
const page = await browser.newPage({ viewport: { width: 900, height: 720 } }), why = watchPage(page);
await page.goto(`${BASE}?preview=1&cards=${id}&card=${id}&t=0&recipe=${encodeURIComponent(JSON.stringify(effect))}`);
await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 })
  .catch((e) => { console.log(why(`card ${id} never got ready at ${BASE}: ${e.message}`)); process.exit(1); });
const sizes = await page.evaluate(async () => {
  const THREE = await import('three');
  const { kit } = window.__app.app, end = window.__app.info().player.strokesEnd; window.__app.seek(end);
  const holder = kit.scene.getObjectByName('vignette'), list = holder.children.find((c) => c.userData.blockout)?.userData.blockout ?? [];
  const u = holder.userData.inspect.u * holder.getWorldScale(new THREE.Vector3()).y, r = (v) => Math.round(v / u * 100) / 100, V = () => new THREE.Vector3();
  const rows = [];
  for (const { th, a, holder: hd } of list) {
    if (!a) continue;
    // measured upright and facing you, whatever the layout's turn, pitch or hidden window at this moment
    const keepR = hd?.rotation.clone(), keepV = a.group.visible;
    hd?.rotation.set(0, 0, 0); a.group.visible = true;
    const g = a.group, keep = g.rotation.y, body = g.children[0], box = () => { (hd ?? g).updateWorldMatrix(true, true); kit.renderer.render(kit.scene, kit.camera); return new THREE.Box3().setFromObject(body, true); };   // (a render brings the skin's bones up to date)
    const at = (n) => a.node(n)?.getWorldPosition(V());
    g.rotation.y = 0; a.pose('Idle', 0); const front = box();
    const foot = front.min.y, h = (n) => (at(n) ? r(at(n).y - foot) : null);
    const arm = at('UpperArmR') && at('LowerArmR') && at('FistR') ? at('UpperArmR').distanceTo(at('LowerArmR')) + at('LowerArmR').distanceTo(at('FistR')) : null;
    g.rotation.y = Math.PI / 2; a.pose('Idle', 0); const side = box();
    g.rotation.y = 0;
    // each clip it uses: the lowest and highest its soles go (above the feet's rest height), over the clip's first 3 s
    const clips = [...new Set((th.clips ?? [[0, th.clip ?? 'Idle']]).map((c) => c[1]))].map((c) => {
      let lo = Infinity, hi = -Infinity, wide = 0;
      for (let s = 0; s <= 3; s += 0.1) { a.pose(c, s); const b = box(); lo = Math.min(lo, b.min.y - foot); hi = Math.max(hi, b.min.y - foot); wide = Math.max(wide, b.max.z - b.min.z); }
      return `${c}: soles ${r(lo)} to ${r(hi)} above the ground, up to ${r(wide)} deep facing you`;
    });
    a.pose('Idle', 0); box();
    g.rotation.y = keep; if (keepR) hd.rotation.copy(keepR); a.group.visible = keepV;
    const s = (b) => b.getSize(V()).toArray().map(r).join(' x ');
    rows.push(`  ${th.model} (h ${th.h ?? 'ADULT'}): facing you ${s(front)} (w x h x d); sideways ${s(side)}; hips ${h('Hips')}, chest ${h('Torso')}, shoulders ${h('UpperArmR')}, head bone ${h('Head')}, top ${r(front.max.y - foot)}; arm ${arm ? r(arm) : '?'} (hand reaches up to about ${arm && at('UpperArmR') ? r(at('UpperArmR').y - foot + arm) : '?'})`, ...clips.map((c) => `      ${c}`));
  }
  // each reach in the middle of its window: how far the target is from the shoulder against the arm, and where the fist got
  const bo = holder.children.find((c) => c.userData.blockout), reach = [];
  for (const { th, a } of list) for (const hd of (a && th.hands) || []) {
    const side = hd.side ?? 'R', mid = hd.t ? (hd.t[0] + hd.t[1]) / 2 : 1;
    window.__app.seek(end + mid); bo.updateWorldMatrix(true, true);
    const tgt = V(); if (!bo.userData.target(hd.to, tgt)) continue;
    const sh = a.node(`UpperArm${side}`)?.getWorldPosition(V()), lo = a.node(`LowerArm${side}`)?.getWorldPosition(V()), fi = a.node(`Fist${side}`)?.getWorldPosition(V());
    if (!sh || !lo || !fi) continue;
    const arm = sh.distanceTo(lo) + lo.distanceTo(fi), far = sh.distanceTo(tgt), gap = fi.distanceTo(tgt);
    // a point with nothing and nobody near it only steers the arm (a hand leaving a box): out of reach there is no fault.
    // Up to 0.04u past the arm the hand stops that much short, as below; whether the palm is on it is a `touches` goal
    const onIt = typeof hd.to === 'string' || list.some((x) => x.a !== a && new THREE.Box3().setFromObject(x.a?.group ?? x.obj).expandByScalar(0.12 * u).containsPoint(tgt));
    const verdict = far - arm > 0.04 * u && onIt ? `TOO FAR by ${r(far - arm)}u` : far > arm * 1.02 ? (onIt ? `OK, the arm is straight and stops ${r(far - arm)}u short` : 'OK, open space past the arm: only a direction') : gap > 0.04 * u ? `the fist stops ${r(gap)}u short` : 'OK';
    reach.push(`  ${th.model} ${side === 'R' ? 'right' : 'left'} hand -> ${typeof hd.to === 'string' ? hd.to : `[${hd.to.join(', ')}]`} (t ${hd.t ? hd.t.join('-') : 'always'}, at t+${Math.round(mid * 100) / 100}): ${r(far)}u from the shoulder, arm ${r(arm)}u; ${verdict}`);
  }
  window.__app.seek(end);
  return { rows, reach, resolved: list.filter(x => x.resolved).map(x => x.th.object) };
});
await browser.close(); server?.close();
if (process.argv.includes('--require-objects')) {
  const expected = things.filter(t => t.object).map(t => t.object);
  if (!expected.length || JSON.stringify(expected) !== JSON.stringify(sizes.resolved)) {
    console.log('FAIL missing registered object, refusing a placeholder replay'); process.exit(2);
  }
}
out.push('## The models (sizes in u; a gap or door must be bigger than the size it lets through)', '', ...(sizes.rows.length ? sizes.rows : ['  (no models in the layout)']), '');
if (sizes.reach.length) out.push('## The reaches (in the middle of each window: a hand reaches about its arm\'s length from the shoulder)', '', ...sizes.reach, '');

// 2. and 3. the goals and faults over the whole loop (inspect.mjs on the layout)
// names the layout has: things, models and the parts a made thing names (x.name = '...')
const madeNames = (code) => (typeof code === 'string' ? [...code.matchAll(/\.name\s*=\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]).concat(/spectacles\(/.test(code) ? ['glasses', 'lensL', 'lensR', 'rims', 'hingeL', 'hingeR', 'arms'] : []) : []);
const names = things.flatMap((t) => [t.name, t.model, ...madeNames(t.make)].filter(Boolean).map((n) => n.toLowerCase()));
// inspect, motion, seat and the learner's view run at the same time (about the slowest one instead of their sum)
const MOTION = (g) => g.moves != null || g.turns != null || g.still != null || g.tilt != null || g.strokes != null || g.in != null || g.looks != null;
const SEAT = (g) => g.sees != null || g.apart != null || g.spread != null || g.under != null || g.touches != null;
const goalsList = goalsFile ? readJSON(goalsFile) : [];
writeFileSync(`${OUT}/look-recipes.json`, JSON.stringify({ [`${id}~plan`]: effect }));
const [ins, moRun, seRun, lk] = await Promise.all([
  child(['scripts/inspect.mjs', id, '--recipe', recipeFile, '--scan', '0.25', '--loop', LOOP, '--times', times, '--quick', '--out', `${OUT}/inspect`, ...(goalsFile ? ['--goals', goalsFile] : [])]),
  goalsFile ? child(['scripts/motion.mjs', id, '--recipe', recipeFile, '--goals', goalsFile, '--loop', LOOP]) : null,
  goalsList.some(SEAT) ? child(['scripts/seat.mjs', id, '--recipe', recipeFile, '--goals', goalsFile, '--times', '0']) : null,
  child(['scripts/look.mjs', `${id}~plan`, '--recipes', `${OUT}/look-recipes.json`, '--times', times, '--out', `${OUT}/seat.jpg`]),
]);
const report = ins.stdout ?? '', lines = report.split('\n');
if (goalsFile) {
  const goals = goalsList;
  // the blockout moves (keys, pitch / roll, reaches easing in), so motion goals and the realism rules are checked on it
  // too (scripts/motion.mjs), and seat goals (sees, apart, touches ...) on its real shapes (scripts/seat.mjs)
  const mo = moRun, se = seRun;
  const lineOf = (g) => {
    const report = MOTION(g) ? mo.stdout : SEAT(g) ? se?.stdout : ins.stdout;
    const suffix = g.t ? ' (t+' + g.t[0] + ' to t+' + g.t[1] + ')' : '';
    const prefix = g.goal + suffix + ': ';
    const hits = (report ?? '').split('\n').filter(l => /^  (PASS|FAIL) /.test(l) && l.slice(7).startsWith(prefix));
    return hits.length === 1 ? hits[0] : undefined;
  };
  const refs = (g) => [g.point, g.near, g.offset, g.from, g.visible, g.big, g.faces, g.rests, g.on, g.fits, g.clear, g.count, g.moves, g.turns, g.still, g.tilt, g.strokes, g.in, g.of, g.sees, g.touches, g.by, g.looks, g.at, ...[g.apart ?? []].flat()]
    .filter((x) => typeof x === 'string' && !['kanji', 'ground'].includes(x.toLowerCase())).map((x) => x.toLowerCase().split(' ')[0]);
  const missing = (g) => refs(g).filter((n) => !names.some((m) => m === n || m.includes(n) || n.includes(m)));
  let pass = 0, fail = 0, later = 0;
  const rows = goals.map((g) => {
    if (missing(g).length) { later++; return `  BUILD ${g.goal}: names something the blockout doesn't have (${missing(g).join(', ')}); checked once built`; }
    if (g.probe != null) { later++; return `  BUILD ${g.goal ?? g.probe}: a picture question (scripts/probe.mjs), asked once built`; }
    const l = lineOf(g);
    if (!l) { fail++; return `  FAIL ${g.goal}: no evaluator result for a declared target; check its name and rerun motion.mjs with the goals file`; }
    if (l.startsWith('  PASS')) pass++; else fail++;
    return l;
  });
  // the motion check's own rules on the layout (no snaps, nothing slides by itself, the body works, tools come back)
  const declared = new Set(goals.filter(MOTION).map(lineOf));
  const auto = (mo.stdout ?? '').split('\n').filter(l => /^ {2}(PASS|FAIL) /.test(l) && !declared.has(l));
  for (const l of auto) if (l.startsWith('  PASS')) pass++; else fail++;
  // a reach nobody's arm can make is a FAIL like any other, so the count and the exit code say what the watcher will say
  // (191: "28 of 28 PASS", then turned down over one reach the summary never mentioned)
  const short = sizes.reach.filter((l) => /TOO FAR by /.test(l)).map((l) => l.trim());
  if (sizes.reach.length) { if (short.length) fail++; else pass++; auto.push(short.length ? `  FAIL every hand can reach what it goes for: ${short.join('; ')} (move the target or the person by that much)` : '  PASS every hand can reach what it goes for'); }
  out.push(`## Goals the layout can check: ${pass} of ${pass + fail} PASS${later ? ` (${later} more only once built)` : ''}`, '', ...rows, ...auto, '',
    ...(goals.some((g) => g.clear) ? ['  (`clear` here skips a fist, arm or head inside a thing the hand is on: the built scene is checked for that too. Grip a thin part, and keep a raised thing off the head.)', ''] : []));
  if (fail) process.exitCode = 1;
  const snaps = (mo.stdout ?? '').split('\n').filter((l) => /^ {2}- t\+.*in one frame/.test(l));
  if (snaps.length) out.push('## Snaps in the layout (a part that jumps in one frame: fix the keys or reaches)', '', ...snaps, '');
  if (mo.status && !/## Motion goals/.test(mo.stdout ?? '')) out.push('motion.mjs failed on the layout:', (mo.stdout ?? '').slice(-1500), (mo.stderr ?? '').slice(-1500));
}
out.push(...lines.filter(l => /^ADVISORY edge /.test(l)));
const loopAt = lines.findIndex((l) => l.startsWith('## The whole loop'));
if (loopAt >= 0) out.push('## Faults measured over the whole loop', '', ...lines.slice(loopAt + 2, lines.findIndex((l, i) => i > loopAt + 1 && l === '')), '');
if (ins.status && !report.includes('## Goals')) out.push('inspect.mjs failed:', report.slice(-2000), ins.stderr?.slice(-2000) ?? '');

// 4. the learner's view
out.push(`The learner's view at t+${times.split(',').join(', t+')}: ${lk.status ? `(look.mjs failed: ${lk.stdout}${lk.stderr})` : `${OUT}/seat.jpg`}`, `Full inspection numbers: ${OUT}/inspect/report.txt`);
writeFileSync(`${OUT}/report.txt`, out.join('\n') + '\n');
console.log(out.join('\n'));
// Exit 1 can mean a completed measurement with a failed goal. BUILD goals
// may legitimately be absent. A crashed/missing evaluator is different.
const required = [[ins, goalsFile ? /^## Goals:/m : /\S/, 'inspect'],
  ...(moRun ? [[moRun, /^## Motion goals:/m, 'motion']] : []),
  ...(seRun ? [[seRun, /^## Seat goals:/m, 'seat']] : [])];
for (const [run, summary, name] of required) {
  if (![0, 1].includes(run.status) || !summary.test(run.stdout ?? '')) {
    console.log((run.stderr ?? '').slice(-1500));
    console.log(`  FAIL ${name} did not finish: inspect ${OUT}/report.txt, fix the input or process, then rerun plan-check`);
    process.exitCode = 2;
  }
}
if (lk.status !== 0) {
  console.log(`  FAIL learner render missing: rerun look.mjs and restore ${OUT}/seat.jpg`);
  process.exitCode = 2;
}
