// Image-reading benchmark: the same pictures and questions to a local model (through pi) and to Claude (through Claude
// Code), one picture per question, blind (the answer key is not in the repo). Pictures and questions:
// plans/qwen/tests/vision-bench/items.json. Answers: plans/qwen/tests/vision-bench/answers/<who>.json (committed, pushed).
//
//   node scripts/vision-bench.mjs --model qwen4        (a model key from scripts/qwen-models.json; its server must run)
//   node scripts/vision-bench.mjs --claude opus        (Claude Code with your login)
//   --set vision-bench-v2: another set (plans/qwen/tests/<set>); --tag run1: answers/<who>-run1.json (repeat runs);
//   --only V01,V05: just those; --thinking high: the local model's thinking (default: the model's own); --no-push
// Stop the watcher first (both use the model and the repo).
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : (i > 0 ? true : d); };
const WIN = process.platform === 'win32', SET = typeof arg('--set') === 'string' ? arg('--set') : 'vision-bench', B = `plans/qwen/tests/${SET}`, TAG = typeof arg('--tag') === 'string' ? `-${arg('--tag')}` : '';
const items = JSON.parse(readFileSync(`${B}/items.json`, 'utf8')).filter((it) => !arg('--only') || String(arg('--only')).split(',').includes(it.id));
const claude = arg('--claude'), modelKey = arg('--model');
if (!claude && !modelKey) { console.log('usage: node scripts/vision-bench.mjs --model qwen4 | --claude opus [--set vision-bench-v2] [--tag run1] [--only V01,V02] [--thinking high] [--no-push]'); process.exit(1); }

function findClaude() {
  if (process.env.CLAUDE_CMD) return process.env.CLAUDE_CMD;
  if (!WIN) return 'claude';
  const home = process.env.USERPROFILE ?? '', app = process.env.APPDATA ?? '', local = process.env.LOCALAPPDATA ?? '';
  for (const c of [`${home}\\.local\\bin\\claude.exe`, `${local}\\Programs\\claude\\claude.exe`, `${app}\\npm\\claude.cmd`]) if (c.length > 12 && existsSync(c)) return c;
  return 'claude';
}
function run(cmd, args, { ms, input = null }) {
  return new Promise((ok) => {
    const t0 = Date.now(), out = []; let timedOut = false;
    const p = spawn(cmd, args, { shell: WIN && !/\.exe$/i.test(cmd), stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    if (input != null) { p.stdin.on('error', () => {}); p.stdin.end(input); }
    const timer = setTimeout(() => { timedOut = true; try { if (WIN) execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else p.kill(); } catch {} }, ms);
    p.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    p.on('close', (code) => { clearTimeout(timer); ok({ code, timedOut, out: Buffer.concat(out).toString('utf8'), ms: Date.now() - t0 }); });
  });
}
// the last {...} in the text that parses and has an "answer"
function lastJson(txt) {
  for (let end = txt.lastIndexOf('}'); end >= 0; end = txt.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) {
      if (txt[i] === '}') depth++; else if (txt[i] === '{' && --depth === 0) { try { const v = JSON.parse(txt.slice(i, end + 1)); if (v && 'answer' in v) return v; } catch {} break; }
    }
  }
  return null;
}
const prompt = (it) => `This is a test of reading pictures. Open the picture ${it.image} with your read tool and look at it carefully. Use no other tool and read no other file: the answer must come from the picture alone.

Question: ${it.question}
${it.format ? `\nEnd your answer with one line of JSON: ${it.format}` : it.choices ? `Choices:\n${Object.entries(it.choices).map(([k, v]) => `${k}. ${v}`).join('\n')}\n\nEnd your answer with one line of JSON: {"answer": "<one letter>", "why": "<what in the picture shows it, one sentence>"}` : '\nEnd your answer with one line of JSON: {"answer": "<everything that looks wrong, as a short list in one string, or nothing>", "why": "<where in the picture you see each one>"}'}
`;

let who, ask;
if (claude) {
  const CL = findClaude(), model = claude === true ? 'opus' : claude;
  mkdirSync('.cache', { recursive: true });
  writeFileSync('.cache/vbench-settings.json', JSON.stringify({ permissions: { allow: ['Read'], deny: ['Edit', 'Write', 'Bash', 'PowerShell', 'Glob', 'Grep', 'WebFetch', 'WebSearch'] } }));
  who = `claude-${model}`;
  ask = (it) => run(CL, ['-p', '--model', model, '--effort', 'high', '--permission-mode', 'dontAsk', '--settings', '.cache/vbench-settings.json'], { ms: 10 * 60000, input: prompt(it) });
} else {
  const cfg = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')), M = cfg.models[modelKey];
  if (!M) { console.log(`no model ${modelKey} in scripts/qwen-models.json`); process.exit(1); }
  const flags = M.pi.split(' ').filter(Boolean), t = arg('--thinking');
  if (typeof t === 'string') { const i = flags.indexOf('--thinking'); if (i >= 0) flags[i + 1] = t; else flags.push('--thinking', t); }
  who = `${modelKey}${typeof t === 'string' ? `-${t}` : ''}`;
  ask = (it) => { writeFileSync('.cache/vbench-prompt.md', prompt(it)); return run(process.env.PI_CMD || 'pi', [...flags, '--session-dir', `.cache/pi-sessions/vbench-${who}-${it.id}`, '-p', '@.cache/vbench-prompt.md', 'Go.'], { ms: 10 * 60000 }); };
}

mkdirSync(`${B}/answers`, { recursive: true });
const F = `${B}/answers/${who}${TAG}.json`, res = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {};
for (const it of items) {
  process.stdout.write(`${it.id} ... `);
  const r = await ask(it), v = lastJson(r.out);
  if (!v && /ECONNREFUSED|connect|fetch failed/i.test(r.out) && r.ms < 60000) { console.log(`\nthe model server is not answering (start it, then run this again):\n${r.out.slice(-400)}`); process.exit(1); }
  res[it.id] = { answer: v?.answer ?? null, why: v?.why ?? null, seconds: Math.round(r.ms / 1000), ...(v ? {} : { error: r.timedOut ? 'timed out' : 'no JSON answer', tail: r.out.slice(-600) }) };
  console.log(`${v ? String(v.answer).slice(0, 60) : res[it.id].error} (${res[it.id].seconds} s)`);
  writeFileSync(F, `${JSON.stringify(res, null, 1)}\n`);
}
console.log(`answers in ${F}`);
if (!process.argv.includes('--no-push')) {
  try { execSync(`git add "${F}"`); execSync(`git commit -q -m "Vision bench answers (${SET}): ${who}${TAG}"`); execSync('git push -q', { stdio: 'inherit' }); console.log('committed and pushed'); }
  catch (e) { console.log(`commit or push failed (${e.message.split('\n')[0]}): the answers are in ${F}`); }
}
