// 眼鏡 "glasses" (plan 020, card w1577670): an old man peers at the kanji, but it wobbles blurry; he puts his glasses on and
// it goes still and sharp; he nods, takes them off again and it wobbles. Loop 8 s, nothing moving while the strokes draw:
//   0-1.4    Idle: he holds the glasses by their hinges in front of his chest (lenses toward the learner), his head leaning
//            toward the kanji and squinting; every stroke of the kanji jiggles.
//   1.4-2.4  both hands lift them up to his face: the group blends from the chest place to its onEyes place (position lerp,
//            turn slerp) and both grips follow the hinges every frame.
//   2.4-2.6  they settle exactly on his eyes (onEyes); the jiggle eases out by 2.6.
//   2.6-3.0  both hands let go and drop to his sides; from now on the glasses ride his head (onEyes every frame).
//   3.0-3.4  a small white four-point glint flashes on his left lens's rim and fades.
//   3.4-5.2  he looks at the kanji, pleased, and nods twice, the glasses staying on his eyes.
//   5.2-6.0  both hands come back up to the hinges.
//   6.0-7.0  he takes them off: the blend back from his eyes to the chest place, both hands with them; the kanji wobbles
//            again from 6.4.
//   7.0-8.0  Idle, holding them at his chest with the squint back on, so the loop ends where it started.
// The glasses are sized from his measured face, never by eye (a.shape().eyes): rings of 0.33 * e.apart at +-0.32 * e.apart,
// hinges out to e.half, arms back to (e.z - mid.z); the wire is 0.022 * hu, thicker than a wire frame, because at his face's
// size two thin rings show as a few pixels from the learner's seat (the `big` goal: 4% of the kanji, not 2%). While worn onEyes puts the group on his
// eyes every frame (0.03 in front of the face, so the frame's box never reaches it); held, each hand grips the middle of a
// hinge with its palm reaching the frame from the front-outside, never inside it. The glint is small and sits on the rim,
// above and outside the lens, so it hides as little of the frame as possible from the seat.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { pop, ADULT } from './q-common.js';

const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3(), W4 = new THREE.Vector3(), Q1 = new THREE.Quaternion();

function megane(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, hu = ADULT * u;
  const who = actor('grandpa', hu), e = who.shape().eyes;
  const lr = 0.33 * e.apart * hu, lx = 0.32 * e.apart * hu, hx = e.half * hu, wire = 0.022 * hu, bar = 0.011 * hu;   // the frame is thick enough to read from the learner's seat
  const end = Math.max(bar, hx - (lx + lr));                                // a hinge: from the ring's outer edge out to the face's edge
  const arm = (e.z - who.shape().mid.z + 0.02) * hu;                        // from the face's front back to his ears
  const lenses = solidProp([                                                // pivot: the middle between the lenses
    [G.torus(lr, wire, Math.PI * 2, -lx, 0, 0), 0x202020], [G.torus(lr, wire, Math.PI * 2, lx, 0, 0), 0x202020],
    [G.box(2 * lx, bar, bar, 0, 0.35 * lr, 0), 0x202020],                   // the bridge, over his nose
    [G.box(end, bar, bar, -(lx + lr) + end / 2, 0, 0), 0x202020], [G.box(end, bar, bar, lx + lr + end / 2, 0, 0), 0x202020],
  ], 0.2);
  const arms = solidProp([[G.box(bar, bar, arm, -hx, 0, -arm / 2), 0x202020], [G.box(bar, bar, arm, hx, 0, -arm / 2), 0x202020]], 0.2);
  const glasses = new THREE.Group(), glint = burst(u, { s: 0.06, n: 4, color: 0xffffff });
  glasses.name = 'glasses'; lenses.name = 'lenses'; arms.name = 'arms';
  glasses.add(lenses, arms);
  group.add(who.group, glasses, glint);
  const loop = 8, chest = new THREE.Vector3(X(0.56), floor + 0.465 * u, 0.16 * u), EP = new THREE.Vector3(), EQ = new THREE.Quaternion();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      const r = 0.01 * u * group.getWorldScale(W2).y;
      who.pose('Idle', t);
      who.group.position.set(X(0.55), floor, 0); who.group.rotation.y = 0;      // faces the learner
      // the squint: his head tips toward the kanji (to its -x) and forward, easing out as the glasses come up and easing
      // back in while he holds them at his chest again, so the head at the end of the loop is the head at its start
      const sq = pre ? 1 : Math.max(1 - between(v, 1.4, 2.2), between(v, 7.0, 7.8));
      who.turn('Head', 0.1 * sq, -0.3 * sq, 0);
      who.nod(pre ? 0 : between(v, 3.4, 3.7) * (1 - between(v, 4.9, 5.2)), t);
      // where they are worn (onEyes, every frame) and where he holds them; f: 0 at the chest, 1 on his eyes
      who.onEyes(glasses, group, { out: 0.03 });
      EP.copy(glasses.position); EQ.copy(glasses.quaternion);
      const f = pre ? 0 : between(v, 1.4, 2.4) * (1 - between(v, 6.0, 7.0));
      glasses.position.lerpVectors(chest, EP, f);
      glasses.quaternion.slerpQuaternions(Q1.identity(), EQ, f);
      glasses.updateMatrixWorld(true);
      // both hands on the hinges: the left (learner's right, +x) at the +x hinge, the right at the -x one, each palm toward
      // the frame (toward points inward along x), never the fist round it
      const k = pre ? 1 : Math.min(1, (1 - between(v, 2.6, 3.0)) + between(v, 5.2, 5.5));
      for (const [side, sx] of [['L', 1], ['R', -1]]) {
        const C = glasses.localToWorld(W3.set(sx * (hx + lx + lr) / 2, 0, 0));   // the middle of the hinge (the end piece)
        W.set(-sx, 0, -0.5).normalize().applyQuaternion(glasses.getWorldQuaternion(Q1));   // the palm reaches the hinge from the front-outside
        who.grip(side, C, W, r, k, { out: 0.45, down: 0.85 });
      }
      // the glint on his left lens, and the kanji: blurry and wobbling without them, still while he wears them
      glasses.localToWorld(W4.set(lx + 0.55 * lr, 0.6 * lr, 0.04 * u)); group.worldToLocal(W4);      // on the rim, above and outside the lens
      pop(glint, pre ? 0 : bump(v, 3.0, 0.4), W4.x, W4.y, W4.z);
      const wob = pre ? 0 : v < 6.4 ? 1 - between(v, 2.2, 2.6) : between(v, 6.4, 6.8);
      for (let si = 0; si < ctx.strokes.length; si++) { const j = wob * 0.015 * u; stage.offset(si, j * Math.sin(v * Math.PI * 2.5 + si * 1.7), j * Math.cos(v * Math.PI * 3.25 + si * 2.3), 0); }
    },
  };
}

export const SCENES = { 'q-glasses': megane };