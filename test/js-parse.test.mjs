// Every browser module under src/ must parse: one bad file (a // comment that hides the end of a line) stops the
// whole app loading, and the page only says "Unexpected token" with no file name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { cpus } from 'node:os';
import { join } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.m?js$/.test(f) ? [p] : []; });

const check = (f) => new Promise((ok) => {
  const c = spawn(process.execPath, ['--input-type=module', '--check']); let err = '';
  c.stderr.on('data', (d) => { err += d; }); c.on('close', (code) => ok(code === 0 ? null : `${f}: ${err.replace(/\[stdin\]/g, f).split(/\r?\n/).filter(Boolean).slice(0, 4).join(' | ')}`));
  c.stdin.end(readFileSync(f));
});

test('every src module parses', async () => {
  // a file that parsed before and has not changed since is not parsed again (each parse starts a node process)
  const KEEP = '.cache/js-parse.json', hash = (f) => createHash('sha256').update(process.version).update(readFileSync(f)).digest('hex');
  let known = {}; try { if (!process.env.TEST_FULL) known = JSON.parse(readFileSync(KEEP, 'utf8')); } catch {}
  const now = Object.fromEntries(walk('src').map((f) => [f, hash(f)])), files = Object.keys(now).filter((f) => known[f] !== now[f]), bad = [];
  const worker = async () => { while (files.length) { const r = await check(files.pop()); if (r) bad.push(r); } };
  await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, worker));
  assert.deepEqual(bad, []);
  mkdirSync('.cache', { recursive: true }); writeFileSync(KEEP, JSON.stringify(now));
});
