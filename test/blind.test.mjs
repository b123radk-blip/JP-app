// Blind trials (scripts/lib/blind.mjs): a refused call is not a peek, a real one is, and the block is handed on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { peeked, blindLines } from '../scripts/lib/blind.mjs';
import { blindPatterns } from '../scripts/lib/queue-policy.mjs';

const call = (id, name, args) => JSON.stringify({ message: { role: 'assistant', content: [{ type: 'toolCall', id, name, arguments: args }] } });
const result = (id, text) => JSON.stringify({ message: { role: 'toolResult', toolCallId: id, content: [{ type: 'text', text }] } });
const REFUSED = 'Blind trial. This reference is excluded. Continue from the supplied brief.';
const pats = blindPatterns('Blind: plans/qwen/qplans/(?!189), pi-sessions\n');

test('a refused call shows nothing, so it does not break the trial; an answered one does', () => {
  const path = 'G:\\repo\\plans\\qwen\\qplans\\181-komaru\\plan.md';
  assert.deepEqual(peeked([call('a', 'read', { path }), result('a', REFUSED)].join('\n'), pats), []);
  assert.deepEqual(peeked([call('a', 'read', { path }), result('a', '# Plan 181')].join('\r\n'), pats), ['plans/qwen/qplans/']);
  assert.deepEqual(peeked([call('a', 'read', { path }), result('a', `the file says: ${REFUSED}`)].join('\n'), pats), ['plans/qwen/qplans/']);   // text in a file is not a refusal
  assert.deepEqual(peeked([call('a', 'bash', { command: 'cat .cache/pi-sessions/x.jsonl' })].join('\n'), pats), ['pi-sessions']);
  assert.deepEqual(peeked([call('a', 'read', { path: 'plans/qwen/qplans/189-soap/plan.md' }), result('a', 'mine')].join('\n'), pats), []);
});
test('the block goes on to the objects and the build', () => {
  assert.equal(blindLines('Task: plan\r\nBlind: a/b, c\r\nCard: x'), 'Blind: a/b, c\n');
  assert.equal(blindLines('Card: x\nBlind:\n'), '');
});
