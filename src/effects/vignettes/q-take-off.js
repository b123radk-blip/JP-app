// 脱ぐ (plan 137, card w1416400): a hot day at home. A man stands wearing a big straw sun hat; he lifts it off his head
// with one hand, fans himself with it twice, and puts it back on. Loop 7 s:
//   0.0-0.7 rest: Idle, the hat worn on his head, he faces the learner and breathes;
//   0.7-1.4 his right hand comes up from his side to the brim's right edge and hooks under it (the grip is on by 1.1);
//   1.4-1.8 the hat comes off his head, up 0.07 and 0.10 toward the kanji, tipped -6° -- the payoff: his bare head shows;
//   1.8-2.3 it comes down in front of him (0.40, 0.95) -> (0.32, 0.84, 0.38) -> (0.22, 0.54, 0.24), never through his face;
//   2.3-3.9 two fan strokes, out and back (x 0.22 <-> 0.18, y 0.54, z 0.24-0.25) while he leans into them (bow 0.06);
//   3.9-4.3 it rises out in front of him (0.22, 0.72, 0.36) -> (0.36, 0.94, 0.30) -> (0.42, 1.02, 0.06), his hand waiting
//     under the brim (the arm cannot follow it above y 0.83);
//   4.3-4.7 it comes down onto his head (0.42, 1.02) -> (0.50, 0.90); 4.7-5.4 wear seats it onto its worn place (0.85)
//     by 5.2;
//   5.4-5.9 the hand lets go and drops to his side; 5.9-7.0 rest: the hat worn and still, the loop ends where it began.
// The hat is sized from his measured head (headR + 0.012, brim 1.45x) and never resized; while it is on his head
// (0-1.4, 5.0-7) wear() seats it every frame and a ramp eases between that place and the keyed path; in his hand the
// palm rests against the brim's right edge (grip), the hat's own place being the keyed path.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

// the hat's path: [t, x, y, z (u from the kanji's right edge, y above the floor), roll (deg)]. Its worn places are the
// seat wear() really gives on this head (y 0.85 with the sink below, measured), so the plan's 0.88 keys are 0.03 down
// here; the fan sits 0.04 further out and toward the learner (x 0.18-0.22, z 0.24-0.25) than the plan's, so his upper
// arm passes clear of the brim's rim instead of through it.
const KEYS = [[0, 0.50, 0.85, 0.02, 0], [1.4, 0.50, 0.85, 0.02, 0], [1.8, 0.40, 0.95, 0.04, -6], [2.05, 0.32, 0.84, 0.38, -6],
  [2.3, 0.22, 0.54, 0.24, -5], [2.7, 0.18, 0.54, 0.25, -4], [3.1, 0.22, 0.54, 0.24, -5], [3.5, 0.18, 0.54, 0.25, -4],
  [3.9, 0.22, 0.54, 0.24, -5], [4.05, 0.22, 0.72, 0.36, -5], [4.2, 0.36, 0.94, 0.30, -5], [4.3, 0.42, 1.02, 0.06, -4],
  [4.7, 0.50, 0.90, 0.03, 0], [5.2, 0.50, 0.85, 0.02, 0], [7, 0.50, 0.85, 0.02, 0]];
// walk the keys piecewise, easing each leg with a smoothstep (its speed is 0 at both ends, so every corner is continuous)
function walk(keys, v) {
  const L = keys[keys.length - 1];
  if (v <= keys[0][0]) return [keys[0][1], keys[0][2], keys[0][3], keys[0][4]];
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], x = (v - a[0]) / (b[0] - a[0]), f = x * x * (3 - 2 * x);
    return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f, a[4] + (b[4] - a[4]) * f];
  }
  return [L[1], L[2], L[3], L[4]];
}
const ZAX = new THREE.Vector3(0, 0, 1), W = new THREE.Vector3(), E = new THREE.Vector3(), K = new THREE.Vector3();
const UP_IN = new THREE.Vector3(0.35, 1, 0).normalize();   // from his hand under the brim to the hat: up and inward

function takeOff(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, X = (x) => B.maxX + x * u;
  const who = actor('guy2', ADULT * u), hu = ADULT * u;
  // the straw hat, sized from his measured head: crown radius headR(0.14) + 0.012, brim 1.45x, a dark band round its base
  const r = who.headR(0.14) + 0.012, brim = 1.45 * r, ch = 0.13 * hu;
  const hat = solidProp([[G.cyl(r * hu, r * hu, ch, 0, ch / 2, 0), 0xe8c96a],
    [G.cyl(brim * hu, brim * hu, 0.014 * hu, 0, 0.007 * hu, 0), 0xe8c96a],
    [G.cyl(r * hu * 1.03, r * hu * 1.03, 0.03 * hu, 0, 0.018 * hu, 0), 0x6b4a26]], 0.25);
  hat.name = 'sun-hat';
  const onHead = new THREE.Object3D(), Q = new THREE.Quaternion();
  group.add(who.group, hat, onHead);
  const loop = 7, rGrip = 0.02 * u, EDGE = 0.19 * u;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v, [hx, hy, hz, roll] = walk(KEYS, v);
      who.pose('Idle', t);
      who.alive(v, { loop, seed: 5, glanceK: 0 });                    // he breathes and shifts his weight; no glances
      who.group.position.set(X(0.50), floor, 0.10 * u); who.group.rotation.y = 0;
      who.bow(0.06 * inOut(v, 2.3, 0.4, 3.9, 0.4));                   // he leans into the fan strokes, back to 0 by 4.3
      // where the hat is: worn on his head (0-1.4, 5.0-7) eased between that and the keyed path (1.4-5.0). It sits 0.04
      // heights below the place wear() picks by itself: with the brim at the very top of his head only two head points
      // were above it, so the hat could not be read as worn and its brim counted as sunk into his hair.
      who.wear(onHead, group, 0.137, { sink: 0.04 });
      const w = 1 - inOut(v, 1.4, 0.35, 5.0, 0.3);
      K.set(X(hx), floor + hy * u, hz * u); K.lerp(onHead.position, w);
      Q.setFromAxisAngle(ZAX, roll * Math.PI / 180); Q.slerp(onHead.quaternion, w);
      // in his hand while it is off (1.4-4.9): the palm against the brim's right edge, its radius 0.02u
      const k = inOut(v, 0.7, 0.4, 5.4, 0.4);
      E.copy(K); E.x -= EDGE;
      who.grip('R', group.localToWorld(W.copy(E)), UP_IN, rGrip, k);
      who.hold(hat, 'R', group, rGrip);                               // it rests against his palm; its place is the path
      hat.position.copy(K); hat.quaternion.copy(Q);
    },
  };
}

export const SCENES = { 'q-take-off': takeOff };