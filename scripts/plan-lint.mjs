// plan-lint: a plan read against itself and against what makes a card read, before anyone builds it (no browser, ~ms).
//   node scripts/plan-lint.mjs <plan.md> [--goals g.json] [--layout l.json] [--objects o.json]
// objects.json beside plan.md (the things the card depends on: library or made first) is checked too.
// goals.json and layout.json default to the files beside plan.md, else the ones the plan names. Each line is an ERROR
// (the scene built as written fails or reads wrong) or a WARN (look again), with a fix. Exit 1 on any ERROR.
// Run it with plan-check: plan-check measures the layout on the real models, plan-lint checks words, goals and layout
// agree, the loop closes, a verb's goals are there, the key thing shows, and the kit calls do what the plan thinks.
// Rules: scripts/lib/plan-lint.mjs. Try a kit call you are unsure of with scripts/kit-try.mjs.
import { readFileSync, existsSync } from 'node:fs';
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
const read = (p) => (p && existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
const goals = read(goalsPath) ?? [], layout = read(layoutPath);
const card = plan.match(/^Card:\s*(\S+)/m)?.[1], cardFile = card && `content/cards/${card}.json`;
const meaning = cardFile && existsSync(cardFile) ? JSON.parse(readFileSync(cardFile, 'utf8')).meaning ?? '' : '';
const verbs = read('plans/qwen/verbs/index.json') ?? {}, verbGoals = Object.fromEntries(Object.entries(verbs).map(([v, { file }]) => [v, read(`plans/qwen/verbs/${file}`) ?? []]));
const loop = +(plan.match(/--loop\s+([\d.]+)/)?.[1] ?? 8);
// shapes first: a wrong shape ("t": 2 for a window) is one clear line here instead of a crash in a checker later
const shapes = [...goalShapes(goals, loop), ...(layout ? layoutShapes(layout) : [])].map((p) => ({ level: 'error', rule: 'shape', msg: p.msg, fix: p.fix }));
let res; try { res = shapes.length ? shapes : lint(plan, goals, layout, { loop, meaning, verbs, verbGoals }); }
catch (e) { res = [{ level: 'error', rule: 'crash', msg: `plan-lint itself failed (${e.message}): not your plan's fault if the shapes are right`, fix: 'say so in your report and go on with plan-check' }]; }
// objects.json beside plan.md: the things the card depends on (library or to be made first), checked with the layout
const objPath = arg('--objects') ?? (existsSync(join(dir, 'objects.json')) ? join(dir, 'objects.json') : null);
if (objPath) { let o; try { o = JSON.parse(readFileSync(objPath, 'utf8')); } catch (e) { o = null; res.push({ level: 'error', rule: 'objects', msg: `${objPath} is not JSON: ${e.message}` }); } if (o) { res.push(...lintObjects(o, layout, { library: libraryOf(read('src/effects/pieces/objects/library.json')), meaning })); res.push(...keyShows(o, layout, goals)); } }
else if ((layout?.things ?? []).some((th) => th.object)) res.push({ level: 'error', rule: 'objects', msg: 'the layout places library objects but there is no objects.json beside plan.md', fix: 'write objects.json (format: scripts/lib/object-lint.mjs)' });
// the things the meaning rests on must show from the seat: a big goal (>= 8% of the kanji) and a sees goal (>= 60% of it
// unhidden) for each one the layout places. 140's bag was 5% and behind her, 149's parcel 7% and 62% behind her: both
// passed every check and read as nothing. A place the action happens on (a desk, a bench) says "setting": true.
function keyShows(objs, layout, goals) {
  const out = [];
  if (!Array.isArray(objs)) return out;
  for (const o of objs.filter((x) => x?.name && !x.setting)) {
    const names = (layout?.things ?? []).filter((t) => t.object === o.name || t.name === o.name).map((t) => t.name ?? t.object);
    if (!names.length) continue;
    const big = goals.filter((g) => names.includes(g.big)), sees = goals.filter((g) => names.includes(g.sees));
    if (!big.some((g) => +g.min >= 8)) out.push({ level: 'error', rule: 'key-shows', msg: `${names[0]} is a thing the meaning rests on but ${big.length ? `its big goal asks only ${Math.max(...big.map((g) => +g.min || 0))}%` : 'no big goal measures it'}`, fix: `add { "goal": "the ${names[0]} shows big", "big": "${names[0]}", "min": 8 } or more, and make it that big in the layout (bring it toward the learner, raise it, scale it with a reason); if it is only where the action happens, give it "setting": true in objects.json` });
    if (!sees.some((g) => +g.min >= 60)) out.push({ level: 'error', rule: 'key-shows', msg: `${names[0]} is a thing the meaning rests on but no sees goal checks that the learner sees at least 60% of it (people and props in front hide it)`, fix: `add { "goal": "the learner sees the ${names[0]}", "sees": "${names[0]}", "min": 60, "t": [a, b] } over the moments it matters, and keep people beside it or behind it, not in front` });
  }
  return out;
}
// the skill's rules that were advice only (ideas scored with sense and the best picked, picture questions, every
// warning fixed or answered under ## Lint notes); last, since it reads the warnings above
try { res.push(...planRules(plan, goals, res, { meaning })); } catch (e) { if (!shapes.length) res.push({ level: 'error', rule: 'crash', msg: `plan-lint's plan rules failed (${e.message})`, fix: 'say so in your report' }); }
console.log(`# plan-lint ${planPath}${goalsPath ? ` + ${goalsPath}` : ' (no goals)'}${layoutPath ? ` + ${layoutPath}` : ' (no layout)'}${objPath ? ` + ${objPath}` : ''}`);
for (const r of res) console.log(`${r.level.toUpperCase()} ${r.rule}: ${r.msg}${r.fix ? `\n    -> ${r.fix}` : ''}`);
const e = res.filter((r) => r.level === 'error').length;
console.log(`plan-lint: ${e} error${e === 1 ? '' : 's'}, ${res.length - e} warning${res.length - e === 1 ? '' : 's'}`);
process.exit(e ? 1 : 0);
