import { checkedGoals } from './lib/input-json.mjs';
// Reads a scene's code for the slips that cost the builders review rounds (plans 020-032), without running it:
// randomness or state between frames, beats that run past the loop, hard clip switches, u applied twice, home-made
// random numbers, gestures before the pose, and props the goals name but the code never names. Milliseconds; no browser.
// Usage: node scripts/scene-lint.mjs <card id | scene file> [--goals g.json]
//   ERROR lines are faults (exit 1); WARN lines are worth a look (often a fault, sometimes on purpose: say why in the report).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { lintScene } from './lib/scene-lint.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const what = process.argv[2];
if (!what || what.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(what ? 2 : 0); }
let file = what, type = null;
if (!existsSync(what)) {
  const card = `content/cards/${what}.json`;
  if (!existsSync(card)) { console.log(`ERROR: no file or card ${what}`); process.exit(2); }
  const v = JSON.parse(readFileSync(card, 'utf8')).effect?.vignette;
  type = typeof v === 'string' ? v.split(':')[0] : v?.type;
  if (!type) { console.log(`ERROR: card ${what} has no scene (vignette)`); process.exit(2); }
  file = readdirSync('src/effects/vignettes').map((f) => `src/effects/vignettes/${f}`).find((f) => readFileSync(f, 'utf8').includes(`'${type}':`));
  if (!file) { console.log(`ERROR: no scene file registers '${type}'`); process.exit(2); }
}
const goals = checkedGoals(arg('--goals'));
const found = lintScene(readFileSync(file, 'utf8'), { goals, type });
const errors = found.filter((f) => f.level === 'ERROR').length;
console.log(`## Code check: ${file}${type ? ` (scene ${type})` : ''}: ${errors} error${errors === 1 ? '' : 's'}, ${found.length - errors} warning${found.length - errors === 1 ? '' : 's'}\n`);
console.log(found.length ? found.map((f) => `  ${f.level} line ${f.line}: ${f.text}`).join('\n') : '  nothing found');
process.exit(errors ? 1 : 0);
