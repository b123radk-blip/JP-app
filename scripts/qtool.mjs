import { checkedGoals } from './lib/input-json.mjs';
// Short, exact answers for a builder (Qwen in pi: scripts/pi/jp-tools.ts; anyone else from the command line), so it
// spends its time on the scene and not on reading long reports or guessing numbers. Lengths in u (the kanji's height),
// [x from the kanji's right edge, y above the ground line, z toward the viewer], t in seconds after the last stroke.
// Usage:
//   node scripts/qtool.mjs goals <card id> <goals.json> [--loop 9]
//       the goals (PASS / FAIL with the measured numbers), the faults over the whole loop, the motion check (snaps,
//       the loop's seam, moves / turns / still goals: scripts/motion.mjs), the seat goals (sees / apart / spread / under / touches:
//       scripts/seat.mjs) and the code check (scripts/scene-lint.mjs); nothing else
//   node scripts/qtool.mjs review <card id> [goals.json] [--t 0.5,3] [--sees "grandpa eyes"] [--pools rain]
//       all of it as text for a reviewer: the goals and checks above, the beat timeline, the seat map at those moments
//   node scripts/qtool.mjs seat <card id> [--t 0.5,3] [--sees "grandpa eyes"] [--pools rain] [--touches "handle:guy2 right hand"]
//       what the learner sees, in numbers: where each thing shows on the picture, how big, what overlaps what,
//       eyes or things seen or covered (rendered: what really shows), how a pool (rain) is spread, how far a hand's skin
//       is from a prop's surface and which way to move it (scripts/seat.mjs)
//   node scripts/qtool.mjs motion <card id> [--what door,hand] [--loop 9]
//       the beat timeline (what moves when, by how much) and any snaps: to hold the scene against the plan's beats
//   node scripts/qtool.mjs measure <card id> [--t 1,3] [--what "gal2 right hand,rowboat"]
//       each thing's size and place, and each person's body points (head, hands, feet ...), at those moments;
//       --what keeps the lines that mention any of the words
//   node scripts/qtool.mjs try <card id> <changes.json> [--goals g.json] [--loop 9]
//       tries edits to one source file without keeping them: changes.json is { "file": "src/...", "changes":
//       [{ "old": "exact text", "new": "replacement" }] }; runs the goals before and after, then puts the file back
//   node scripts/qtool.mjs restore
//       puts back a file a killed try left changed (only if nobody edited it since)
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { spawnLocal } from './lib/launch-local.mjs';
import { createHash } from 'node:crypto';
import { resolve, relative, sep } from 'node:path';

const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const [cmd, id] = pos, BACKUP = '.cache/qtool-try-backup.json';
const fail = (m) => { console.log(`ERROR: ${m}`); process.exit(2); };

// a try that was killed half-way leaves its backup: put the file back before anything else
function restoreLeftover() {
  if (!existsSync(BACKUP)) return;
  const b = JSON.parse(readFileSync(BACKUP, 'utf8'));
  // only when the file still holds the tried text: an edit made since then is kept
  if (existsSync(b.file) && readFileSync(b.file, 'utf8') === b.tried) { writeFileSync(b.file, b.text); console.log(`(put ${b.file} back as it was before an earlier try that did not finish)\n`); }
  rmSync(BACKUP);
}

