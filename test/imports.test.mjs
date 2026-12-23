// Every file the app imports is really there: one missing helper file stops the whole app, and no other unit test notices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : e.name.endsWith('.js') ? [join(d, e.name)] : []));

test('every relative import in src points at a file', () => {
  const missing = [];
  for (const f of files('src')) for (const [, p] of readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, '').matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) if (!existsSync(join(dirname(f), p))) missing.push(`${f} -> ${p}`);
  assert.deepEqual(missing, []);
});
