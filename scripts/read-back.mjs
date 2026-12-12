import { readJSON } from './lib/input-json.mjs';
import { probeProblem } from './lib/plan-shapes.mjs';
// "Read it back": before anything is built, a fresh model reads ONLY an object task's brief and says back what it would
// build, part by part, which answer each picture question should get, and every place the words could mean two
// visibly different things ("two hands": clock hands or human hands?). Code then checks it:
//   - any "unclear" item                                     -> BRIEF UNCLEAR (fix the wording before building)
//   - a picture question it would answer differently from the probe file's answer -> BRIEF UNCLEAR
//   - a must-have part its read-back leaves out (a second fresh session compares, text only) -> BRIEF UNCLEAR
//   node scripts/read-back.mjs plans/qwen/queue/095-object-teacup.md --model basalt [--out dir]
//   (exit 0 clear, 1 unclear, 2 could not run; report in <out>/report.txt)
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnLocal } from './lib/launch-local.mjs';
import { execSync } from 'node:child_process';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const WIN = process.platform === 'win32', file = process.argv[2];
if (!file || file.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(file ? 2 : 0); }
if (!existsSync(file)) { console.log(`ERROR: no ${file}`); process.exit(2); }
const task = readFileSync(file, 'utf8'), val = (k) => task.match(new RegExp(`^${k}:[ \\t]*(.+?)[ \\t]*$`, 'm'))?.[1];
const obj = val('Object') ?? 'object', OUT = arg('--out', `.cache/read-back/${obj}`);