// one checker as its own process, awaited (the three checkers only read the repo, so they run side by side)
const sh = (args, ms) => new Promise((ok) => {
  const o = [], e = []; let error = null, p;
  try { p = spawnLocal(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (err) { ok({ status: null, stdout: '', stderr: err.message, error: err }); return; }
  p.stdout.on('data', (d) => o.push(d)); p.stderr.on('data', (d) => e.push(d));
  const timer = setTimeout(() => { error = new Error(`timed out after ${ms / 60000} min`); p.kill(); }, ms);
  p.on('error', (err) => { error = err; });
  p.on('close', (status, signal) => { clearTimeout(timer); ok({ status, signal, error, stdout: Buffer.concat(o).toString('utf8'), stderr: Buffer.concat(e).toString('utf8') }); });
});

// The same files give the same numbers: a finished check is kept under a fingerprint of everything it reads (the app,
// the checkers, the card, the goals), so try_value does not measure the unchanged scene again. Any edit gives a new
// fingerprint. Only complete results are kept. The watcher runs the checkers itself and never reads this.
const KEEP = '.cache/qtool-checks';
const walk = (d) => (existsSync(d) ? readdirSync(d).sort().flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : [p]; }) : []);
function fingerprint(goals, loop) {
  const h = createHash('sha256').update(JSON.stringify([id, goals ?? null, loop ?? null, process.version]));
  for (const f of ['index.html', 'package.json', ...walk('src'), ...walk('scripts').filter((x) => x.endsWith('.mjs')), `content/cards/${id}.json`, ...walk('content/decks'), ...(goals ? [goals] : [])])
    if (existsSync(f)) h.update(`\0${f}\0`).update(readFileSync(f));
  // models and stroke data are big and never edited by a builder: their size and time are enough
  for (const f of [...walk('assets/models'), ...walk('vendor')]) { const st = statSync(f); h.update(`\0${f}\0${st.size}\0${st.mtimeMs}`); }
  return h.digest('hex').slice(0, 32);
}
async function check(goals, loop) {
  if (process.env.QTOOL_FRESH) return measureAll(goals, loop);
  const file = `${KEEP}/${fingerprint(goals, loop)}.json`;
  if (existsSync(file)) try { const c = JSON.parse(readFileSync(file, 'utf8')); return { ...c, goals: new Map(c.goals) }; } catch {}
  const c = await measureAll(goals, loop);
  if (!c.error) {
    mkdirSync(KEEP, { recursive: true });
    const old = readdirSync(KEEP); if (old.length > 200) for (const f of old) rmSync(`${KEEP}/${f}`, { force: true });
    writeFileSync(file, JSON.stringify({ ...c, goals: [...c.goals] }));
  }
  return c;
}

