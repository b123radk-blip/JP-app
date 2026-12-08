// 遊ぶ "to play (games, sports)" (plan 168, card w1542160): two children (KID gal2 and KID guy2) stand facing each
// other right of the word and play catch with a big red-banded ball (the object library's `ball`, 0.285 u across, its
// origin at its bottom, its centre 0.1425 u up). Loop 8 s, nothing moves while the strokes draw (v = -1 shows the v = 0
// pose). Beat by beat:
//   0.0-0.9 rest: Idle; the girl holds the ball in her right palm at chest height (origin (0.48, 0.2625, 0.22)), the
//     boy watches it;
//   0.9-1.3 the wind-up: she pulls the ball back and up to (0.43, 0.32, 0.18) at 1.2, her eyes on it;
//   1.3-2.0 throw 1: the ball leaves her hand at 1.3, arcs through (0.60, 0.50, 0.20) at 1.65 and (0.70, 0.36, 0.10) at
//     1.9 and arrives at his hands at 2.0; her right hand follows through to (0.35, 0.435, 0.185) and comes home after
//     1.9;
//   2.0-2.6 the catch: he takes it with both palms on the side facing him, the ball held still at (0.72, 0.2375, 0.08),
//     he looks at it then at her;
//   2.6-3.5 throw 2: he lifts it to (0.72, 0.3275, 0.08) at 2.7, lets go, and it arcs through (0.58, 0.50, 0.16) at
//     3.05, (0.56, 0.42, 0.26) at 3.25 and (0.52, 0.31, 0.26) at 3.4 back to her hands at (0.48, 0.2875, 0.22) at 3.5;
//     his hands leave at 2.7 and come down;
//   3.5-6.2 the joy: she catches it (dips to (0.48, 0.2625, 0.22) at 3.65, settles there), her right palm stays on it,
//     at 3.7 her left hand and both his hands rise, they turn to look at each other, a small yellow burst pops at
//     (0.5, 0.55, 0.2) at 3.6 and is gone by 4.3, and the raised hands stay up until 6.2;
//   6.2-6.9 settling: the raised hands ease back to the sides, both faces turn to the front;
//   6.4-7.6 a last look: both glance down at the ball she still holds, then back up;
//   6.9-8.0 rest again: Idle, the ball in her palm exactly where it was at 0.0, so the loop ends where it started.
// Hands and the ball (skill hold-a-prop): the ball is never parented to a hand and its place is its own key list; while
// a hand holds it the hand aims first at the plan's palm point (the reach target) and then grips the ball's live centre
// every frame with r = 0.1425 u, `toward` pointing from the hand to the ball, so the palm rests against it, never in it.
// While a hand holds, its grip marks the ball as held (userData.heldBy, as the blockout and q-forget do), so the
// inspector reads a palm at the ball as a grip and not the ball passing through the child's head.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { KID, pop } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;
const KEYS = [   // the ball's origin (its bottom), [t, x, y, z] in u; each leg eased (smooth)
  [0, 0.48, 0.2625, 0.22], [0.9, 0.48, 0.2625, 0.22], [1.2, 0.43, 0.32, 0.18], [1.3, 0.48, 0.3025, 0.22],
  [1.65, 0.6, 0.5, 0.2], [1.9, 0.7, 0.36, 0.1], [2.0, 0.72, 0.2375, 0.08], [2.6, 0.72, 0.2375, 0.08],
  [2.7, 0.72, 0.3275, 0.08], [3.05, 0.58, 0.5, 0.16], [3.25, 0.56, 0.42, 0.26], [3.4, 0.52, 0.31, 0.26],
  [3.5, 0.48, 0.2875, 0.22], [3.65, 0.48, 0.2625, 0.22], [8, 0.48, 0.2625, 0.22],
];
const C = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), T3 = new THREE.Vector3(), A1 = new THREE.Vector3(), A2 = new THREE.Vector3();

