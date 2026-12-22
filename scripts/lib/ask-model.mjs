// One question to a local model in a fresh pi session: nothing but the prompt (and one picture under a random name), so no
// file name, folder or earlier answer can give anything away. Returns the last JSON object holding `key`, or { error }.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { execSync } from 'node:child_process';
import { spawnLocal } from './launch-local.mjs';

export function modelFlags(key) {
  const M = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')).models[key];
  if (!M) { console.log(`ERROR: no model ${key} in scripts/qwen-models.json`); process.exit(2); }
  return M.pi.split(' ').filter(Boolean);
}
export function lastJson(txt, key) {
  for (let end = txt.lastIndexOf('}'); end >= 0; end = txt.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) { if (txt[i] === '}') depth++; else if (txt[i] === '{' && --depth === 0) { try { const v = JSON.parse(txt.slice(i, end + 1)); if (v && key in v) return v; } catch {} break; } }
  }
  return null;
}
export async function askModel(flags, text, { key, img = null, log = null, ms = 4 * 60000 * (Number(process.env.QWEN_SLOW) || 1) }) {
  const tok = randomBytes(6).toString('hex'), dir = '.cache/probe-anon', sess = `${dir}/session-${tok}`, pf = `${dir}/prompt-${tok}.md`, anon = img && `${dir}/img-${tok}.png`;
  mkdirSync(dir, { recursive: true });
  if (img) { copyFileSync(img, anon); text = text.replace('{IMG}', anon); }
  writeFileSync(pf, text); if (log) writeFileSync(`${log}.prompt.md`, text);
  const r = await new Promise((ok) => {
    const out = []; let timedOut = false, p;
    try { p = spawnLocal(process.env.PI_CMD || 'pi', [...flags, '--session-dir', sess, '-p', `@${pf}`, 'Go.'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { ok({ code: 2, out: e.message }); return; }
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    const timer = setTimeout(() => { timedOut = true; try { if (process.platform === 'win32') execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else p.kill(); } catch {} }, ms);
    p.on('error', (e) => out.push(Buffer.from(e.message))); p.on('close', (code) => { clearTimeout(timer); ok({ code, timedOut, out: Buffer.concat(out).toString('utf8') }); });
  });
  for (const f of [anon, pf, sess].filter(Boolean)) rmSync(f, { recursive: true, force: true });
  if (log) writeFileSync(`${log}.log`, r.out);
  if (r.code !== 0 && /ECONNREFUSED|ECONNRESET|ENOTFOUND|fetch failed|Connection error/i.test(r.out)) return { error: 'the model server is not answering' };
  const v = r.code === 0 && !r.timedOut ? lastJson(r.out, key) : null;
  return v ?? { error: r.timedOut ? 'timed out' : 'no JSON answer' };
}