// inspect.mjs --quick, cut to the goals and the whole-loop faults, plus motion.mjs (snaps, loop seam, motion goals)
async function measureAll(goals, loop) {
  const gl = checkedGoals(goals);
  const args = ['scripts/inspect.mjs', id, '--quick', '--times', '0', '--out', `.cache/qtool/${id}`, ...(goals ? ['--goals', goals] : []), ...(loop ? ['--loop', loop] : [])];
  const seatGoals = gl.some((g) => g.sees != null || g.apart != null || g.spread != null || g.under != null || g.touches != null);
  const [r, mo, se, li] = await Promise.all([
    sh(args, 5 * 60000),
    sh(['scripts/motion.mjs', id, ...(goals ? ['--goals', goals] : []), ...(loop ? ['--loop', loop] : [])], 3 * 60000),
    seatGoals ? sh(['scripts/seat.mjs', id, '--goals', goals, '--times', '0'], 3 * 60000) : null,
    sh(['scripts/scene-lint.mjs', id, ...(goals ? ['--goals', goals] : [])], 60000)]);
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`, lines = out.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith('## Goals') || l.startsWith('## The whole loop'));
  const stop = lines.findIndex((l, i) => i > start && l.startsWith('## t+'));
  if (start < 0) return { error: `inspect did not measure the scene (exit ${r.status}${r.signal ? `, ${r.signal}` : ''}):\n${lines.filter(Boolean).slice(-15).join('\n')}` };
  const mlines = `${mo.stdout ?? ''}`.split(/\r?\n/), ms = mlines.findIndex((l) => l.startsWith('## Snaps')), mt = mlines.findIndex((l) => l.startsWith('## Beat timeline')), mg = mlines.findIndex((l) => l.startsWith('## Motion goals'));
  // the snaps and the motion goals (the timeline is long: the motion tool shows it)
  const motion = ms < 0 ? [`(motion check failed: ${`${mo.stdout ?? ''}${mo.stderr ?? ''}`.trim().split('\n').slice(-3).join(' ')})`] : [...mlines.slice(ms, mt < 0 ? undefined : mt), ...(mg >= 0 ? mlines.slice(mg) : [])];
  // what the learner sees (seat goals: sees / apart / spread / under) and the code check (errors fail like a goal)
  const slines = se ? `${se.stdout ?? ''}`.split(/\r?\n/) : [], ss = slines.findIndex((l) => l.startsWith('## Seat goals'));
  const seat = !se ? [] : ss < 0 ? [`(seat check failed: ${`${se.stdout ?? ''}${se.stderr ?? ''}`.trim().split('\n').slice(-3).join(' ')})`] : slines.slice(ss);
  const lint = `${li.stdout ?? ''}`.trim().split(/\r?\n/).filter(Boolean).map((l) => l.replace(/^ {2}ERROR /, '  FAIL code check: ').replace(/^ {2}WARN /, '  - code check (warning): '));
  for (const [label, run, complete] of [['inspect',r,!goals || /^## Goals:/m.test(out)], ['motion',mo,ms >= 0 && (!goals || mg >= 0)],
      ['seat',se,ss >= 0], ['code',li,/^## Code check:/m.test(li.stdout ?? '')]]) {
    if (run && (!complete || ![0,1].includes(run.status) || run.error))
      return { error: label + ' evaluator incomplete. Keep geometry unchanged. ' + (run.error?.message ?? run.stderr ?? '').slice(-500) };
  }
  const all = [...lines.slice(start, stop < 0 ? undefined : stop), ...motion, ...seat, '', ...lint];
  const text = all.join('\n').trim();
  const goalsMap = new Map(all.filter((l) => /^ {2}(PASS|FAIL) /.test(l)).map((l) => { const [, s, rest] = l.match(/^ {2}(PASS|FAIL) (.*)$/); return [rest.split(': ')[0], { s, line: l.trim() }]; }));
  const faults = all.filter((l) => /^ {2}- /.test(l)).map((l) => l.trim());
  const heads = [text.match(/## Goals: (\d+) of (\d+) PASS/), text.match(/## Motion goals: (\d+) of (\d+) PASS/), text.match(/## Seat goals: (\d+) of (\d+) PASS/)].filter(Boolean);
  const codeErr = lint.filter((l) => l.startsWith('  FAIL')).length;
  const head = heads.length ? `## All checks: ${heads.reduce((a, h) => a + Number(h[1]), 0)} of ${heads.reduce((a, h) => a + Number(h[2]), 0) + codeErr} PASS (with motion, seat and code checks)` : null;
  return { text, goals: goalsMap, head, faults, timeline:mt < 0 ? [] : mlines.slice(mt,mg < 0 ? undefined : mg) };
}

if (cmd === 'restore') { restoreLeftover(); process.exit(0); }   // for qwen-watch.mjs, after pi stops
if (!cmd || !['goals', 'measure', 'try', 'motion', 'seat', 'review'].includes(cmd) || !id) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  process.exit(cmd ? 2 : 0);
}
if (!existsSync(`content/cards/${id}.json`)) fail(`no card ${id} (content/cards/${id}.json); run from the JP-app folder`);
restoreLeftover();

if (cmd === 'goals') {
  const goals = pos[2];
  if (goals && !existsSync(goals)) fail(`no goals file ${goals}`);
  const c = await check(goals, arg('--loop'));
  console.log(c.error ? `ERROR: ${c.error}` : `${c.head ? `${c.head}\n\n` : ''}${c.text}`);
  process.exit(c.error ? 2 : c.head && !/All checks: (\d+) of \1 PASS/.test(c.head) ? 1 : 0);
}

