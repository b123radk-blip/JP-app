// ポケット pocket (w1124970): the front of a denim jacket with a big patch pocket. A right hand dives in and pulls
// out glasses (0.3-1.9 s), deeper a rolled umbrella far too long for it (1.9-3.4), a potted cactus (3.4-4.8), and
// with the arm in deepest at last a brass key (4.8-6.4), held up shining while the other things float beside
// (6.4-8.6, the key picture). Then everything slips back in (8.6-10).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow } from './scene-kit.js';
import { PK, jacket, pocket, rivets, glasses, umbrella, cactus, key, clipBelow } from './q-deep-pocket-parts.js';

const LOOP = 10, CLIP = 0.478;
const sm = (v, a, b) => EASE.smooth(between(v, a, b));
// Keys [t, x, y, ...]: eased from one to the next.
function track(keys, v) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = sm(v, a[0], b[0]);
  return a.slice(1).map((x, j) => lerp(x, b[j + 1], k));
}
// The hand's pinch point: x, y, how much the arm lies over to the right (for showing the key).
const HAND = [[0, 0.7, 0.7, 0], [0.25, 0.7, 0.7, 0], [0.7, 0.62, 0.34, 0], [0.95, 0.66, 0.36, 0], [1.4, 0.68, 0.7, 0.2], [1.6, 0.68, 0.7, 0.2],
  [2.1, 0.58, 0.2, 0], [2.3, 0.66, 0.24, 0], [3.0, 0.62, 1.12, 0], [3.15, 0.62, 1.12, 0], [3.6, 0.66, 0.16, 0], [3.85, 0.56, 0.19, 0],
  [4.45, 0.74, 0.74, 0.3], [4.6, 0.74, 0.74, 0.3], [5.15, 0.6, 0.06, 0], [5.4, 0.7, 0.1, 0], [5.6, 0.57, 0.05, 0], [5.85, 0.64, 0.08, 0],
  [6.55, 0.58, 0.8, 1], [8.6, 0.58, 0.8, 1], [9.35, 0.62, 0.22, 0], [9.55, 0.64, 0.25, 0], [LOOP, 0.7, 0.7, 0]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const cloth = new THREE.Group(); cloth.name = 'cloth'; cloth.position.copy(L(0, 0, 0)); group.add(cloth);
  cloth.add(jacket(u), rivets(u));
  const pk = pocket(u); pk.mesh.position.x = PK.cx * u; cloth.add(pk.mesh);
  const uni = { value: -1e9 };
  const hand = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0xd8cbb0, cuff: 0xf4efe2, arm: 1.05 });
  group.add(hand.group); clipBelow(hand.group, uni);
  // [thing, out: from..to (in the hand), floats at x, y, tilt, goes back from, to]
  const things = [
    { o: glasses(u), take: 0.95, free: 1.45, at: [1.2, 0.68], tilt: -0.18, back: [8.75, 9.5], hang: [0, -0.01] },
    { o: umbrella(u), take: 2.3, free: 3.1, at: [1.36, 0.74], tilt: 0.1, back: [8.85, 9.75], hang: [0.01, 0] },
    { o: cactus(u), take: 3.85, free: 4.5, at: [1.24, 0.2], tilt: 0.12, back: [8.6, 9.4], hang: [0, -0.01] },
  ];
  things[0].o.scale.setScalar(1.25); things[2].o.scale.setScalar(1.12);
  things.forEach((s) => { group.add(s.o); s.cut = { value: -1e9 }; clipBelow(s.o, s.cut); });   // cut off only while over the pocket
  const k = key(u); group.add(k); clipBelow(k, uni);
  const shine = glow(u, { color: 0xffd470, w: 0.5, h: 0.5 }); group.add(shine);
  const P = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  return { group, step(t) {
    const S = acts(ctx, t, LOOP), v = S.u < 0 ? 0 : S.v;
    group.updateWorldMatrix(true, false);
    uni.value = A.copy(L(0, CLIP, 0)).applyMatrix4(group.matrixWorld).y;
    const [hx, hy, lay] = track(HAND, v);
    const feel = inOut(v, 0.6, 0.15, 0.9, 0.15) + inOut(v, 2.05, 0.15, 2.3, 0.15) + inOut(v, 3.55, 0.15, 3.85, 0.15) + inOut(v, 5.1, 0.15, 5.8, 0.2);
    const wig = Math.sin(v * 17) * 0.02 * feel;
    const fingers = [lerp(-0.34, -0.82, lay) + wig * 3, lerp(-0.94, -0.56, lay), 0];
    const shut = inOut(v, 0.85, 0.12, 1.45, 0.15) + inOut(v, 2.2, 0.12, 3.1, 0.15) + inOut(v, 3.75, 0.12, 4.5, 0.15) + inOut(v, 5.75, 0.12, 9.3, 0.2);
    hand.pose('open', hand.pinch(0.022 * u), Math.min(1, 0.25 + shut));
    // palm square to the screen and the arm kept flat, so it stays down behind the pocket front
    const hz = -0.012 + 0.105 * between(hy, 0.46, 0.68), fl = Math.hypot(fingers[0], fingers[1]), fx = fingers[0] / fl, fy = fingers[1] / fl;
    hand.place({ at: L(hx + wig, hy + Math.abs(wig) * 0.5, hz), by: 'pinch', fingers: [fx, fy, 0], palm: [fy, -fx, -0.12], elbow: L(hx - fx * 0.75, hy - fy * 0.75, hz + 0.09) });
    hand.group.updateWorldMatrix(true, true);
    P.copy(hand.point('pinch'));
    let fat = 0;
    for (const [i, s] of things.entries()) {
      const o = s.o, [ax, ay] = s.at, bob = Math.sin(v * 2.2 + i * 2) * 0.014;
      const inHand = v >= s.take && v < s.free, out = v >= s.free && v < s.back[0];
      o.visible = v >= s.take && v < s.back[1];
      o.rotation.set(0, 0, 0);
      if (inHand) {
        o.position.copy(P); o.position.x += s.hang[0] * u; o.position.y += s.hang[1] * u; o.position.z = lerp(0.015, 0.055, between(hy, 0.5, 0.7)) * u;
        o.rotation.z = Math.sin(v * 9) * 0.03;
      } else if (out) {
        const e = sm(v, s.free, s.free + 0.55);
        const [fx, fy] = track(HAND, s.free);
        A.copy(L(fx + s.hang[0], fy + s.hang[1], 0.055)); B.copy(L(ax, ay + bob, 0.05));
        o.position.lerpVectors(A, B, e); o.position.y += Math.sin(Math.PI * e) * (i === 1 ? 0.12 : 0.08) * u;
        o.rotation.z = s.tilt * e + Math.sin(v * 1.7 + i) * 0.05 * e;
        o.rotation.y = Math.sin(v * 1.3 + i * 3) * 0.25 * e;
      } else if (o.visible) {   // home: over to the mouth, then straight down into it
        const e = between(v, s.back[0], s.back[1]), over = EASE.smooth(Math.min(1, e / 0.55)), down = EASE.in(Math.max(0, (e - 0.55) / 0.45));
        const hiY = i === 1 ? 1.18 : 0.74, loY = i === 1 ? 0.3 : 0.24;
        A.copy(L(ax, ay, 0.05)); B.copy(L(PK.cx, hiY, 0.05));
        o.position.lerpVectors(A, B, over); o.position.y += (Math.sin(Math.PI * over) * 0.1 - down * (hiY - loY)) * u;
        o.rotation.z = (s.tilt + Math.sin(s.back[0] * 1.7 + i) * 0.05) * (1 - over);
        o.rotation.y = Math.sin(s.back[0] * 1.3 + i * 3) * 0.25 * (1 - over);
      }
      s.cut.value = o.position.x < L(PK.cx + PK.w / 2, 0, 0).x ? uni.value : -1e9;
      if (i === 2) fat = Math.max(fat, inOut(v, 3.6, 0.3, 4.35, 0.3), inOut(v, 9.0, 0.2, 9.4, 0.2));
    }
    k.visible = v >= 5.75 && v < 9.3;
    k.position.copy(P); k.position.z += 0.014 * u; k.position.y += 0.012 * u;
    const up = inOut(v, 6.3, 0.4, 8.6, 0.3);
    k.scale.setScalar(1.2 + 0.25 * up);
    k.rotation.set(0, Math.sin((v - 6.4) * 2.6) * 0.5 * up, 0.05 * Math.sin(v * 3) * up);
    shine.position.copy(k.position); shine.position.y -= 0.12 * u; shine.position.z -= 0.03 * u;
    shine.set(up * (0.65 + 0.25 * bump(v, 6.6, 0.8) + 0.2 * bump(v, 7.7, 0.8)), v / LOOP);
    const deep = 1 - between(hy, 0.42, 0.62), bulge = 0.1 + 0.055 * deep + 0.07 * fat + 0.01 * Math.sin(v * 1.256);
    const knY = Math.max(0.16, hy + 0.09 - 0.02 * feel);
    pk.set(bulge, [[hx + 0.03 + wig * 2, knY, 0.062 * deep, 0.085], [hx - 0.04 - wig * 2, Math.max(0.15, hy + 0.02), 0.055 * deep * (0.6 + feel), 0.065]]);
  } };
}
export const SCENES = { 'q-deep-pocket': make };
