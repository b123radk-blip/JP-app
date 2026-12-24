// What differs between a PC (Windows) and the cloud: where Python lives, how npm is called, what the speed test found.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const WIN = process.platform === 'win32';
export const CONFIG = 'node_modules/.jp-pc.json';                        // in node_modules: every scene folder links to it
export const config = () => { try { return JSON.parse(readFileSync(CONFIG, 'utf8')); } catch { return {}; } };
export const venv = (name) => join(name, WIN ? 'Scripts/python.exe' : 'bin/python');
const env = { ...process.env, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1' };
// run something: { ok, out }; `show` prints it as it goes
export function run(cmd, args, { show = false, input } = {}) {
  const shell = WIN && /^(npm|npx|claude)$/.test(cmd);                   // these are .cmd files there
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell, env, input, maxBuffer: 1 << 28, stdio: show ? 'inherit' : 'pipe' });
  return { ok: r.status === 0, out: `${r.stdout ?? ''}`, err: `${r.stderr ?? ''}${r.error ? r.error.message : ''}` };
}
export const python = (v, args, o) => (existsSync(venv(v)) ? run(venv(v), args, o) : { ok: false, out: '', err: `${v} is missing: run  node scripts/round.mjs setup` });
