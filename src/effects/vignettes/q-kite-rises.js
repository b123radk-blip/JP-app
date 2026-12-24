// 上がる to rise (w1352290): a January river bank. A crane kite lies in the dry grass; the wind bends the grass, the paper
// swells, a corner lifts and falls (0.4..1.9). A gust stands it up (2.1), it takes off, dips, catches itself and climbs
// (2.7..6.0) past the bare tree and its startled crow up to a little cloud, the reel on the ground spinning. It stands
// high in the wind, the sun through the paper (6.0..8.8, the key picture), then is wound back down (8.8..10).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { kite, ribbon, grass, land, tree, crow, reel, cloud, gy, KW, KH } from './q-kite-rises-parts.js';

const LOOP = 10;
// the kite's way: [time, x, y, z, lean back (rad), roll (rad)]
const WAY = [[0, 0.55, 0.14, 0.14, -0.8, 0.1], [2.05, 0.55, 0.14, 0.14, -0.8, 0.1], [2.7, 0.56, 0.2, 0.08, -0.1, -0.12], [3.25, 0.6, 0.39, 0.06, -0.15, 0.18], [3.75, 0.66, 0.31, 0.06, -0.3, -0.22],
  [4.45, 0.62, 0.53, 0.04, -0.2, 0.16], [5.25, 0.76, 0.73, 0.02, -0.15, -0.12], [6.1, 0.74, 0.9, 0, -0.1, 0.04], [8.8, 0.74, 0.9, 0, -0.1, 0.04], [LOOP, 0.55, 0.14, 0.14, -0.8, 0.1]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(land(u), 0, 0, 0);
  const G1 = grass(u); put(G1.mesh, 0, 0, 0);
  const oak = tree(u); oak.scale.setScalar(1.2); put(oak, 1.31, -0.01, -0.17);
  const C = crow(u); put(C.group, 1.07, 0.6, -0.135); C.group.scale.setScalar(1.15);
  const R = reel(u); put(R.group, 1.19, gy(0.2) + 0.012, 0.2); R.group.scale.setScalar(1.15);
  const sky = put(cloud(u), 1.17, 0.95, -0.25);
  const K = kite(u); group.add(K.group);
  const sun = glow(u, { color: 0xfff0b0, w: 0.75, power: 1.8 }); group.add(sun);
  const shade = put(shadow(u, { w: 0.34, d: 0.16 }), 0.55, 0.01, 0.1);
  const string = ribbon(u, 40, 0.0055, 0xffffff, 'string'); group.add(string);
  const tails = [-1, 1].map((s) => { const m = ribbon(u, 36, 0.032, 0xfffdf6, 'tail'); group.add(m); return { m, s }; });
  const q = new THREE.Quaternion(), e = new THREE.Euler(), local = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u).applyQuaternion(q).add(K.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = v / LOOP;
    // where the kite is: a smooth curve through the way points
    let i = 0; while (i < WAY.length - 2 && v >= WAY[i + 1][0]) i++;
    const a = WAY[i], b = WAY[i + 1], s = between(v, a[0], b[0]), k = s * s * (3 - 2 * s);
    const at = (n) => { const p0 = WAY[Math.max(0, i - 1)][n], p3 = WAY[Math.min(WAY.length - 1, i + 2)][n], m0 = i > 2 && i < 6 ? (b[n] - p0) / 2 : 0, m1 = i >= 2 && i < 5 ? (p3 - a[n]) / 2 : 0, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * b[n] + (s3 - s2) * m1; };
    let x = at(1), y = at(2); const z = at(3);
    const high = inOut(v, 5.7, 0.6, 8.6, 0.5), air = EASE.smooth(between(v, 2.1, 2.9)) * (1 - EASE.smooth(between(v, 9.4, 10)));
    const jerk = high * (Math.sin(v * 5.1) * Math.max(0, Math.sin(v * 1.9)) + 0.4 * Math.sin(v * 2.6));
    x += 0.025 * jerk; y += 0.012 * high * Math.sin(v * 3.3);
    const shake = inOut(v, 0.6, 0.6, 2.1, 0.3), lift = bump(v, 1.25, 0.65);
    const lean = lerp(a[4], b[4], k) + lift * 0.4 + shake * 0.035 * Math.sin(v * 31), roll = lerp(a[5], b[5], k) + jerk * 0.1 - lift * 0.22 + shake * 0.03 * Math.sin(v * 23);
    q.setFromEuler(e.set(lean, -0.12 * air, roll));
    K.group.position.copy(L(x, y + lift * 0.05, z)); K.group.quaternion.copy(q);
    K.paper.morphTargetInfluences[0] = Math.max(air * (0.85 + 0.15 * Math.sin(v * 9)), shake * (0.45 + 0.4 * Math.sin(v * 7)));
    K.paper.material.emissiveIntensity = 0.35 + 0.3 * high;
    sun.position.copy(L(x, y, z - 0.09)); sun.set(0.65 * high);
    shade.set(1 - between(y, 0.14, 0.45));
    const wind = 0.15 + 0.55 * inOut(v, 0.3, 0.8, 1.8, 0.4) + 0.95 * inOut(v, 1.95, 0.35, 8.8, 0.9) + 0.0;
    G1.U.uW.value = wind; G1.U.uP.value = P;

    // the string: from the reel to the bridle, sagging in a curve
    const from = L(1.19, gy(0.2) + 0.16, 0.2), to = local(0, 0.02, 0.09);
    const sag = from.distanceTo(to) * 0.17;
    string.set((w) => { const p = from.clone().lerp(to, w); p.y = Math.max(p.y - sag * 4 * w * (1 - w), L(0, gy(p.z / u) + 0.02, 0).y); return p; });
    // the tails: lying in the grass, then hanging and waving out downwind
    const ph = v * Math.PI * 2 * 1.2;
    for (const { m, s: side } of tails) {
      const root = local(side * KW * 0.44, -KH * 0.5, 0);
      m.set((w) => {
        const lie = new THREE.Vector3(root.x + (side * 0.17 * w + 0.03 * Math.sin(w * 11 + side)) * u, lerp(root.y, L(0, gy(0.2) + 0.085 + 0.025 * Math.sin(w * 13 + side), 0).y, Math.min(1, w * 3)), root.z + (0.16 * Math.min(1, w * 1.5)) * u);
        const wave = Math.sin(w * 10 - ph * 2 + side * 1.3) * 0.05 * w;
        const fly = new THREE.Vector3(root.x + (side * 0.035 * w - 0.13 * w * w + wave) * u, root.y - (0.43 * w - 0.06 * w * w) * u, root.z + 0.02 * u);
        const p = lie.lerp(fly, air); p.y = Math.max(p.y, L(0, gy(p.z / u) + 0.02, 0).y); return p;
      });
    }
    // the reel pays out with the height, and winds in again
    R.drum.rotation.z = (y - 0.14) * 24 + 0.12 * jerk;
    // the crow sees it come: looks up, hops, flaps, settles
    const seen = inOut(v, 3.3, 0.4, 8.9, 0.6), flap = inOut(v, 4.55, 0.2, 5.6, 0.4);
    C.head.rotation.z = -0.55 * seen * (0.4 + 0.6 * between(v, 4, 5.4));
    C.group.position.copy(L(1.07, 0.6 + 0.06 * bump(v, 4.6, 0.5) + 0.025 * bump(v, 5.15, 0.3), -0.135));
    for (let n = 0; n < 2; n++) C.wings[n].rotation.x = (n ? -1 : 1) * flap * (0.9 + 0.8 * Math.sin(v * 22));
    sky.position.x = L(1.17 + 0.02 * Math.sin(P * Math.PI * 2), 0, 0).x;
  } };
}
export const SCENES = { 'q-kite-rises': make };
