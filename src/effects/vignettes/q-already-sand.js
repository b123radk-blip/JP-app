// もう already (w1012480): two identical hourglasses on an evening desk. A hand from the right turns the left one: its
// sand runs in a fine thread, as it should. It turns the right one the same way, and before the fingers have left it the
// sand is all through. The hand stops in the air. Loop 9.6 s: 0.25 reach, 1.15 take, 1.45-2.05 turn left, 2.45-3.4
// across, 3.55-4.1 turn right, 4.25-4.65 whoosh, 5.0-8.2 the pair held, 8.2 withdraw, 8.7-9.5 left sand fades back.
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { hourglass, desk, glow, heap, upper, AXIS, HALF } from './q-already-sand-parts.js';

const LOOP = 9.6, BIG = 1.12, TOPY = 0.075, CY = TOPY + HALF * BIG + 0.004, XL = 0.42, XR = 1.04;
const START = [1.47, 0.55, 0.26], STOP = [1.37, 0.47, 0.1];
const P = [[0, START], [0.3, START], [0.9, [XL + 0.06, CY + 0.04, 0.3]], [1.2, [XL, CY, 0]], [1.4, [XL, CY, 0]], [1.7, [XL, CY + 0.21, 0.02]], [2.0, [XL, CY + 0.21, 0.02]], [2.28, [XL, CY, 0]], [2.42, [XL, CY, 0]],
  [2.62, [XL + 0.08, CY + 0.08, -0.16]], [2.92, [0.74, 0.8, 0.08]], [3.18, [XR + 0.04, CY + 0.05, 0.3]], [3.42, [XR, CY, 0]], [3.55, [XR, CY, 0]], [3.82, [XR, CY + 0.2, 0.02]], [4.02, [XR, CY + 0.2, 0.02]], [4.24, [XR, CY, 0]],
  [4.46, [XR, CY, 0]], [4.66, [XR + 0.07, CY + 0.04, -0.15]], [5.05, STOP], [8.2, STOP], [9.0, START], [LOOP, START]];
