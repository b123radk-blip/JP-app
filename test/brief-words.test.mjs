import test from 'node:test';
import assert from 'node:assert/strict';
import { briefWords } from '../scripts/lib/brief-words.mjs';

test('brief words: feelings and drawn creatures are errors, plain shapes with numbers pass', () => {
  const cloth = briefWords({ what: 'a soft cleaning cloth folded into a round pad', must: ['four loose cloth corners drooping down over the pad'] });
  assert.ok(cloth.filter((x) => x.level === 'error').length >= 2);
  const photo = briefWords({ must: ['an orange-brown shiba dog printed flat inside that green rectangle'] });
  assert.equal(photo.filter((x) => x.level === 'error').length, 1);
  const car = briefWords({ what: 'a small family car seen from the side, front toward +x', must: ['two big black wheels with grey hubs, 0.42 of the height across'] });
  assert.equal(car.length, 0);
  assert.equal(briefWords({ must: ['a flat white paper card, portrait, its front face toward +z, 0.1 thick'] }).filter((x) => x.level === 'error').length, 0);
});
