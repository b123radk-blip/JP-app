// "Describe it": a fresh pair of eyes says in its own words what an object's pictures show, and a second fresh session
// compares that with the brief. Multiple choice can't catch a literal misreading ("a clock" still wins when its hands
// are drawn as human hands); a free description mentions the hands. Two steps, each a new pi session:
//   1. look: sees only an anonymous copy of .cache/object/<name>/views.png (object-check's five views), no name, no
//      brief: what is it, every part with its shape and colour, anything odd
//   2. compare: sees only the brief and that description (text): what is missing, what is there that a real one
//      doesn't have (a clock with fingers), what is wrong
//   node scripts/describe-object.mjs <name> --brief plans/qwen/queue/095-object-teacup.md --model basalt
//   [--views file.png] [--out dir]   (exit 1 when the comparison finds a problem, 2 when it could not run)
// The brief is read from an object task file: its "What:" line, the "What it must have" list and the tell.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnLocal } from './lib/launch-local.mjs';
import { execSync } from 'node:child_process';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const WIN = process.platform === 'win32', name = process.argv[2];
if (!name || name.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(name ? 2 : 0); }
const views = arg('--views', `.cache/object/${name}/views.png`), OUT = arg('--out', `.cache/object/${name}/describe`);
if (!existsSync(views)) { console.log(`ERROR: no ${views}: run object-check first`); process.exit(2); }
const briefFile = arg('--brief'); if (!briefFile || !existsSync(briefFile)) { console.log('ERROR: --brief <object task file> is needed'); process.exit(2); }
export function briefOf(text) {
  const what = text.match(/^What:\s*(.+)$/m)?.[1] ?? '';
  const must = (text.match(/\*\*What it must have\*\*[^\n]*\n((?:\s*-\s.*\n?)+)/)?.[1] ?? '').split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  const tell = text.match(/\*\*Tell(?: and details)?:\*\*\s*(.+)/)?.[1]?.split(/:\s*it must/)[0] ?? '';
  return { what, must, tell };
}
const brief = briefOf(readFileSync(briefFile, 'utf8'));
mkdirSync(OUT, { recursive: true });

function run(cmd, args, ms) {
  return new Promise((ok) => {
    const out = []; let timedOut = false, p;
    try { p = spawnLocal(cmd, args, {stdio:['ignore','pipe','pipe']}); }
    catch (e) { ok({code:2, out:e.message, timedOut}); return; }
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    const timer = setTimeout(() => { timedOut = true; try { if (WIN) execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else p.kill(); } catch {} }, ms * (Number(process.env.QWEN_SLOW) || 1));
    p.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    p.on('close', (code) => { clearTimeout(timer); ok({ code, timedOut, out: Buffer.concat(out).toString('utf8') }); });
  });
}
const lastJson = (txt, key) => {
  for (let end = txt.lastIndexOf('}'); end >= 0; end = txt.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) { if (txt[i] === '}') depth++; else if (txt[i] === '{' && --depth === 0) { try { const v = JSON.parse(txt.slice(i, end + 1)); if (v && key in v) return v; } catch {} break; } }
  }
  return null;
};
const key = arg('--model', 'basalt'), M = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')).models[key];
if (!M) { console.log(`ERROR: no model ${key} in scripts/qwen-models.json`); process.exit(2); }
const flags = M.pi.split(' ').filter(Boolean);
// one fresh session; the picture (if any) under a random name
async function ask(tag, text, img) {
  const tok = randomBytes(6).toString('hex'), dir = '.cache/probe-anon', sess = `${dir}/session-${tok}`, pf = `${dir}/prompt-${tok}.md`;
  mkdirSync(dir, { recursive: true });
  let anon = null; if (img) { anon = `${dir}/img-${tok}.png`; copyFileSync(img, anon); text = text.replace('{IMG}', anon); }
  writeFileSync(pf, text); writeFileSync(`${OUT}/${tag}.prompt.md`, text);
  const r = await run(process.env.PI_CMD || 'pi', [...flags, '--session-dir', sess, '-p', `@${pf}`, 'Go.'], 5 * 60000);
  for (const f of [anon, pf, sess].filter(Boolean)) rmSync(f, { recursive: true, force: true });
  writeFileSync(`${OUT}/${tag}.log`, r.out);
  if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|fetch failed|Connection error/i.test(r.out)) { console.log('ERROR: the model server is not answering (start it)'); process.exit(2); }
  return r;
}

