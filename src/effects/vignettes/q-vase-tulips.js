// 花瓶 (flower) vase (w1194870): 花瓶に赤い花を入れました. A deep blue-green glazed vase on a sideboard by a window. It stands
// empty; a right hand brings a red tulip, slides it stem first into the neck and lets go, so that it leans against the lip
// and nods to rest; then a second and a third. Loop 9 s: 0..0.4 empty, 0.4..5.4 three flowers (1.6 s each), 5.4..8.3 held
// (one petal opens a little, the window light creeps), 8.3..9 the flowers fade.
import * as THREE from 'three';
import { acts, rand, lerp, EASE, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { vase, tulip, sideboard, wall } from './q-vase-tulips-parts.js';

const LOOP = 9, XM = 0.74, TOP = 0.18, S = 1.1, LIP = TOP + 0.557, GRIP = 0.53, START = 0.4, EACH = 1.62;
// per flower: length to the bloom, the side of its leaf, the lean it settles at, where its cut end rests, depth
const F = [
  { len: 0.65, side: -1, lean: 0.42, bx: XM + 0.145, z: -0.012, bend: 0.018, twist: 0.3, reach: 1 },
  { len: 0.6, side: 1, lean: -0.43, bx: XM - 0.148, z: 0.012, bend: -0.02, twist: -0.5, reach: 1 },
  { len: 0.73, side: -1, lean: 0.03, bx: XM + 0.015, z: 0.022, bend: 0.022, twist: 0.1, reach: 0.55 },
];
const ss = (x) => EASE.smooth(Math.min(1, Math.max(0, x)));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const P = (x, y, z) => L(XM + (x - XM) * S, TOP + (y - TOP) * S, z);   // the vase and its flowers, a size up
  const W = wall(u, L); group.add(W.mesh);
  const board = sideboard(u); board.position.copy(L(0.8, 0, -0.04)); group.add(board);
  const pot = vase(u * S); pot.position.copy(L(XM, TOP, 0)); group.add(pot);
  const sh = shadow(u, { w: 0.48, d: 0.22 }); sh.position.copy(L(XM + 0.05, TOP + 0.004, 0.005)); sh.rotation.x = 0.17; group.add(sh); sh.set(1);
  const flowers = F.map((f) => { const t = tulip(u * S, f); group.add(t.group); return { ...t, fade: fader(t.group) }; });
  const hand = realHand(u, { side: 'R', size: 0.28, skin: 'light', sleeve: 0x6c5846, cuff: 0xe9e2d2, arm: 0.55 }); group.add(hand.group);
  const fadeHand = fader(hand.group);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = between(v, 8.3, 8.85);
    let handAt = null, handK = 0, openK = 0;
    flowers.forEach((fl, i) => {
      const f = F[i], a = v - START - i * EACH;
      // the cut end: carried in from the right, slid into the neck along a slant, then let go to settle
      const come = ss(a / 0.6), dip = ss((a - 0.55) / 0.6), fall = between(a, 1.22, 1.85);
      let lean = lerp(-1.12, -0.06, Math.min(1, dip * 1.25)), by = lerp(LIP + 0.05, TOP + 0.09, dip);
      let bx = XM - Math.max(0, LIP - by) * Math.tan(-lean) * (1 - dip * 0.5);
      bx += (1 - come) * 0.34; by += (1 - come) * 0.06;
      if (fall > 0) {
        const s = ss(fall) + 0.06 * Math.sin(Math.PI * fall);
        lean = lerp(-0.06, f.lean, s) + 0.035 * Math.sin((a - 1.85) * 11) * bump(a, 1.7, 0.7);
        bx = lerp(XM - (LIP - by) * Math.tan(0.06) * 0.5, f.bx, ss(fall * 1.3));
      }
      fl.group.position.copy(P(bx, by, f.z * dip)); fl.group.rotation.set(0, 0, lean);
      fl.group.children[1].rotation.y = f.twist;
      fl.fade(v < 8.9 ? ss(a / 0.25) * (1 - gone) : 0);
      // the hand: on the stem until it lets go, then away up to the right
      if (a >= 0 && a < 1.62) {
        const gx = bx - Math.sin(lean) * GRIP, gy = by + Math.cos(lean) * GRIP;
        const let_ = ss((a - 1.15) / 0.15), away = ss((a - 1.22) / 0.4);
        const hx = a < 1.2 ? gx : XM - Math.sin(-0.06) * GRIP, hy = a < 1.2 ? gy : TOP + 0.09 + Math.cos(0.06) * GRIP;
        handAt = [hx + away * 0.42, hy + away * 0.17, f.z * dip + 0.004 + let_ * 0.015];
        handK = ss(a / 0.22) * (1 - ss((a - 1.3) / 0.3)); openK = let_;
      }
    });
    flowers[0].open.rotation.x = 0.55 * (ss((v - 5.9) / 1.6));
    flowers.forEach((fl, i) => { if (i) fl.open.rotation.x = 0.04 * i; });
    fadeHand(handK);
    if (handAt) {
      hand.pose(hand.pinch(0.017 * u), 'relaxed', openK * 0.7);
      hand.place({ at: P(...handAt), by: 'pinch', fingers: [-1, -0.28, -0.12], palm: [-0.2, -1, 0.1] });
    }
    W.U.uShift.value = 0.028 * Math.sin((v / LOOP) * Math.PI * 2);
    W.U.uSh.value = ss((v - 4.5) / 0.8) * (1 - gone);
  } };
}
export const SCENES = { 'q-vase-tulips': make };
