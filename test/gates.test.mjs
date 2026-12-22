// The 2026-12-22 gates: heads that swing after a thing, faults no card may have, ideas settled first, lists merged by entry.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headSwings } from '../scripts/lib/body.mjs';
import { goalChecker } from '../scripts/lib/goals.mjs';
import { ideaVerdicts, settle, setPick, finalists, ideasSection, leaders, kindOf } from '../scripts/lib/idea-stage.mjs';
import { ideasOf, planRules } from '../scripts/lib/plan-rules.mjs';
import { guessPrompt } from '../scripts/lib/guess.mjs';
import { layoutShapes } from '../scripts/lib/plan-shapes.mjs';
import { lint } from '../scripts/lib/plan-lint.mjs';
import { mergeText } from '../scripts/merge-keys.mjs';
import { readyTasks } from '../scripts/lib/queue-policy.mjs';

const dts = Array.from({ length: 121 }, (_, i) => i / 30), soap = dts.map((t) => [0.8 + 0.08 * Math.sin(t * 2 * Math.PI / 0.8), 0.45, 0.34, 0, 0, 0, 1, 1]);
const person = (yaw) => [{ who: 'gal2', rows: dts.map((t) => ({ face: [Math.sin(yaw(t)), 0, Math.cos(yaw(t))], head: [0.7, 0.63, 0] })) }];
const T = [{ name: 'soap', kind: 'group' }], go = (yaw, S = [soap], tracks = T) => headSwings(person(yaw), S, tracks, dts, 0, 120);
test('a head that follows a rubbed bar of soap is caught; a steady one, a slow look and a head shake are not', () => {
  const w = go((t) => 0.12 * Math.sin(t * 2 * Math.PI / 0.8));
  assert.equal(w.length, 1); assert.equal(w[0].thing, 'soap');
  assert.deepEqual(go(() => 0.2), []);
  assert.deepEqual(go((t) => 0.3 * Math.sin(t * 1.5)), []);
  assert.deepEqual(go((t) => 0.12 * Math.sin(t * 2 * Math.PI / 0.8), [dts.map(() => [0.8, 0.45, 0.34, 0, 0, 0, 1, 1])]), []);
});
test('a fault no card may have fails the goals once it shows at two moments', () => {
  const m = { items: [], hidden: [{ glyph: true, pct: 100, frame: 100, id: 'kanji' }], support: [], through: [], touching: [], wrong: [{ rule: 'phone', text: 'the phone beside T1 gal2 is 0.16u above the eyes' }] };
  const c = goalChecker([{ goal: 'kanji', visible: 'kanji' }]); c.note(m, 1); assert.equal(c.failed(), 0);
  c.note(m, 1.5); assert.equal(c.failed(), 1); const l = c.lines((a) => a.join(), 0.5).join('\n');
  assert.match(l, /1 of 2 PASS/); assert.match(l, /FAIL \(every card\) a phone is held at the ear/);
});
test('ideas: the one a fresh model guesses beats a higher score; senseless ones lose; the pick is written back', () => {
  const v = ideaVerdicts('  LOST idea 1 (your pick): reads as "stack"\n  GUESSED idea 2: said "busy" as guess 2, after "tired"\n  PICKED idea 3: did not think of it'), sc = (idea, n, sense = 3) => ({ idea, instant: n, story: n, life: n, new: n, sense });
  const ideas = [1, 2, 3].map((n) => ({ n }));
  assert.equal(settle(ideas, v, [sc(1, 3), sc(2, 2), sc(3, 3)]).n, 2);
  assert.equal(settle(ideas, v, [sc(1, 3), sc(2, 2, 0), sc(3, 1)]).n, 3);
  assert.equal(settle(ideas, {}, [sc(1, 3), sc(2, 2), sc(3, 1)]).ok, false);
  assert.match(setPick('## Ideas\n\n**Pick: idea 1**\n', 2), /\*\*Pick: idea 2\*\*\n\nSettled: idea 2/);
});
test('two agents that each add a scene both keep it; the same entry changed twice is a clash', () => {
  const t = (x) => `export const QW = {\n  'q-a': 1,\n${x}};\n`, add = (k) => t(`  // about ${k}\n  '${k}': 2,\n`);
  const m = mergeText('v.js', t(''), add('q-b'), add('q-c')); assert.match(m, /about q-b\n  'q-b': 2,\n  \/\/ about q-c\n  'q-c': 2,\n\};/);
  assert.equal(mergeText('v.js', t(''), t('').replace(': 1', ': 3'), t('').replace(': 1', ': 4')), null);
  assert.deepEqual(JSON.parse(mergeText('l.json', '{"a":1}', '{"a":1,"b":2}', '{"a":1,"c":3}')), { a: 1, b: 2, c: 3 });
});
test('tasks that can run side by side: not two on one card, a barrier only alone', () => {
  const row = (name, text) => ({ name, text, report: false, loop: '' });
  const rows = [row('a.md', 'Card: w1'), row('b.md', 'Card: w1'), row('c.md', 'Card: w2'), row('d.md', 'Wait: a.md'), row('e.md', 'Wait: all')];
  assert.deepEqual(readyTasks(rows).ready, ['a.md', 'c.md']); assert.deepEqual(readyTasks(rows, ['c.md']).ready, ['a.md']);
  assert.deepEqual(readyTasks([row('e.md', 'Wait: all')]).ready, ['e.md']); assert.deepEqual(readyTasks([row('e.md', 'Wait: all'), row('f.md', 'Card: w3')], ['f.md']).ready, []);
});
test('nine ideas become three finalists in the form plan_lint reads; ties among staged scenes are found; the guesser knows the kind of word', () => {
  const ideas = [1, 2, 3, 4, 5].map((n) => ({ n, body: `Idea ${n} happens.` })), sc = ideas.map(({ n }) => ({ idea: n, instant: n % 3 + 1, story: 2, life: 2, new: 2, sense: 3 }));
  const v = ideaVerdicts('  GUESSED idea 4: said "x" first\n  GUESSED idea 1: said "x" as guess 3, after "y"\n  LOST idea 5: reads as "z"');
  const top = finalists(ideas, v, sc); assert.equal(top.length, 3); assert.deepEqual(top.slice(0, 2).map((i) => i.n).sort(), [1, 4]);
  const md = ideasSection(top, sc, 2), back = ideasOf(md); assert.equal(back.pick, 2); assert.deepEqual(back.ideas.map((i) => i.n), [1, 2, 3]);
  assert.deepEqual(planRules(md, [], []).filter((x) => x.rule === 'ideas' && /score|exactly|below|lacks/.test(x.msg)), []);
  assert.deepEqual(leaders([{ verdict: 'GUESSED', first: true }, { verdict: 'LOST' }, { verdict: 'GUESSED', first: true }]), [0, 2]);
  assert.match(kindOf('n'), /noun/); assert.match(kindOf('adj-i'), /QUALITY/); assert.match(kindOf('v5u,vt'), /ACTION/); assert.equal(kindOf('adv'), null);
  assert.match(guessPrompt({ text: 'x', kind: kindOf('n') }), /The word is the NAME/); assert.match(guessPrompt({ text: 'x' }), /a thing, an action/);
});
test('weather in a layout: a known kind passes, an unknown one is named, and nobody is "inside" the snow', () => {
  const dog = { model: 'shiba', h: 0.45, at: [0.7, 0, 0] }, snow = { weather: 'snow', name: 'snow', at: [0.65, 0, 0], cover: [1, 4] };
  assert.deepEqual(layoutShapes({ loop: 8, things: [dog, snow] }), []);
  assert.match(layoutShapes({ loop: 8, things: [{ ...snow, weather: 'hail' }] })[0].msg, /no weather "hail"/);
  assert.ok(!lint('snow shiba', [{ goal: 'g', big: 'shiba', min: 8 }], { loop: 8, things: [dog, snow] }).some((x) => /inside snow/.test(x.msg)));
});