function path(v, out) {
  let i = 1; while (i < P.length - 1 && P[i][0] < v) i++;
  const [a, p] = P[i - 1], [b, q] = P[i], k = EASE.smooth(between(v, a, b));
  return out.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = desk(); table.scale.setScalar(u); table.position.copy(L(0.79, TOPY, 0)); group.add(table);
  const glasses = [XL, XR].map((x, i) => { const g = hourglass(`glass-${i}`); g.group.scale.setScalar(u * BIG); g.group.position.copy(L(x, CY, 0)); group.add(g.group); return g; });
  const hand = realHand(u, { side: 'R', size: 0.39, skin: 'light', sleeve: 0x76907a, cuff: 0xeeeadd, arm: 0.55 }); group.add(hand.group);
  const halo = glow(0.68 * u, 0.94 * u, 0xffd890, 'halo'); halo.position.copy(L(XR, CY, -0.17)); halo.renderOrder = 0; group.add(halo);
  const pool = glow(0.56 * u, 0.3 * u, 0xffdca0, 'pool'); pool.rotation.x = -Math.PI / 2; pool.position.copy(L(XR, TOPY + 0.004, 0.04)); group.add(pool);
  const R = 0.127 * BIG * u, p = new THREE.Vector3(), palm = new THREE.Vector3(), fingers = new THREE.Vector3(), elbow = new THREE.Vector3(), q = new THREE.Quaternion();
  const palm0 = new THREE.Vector3(AXIS.z, 0, -AXIS.x), up = new THREE.Vector3(0, 1, 0);

  // one glass at second v: f = how much has run down since it was set upright; phi = its roll while it is held
  function sand(g, v, phi, turned, f, running, fast) {
    const rolling = !turned && phi > 0.001;
    if (turned) {
      const h = heap(Math.max(0.0005, f));
      g.writeSand(g.low, h.pts); g.writeSand(g.high, upper(Math.max(0.0005, 1 - f), Math.min(1, f * 9)));
      g.low.visible = f > 0.002; g.high.visible = f < 0.995;
      g.stream.visible = running > 0.01;
      const w = (fast ? 0.009 : 0.0038) * running; g.stream.position.set(0, 0.006, 0); g.stream.scale.set(w, 0.006 - h.apex, w);
      let n = 0;
      if (running > 0.01) for (; n < 12; n++) {
        const k = (v * (fast ? 4 : 1.9) + n / 12) % 1, spread = fast ? 0.022 : 0.006;
        const hit = n > 6;                      // the last five hop off the point of the heap
        if (!hit) g.grains.set(n, (rand(n, 1) - 0.5) * spread * k, lerp(0, h.apex, k * k), (rand(n, 2) - 0.5) * spread, 0.6 * running);
        else { const d = (rand(n, 3) - 0.5) * (fast ? 0.12 : 0.04); g.grains.set(n, d * k, h.apex + 0.025 * Math.sin(Math.PI * k) - Math.abs(d) * k * 0.5, (rand(n, 4) - 0.3) * 0.04 * k, 0.7 * running); }
      }
      for (; n < 26; n++) g.grains.set(n, 0, 0, 0, 0);
    } else {
      g.writeSand(g.low, heap(1).pts, rolling ? upper(1, 0).map(([r, y]) => [r, -y]).reverse() : null, EASE.smooth(between(phi, 1.25, 2.9)));
      g.low.visible = true; g.high.visible = false; g.stream.visible = false;
      for (let n = 0; n < 26; n++) g.grains.set(n, 0, 0, 0, 0);
    }
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const turnL = EASE.smooth(between(v, 1.45, 2.08)), turnR = EASE.smooth(between(v, 3.56, 4.1));
    const back = EASE.smooth(between(v, 2.55, 3.15)), home = EASE.smooth(between(v, 8.3, 9.0));
    const phi = v < 2.45 ? Math.PI * turnL : v < 3.5 ? Math.PI * (1 - back) : Math.PI * turnR * (1 - home);
    const stop = inOut(v, 4.62, 0.5, 8.2, 0.7);
    // the hand: its grip point follows the path, its forearm rolls about AXIS; in the air it opens toward the viewer
    path(v, p);
    q.setFromAxisAngle(AXIS, phi); palm.copy(palm0).applyQuaternion(q); fingers.copy(AXIS).negate();
    palm.lerp(elbow.set(0.2, 0.05, 1).normalize(), stop).normalize();
    fingers.lerp(elbow.set(-0.6, 0.8, -0.05).normalize(), stop).normalize();
    const grip = inOut(v, 1.16, 0.22, 2.3, 0.16) + inOut(v, 3.38, 0.18, 4.42, 0.16);
    hand.pose('open', hand.grip(R), grip);
    const at = L(p.x, p.y, p.z);
    elbow.copy(AXIS).addScaledVector(up, 0.18); elbow.z += 0.75 * inOut(v, 2.32, 0.24, 2.8, 0.25);      // the sleeve goes round the right glass
    elbow.lerp(new THREE.Vector3(0.62, -0.72, 0.3), stop).multiplyScalar(u).add(at);
    hand.place({ at, by: 'grip', fingers, palm, elbow });

    // the glasses: carried by the hand while held, set upright once turned (they look the same either way up)
    const lift = (g, x, held, turned) => {
      const gr = g.group; if (held) gr.position.copy(at); else gr.position.copy(L(x, CY, 0));
      if (held && !turned) gr.quaternion.copy(q); else gr.quaternion.identity();
    };
    const fade = between(v, 8.65, 9.1), fresh = v >= 9.1;
    const tl = v >= 2.08 && !fresh, tr = v >= 4.1;
    lift(glasses[0], XL, v >= 1.38 && v < 2.28, tl);
    lift(glasses[1], XR, v >= 3.53 && v < 4.24, tr);
    const fl = Math.max(0, Math.min(v, 9.1) - 2.26) * 0.04, fr = EASE.in(between(v, 4.2, 4.66));
    sand(glasses[0], v, v < 2.08 ? Math.PI * turnL : 0, tl, fl, between(v, 2.26, 2.45), false);
    sand(glasses[1], v, v < 4.1 ? Math.PI * turnR : 0, tr, fr, v < 4.2 ? 0 : 1 - between(v, 4.6, 4.72), true);
    glasses[0].mat.opacity = fresh ? between(v, 9.1, 9.55) : 1 - fade;
    // after the rush: a puff of dust and a few last grains rolling down the heap
    if (v > 4.5 && v < 5.8) {
      const h = heap(1), g = glasses[1].grains;
      for (let n = 0; n < 14; n++) {
        const k = between(v, 4.5 + rand(n, 5) * 0.25, 5.1 + rand(n, 6) * 0.7), a = rand(n, 7) * Math.PI * 2;
        const r = 0.006 + 0.07 * EASE.out(k); g.set(12 + n, r * Math.cos(a), h.apex - r * 0.62 + 0.008 + (n < 6 ? 0.06 * Math.sin(Math.PI * k) * rand(n, 8) : 0), r * Math.abs(Math.sin(a)), k > 0 && k < 1 ? 0.9 * (1 - k * k) : 0);
      }
    }
    glasses.forEach((g) => g.grains.commit());
    const warm = inOut(v, 4.3, 0.6, 8.3, 0.8);
    halo.material.uniforms.k.value = 0.32 * warm; pool.material.uniforms.k.value = 0.4 * warm;
    glasses[1].mat.emissiveIntensity = 0.35 + 0.4 * warm;
  } };
}
export const SCENES = { 'q-already-sand': make };
