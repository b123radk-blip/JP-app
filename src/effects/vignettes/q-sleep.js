// 寝る (to sleep, lying down): a man already lies in his bed on his side, head on the bed's own pillow, face toward the
// learner; slippers stand by the bed. He gives one last big yawn (hand to his mouth), settles, and Z letters pop up one by
// one above his head and drift away as he nuzzles into the pillow and lies still breathing. Loop 8 s:
//   0.0-0.5 rest: lying on his side, eyes open, breathing; the Z letters are at scale 0; the slippers stand by the bed
//   0.5-1.3 the yawn: p.toMouth('R', bump(v, 0.5, 0.8)) — his right hand rises to his mouth and comes back down
//   1.3-1.8 his hand is back at his side; he settles
//   1.6 the first Z pops above his head; z2 at 2.6, z3 at 3.6, z4 at 4.6; each rises 0.45 u over 2.3 s and shrinks to nothing
//   4.3-5.1 the nuzzle in: his head turns ~20° into the pillow (inOut(v, 4.3, 0.8, 5.7, 0.8))
//   5.7-6.5 his head turns back to face the learner (inOut brings it back), exactly as at t = 0
//   6.9-8.0 rest: still, breathing slowly; every Z is gone; the loop ends exactly where it started
//   寝る: a man yawning in his bed falls asleep as Z letters rise
import * as THREE from 'three';
import { acts, bump, inOut } from './timeline.js';
import { label, pop, ADULT } from './q-common.js';
import { actor } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

function sleep(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  // the bed is the library object, real size (k 1): head at -x, toward the kanji, with its own white pillow and blue blanket
  const bed = OBJECTS['bed'](u * 1); bed.name = 'bed';
  bed.position.set(B.maxX + 0.72 * u, floor, 0.02 * u);
  // two plain rose slippers standing on the floor in front of the bed
  const slipper = (x, name) => { const m = solidProp([[G.box(0.09 * u, 0.05 * u, 0.24 * u, 0, 0.025 * u, 0), 0xe06070]], 0.4); m.name = name; m.position.set(B.maxX + x * u, floor, 0.42 * u); return m; };
  const sl = [slipper(0.88, 'slipper-l'), slipper(1.01, 'slipper-r')];
  // the Z letters: pop in, rise 0.45 u, drift a little right, and shrink to nothing before the loop ends
  const zs = ['Z', 'z', 'Z', 'z'].map((c, i) => { const z = label(u, c, '#4a5ac0', 0.1 + 0.03 * i); z.name = 'z' + (i + 1); z.userData.flies = true; return z; });
  // the sleeper: rolled onto his side (roll 90° about z), feet (group origin) near the foot end, head toward -x on the
  // bed's own pillow, face toward the learner; do not fight the roll with bone turns
  const p = actor('guy2', ADULT * u);
  p.group.rotation.order = 'YXZ';
  const lie = () => { p.group.rotation.set(0, 0, Math.PI / 2); p.group.position.set(B.maxX + 1.20 * u, B.minY + 0.30 * u, 0.02 * u); };
  lie();
  group.add(bed, ...sl, ...zs, p.group);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      p.pose('Idle', t);
      lie();
      p.alive(v, { loop, seed: 5 });
      p.toMouth('R', bump(v, 0.5, 1.2));
      p.turn('Head', 0, 0.35 * inOut(v, 4.3, 0.8, 5.7, 0.8));
      for (let i = 0; i < 4; i++) {
        const f = (v - 1.6 - i) / 2.3;
        const k = f > 0 && f < 1 && v < 7.0 ? Math.sin(Math.PI * f) : 0;
        pop(zs[i], k, B.maxX + (0.30 + 0.03 * i + 0.10 * f) * u, B.minY + (0.62 + 0.45 * f) * u, 0.18 * u);
      }
    },
  };
}

export const SCENES = { 'q-sleep': sleep };