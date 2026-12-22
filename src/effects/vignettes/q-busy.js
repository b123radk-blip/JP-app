// 忙しい busy (w1519290): a woman holds a phone to her ear and a file stack on her other arm while files drop
// onto the stack and a small boy pulls at her shirt; at the end sweat flies off her shaking head. Loop 8 s.
// 0-0.8 she talks; 0.5-1.9 first pull, file1 drops 1.0-1.4; 2.5-2.9 file2 drops; 3.1-4.4 second pull, file3
// drops 3.9-4.3; 5.0-6.6 third pull, file4 drops 5.0-5.4; 5.45-6.8 sweat + head shake; 6.9-7.5 files shrink away.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { clamp01 } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { ADULT, KID } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { places, between } from './helpers.js';

const D = Math.PI / 180;
// [drop start, drop end, rest x (u), rest y (u), rest turn (deg)]
const DROPS = [[1.0, 1.4, 0.852, 0.4791, 6], [2.5, 2.9, 0.828, 0.5182, -7], [3.9, 4.3, 0.85, 0.5573, 5], [5.0, 5.4, 0.832, 0.5964, -6]];
const PULLS = [[0.5, 1.9], [3.1, 4.4], [5.0, 6.6]];
const SHRINK = [6.9, 7.05, 7.2, 7.35];

function busy(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const who = actor('gal2', ADULT * u), kid = actor('guy2', KID * u);
  group.add(who.group, kid.group);
  const handset = OBJECTS['handset'](u); handset.name = 'handset'; handset.scale.setScalar(2.0); group.add(handset);
  const file = [2, 1, 0, 3, 4].map((colour, i) => { const f = OBJECTS['folder'](u, { colour }); f.name = `file${i}`; f.scale.setScalar(1.15); group.add(f); return f; });
  const sweat = new THREE.Group(); sweat.name = 'sweat'; sweat.userData.flies = true;
  const drops = [[-0.15, 0.02, -0.7], [-0.05, 0.07, -0.25], [0.07, 0.07, 0.25], [0.17, 0.02, 0.7]].map(([x, y, r]) => {
    const m = solidProp([[G.sphere(0.032 * u, 0, 0, 0, 0.8, 1.5, 0.8), 0x8fe0ff]]); m.position.set(x * u, y * u, 0); m.rotation.z = -r; m.name = 'sweat'; m.userData.flies = true; sweat.add(m); return m;
  });
  group.add(sweat);
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.v;
    who.pose('Idle', t); kid.pose('Idle', t);
    who.group.position.copy(L(0.62, 0, 0)); who.group.rotation.y = 0;
    kid.group.position.copy(L(0.372, 0, 0.155)); kid.group.rotation.y = 65 * D;
    // her looks: fixed points, eased in/out over 0.4 s inside each window
    const lookWins = [[[0.8, 1.9], [0.45, 0.3, 0.55]], [[2.5, 3.4], [0.84, 0.6, 0.17]], [[3.4, 4.3], [0.45, 0.3, 0.55]], [[4.85, 5.6], [0.84, 0.9, 0.05]], [[5.6, 6.4], [0.45, 0.3, 0.55]]];
    let look = null, lookK = 0;
    for (const [win, pt] of lookWins) { const k = inOut(v, win[0], 0.4, win[1] - 0.4, 0.4); if (k > lookK) { lookK = k; look = W(...pt); } }
    const kFile = inOut(v, 4.85, 0.3, 5.15, 0.3); if (kFile > lookK) { lookK = kFile; look = W(0.84, 0.9, 0.05); }
    who.alive(v, { loop, look, lookK: lookK * 0.5, seed: 0 });
    kid.alive(v, { loop, look: who.at('eyes'), lookK: between(v, 0.3, 0.7) * (1 - between(v, 6.6, 7.0)), seed: 1 });
    // the boy's pulls: three tugs per window, eased in/out over 0.4 s; she sways a hair toward him
    let pullK = 0, pullAmt = 0;
    for (const [a, b] of PULLS) { const k = between(v, a, a + 0.4) * (1 - between(v, b - 0.4, b)); if (k > pullK) { pullK = k; pullAmt = k * (0.5 - 0.5 * Math.cos(2 * Math.PI * 3 * clamp01((v - a) / (b - a)))); } }
    who.turn('Torso', 0, 0, 0.03 * pullAmt);
    who.turn('Head', 0, 0.17 * Math.sin((v - 5.5) * 2 * Math.PI * 2.5) * inOut(v, 5.5, 0.2, 6.5, 0.2), 0);
    group.updateWorldMatrix(true, true);
    who.phoneAtEar('R', handset, group, 1);
    // the stack dips 0.012u as each file lands
    const dip = 0.012 * (bump(v, 1.4, 0.3) + bump(v, 2.9, 0.3) + bump(v, 4.3, 0.3) + bump(v, 5.4, 0.3));
    file[0].position.copy(L(0.84, 0.44 - dip, 0.17)); file[0].rotation.set(0, 0, 0); file[0].visible = true; file[0].scale.setScalar(1.15);
    for (let i = 1; i < 5; i++) {
      const [a, b, rx, ry0, rot] = DROPS[i - 1], fs = i === 4 ? 1.35 : 1.15, ry = ry0 + (fs / 1.15 - 1) * 0.01955, k = clamp01((v - a) / (b - a));
      const falling = v >= a - 0.05 && v < b;
      file[i].userData.flies = falling;
      file[i].visible = v >= a - 0.02 && v < SHRINK[i - 1] + 0.15;
      file[i].position.copy(L(rx, 1.3 + (ry - dip - 1.3) * k * k, 0.17)); file[i].rotation.set(0, 0, rot * D * k);
      file[i].scale.setScalar(fs * (1 - clamp01((v - SHRINK[i - 1]) / 0.15)));
    }
    who.grip('L', W(0.81, 0.44 - dip, 0.17), new THREE.Vector3(0, 1, 0), 0.001 * u, 1);
    kid.handTo('L', W(0.525 - 0.02 * pullAmt, 0.375, 0.135), pullK);
    // sweat: two puffs off the top of her hair, flying up and outward
    let f = -1; for (const [a, b] of [[5.45, 6.1], [6.15, 6.8]]) if (v >= a && v < b) f = (v - a) / (b - a);
    sweat.visible = f >= 0;
    if (f >= 0) { const s = Math.sin(Math.PI * f); sweat.position.copy(L(0.62, 0.93 + 0.07 * s, 0.05));
      drops.forEach((m, i) => { const bx = [-0.15, -0.05, 0.07, 0.17][i], by = [0.02, 0.07, 0.07, 0.02][i]; m.position.set(bx * u * (1 + 0.5 * s), by * u, 0); m.scale.set(s, 1.5 * s, s); }); }
  } };
}
export const SCENES = { 'q-busy': busy };