if (cmd === 'review') {
  // everything a reviewer needs, as text: the checks, the beat timeline, and the seat map at the moments asked for
  const goals = pos[2], loop = arg('--loop');
  if (goals && !existsSync(goals)) fail(`no goals file ${goals}`);
  const c = await check(goals, loop);
  if (c.error) fail(c.error);
  // check() already collected the same motion timeline with the goals.
  const gl = checkedGoals(goals);
  const sees = [...new Set(gl.flatMap((g) => [g.sees].filter(Boolean)).concat((arg('--sees') ?? '').split(',').filter(Boolean)))];
  const pools = [...new Set(gl.flatMap((g) => [g.spread, g.under != null ? g.pool : null].filter(Boolean)).concat((arg('--pools') ?? '').split(',').filter(Boolean)))];
  const touches = [...new Set(gl.filter((g) => g.touches && g.by).map((g) => `${g.touches}:${g.by}`).concat((arg('--touches') ?? '').split(',').filter(Boolean)))];
  const t = arg('--t') ?? arg('--times');
  const se = spawnSync(process.execPath, ['scripts/seat.mjs', id, ...(t ? ['--times', t] : []), ...(sees.length ? ['--sees', sees.join(',')] : []), ...(pools.length ? ['--pools', pools.join(',')] : []), ...(touches.length ? ['--touches', touches.join(',')] : [])], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 3 * 60000 });
  if (!c.timeline.length || se.status !== 0) fail('review timeline or seat unavailable');
  console.log([`# Review numbers: card ${id}`, '', c.error ? `ERROR: ${c.error}` : `${c.head ?? ''}\n\n${c.text}`, '', ...c.timeline, '', `${se.stdout ?? ''}`.trim()].join('\n'));
  process.exit(0);
}

if (cmd === 'seat') {
  const r = spawnSync(process.execPath, ['scripts/seat.mjs', id, ...((arg('--t') ?? arg('--times')) ? ['--times', arg('--t') ?? arg('--times')] : []), ...(arg('--sees') ? ['--sees', arg('--sees')] : []), ...(arg('--pools') ? ['--pools', arg('--pools')] : []), ...(arg('--touches') ? ['--touches', arg('--touches')] : [])], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 3 * 60000 });
  console.log(`${r.stdout ?? ''}${r.stderr ?? ''}`.trim());
  process.exit(r.status === 0 ? 0 : 2);
}

if (cmd === 'motion') {
  const r = spawnSync(process.execPath, ['scripts/motion.mjs', id, ...(arg('--what') ? ['--what', arg('--what')] : []), ...(arg('--loop') ? ['--loop', arg('--loop')] : [])], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 3 * 60000 });
  console.log(`${r.stdout ?? ''}${r.stderr ?? ''}`.trim());
  process.exit(r.status === 0 ? 0 : 2);
}

if (cmd === 'measure') {
  const { launch, serve, watchPage } = await import('./lib/browser.mjs'), { measure } = await import('./lib/inspect-page.mjs');
  const times = arg('--t', '1').split(',').map(Number), words = (arg('--what') ?? '').split(',').map((w) => w.trim().toLowerCase()).filter(Boolean);
  if (times.some((t) => !Number.isFinite(t))) fail('--t takes seconds after the last stroke, like --t 1,3.5');
  const { base, server } = await serve(), browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 720 } }), why = watchPage(page);
    await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0`);
    await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 })
      .catch((e) => fail(why(`card ${id} never got ready: ${e.message}`)));
    const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
    const seat = await page.evaluate(() => { const { kit } = window.__app.app; return { pos: kit.camera.position.toArray(), target: kit.controls.target.toArray() }; });
    const out = [`# Measured: card ${id} (lengths in u; [x from the kanji's right edge, y above the ground, z toward you])`];
    for (const dt of times) {
      const m = await page.evaluate(measure, { t: end + dt, cam: seat, watch: [] });
      if (m.error) fail(m.error);
      const rows = [...m.items.filter((x) => x.kind !== 'particles').map((x) => `  ${x.kind} ${x.name}: size ${x.size.join(' x ')} (w x h x d), centre [${x.centre.join(', ')}], bottom ${x.bottom}, top ${x.top}`),
        ...(m.bodies ?? []).flatMap((b) => Object.entries(b.marks).map(([k, p]) => `  ${b.name} ${k}: [${p.join(', ')}]`))];
      const keep = words.length ? rows.filter((r) => words.some((w) => r.toLowerCase().includes(w))) : rows;
      out.push('', `## t+${dt}`, ...(keep.length ? keep : [`  nothing matches ${words.join(', ')}; names here: ${[...new Set(m.items.map((x) => x.name))].join(', ')}`]));
    }
    console.log(out.join('\n'));
  } finally { await browser.close(); server?.close(); }
  process.exit(0);
}