// 1. look
const look = await ask('look', `Open the picture {IMG} with your read tool. Use no other tool and read no other file.
It shows ONE object from five angles (the labels say which). Nobody has told you what it is meant to be: describe only
what is really there, as if to someone who cannot see it.
1. What it looks like at first glance (a few words).
2. Every part you can see: its shape, its colour, where it sits. Say what each part LOOKS like, even when that is
   strange (if a part looks like a hand with fingers, or a lid, or a handle, say so).
3. Anything odd, surprising or that does not belong on such an object.
End with one line of JSON: {"looks": "<a few words>", "parts": ["<part: shape, colour, where>", ...], "odd": ["...", ...]}
`, views);
const seen = lastJson(look.out, 'looks');
if (look.code !== 0 || look.timedOut || typeof seen?.looks !== 'string' || !seen.looks.trim() ||
    ![seen.parts, seen.odd].every(a => Array.isArray(a) && a.every(x => typeof x === 'string'))) { console.log(`ERROR: the describer gave no valid completed JSON (${look.timedOut ? 'timed out' : `exit ${look.code}`})`); process.exit(2); }
// 2. compare
const cmp = await ask('compare', `You check a 3D object against its brief. Use no tool and read no file: judge only the text below.

THE BRIEF (what the object must be):
- What: ${brief.what}
${brief.must.map((m) => `- must have: ${m}`).join('\n')}
${brief.tell ? `- the feature that must say what it is: ${brief.tell}` : ''}

WHAT SOMEONE WHO NEVER SAW THE BRIEF DESCRIBED, looking at pictures of it:
- at first glance: ${seen.looks}
${(seen.parts ?? []).map((p) => `- part: ${p}`).join('\n')}
${(seen.odd ?? []).map((p) => `- odd: ${p}`).join('\n')}

List only clear mismatches a child would notice at a glance:
- "missing": a must-have part the description does not mention at all (wording may differ; a simple cartoon version counts).
- "extra": a part described that a real one of these never has, or that makes it look like something else (a car
  whose wheels look like human feet; a lamp whose shade looks like a hat).
- "wrong": the first-glance look is a different thing from the brief's What.
Simple shapes, flat colours and fewer details than a real one are NOT problems. Colours are not problems unless the
brief names them. When nothing is clearly wrong, all three lists are empty.
End with one line of JSON: {"missing": [...], "extra": [...], "wrong": [...]}
`);
const v = lastJson(cmp.out, 'missing');
if (cmp.code !== 0 || cmp.timedOut || ![v?.missing, v?.extra, v?.wrong].every(a =>
    Array.isArray(a) && a.every(x => typeof x === 'string' && x.trim()))) { console.log(`ERROR: the comparison gave no valid completed JSON (${cmp.timedOut ? 'timed out' : `exit ${cmp.code}`})`); process.exit(2); }
const items = [...(v.wrong ?? []).map((x) => `looks like something else: ${x}`), ...(v.extra ?? []).map((x) => `has what a real one doesn't: ${x}`), ...(v.missing ?? []).map((x) => `missing: ${x}`)];
const out = [`## Describe it: ${items.length ? 'FAIL' : 'PASS'} (a fresh model described the five views without the brief: "${seen.looks}")`,
  ...(seen.parts ?? []).map((p) => `  seen: ${p}`), ...(seen.odd ?? []).map((p) => `  odd: ${p}`),
  ...items.map((x) => `  FAIL ${x}`), ''];
console.log(out.join('\n')); writeFileSync(`${OUT}/report.txt`, out.join('\n'));
process.exit(items.length ? 1 : 0);
