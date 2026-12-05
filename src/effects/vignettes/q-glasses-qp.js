// 眼鏡 (plans/qwen/queue/048-megane-qplan.md): an old man stands beside the big 眼鏡 with his round spectacles in both
// hands in front of his chest, and the kanji wobbles because he cannot make the writing out. Loop 8 s: 0-1.4 he turns his
// head toward the kanji and peers at it; 1.4-2.2 he raises the spectacles in front of his face, two round rings turned to
// you; 2.2-2.9 he puts them on, the lenses over his eyes and the arms back to his ears; 2.9-3.5 he lets go, his hands drop
// to his sides and the kanji goes still; 3.0-3.6 the two lenses flash; 3.6-4.5 he turns back to the kanji and nods once,
// now he can see it; 4.6-5.0 his hands come back to the ends; 5.0-5.6 he takes them off, squared to you; 5.6-6.3 he lowers
// them to his chest and the writing starts to wobble again; 6.3-8 he peers at it once more, so the loop ends where it began.
//   q-glasses-qp   眼鏡 (grandpa): an old man holds his round spectacles at his chest and squints at the wobbly kanji, lifts
//     them in front of his face and puts them on (the arms back to his ears), the lenses flash and the kanji goes still, he
//     turns to it and nods, then takes them off and the writing wobbles again
// The glasses are placed by grandpa.onEyes (their pivot: the middle between the two lenses) and the hands follow THEM:
// grip on each frame's outer end, never hold (hold would drag the pivot into one hand).
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { between } from './helpers.js';
import { clamp01, smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { G, mesh, solid, merge } from '../pieces/shape-kit.js';
import { burst } from '../pieces/kit-things.js';

const W1 = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3();
const WIRE = 0x20242c;

function glassesQp(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('grandpa', ADULT * u), gu = ADULT * u, e = who.shape().eyes;
  group.add(who.group);
  const at = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  // two round rings (no panes: a disc would dim his eyes) at the outer edges of his eyes, and ONE dark wire frame: a
  // bridge over the nose and two temples from the rings' outer edges back to his ears
  // (the plan's rings: centres ±e.apart/2, radius 0.05, tube 0.013 — their inner edges are ±0.014u from the pivot, so
  // 0.028u of air keeps them two separate lenses on the picture; fatter or wider rings sink into his head when worn,
  // cross his eyes and cost the eyes their own pixels — the `sees` and `clear` goals measured that)
  const cx = (e.apart / 2) * gu, ro = 0.063 * gu, ex = cx + ro, half = e.half * gu, wire = 0.016 * gu, inner = cx - ro;
  const ring = (x) => mesh(G.torus(0.05 * gu, 0.013 * gu, Math.PI * 2, x, 0, 0), solid(WIRE, 0.25));
  const lensL = ring(-cx), lensR = ring(cx);
  lensL.name = 'lensL'; lensR.name = 'lensR';
  const frame = mesh(merge([
    G.poly([[-inner, 0, 0], [inner, 0, 0]], wire),
    G.poly([[-ex, 0, 0], [-0.15 * u, 0.015 * u, -0.13 * u]], wire),
    G.poly([[ex, 0, 0], [0.15 * u, 0.015 * u, -0.13 * u]], wire),
  ]), solid(WIRE, 0.25));
  frame.name = 'frame';
  const glasses = new THREE.Group(); glasses.name = 'glasses';
  glasses.add(frame, lensL, lensR);
  const glint1 = burst(u, { s: 0.035, color: 0xffffff }), glint2 = burst(u, { s: 0.035, color: 0xffffff });
  group.add(glasses, glint1, glint2);
  const CHEST = at(0.441, 0.42, 0.17), Q0 = new THREE.Quaternion();       // the glasses in his hands at his chest
  const F = { p: new THREE.Vector3(), q: new THREE.Quaternion() };         // and where they are in front of his face
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { up: [1.4, 0.8, 'out'], on: [2.2, 0.7], off: [5.0, 0.6], down: [5.6, 0.7] });
      const out = 0.22 * (1 - T.on + T.off);                                          // onEyes' out: 0.22 in front of his face, 0 on his nose
      const clear = inOut(v, 2.9, 0.4, 6.3, 0.4);                                     // 1 while the glasses are on: the kanji is steady
      const hk = smooth(clamp01(1 - between(v, 3.0, 3.5) + between(v, 4.6, 5.0)));   // his grip on the ends
      const look = clamp01(1 - between(v, 1.5, 1.8) + between(v, 3.7, 4.0) - between(v, 4.45, 4.6) + between(v, 6.3, 6.7));
      const nod = inOut(v, 4.0, 0.15, 4.15, 0.15);                                    // one nod, while he faces the kanji
      who.pose('Idle', t);
      who.group.position.set(B.maxX + 0.45 * u, floor, 0.05 * u); who.group.rotation.y = 0;
      who.turn('Head', 0.12 * look, -0.3 * look, 0); who.turn('Head', 0.25 * nod);
      // where the glasses are in front of his face right now, then where they go: up to F, or onEyes' own drive
      who.onEyes(glasses, group, { out: 0.22 });
      F.p.copy(glasses.position); F.q.copy(glasses.quaternion);
      if (v < 2.2 || v >= 5.6) { const k = v < 2.2 ? T.up : 1 - T.down; glasses.position.lerpVectors(CHEST, F.p, k); glasses.quaternion.slerpQuaternions(Q0, F.q, k); }
      else who.onEyes(glasses, group, { out });
      glasses.updateMatrixWorld(true);
      // the hands follow the glasses: the palm against each frame's outer end, the way to the frame
      if (hk > 0) for (const [side, s] of [['R', -1], ['L', 1]]) {
        const end = glasses.localToWorld(W1.set(s * ex, 0, 0));
        glasses.localToWorld(W2.set(0, 0, 0));
        who.grip(side, end, W3.copy(W2).sub(end).normalize(), 0.01 * u, hk);
      }
      // the lenses flash at their upper-outer rims, out of the way of his eyes
      const fl = bump(v, 3.1, 0.5);
      const p1 = group.worldToLocal(glasses.localToWorld(W1.set(-0.10 * u, 0.035 * u, 0.015 * u)));
      const p2 = group.worldToLocal(glasses.localToWorld(W2.set(0.10 * u, 0.035 * u, 0.015 * u)));
      pop(glint1, fl, p1.x, p1.y, p1.z); pop(glint2, fl, p2.x, p2.y, p2.z);
      stage.glyph.rotation.z = 0.055 * (1 - clear) * Math.sin(Math.PI * v / 2);
    },
  };
}

export const SCENES = { 'q-glasses-qp': glassesQp };