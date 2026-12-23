// A word whose scene is still a stub shows nothing while it is being learned: no deck card may point at one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PIECES } from '../src/effects/catalog.js';

test('every deck card has a real scene', () => {
  const bad = [];
  for (const d of readdirSync('content/decks').filter((f) => f.endsWith('.json'))) for (const id of JSON.parse(readFileSync(`content/decks/${d}`, 'utf8')).cards ?? []) {
    const c = JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')), v = c.effect?.vignette, type = (typeof v === 'string' ? v : v?.type)?.split(':')[0], p = type && PIECES.vignette[type];
    if (!p || /\bstub\b/.test(p.desc ?? '')) bad.push(`${c.word ?? c.kanji} (${id}): ${type ?? 'no scene'}`);
  }
  assert.deepEqual(bad, []);
});