function playCatch(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  // a plan point in u (x from the kanji's right edge, y above the ground line) in world space: the kit's hands and grips
  // read world points, and the scene's group sits inside the vignette holder at the kanji's height
  const Wp = (x, y, z, out = T3) => group.localToWorld(out.set(B.maxX + x * u, floor + y * u, z * u));
  const girl = actor('gal2', KID * u), boy = actor('guy2', KID * u);
  girl.group.position.set(B.maxX + 0.28 * u, floor, 0.12 * u); girl.group.rotation.y = 62 * D;
  boy.group.position.set(B.maxX + 0.98 * u, floor, 0.08 * u); boy.group.rotation.y = -62 * D;
  group.add(girl.group, boy.group);
  const ballG = new THREE.Group(); ballG.name = 'ball';
  const ball = OBJECTS['ball'](u);            // real size, resting on its origin, parts named
  ballG.add(ball); ballG.position.set(0.48 * u, 0.2625 * u, 0.22 * u); group.add(ballG);
  const b = burst(u, { s: 0.05 }); b.name = 'burst'; b.userData.flies = true; group.add(b);
  const r = 0.1425 * u;
  // the ball's place from its keys (each leg eased), straight in u
  const ballAt = (v) => {
    let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
    const [ta, ax, ay, az] = KEYS[i], [tb, bx, by, bz] = KEYS[i + 1], f = smooth((v - ta) / Math.max(1e-6, tb - ta));
    return ballG.position.set(B.maxX + (ax + (bx - ax) * f) * u, floor + (ay + (by - ay) * f) * u, (az + (bz - az) * f) * u);
  };
  // a window's weight: 1 inside [from, to], easing in over 0.4 s and out after it; one from 0 is there at once, one to
  // the end of the loop keeps going to the end (the loop closes)
  const win = (v, from, to) => Math.min(from <= 0 ? 1 : smooth((v - from) / 0.4), to >= loop ? 1 : 1 - smooth((v - to) / 0.4));
  const gaze = (v, t) => win(v, t[0], t[1]);
  // a hand on the ball: aim the fist at the plan's palm point, then the palm against the live ball (its centre, the
  // hand's `toward`), and mark it held while the hand is on it
  const hold = (a, side, aim, toward, r2, k) => {
    if (k <= 0) return false;
    a.handTo(side, aim, k);
    a.grip(side, C, toward, r2, k);
    return true;
  };
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      // the ball's place first: every hand and gaze reads it from this frame
      ballAt(v);
      ballG.userData.flies = v > 1.3 && v < 2.0 || v > 2.7 && v < 3.5;
      C.copy(group.localToWorld(ballG.position.clone())).add(T1.set(0, r, 0));        // the ball's centre in world
      // the gazes, one window at a time: the ball, the other child, then down at the ball again
      const gOn = Math.max(gaze(v, [0.1, 1.1]), gaze(v, [6.4, 7.6])), gPeer = gaze(v, [3.8, 6.0]);
      const bOn = Math.max(gaze(v, [1.3, 2.6]), gaze(v, [6.4, 7.6])), bPeer = gaze(v, [3.8, 6.0]);
      // the girl: pose, then alive with whatever she looks at (breath, weight shift, the glance about), then her hands
      girl.pose('Idle', t);
      girl.alive(v, { loop, seed: 0, glanceK: 1 - gOn - gPeer, look: gOn > 0 ? C : gPeer > 0 ? boy.node('Head').getWorldPosition(T2) : null, lookK: gOn > 0 ? gOn : gPeer });
      if (gPeer > gOn) girl.lookAt(T2, gPeer);
      // the boy
      boy.pose('Idle', t);
      boy.alive(v, { loop, seed: 1, glanceK: 1 - bOn - bPeer, look: bOn > 0 ? C : bPeer > 0 ? girl.node('Head').getWorldPosition(T2) : null, lookK: bOn > 0 ? bOn : bPeer });
      if (bPeer > bOn) boy.lookAt(T2, bPeer);
      group.updateMatrixWorld(true);
      // her right palm: on the ball from the start until the throw (eased off 1.15 -> 1.9), the follow-through, and
      // again from 3.2 to the last frame so the loop closes
      const kHold = win(v, 0, 1.15) + (1 - win(v, 1.55, 1.9)) + win(v, 3.2, loop);
      const kThrow = win(v, 1.15, 1.9);
      ballG.userData.heldBy = undefined;
      if (kHold > 0) {
        T1.set(0.93, -0.1, 0.36).normalize();
        hold(girl, 'R', Wp(0.35, 0.405, 0.15, A1), T1, r, kHold);
        ballG.userData.heldBy = girl.group.uuid;
      }
      if (kThrow > 0) girl.handTo('R', Wp(0.35, 0.435, 0.185, A1), kThrow);
      // his two palms on the side of the ball facing him, the catch (1.7 to 2.7, eased in and out over 0.4 s)
      const kCatch = win(v, 1.7, 2.7);
      if (kCatch > 0) {
        T1.set(-0.94, 0.15, 0.26).normalize(); T2.set(-0.97, 0.18, -0.18).normalize();
        hold(boy, 'R', Wp(0.874, 0.355, 0.037, A1), T1, r, kCatch);
        hold(boy, 'L', Wp(0.882, 0.35, 0.11, A2), T2, r, kCatch);
        ballG.userData.heldBy = boy.group.uuid;
      }
      // the joy: her free hand up, his two hands up (3.7 to 6.2)
      const kJoy = win(v, 3.7, 6.2);
      if (kJoy > 0) {
        girl.handTo('L', Wp(0.38, 0.46, -0.02, A1), kJoy);
        boy.handTo('R', Wp(0.98, 0.46, 0.00, A1), kJoy);
        boy.handTo('L', Wp(1.08, 0.46, 0.14, A1), kJoy);
      }
      // the burst: a small yellow pop over the two of them at 3.6, gone by 4.3
      pop(b, pre ? 0 : bump(v, 3.6, 0.7), B.maxX + 0.5 * u, floor + 0.55 * u, 0.2 * u);
    },
  };
}

export const SCENES = { 'q-play': playCatch };