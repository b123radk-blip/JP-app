// 眼鏡 (plans/qwen/queue/029-megane-glasses-qwen4.md, card w1577670): an old man peers at the kanji, but it wobbles,
// blurry. Loop 8 s: 0-1.4 he stands holding the glasses in front of his chest with both hands at their hinges, leaning
// his head toward the kanji and squinting, every stroke of the kanji jiggling; 1.4-2.4 both hands lift the glasses up to
// his face (the group blends from the chest place to onEyes, the grips following the hinges every frame); 2.4-2.6 they
// settle exactly on his eyes and the kanji stops wobbling; 2.6-3.0 his hands let go and drop to his sides; 3.0-3.4 a
// white glint flashes on his left lens; 3.4-5.2 he looks at the still, sharp kanji and nods twice; 5.2-6.0 both hands
// come back up to the hinges; 6.0-7.0 he takes the glasses off (back to the chest place) and the kanji starts to wobble
// again from 6.4; 7.0-8.0 Idle holding them at his chest, so the loop ends where it began. The glasses are sized from his
// measured face (shape().eyes) and worn with onEyes every frame they are on; held, they rest against his palms.
import * as THREE from 'three';
import { acts, timeline, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { burst } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { ADULT } from './q-common.js';

const C = new THREE.Vector3(), T = new THREE.Vector3(), TW = new THREE.Vector3(), QI = new THREE.Quaternion();
const BLACK = 0x202020;

function megane(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const who = actor('grandpa', ADULT * u), hu = ADULT * u;
  // the glasses, sized from his face: two rings, a bridge between them, a hinge each side out to the face's edge, and
  // two arms running straight back to his ears
  const e = who.shape().eyes, h = who.shape();
  const R = 0.25 * e.apart * hu, cx = 0.27 * e.apart * hu, th = 0.014 * hu, hx = e.half * hu, arm = (e.z - h.mid.z + 0.02) * hu;
  const hinge = (s) => { const lo = Math.min(s * (cx + R), s * hx), hi = Math.max(s * (cx + R), s * hx); return G.box(Math.max(th, hi - lo), th, th, (lo + hi) / 2, 0, 0); };
  const lens = solidProp([
    [G.torus(R, 0.024 * hu, Math.PI * 2, cx, 0, 0), BLACK], [G.torus(R, 0.024 * hu, Math.PI * 2, -cx, 0, 0), BLACK],
    [G.box(2 * (cx - R) + th, th, th, 0, 0, 0), BLACK], [hinge(1), BLACK], [hinge(-1), BLACK],
  ], 0.2);
  lens.name = 'lenses';
  const arms = solidProp([[G.box(th, th, arm, hx, 0, -arm / 2), BLACK], [G.box(th, th, arm, -hx, 0, -arm / 2), BLACK]], 0.2);
  arms.name = 'arms';
  const glasses = new THREE.Group(); glasses.name = 'glasses'; glasses.add(lens, arms);
  const glint = burst(u, { s: 0.09 * hu / ADULT, n: 4, color: 0xffffff }); glasses.add(glint);
  const worn = new THREE.Object3D();                                     // where onEyes puts them, every frame
  group.add(who.group, glasses, worn);
  const chest = new THREE.Vector3(X(0.56), floor + 0.465 * u, 0.16 * u);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      who.pose('Idle', t);
      who.group.position.set(X(0.55), floor, 0);
      group.updateMatrixWorld(true);
      // he leans his head toward the kanji (on his right) and squints while the kanji wobbles, then looks at it again
      const lean = (1 - between(v, 1.0, 1.4)) + between(v, 7.4, 7.9);
      who.turn('Head', 0.1 * lean, -0.4 * lean);
      // the kanji jiggles, every stroke with its own phase, while he cannot see it: 0-2.6 and again from 6.4
      const wob = A.u < 0 ? 0 : (1 - between(v, 2.4, 2.6)) + between(v, 6.4, 6.9), j = 0.015 * u * wob;
      for (let si = 0; si < ctx.strokes.length; si++) stage.offset(si, j * Math.sin(t * 31 + si * 1.7), j * Math.cos(t * 27 + si * 2.3), 0);
      // the glasses: at his chest -> up to his eyes (settled at 2.4) -> on them until 6.0 -> back down to the chest
      who.onEyes(worn, group, { out: 0.038 });
      const B0 = timeline(v, { up: [1.4, 1.0], off: [6.0, 1.0] });
      if (v < 2.4) { glasses.position.lerpVectors(chest, worn.position, B0.up); glasses.quaternion.slerpQuaternions(QI, worn.quaternion, B0.up); }
      else if (v < 6.0) { glasses.position.copy(worn.position); glasses.quaternion.copy(worn.quaternion); }
      else { glasses.position.lerpVectors(worn.position, chest, B0.off); glasses.quaternion.slerpQuaternions(worn.quaternion, QI, B0.off); }
      // the glint on his left lens
      const gl = bump(v, 3.0, 0.4);
      glint.visible = gl > 0.01; glint.scale.setScalar(Math.max(1e-3, gl)); glint.position.set(cx, 0, 0.03 * hu);
      // both hands hold the glasses by their hinges (the palm against the end piece, never round the frame), then let go
      const k = Math.min(1, (1 - between(v, 2.6, 3.0)) + between(v, 5.2, 5.6));
      if (k > 0) for (const [side, s] of [['L', 1], ['R', -1]]) {
        T.set(s * hx, 0, 0).applyQuaternion(glasses.quaternion).add(glasses.position);
        // the wrist at the hinge, the palm turned toward the frame: grip()'s palm sits 0.045u off the thing and the fist
        // another 0.05u from its wrist, which puts the hand past the frame instead of on it
        who.handTo(side, group.localToWorld(C.copy(T)), k, { out: 0.6, down: 0.7 });
        who.twist(side, group.localToWorld(TW.set(-s, 0, 0).applyQuaternion(glasses.quaternion)), k);
      }
      // he nods twice at the kanji he can now see
      who.nod(between(v, 3.4, 3.6) * (1 - between(v, 5.0, 5.2)), t);
    },
  };
}

export const SCENES = { 'q-glasses': megane };