// the brief exactly as the builder gets it, minus the watcher's how-to (check commands, file paths)
export function briefText(text) {
  const from = text.indexOf('**What it is:**'), to = text.search(/^\*\*Check:\*\*/m);
  const body = (from >= 0 ? text.slice(from, to > from ? to : undefined) : text).trim();
  return body.replace(/`?(node scripts|src\/|plans\/)[^\s`]*`?/g, '').replace(/\n{3,}/g, '\n\n');
}
export function mustOf(text) {
  return (text.match(/\*\*What it must have\*\*[^\n]*\n((?:\s*-\s.*\n?)+)/)?.[1] ?? '').split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
}
const norm = (s) => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const probeFile = val('Probe'), probes = probeFile ? readJSON(probeFile) : [];
if (!Array.isArray(probes) || probes.some(p => probeProblem(p,false))) {
  console.error('SHAPE invalid readback probes'); process.exit(2);
}
const brief = briefText(task), must = mustOf(task);
mkdirSync(OUT, { recursive: true });

function run(cmd, args, ms) {
  return new Promise((ok) => {
    const out = []; let timedOut = false, p;
    try { p = spawnLocal(cmd, args, {stdio:['ignore','pipe','pipe']}); }
    catch (e) { ok({code:2, out:e.message, timedOut}); return; }
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    const timer = setTimeout(() => { timedOut = true; try { if (WIN) execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else p.kill(); } catch {} }, ms);
    p.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    p.on('close', (code) => { clearTimeout(timer); ok({ code, timedOut, out: Buffer.concat(out).toString('utf8') }); });
  });
}
export const lastJson = (txt, key) => {
  for (let end = txt.lastIndexOf('}'); end >= 0; end = txt.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) { if (txt[i] === '}') depth++; else if (txt[i] === '{' && --depth === 0) { try { const v = JSON.parse(txt.slice(i, end + 1)); if (v && key in v) return v; } catch {} break; } }
  }
  return null;
};
const key = arg('--model', 'basalt'), M = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')).models[key];
if (!M) { console.log(`ERROR: no model ${key} in scripts/qwen-models.json`); process.exit(2); }
const flags = M.pi.split(' ').filter(Boolean);
async function ask(tag, text) {   // one fresh session, no files: the text is all it knows
  const tok = randomBytes(6).toString('hex'), dir = '.cache/probe-anon', sess = `${dir}/session-${tok}`, pf = `${dir}/prompt-${tok}.md`;
  mkdirSync(dir, { recursive: true }); writeFileSync(pf, text); writeFileSync(`${OUT}/${tag}.prompt.md`, text);
  const r = await run(process.env.PI_CMD || 'pi', [...flags, '--session-dir', sess, '-p', `@${pf}`, 'Go.'], 5 * 60000);
  for (const f of [pf, sess]) rmSync(f, { recursive: true, force: true });
  writeFileSync(`${OUT}/${tag}.log`, r.out);
  if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|fetch failed|Connection error/i.test(r.out)) { console.log('ERROR: the model server is not answering (start it)'); process.exit(2); }
  return r;
}

// 1. read it back (the builder's eyes, before any code)
const opts = val('Opts');
const when = (p) => [p.state === 'opts' ? `asked of it in its other state ${opts ?? ''}` : opts ? 'asked of it in its plain state (no options)' : '', p.view && p.view !== 'spin' ? `seen ${p.view === 'above' ? 'from above' : 'as the card shows it'}` : ''].filter(Boolean).join(', ');
const qs = probes.map((p, i) => `Q${i + 1}. ${p.probe}${when(p) ? ` (${when(p)})` : ''}  Choices: ${p.choices.map((c) => `"${c}"`).join(', ')}`);
const back = await ask('read-back', `You are about to build a 3D object from the brief below, but you build NOTHING now. Use no tool and read no file:
the brief is all you know. Read it the way a builder who follows every word literally would.

THE BRIEF:
${brief}
${qs.length ? `\nWhen it is built, someone who sees only a picture of it will be asked:\n${qs.join('\n')}\n` : ''}
Say back:
1. In one sentence, the picture in your head.
2. Every part you would build: its shape, colour, rough size and where it sits.
3. ${qs.length ? 'For each question above, the choice (copied exactly) that the finished object should get, and why.' : '(no questions)'}
4. "unclear": ONLY places where two careful builders could read the words differently AND build visibly different
   objects (e.g. "two hands" on a clock: clock pointers or human hands with fingers?; "a strap": a short handle or a long
   shoulder strap?), or where two lines of the brief contradict each other, or a question the brief gives no way to
   pass. For each: the words, the two readings. Wording you merely find awkward is NOT unclear. When all is clear, [].
End with one line of JSON:
{"picture": "...", "parts": ["<part: shape, colour, size, where>", ...], "answers": [${qs.length ? qs.map((_, i) => `"<choice for Q${i + 1}>"`).join(', ') : ''}], "unclear": [{"words": "...", "readings": ["...", "..."]}]}
`);
const rb = lastJson(back.out, 'parts');
if (back.code !== 0 || back.timedOut || typeof rb?.picture !== 'string' || !Array.isArray(rb.parts) || !Array.isArray(rb.unclear) || !Array.isArray(rb.answers) || rb.answers.length !== probes.length || !rb.answers.every(x => typeof x === 'string' && x.trim())) {
  console.log(`ERROR: the read-back gave no valid JSON (${back.timedOut ? 'timed out' : `exit ${back.code}`})`); process.exit(2);
}
const items = [];
for (const u of rb.unclear) {
  const w = typeof u === 'string' ? u : u?.words, r = Array.isArray(u?.readings) ? u.readings.join(' / or / ') : '';
  if (w) items.push(`unclear: "${w}"${r ? `: ${r}` : ''}`);
}
probes.forEach((p, i) => {
  const a = rb.answers[i];
  if (norm(a) !== norm(p.answer)) items.push(`question "${p.probe}": the brief leads to "${a ?? '(no answer)'}", the probe file expects "${p.answer}"`);
});
// 2. compare: does the read-back hold every must-have? (fresh session, text only)
if (must.length) {
  const cmp = await ask('compare', `Use no tool and read no file. A builder read a brief and said back what they would build.
Check only whether each MUST-HAVE line is in what they said back (other wording, simpler shapes and different sizes are
fine; a part that is left out, or turned into a different kind of thing, is not).

MUST-HAVE:
${must.map((m, i) => `M${i + 1}. ${m}`).join('\n')}

WHAT THEY WOULD BUILD: ${rb.picture}
${rb.parts.map((p) => `- ${p}`).join('\n')}

End with one line of JSON: {"missing": ["M<n>: <what is left out or changed>", ...]}  (empty list when all are there)
`);
  const v = lastJson(cmp.out, 'missing');
  if (cmp.code !== 0 || cmp.timedOut || !Array.isArray(v?.missing)) { console.log(`ERROR: the comparison gave no valid JSON (${cmp.timedOut ? 'timed out' : `exit ${cmp.code}`})`); process.exit(2); }
  items.push(...v.missing.filter((x) => typeof x === 'string' && x.trim()).map((x) => `read back without: ${x}`));
}
const out = [`## Read back: ${items.length ? 'BRIEF UNCLEAR' : 'CLEAR'} (${obj}: "${rb.picture}")`, ...rb.parts.map((p) => `  part: ${p}`),
  ...items.map((x) => `  FAIL ${x}`), ''];
console.log(out.join('\n')); writeFileSync(`${OUT}/report.txt`, out.join('\n'));
process.exit(items.length ? 1 : 0);
