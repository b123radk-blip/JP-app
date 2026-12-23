// これ this one (w1628530): a still life. A long dark table runs away with three identical pears, one near, two far back,
// dim and hazy. A hand from the lower right comes index first and taps the near pear (a warm light comes up on it alone),
// closes round it from the side, lifts it toward the viewer, turns it so it shines, holds it, puts it back, draws away.
// Loop 9 s: in 0.4-1.5, tap 1.5-2.2, grip 2.3-3.4, lift 3.5-4.4, hold 4.4-6.8, down 6.8-7.6, let go 7.6-8.1, back 8-8.9.
import * as THREE from 'three';
import { acts, inOut, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { PEAR_H, TABLE, tableY, pear, table, softDisc, pearRadius } from './q-this-pear-parts.js';

const LOOP = 9, V = (x, y, z) => new THREE.Vector3(x, y, z), ss = (x) => x * x * (3 - 2 * x);
const NEAR = [0.57, 0.09], FAR = [[1.14, -0.33], [1.37, -0.36]], HOLD = 0.5;   // [x, z]; the grip's height on the pear

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), H = PEAR_H * u;
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const wall = softDisc(1.75 * u, 1.35 * u, 0x21150e, 'wall', { core: 0.35, opacity: 0.93 }); wall.position.set(0.87 * u, 0.55 * u, -0.45 * u); set.add(wall);
  set.add(table(u));
  const tilt = -Math.PI / 2 + Math.atan((TABLE.yB - TABLE.yF) / (TABLE.zF - TABLE.zB));
  const disc = (x, z, w, d, color, o, lift, name) => { const m = softDisc(w * u, d * u, color, name, o); m.rotation.x = tilt; m.position.set(x * u, (tableY(z) + lift) * u, z * u); set.add(m); return m; };
  const foot = (z) => tableY(z) - 0.03;                          // a little into the slope, so no edge of the base floats
  const shadow = disc(NEAR[0] + 0.04, NEAR[1], 0.36, 0.22, 0x050201, { core: 0.25, opacity: 0.85 }, 0.006, 'shadow-near');
  const pool = disc(NEAR[0], NEAR[1], 0.62, 0.42, 0xd88a34, { add: true, core: 0.05, opacity: 0 }, 0.012, 'pool');
  const near = pear(H, 'pear-near'); set.add(near);
  const fars = FAR.map(([x, z], i) => {
    disc(x + 0.02, z, 0.19, 0.11, 0x050201, { core: 0.25, opacity: 0.7 }, 0.006, `shadow-far-${i}`);
    const p = pear(H * 0.48, `pear-far-${i}`); p.position.set(x * u, (tableY(z) - 0.015) * u, z * u); p.userData.skin.uDim.value = 0.4; p.userData.wood.emissiveIntensity = 0.05; set.add(p); return p;
  });
  const h = realHand(u, { side: 'R', size: 0.4, skin: 'light', sleeve: 0x24385e, cuff: null, arm: 0.6, glow: 0.08 }); group.add(h.group);

  // the hand's places: where the wrist is, the way the fingers and the palm point, where the sleeve leads
  const base = V(NEAR[0] * u, foot(NEAR[1]) * u, NEAR[1] * u).add(L(0, 0, 0)), axis = base.clone().add(V(0, HOLD * H, 0));
  const R = pearRadius(HOLD) * H + 0.004 * u;
  // a grip, with the thumb swung round the front of the pear (found by trying thumbs against this radius)
  const hold = h.grip(R).slice(); [1.3, -0.9, 0.58, 0.5].forEach((x, i) => { hold[13 + i] = x; });
  const gripPose = () => h.pose(hold);
  const dir = (a) => V(...a).normalize(), at = (x, y, z) => V(x * u, y * u, z * u);
  const key = (pose, by, target, fingers, palm, elbow) => {
    pose(); const f = dir(fingers), p = V(...palm); p.addScaledVector(f, -p.dot(f)).normalize();
    h.place({ at: target, by, fingers: f, palm: p });
    const w = h.group.position.clone(); return { w, f, p, e: w.clone().add(at(...elbow)) };
  };
  const gf = [-0.3, 0.22, -0.95], gp = [-0.95, 0, 0.3], ge = [0.44, -0.31, 0.27];
  const G = key(gripPose, 'grip', axis, gf, gp, ge);
  const touch = axis.clone().add(V(0.6, 0, 0.8).normalize().multiplyScalar(R + 0.004 * u)).add(V(0, 0.01 * u, 0));
  const P = key(() => h.pose('point'), 'index', touch, [-0.76, 0.28, -0.58], [-0.25, -0.95, -0.1], [0.42, -0.24, 0.3]);
  const shift = (k, d) => ({ ...k, w: k.w.clone().add(d), e: k.e.clone().add(d) });
  const rest = shift(P, at(0.34, -0.14, 0.07)), ready = shift(P, at(0.07, -0.02, 0.04));
  const open = shift(G, dir(gp).multiplyScalar(-0.09 * u).add(at(0.03, 0, 0.02)));
  const UP = V(0, 1, 0), mix = (a, b, k) => ({ w: a.w.clone().lerp(b.w, k), f: a.f.clone().lerp(b.f, k).normalize(), p: a.p.clone().lerp(b.p, k).normalize(), e: a.e.clone().lerp(b.e, k) });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, go = (a, b) => ss(between(v, a, b));
    const lift = go(3.5, 4.4) * (1 - go(6.8, 7.6));
    const turn = 0.5 * go(3.7, 4.8) - 0.2 * inOut(v, 5.2, 0.7, 6.0, 0.7) - 0.5 * go(6.8, 7.6);
    const move = at(0.0, 0.11, 0.1).multiplyScalar(lift);

    // the hand: rest, ready, touch (with one light tap), round to the side, close, carry, open, away
    let k = mix(rest, ready, go(0.4, 1.3));
    k = mix(k, P, go(1.3, 1.75));
    k = mix(k, ready, go(2.15, 2.5));
    k = mix(k, open, go(2.45, 3.0));
    k = mix(k, G, go(3.0, 3.4));
    k = mix(k, open, go(7.65, 8.0));
    k = mix(k, rest, go(8.0, 8.9));
    if (lift > 0 || turn !== 0) {                                // the whole hold turns about the pear's own axis
      const about = (p) => p.sub(axis).applyAxisAngle(UP, turn).add(axis).add(move);
      about(k.w); k.f.applyAxisAngle(UP, turn); k.p.applyAxisAngle(UP, turn); k.e.sub(k.w).applyAxisAngle(UP, turn * 0.6).add(k.w);
    }
    const toOpen = go(2.35, 2.9), closing = go(3.0, 3.45) * (1 - go(7.6, 7.95)), back = go(8.0, 8.7);
    if (closing > 0) h.pose('open', hold, closing);
    else if (v > 7) h.pose('open', 'point', back);
    else h.pose('point', 'open', toOpen);
    h.place({ at: k.w, by: 'wrist', fingers: k.f, palm: k.p, elbow: k.e });

    near.position.copy(base).sub(set.position).add(move); near.rotation.y = turn;
    const light = go(1.72, 2.2) * (1 - go(8.0, 8.9));
    near.userData.skin.uLight.value = light;
    pool.material.uniforms.uA.value = 0.55 * light * (1 - 0.35 * lift);
    shadow.material.uniforms.uA.value = 0.85 - 0.45 * lift;
    fars.forEach((p) => { p.userData.skin.uDim.value = 0.36 + 0.18 * light; });
  } };
}
export const SCENES = { 'q-this-pear': make };