if (cmd === 'try') {
  const spec = pos[2] && existsSync(pos[2]) ? JSON.parse(readFileSync(pos[2], 'utf8')) : fail('try needs a changes file: { "file": "src/...", "changes": [{ "old": "...", "new": "..." }] }');
  const goals = arg('--goals'), loop = arg('--loop');
  if (goals && !existsSync(goals)) fail(`no goals file ${goals}`);
  const file = String(spec.file ?? ''), rel = relative(process.cwd(), resolve(file));
  // only scene code and cards: never the goals, the plan or the measuring scripts
  if (!file || rel.startsWith('..') || !(rel.startsWith(`src${sep}`) || rel.startsWith(`content${sep}`)) || !existsSync(rel)) fail(`file must be an existing file under src/ or content/ (got "${file}")`);
  const changes = Array.isArray(spec.changes) ? spec.changes : [];
  if (!changes.length || changes.length > 8) fail('give 1 to 8 changes');
  const original = readFileSync(rel, 'utf8');
  let text = original;
  for (const [i, c] of changes.entries()) {
    if (typeof c?.old !== 'string' || typeof c?.new !== 'string' || !c.old) fail(`change ${i + 1} needs "old" and "new" text`);
    const n = text.split(c.old).length - 1;
    if (n !== 1) fail(`change ${i + 1}: the old text is in ${rel} ${n} times (it must be there exactly once; copy more of the line): ${JSON.stringify(c.old.slice(0, 120))}`);
    text = text.replace(c.old, () => c.new);
  }
  if (rel.endsWith('.js') || rel.endsWith('.mjs')) {
    mkdirSync('.cache', { recursive: true }); writeFileSync('.cache/qtool-syntax.mjs', text);
    const s = spawnSync(process.execPath, ['--check', '.cache/qtool-syntax.mjs'], { encoding: 'utf8' });
    if (s.status !== 0) fail(`the changed file would not parse, so nothing was tried:\n${(s.stderr ?? '').split('\n').filter(Boolean).slice(0, 6).join('\n')}`);
  }
  const before = await check(goals, loop);
  if (before.error) fail(`could not measure the scene before the change: ${before.error}`);
  mkdirSync('.cache', { recursive: true });
  writeFileSync(BACKUP, JSON.stringify({ file: rel, text: original, tried: text }));
  const putBack = () => { if (existsSync(BACKUP)) { writeFileSync(rel, original); rmSync(BACKUP); } };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { putBack(); process.exit(130); });
  let after;
  try { writeFileSync(rel, text); after = await check(goals, loop); } finally { putBack(); }
  const out = [`# Tried ${changes.length} change${changes.length > 1 ? 's' : ''} to ${rel} (now put back: to keep them, make the same edit yourself)`, ''];
  if (after.error) { out.push(`The scene did not run with the change: ${after.error}`); console.log(out.join('\n')); process.exit(1); }
  if (before.head) out.push(`Before: ${before.head.slice(3)}`, `After:  ${after.head.slice(3)}`, '');
  for (const [name, a] of after.goals) {
    const b = before.goals.get(name);
    out.push(`  ${b && b.s !== a.s ? `${b.s} -> ` : ''}${a.line}`);
  }
  const gone = before.faults.filter((f) => !after.faults.includes(f)), added = after.faults.filter((f) => !before.faults.includes(f));
  out.push('', `Faults over the whole loop: ${before.faults.length} before, ${after.faults.length} after.`);
  if (added.length) out.push('New with the change:', ...added.map((f) => `  ${f}`));
  if (gone.length) out.push('Gone with the change:', ...gone.map((f) => `  ${f}`));
  console.log(out.join('\n'));
  process.exit(0);
}
