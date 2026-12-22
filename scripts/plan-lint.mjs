// plan-lint: a plan read against itself and against what makes a card read, before anyone builds it (no browser, ~ms).
//   node scripts/plan-lint.mjs <plan.md> [--goals g.json] [--layout l.json] [--objects o.json]
// objects.json beside plan.md (the things the card depends on: library or made first) is checked too.
// goals.json and layout.json default to the files beside plan.md, else the ones the plan names. Each line is an ERROR
// (the scene built as written fails or reads wrong) or a WARN (look again), with a fix. Exit 1 on any ERROR.
// Run it with plan-check: plan-check measures the layout on the real models, plan-lint checks words, goals and layout
// agree, the loop closes, a verb's goals are there, the key thing shows, and the kit calls do what the plan thinks.
// Rules: scripts/lib/plan-lint.mjs. Try a kit call you are unsure of with scripts/kit-try.mjs.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { lint } from './lib/plan-lint.mjs';
import { lintObjects, libraryOf } from './lib/object-lint.mjs';
import { planRules } from './lib/plan-rules.mjs';
import { goalShapes, layoutShapes } from './lib/plan-shapes.mjs';

const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (!args[0] || args.includes('--help')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(0); }
const planPath = args[0], plan = readFileSync(planPath, 'utf8'), dir = dirname(planPath);
const find = (flag, file, re) => arg(flag) ?? (existsSync(join(dir, file)) ? join(dir, file) : plan.match(re)?.[0]);
const goalsPath = find('--goals', 'goals.json', /plans\/[\w/.-]*goals[\w/.-]*\.json/), layoutPath = find('--layout', 'layout.json', /plans\/[\w/.-]*layouts?[\w/.-]*\.json/);
const read = p => {
  if (!p) return null;
  try { return JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { console.log('ERROR shape: ' + p + ' ' + e.message + '\nplan-lint: 1 error, 0 warnings'); process.exit(1); }
};
const goals = goalsPath ? read(goalsPath) : [], raw = read(layoutPath), layout = raw?.vignette ?? raw;
const card = plan.match(/^Card:\s*(\S+)/m)?.[1], cardFile = card && `content/cards/${card}.json`;
const meaning = cardFile && existsSync(cardFile) ? JSON.parse(readFileSync(cardFile, 'utf8')).meaning ?? '' : '';
const verbs = read('plans/qwen/verbs/index.json') ?? {}, verbGoals = Object.fromEntries(Object.entries(verbs).map(([v, { file }]) => [v, read(`plans/qwen/verbs/${file}`) ?? []]));
const loop = layout?.loop ?? +(plan.match(/--loop\s+([\d.]+)/)?.[1] ?? 8);
// shapes first: a wrong shape ("t": 2 for a window) is one clear line here instead of a crash in a checker later
const shapes = [...goalShapes(goals, loop), ...(layoutPath ? layoutShapes(layout) : [])].map((p) => ({ level: 'error', rule: 'shape', msg: p.msg, fix: p.fix }));
let res; try { res = shapes.length ? shapes : lint(plan, goals, layout, { loop, meaning, verbs, verbGoals }); }
catch (e) { res = [{ level: 'error', rule: 'crash', msg: `plan-lint itself failed (${e.message}): not your plan's fault if the shapes are right`, fix: 'say so in your report and go on with plan-check' }]; }
// objects.json beside plan.md: the things the card depends on (library or to be made first), checked with the layout
const objPath = arg('--objects') ?? (existsSync(join(dir, 'objects.json')) ? join(dir, 'objects.json') : null);
if (!shapes.length && objPath) {
  const o = read(objPath);
  res.push(...lintObjects(o, layout, {library: libraryOf(read('src/effects/pieces/objects/library.json')), meaning, taken: readdirSync('src/effects/pieces/objects').filter((f) => /\.js$/.test(f) && f !== 'index.js').map((f) => f.slice(0, -3))}));
  res.push(...keyShows(o, layout, goals));
}
else if (!shapes.length && (layout?.things ?? []).some(th => th.object)) res.push({ level: 'error', rule: 'objects', msg: 'the layout places library objects but there is no objects.json beside plan.md', fix: 'write objects.json (format: scripts/lib/object-lint.mjs)' });
// the things the meaning rests on must show from the seat: a big goal (>= 8% of the kanji) and a sees goal (>= 60% of it
// unhidden) for each one the layout places. 140's bag was 5% and behind her, 149's parcel 7% and 62% behind her: both
// passed every check and read as nothing. A place the action happens on (a desk, a bench) says "setting": true.
function keyShows(objs, layout, goals) {
  const out = [];
  if (!Array.isArray(objs)) return out;
  for (const o of objs.filter(x => typeof x?.name === 'string' && !x.setting)) {
    const names = (layout?.things ?? []).filter((t) => t.object === o.name || t.name === o.name).map((t) => t.name ?? t.object);
    if (!names.length) continue;
    for (const name of names) {
      const big = goals.filter(g => name === g.big), sees = goals.filter(g => name === g.sees);
      const overlap = (a,b) => Math.min(a.t?.[1] ?? loop, b.t?.[1] ?? loop) - Math.max(a.t?.[0] ?? 0,b.t?.[0] ?? 0);
      if (big.some(g => g.min >= 8) && sees.some(g => g.min >= 60) &&
          !big.some(a => a.min >= 8 && sees.some(b => b.min >= 60 && overlap(a,b) >= 0.5 - 1e-6)))
        out.push({level:'error',rule:'key-shows',msg:name + ' needs big and sees together for 0.5 s',fix:'use the same reveal window on both goals'});

      if (!big.some((g) => +g.min >= 8)) out.push({ level: 'error', rule: 'key-shows', msg: `${name} is a thing the meaning rests on but ${big.length ? `its big goal asks only ${Math.max(...big.map((g) => +g.min || 0))}%` : 'no big goal measures it'}`, fix: `add { "goal": "the ${name} shows big", "big": "${name}", "min": 8 } or more, and make it that big in the layout (bring it toward the learner, raise it, scale it with a reason); if it is only where the action happens, give it "setting": true in objects.json` });
      if (!sees.some((g) => +g.min >= 60)) out.push({ level: 'error', rule: 'key-shows', msg: `${name} is a thing the meaning rests on but no sees goal checks that the learner sees at least 60% of it (people and props in front hide it)`, fix: `add { "goal": "the learner sees the ${name}", "sees": "${name}", "min": 60, "t": [a, b] } over the moments it matters, and keep people beside it or behind it, not in front` });
    }
  }
  return out;
}
// the skill's rules that were advice only (ideas scored with sense and the best picked, picture questions, every
// warning fixed or answered under ## Lint notes); last, since it reads the warnings above
try { if (!shapes.length) res.push(...planRules(plan, goals, res, { meaning })); } catch (e) { if (!shapes.length) res.push({ level: 'error', rule: 'crash', msg: `plan-lint's plan rules failed (${e.message})`, fix: 'say so in your report' }); }
console.log(`# plan-lint ${planPath}${goalsPath ? ` + ${goalsPath}` : ' (no goals)'}${layoutPath ? ` + ${layoutPath}` : ' (no layout)'}${objPath ? ` + ${objPath}` : ''}`);
for (const r of res) console.log(`${r.level.toUpperCase()} ${r.rule}: ${r.msg}${r.fix ? `\n    -> ${r.fix}` : ''}`);
const e = res.filter((r) => r.level === 'error').length;
console.log(`plan-lint: ${e} error${e === 1 ? '' : 's'}, ${res.length - e} warning${res.length - e === 1 ? '' : 's'}`);
process.exit(e ? 1 : 0);
