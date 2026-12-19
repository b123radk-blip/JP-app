// Queues a blind rerun of an earlier Qwen plan, to measure whether a change to the builders' kit (a skill, the cheat
// sheet, a tool, a helper) made them better: the same plan and goals under a new number, the scene file back to the stub
// it started from, and a note telling the builder not to look at earlier runs. Commits it on the current branch (the
// watcher picks it up on its next pass); it never pushes.
// Usage: node scripts/qwen-bench.mjs <plan number or file> [--model qwen4] [--reviewer local] [--tag motion] [--dry]
//   e.g. node scripts/qwen-bench.mjs 020 --model qwen4 --tag motion   ->  plans/qwen/queue/0NN-megane-glasses-qwen4-motion.md
// Only plans that built a NEW scene (title "new scene `q-...`") can rerun this way; the scene's first version in git
// must be its stub. Compare the runs in plans/qwen/results.md and the loop records.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const want = argv.find((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--')));
const Q = 'plans/qwen/queue', G = 'plans/qwen/goals', git = (c) => execSync(`git ${c}`, { encoding: 'utf8' }).trim();
const fail = (m) => { console.log(`ERROR: ${m}`); process.exit(1); };
if (!want) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(0); }

const plans = readdirSync(Q).filter((f) => f.endsWith('.md')).sort();
const old = plans.find((f) => f === want || f === `${want}.md` || `${Q}/${f}` === want) ?? plans.find((f) => f.startsWith(`${want.replace(/\.md$/, '')}-`) || `${Q}/${f}` === want) ?? fail(`no plan ${want} in ${Q}`);
const text = readFileSync(`${Q}/${old}`, 'utf8'), base = old.replace(/\.md$/, '');
const type = (text.split('\n').find((l) => /^# /.test(l)) ?? '').match(/(?:new )?scene `(q-[\w-]+)`/)?.[1] ?? fail(`${old}: its title names no new scene (\`q-...\`), so there is no stub to go back to`);
const file = readdirSync('src/effects/vignettes').map((f) => `src/effects/vignettes/${f}`).find((f) => readFileSync(f, 'utf8').includes(`'${type}':`)) ?? fail(`no scene file registers '${type}'`);
const first = git(`log --diff-filter=A --format=%H -- ${file}`).split('\n').pop();
const stub = first && git(`show ${first}:${file}`);
if (!stub || !/stub/i.test(stub.split('\n')[0])) fail(`${file} did not start as a stub, so it can't be reset for a blind rerun`);

const model = arg('--model'), tag = arg('--tag', 'bench'), reviewer = arg('--reviewer');
const n = String(Math.max(...plans.map((f) => Number(f.slice(0, 3)) || 0)) + 1).padStart(3, '0');
const slug = base.replace(/^\d+-/, '').replace(/-(flash|qwen4|27b|high|xhigh|bench|motion|rerun)\b.*$/, '');
const name = `${n}-${slug}${model ? `-${model}` : ''}-${tag}`;
// the header lines: drop an older run's note, set Model: and Reviewer:
let body = text.replace(/\n> \*\*(Model comparison run|Blind rerun)[^\n]*\n/, '\n');
const set = (key, val) => { if (!val) return; body = new RegExp(`^${key}:`, 'm').test(body) ? body.replace(new RegExp(`^${key}:.*$`, 'm'), `${key}: ${val}`) : body.replace(/^(Card:.*)$/m, `$1\n${key}: ${val}`); };
set('Model', model); set('Reviewer', reviewer);
body = body.replace(/^(# [^\n]*\n)/m, `$1\n> **Blind rerun (${name}):** the same plan as ${base}, to measure the builder kit (tag "${tag}"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.\n`);
body = body.replaceAll(`plans/qwen/goals/${base}.json`, `${G}/${name}.json`);
if (!existsSync(`${G}/${base}.json`)) console.log(`(no goals file ${G}/${base}.json: the rerun has none either)`);
const plan = `${Q}/${name}.md`;
console.log(`${old} -> ${plan}; ${file} back to its stub (${first.slice(0, 7)})${model ? `; model ${model}` : ''}${reviewer ? `; reviewer ${reviewer}` : ''}`);
if (argv.includes('--dry')) process.exit(0);
if (git('status --porcelain --untracked-files=no')) fail('the repo has uncommitted changes: commit or undo them first');
writeFileSync(plan, body);
if (existsSync(`${G}/${base}.json`)) writeFileSync(`${G}/${name}.json`, readFileSync(`${G}/${base}.json`, 'utf8'));
writeFileSync(file, stub.endsWith('\n') ? stub : `${stub}\n`);
git(`add ${plan} ${file}${existsSync(`${G}/${name}.json`) ? ` ${G}/${name}.json` : ''}`);
git(`commit -q -m "Bench: ${name} (blind rerun of ${base})"`);
console.log(`committed. The watcher runs it on its next pass (start it if it isn't running).`);
