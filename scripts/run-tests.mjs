// npm test's unit tests. scripts/test/ (the watcher and the checkers: about 20 s) runs only when something it reads has
// changed since it last passed on this PC, so a scene build does not test the watcher again. `npm run test:full` runs
// everything; do that before pushing a change to scripts/.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';

const walk = (d) => (existsSync(d) ? readdirSync(d).sort().flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? (f === 'node_modules' || f === '__pycache__' ? [] : walk(p)) : [p]; }) : []);
const STAMP = '.cache/pipeline-tests.json', full = process.argv.includes('--full');
const key = () => {
  const h = createHash('sha256').update(process.version);
  for (const f of ['package.json', 'src/effects/vignettes/blockout.js', ...walk('scripts'), ...walk('plans/qwen/fixtures'), ...walk('plans/qwen/verbs')]) if (existsSync(f)) h.update(`\0${f}\0`).update(readFileSync(f));
  return h.digest('hex');
};
const before = key();
let last = null; try { last = JSON.parse(readFileSync(STAMP, 'utf8')).key; } catch {}
const skip = !full && last === before;
const files = [...walk('test'), ...(skip ? [] : walk('scripts/test'))].filter((f) => f.endsWith('.test.mjs'));
// (the tests check the plain time limits, not the ones an agent runs under when several share the PC)
const { QWEN_SLOW, JP_CPUS, ...env } = process.env;
const r = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit', env: { ...env, ...(full ? { TEST_FULL: '1' } : {}) } });
if (r.status !== 0) process.exit(r.status ?? 1);
if (skip) console.log('watcher and checker tests: unchanged since they last passed, not run again (npm run test:full runs them)');
else { mkdirSync('.cache', { recursive: true }); writeFileSync(STAMP, JSON.stringify({ key: before })); }
