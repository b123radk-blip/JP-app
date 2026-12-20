// Every browser module under src/ must parse: one bad file (a // comment that hides the end of a line) stops the
// whole app loading, and the page only says "Unexpected token" with no file name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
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
  const files = walk('src'), bad = [];
  const worker = async () => { while (files.length) { const r = await check(files.pop()); if (r) bad.push(r); } };
  await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, worker));
  assert.deepEqual(bad, []);
});
