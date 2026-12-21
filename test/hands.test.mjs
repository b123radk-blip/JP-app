// Points for hands: places() in helpers.js, the code check that catches a scene point given to a hand, library objects
// that lose nothing when a scene places them, and the notes one repair round leaves the next (all from 186, 貸す).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { places } from '../src/effects/vignettes/helpers.js';
import { lintScene } from '../scripts/lib/scene-lint.mjs';
import { roundNotes } from '../scripts/lib/round-notes.mjs';

const near = (v, a) => a.forEach((x, i) => assert.ok(Math.abs(v.getComponent(i) - x) < 1e-9, `${v.toArray()} is not ${a}`));

test('places: L is the scene, W the same place in the world, wherever the scene sits', () => {
  const root = new THREE.Group(), group = new THREE.Group(); root.add(group); root.position.set(0, 1.58, -1.2); root.scale.setScalar(0.5);
  const { L, W, toWorld } = places({ u: 2, box: { maxX: 1, minY: -1 } }, group), p = L(0.5, 1, 0.25);
  near(p, [2, 1, 0.5]); near(W(0.5, 1, 0.25), [1, 2.08, -0.95]); near(toWorld(p), [1, 2.08, -0.95]);
  near(p, [2, 1, 0.5]);   // not changed by the conversion
  root.position.x = 3; near(W(0.5, 1, 0.25), [4, 2.08, -0.95]);   // follows the scene when it moves
});

const scene = (body, top = 'const W = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);') => `function s(ctx, spec, stage) {\n  const u = 1, group = new THREE.Group(), B = stage.box, floor = B.minY;\n  ${top}\n  return { group, step(t) {\n${body}\n  } };\n}\nexport const SCENES = { 'q-s': s };`;
const errors = (src) => lintScene(src, { type: 'q-s' }).filter((r) => r.level === 'ERROR').map((r) => r.text);

test('code check: a scene point given to a hand or a look is an error, a world point is not', () => {
  for (const bad of ["guy.handTo('L', W(0.4, 0.4, 0.1), 1);", "const hook = W(1, 1, 0).lerp(W(2, 1, 0), 0.5); guy.grip('R', hook, d, 0.1, 1);",
    'guy.alive(v, { loop: 9, look: W(0.9, 0.8, 0.1), lookK: 1 });', "guy.handTo('L', new THREE.Vector3(B.maxX + 0.5 * u, floor, 0), 1);"]) assert.equal(errors(scene(bad)).length, 1, bad);
  for (const good of ["guy.handTo('L', group.localToWorld(W(0.4, 0.4, 0.1)), 1);", "const p = group.localToWorld(W(1, 1, 0)); guy.grip('R', p, d, 0.1, 1);",
    "const p = W(1, 1, 0); group.localToWorld(p); guy.handTo('R', p, 1);", "guy.handTo('L', guy.local(0, 0.5, 0.3), 1);", 'guy.group.position.copy(W(0.3, 0, 0.1));']) assert.deepEqual(errors(scene(good)), [], good);
  const top = 'const { L, W, toWorld } = places(stage, group);';
  assert.equal(errors(scene("guy.handTo('L', L(0.4, 0.4, 0.1), 1);", top)).length, 1);
  assert.deepEqual(errors(scene("const p = L(1, 1, 0).lerp(L(2, 1, 0), 0.5); umb.position.copy(p); guy.handTo('L', toWorld(p), 1); gal.handTo('R', W(1, 1, 0), 1);", top)), []);
});

test('code check: a lerp with no amount', () => {
  assert.match(errors(scene('const p = a.lerp(mix(b, c, T.raise));'))[0], /no amount/);
  assert.deepEqual(errors(scene('const p = a.lerp(mix(b, c, 1), T.raise), q = lerp(1, 2, 0.5);')), []);
});

test('every library object can be placed and turned without losing anything', async () => {
  const had = globalThis.document, ctx2d = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx2d }), fonts: { add() {}, check: () => true } };
  try {
    const { OBJECTS } = await import('../src/effects/pieces/objects/index.js'), lib = JSON.parse(readFileSync('src/effects/pieces/objects/library.json', 'utf8')), bad = [];
    for (const [name, build] of Object.entries(OBJECTS)) {
      const opts = Object.keys(lib[name]?.opts ?? {});
      for (const o of [{}, ...opts.flatMap((k) => [{ [k]: 0.5 }, { [k]: 1 }])]) {
        const g = build(1, o);
        if (g.position.length() > 1e-6 || Math.abs(g.quaternion.w) < 1 - 1e-6 || Math.abs(g.scale.x - 1) + Math.abs(g.scale.y - 1) + Math.abs(g.scale.z - 1) > 1e-6) bad.push(`${name} ${JSON.stringify(o)}`);
      }
    }
    assert.ok(Object.keys(OBJECTS).length > 60);
    assert.deepEqual(bad, [], 'these return an object that is itself moved, turned or scaled: put it inside a plain group');
  } finally { globalThis.document = had; }
});

test('notes for the next round: what it found, its last words and its checks; never a crash', () => {
  const say = (text) => JSON.stringify({ message: { role: 'assistant', content: [{ type: 'text', text }] } });
  const got = (text) => JSON.stringify({ message: { role: 'toolResult', content: [{ type: 'text', text }] } });
  const log = [say('Reading the plan and the standing rules first.'), say('Found it: hands read world positions, so targets need toWorld.'), got('## All checks: 22 of 24 PASS (with motion)'),
    ...Array.from({ length: 60 }, (_, i) => say(`Try ${i}: nudging the hook a little because the fist was wrong again there.`)), got('## All checks: 19 of 24 PASS'), 'not json'].join('\r\n');
  const n = roundNotes(log);
  assert.match(n, /Found it: hands read world positions/); assert.match(n, /Try 59/); assert.match(n, /best 22 of 24, last 19 of 24/);
  assert.ok(n.length < 2300, String(n.length)); assert.doesNotMatch(n, /Reading the plan/);
  assert.equal(roundNotes(''), ''); assert.equal(roundNotes(null), ''); assert.equal(roundNotes('{"message":{"content":5}}'), '');
});
