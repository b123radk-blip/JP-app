// 春 spring (w1341000): a cherry branch reaches in from the right, very close. A 10 s loop: winter (snow on the bark,
// shut green-brown buds, 0-0.8 s); the snow melts and drips away (0.6-2.8); the buds swell and blush (1.2-3.4); they
// split and open one after another, petals unrolling (2.4-5.2) while young leaves unfold (3.2-5.4); full bloom is held
// (5.2-8.7), a bee visits the biggest blossom (4.9-8.6) and petals drift down; then the bloom dissolves and snow and
// buds come back softly (8.7-9.8).
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { limb, snowCap, petalGeo, budGeo, calyxGeo, stamenGeo, leafGeo, dropGeo, bee, bark, soft } from './q-spring-twig-parts.js';
import { tube } from './toy-people-kit.js';

const LOOP = 10, TAU = Math.PI * 2, V = (a) => new THREE.Vector3(...a);
const smooth = (x) => EASE.smooth(Math.min(1, Math.max(0, x)));
// each blossom: [x, y, z, petal length, stalk foot [x, y], opening at s, tilt x, tilt y]
const BIG = 1.14;   // blossom size
const FLOWERS = [
  [0.73, 0.60, 0.13, 0.155, [0.77, 0.585], 2.5, -0.1, 0.1],
  [0.27, 0.83, 0.07, 0.10, [0.33, 0.755], 3.5, -0.45, 0.35],
  [0.43, 0.70, 0.10, 0.095, [0.42, 0.69], 3.1, -0.15, -0.5],
  [0.57, 0.90, 0.06, 0.12, [0.60, 0.82], 2.9, -0.2, 0.45],
  [0.95, 0.87, 0.06, 0.125, [0.985, 0.81], 2.7, 0.15, 0.3],
  [1.14, 0.74, 0.10, 0.10, [1.05, 0.70], 3.7, 0.45, 0.05],
  [0.56, 0.37, 0.09, 0.115, [0.64, 0.38], 3.3, -0.4, -0.3],
  [1.06, 0.31, 0.08, 0.11, [1.11, 0.33], 3.9, -0.2, -0.45],
  [1.29, 0.58, 0.11, 0.105, [1.27, 0.49], 4.1, 0.25, 0.2],
];
// leaves: [x, y, z, angle from upright, length, unfolds at]
const LEAVES = [[0.30, 0.76, 0.02, 1.9, 0.11, 3.4], [0.33, 0.77, 0.0, 0.7, 0.09, 3.7], [0.89, 0.555, 0.04, 3.55, 0.15, 3.2], [0.64, 0.78, 0.0, -0.95, 0.12, 3.9],
  [1.10, 0.66, 0.0, -0.1, 0.11, 3.6], [1.20, 0.34, 0.02, -1.9, 0.12, 4.1], [1.36, 0.47, 0.03, 2.7, 0.13, 3.5]];
const DRIPS = [[0.52, 0.585, 1.0], [0.93, 0.50, 1.45], [0.80, 0.53, 1.95], [1.17, 0.45, 2.35]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(), sway = new THREE.Group(), held = new THREE.Group(); root.name = 'root'; sway.name = 'sway'; held.name = 'held';
  root.position.copy(L(-0.02, -0.05, 0)); root.scale.setScalar(u * 1.08); group.add(root); root.add(sway); sway.add(held);
  const PIVOT = [1.52, 0.45, 0]; sway.position.set(...PIVOT); held.position.set(-PIVOT[0], -PIVOT[1], 0);

  const limbs = [
    limb([[1.62, 0.40, -0.07], [1.27, 0.50, -0.02], [0.97, 0.53, 0], [0.71, 0.60, 0], [0.50, 0.66, 0.01], [0.33, 0.755, 0.03], [0.24, 0.855, 0.03]], 0.064, 0.011),
    limb([[1.20, 0.51, -0.02], [1.10, 0.66, -0.01], [0.99, 0.80, 0.01], [0.94, 0.93, 0.02]], 0.029, 0.008),
    limb([[0.90, 0.54, -0.01], [0.76, 0.43, 0.02], [0.60, 0.375, 0.03], [0.46, 0.37, 0.04]], 0.028, 0.007),
    limb([[0.70, 0.605, -0.01], [0.64, 0.73, -0.01], [0.59, 0.85, 0.01], [0.63, 0.96, 0.01]], 0.022, 0.006),
    limb([[1.34, 0.47, -0.03], [1.21, 0.37, 0], [1.08, 0.32, 0.02], [0.99, 0.22, 0.03]], 0.030, 0.008),
  ];
  const stalks = FLOWERS.map(([x, y, z, r, f]) => [tube([[f[0], f[1], 0], [lerp(f[0], x, 0.55), lerp(f[1], y, 0.55) + 0.012, z * 0.45], [x, y, z - 0.035]], 0.009, 12), 0x6d6b2a]);
  held.add(bark(limbs, stalks));

  const snowMat = soft({ roughness: 0.55, shine: 0.22 });
  const snow = [[0, 0.02, 0.29, 0.072], [0, 0.30, 0.52, 0.085], [0, 0.53, 0.76, 0.068], [0, 0.75, 0.98, 0.046], [1, 0.15, 0.88, 0.046], [2, 0.18, 0.95, 0.048], [3, 0.25, 0.93, 0.036], [4, 0.2, 0.92, 0.048]]
    .map(([l, a, b, th], i) => { const m = snowCap(limbs[l], a, b, th, i * 1.7, snowMat); held.add(m); return m; });

  const inst = (geo, mat, n, name) => { const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.frustumCulled = false; held.add(m); return m; };
  const NF = FLOWERS.length, budMat = soft({ roughness: 0.55, shine: 0.14 }), bloomMat = soft({ roughness: 0.6, shine: 0.34, curl: true });
  const green = soft({ roughness: 0.6, shine: 0.2 }), heart = soft({ roughness: 0.5, shine: 0.25 });
  const pg = petalGeo(), curl = new THREE.InstancedBufferAttribute(new Float32Array(NF * 5 + 3), 1); pg.setAttribute('aCurl', curl);
  const petals = inst(pg, bloomMat, NF * 5 + 3, 'petals'), buds = inst(budGeo(), budMat, NF, 'buds'), calyx = inst(calyxGeo(), budMat, NF, 'sepals');
  const hearts = inst(stamenGeo(), heart, NF, 'stamens'), leaves = inst(leafGeo(), green, LEAVES.length, 'leaves');
  const drops = inst(dropGeo(), soft({ roughness: 0.08, shine: 0.45, clearcoat: 1 }), DRIPS.length, 'drops');
  const bug = bee(); held.add(bug.group);

  const o = new THREE.Object3D(), M = new THREE.Matrix4(), B = new THREE.Matrix4(), col = new THREE.Color(), pink = new THREE.Color(0xe4668f), brown = new THREE.Color(0x77702e);
  const n = new THREE.Vector3(), R = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 0, 1);
  const put = (mesh, i, p, q, s) => { o.position.copy(p); o.quaternion.copy(q); o.scale.setScalar(Math.max(1e-5, s)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); };
  const P = new THREE.Vector3(), path = new THREE.CatmullRomCurve3([[1.55, 1.12, 0.25], [1.15, 0.98, 0.3], [0.89, 0.70, 0.3]].map(V));
  const away = new THREE.CatmullRomCurve3([[0.89, 0.70, 0.3], [0.68, 0.9, 0.3], [0.55, 1.22, 0.25]].map(V));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = v >= 9.2, w = back ? 0 : v;                        // w: the story's time; from 9.2 it is winter again
    const fade = 1 - between(v, 8.7, 9.2), winter = back ? smooth((v - 9.1) / 0.7) : 1;
    bloomMat.opacity = heart.opacity = green.opacity = fade; budMat.opacity = snowMat.opacity = winter;
    const breeze = TAU * v / LOOP;
    sway.rotation.z = 0.014 * Math.sin(breeze * 2) + 0.006 * Math.sin(breeze * 5);

    const melt = smooth((w - 0.6) / 2.2);
    snow.forEach((m, i) => { m.morphTargetInfluences[0] = smooth((w - 0.6 - rand(i, 1) * 0.4) / 1.9); m.visible = m.morphTargetInfluences[0] < 0.999; });
    DRIPS.forEach(([x, y, at], i) => {
      const grow = between(w, at - 0.45, at), f = between(w, at, at + 0.55), y0 = y - 0.03;
      put(drops, i, P.set(x, y0 - 0.55 * f * f, 0.06), Q.identity(), grow > 0 && f < 1 && melt > 0 ? 0.031 * smooth(grow) * (1 - between(f, 0.75, 1)) : 0);
    });

    FLOWERS.forEach(([x, y, z, small, , at, tx, ty], i) => {
      const r = small * BIG;
      const swell = smooth((w - 1.1 - i * 0.07) / (at - 1.1)), open = between(w, at, at + 1.35), bob = 0.05 * Math.sin(breeze * 3 + i * 1.9);
      n.set(tx + bob, ty + bob * 0.6, 1).normalize(); Q.setFromUnitVectors(UP, n);
      const C0 = P.set(x, y, z);
      const size = r * lerp(0.27, 0.43, swell) * (1 - smooth(open / 0.4));
      put(buds, i, C0.clone().addScaledVector(n, -0.01), Q, size); buds.setColorAt(i, col.copy(brown).lerp(pink, smooth((swell - 0.25) / 0.75)));
      put(calyx, i, C0.clone().addScaledVector(n, -0.018), Q, r * lerp(0.45, 0.62, swell) * (1 + 0.15 * smooth(open * 2)));
      put(hearts, i, C0.clone().addScaledVector(n, 0.012), Q, r * 1.05 * smooth((open - 0.3) / 0.65));
      const roll = i * 1.3;
      for (let k = 0; k < 5; k++) {
        const own = smooth((open - k * 0.07) / 0.72), slow = smooth((open - 0.14 - k * 0.07) / 0.72), a = roll + k * TAU / 5 + (1 - own) * 0.7;
        const th = lerp(0.2, 1.42 + 0.05 * Math.sin(k * 2.3 + i), own);
        R.set(Math.cos(a), Math.sin(a), 0).applyQuaternion(Q);
        Y.copy(n).multiplyScalar(Math.cos(th)).addScaledVector(R, Math.sin(th));
        Z.copy(n).multiplyScalar(Math.sin(th)).addScaledVector(R, -Math.cos(th));
        X.crossVectors(Y, Z);
        const s = open > 0 ? r * lerp(0.35, 1, smooth(open / 0.8)) * (1 + 0.012 * (k - 2)) : 1e-5;
        M.makeBasis(X, Y, Z).scale(o.scale.set(s, s, s)).setPosition(C0.x + R.x * 0.008 + n.x * k * 0.0012, C0.y + R.y * 0.008 + n.y * k * 0.0012, C0.z + R.z * 0.008 + n.z * k * 0.0012);
        petals.setMatrixAt(i * 5 + k, M); curl.setX(i * 5 + k, lerp(2.5, 0.38, slow));
      }
    });

    LEAVES.forEach(([x, y, z, ang, len, at], i) => {
      const k = smooth((w - at) / 1.3);
      o.position.set(x, y, z); o.rotation.set(-0.15 + 0.3 * rand(i, 2), lerp(1.4, (rand(i, 3) - 0.5) * 0.7, k), ang + 0.05 * Math.sin(breeze * 3 + i));
      o.scale.set(len * Math.max(1e-4, k) * lerp(0.4, 1, k), len * Math.max(1e-4, k), len * Math.max(1e-4, k)); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix);
    });

    [[5.7, 0.40, 0.68], [6.7, 1.02, 0.82], [7.3, 0.72, 0.52]].forEach(([at, x, y], i) => {
      const f = between(v, at, at + 2.4), j = NF * 5 + i;
      o.position.set(x - 0.2 * f + 0.07 * Math.sin(f * 9 + i), y - 0.6 * f, 0.2);
      o.rotation.set(-0.5 + 1.1 * Math.sin(f * 7 + i), 0.9 * Math.sin(f * 5 + 2 * i), 1.5 + f * 3 + i * 2);
      o.scale.setScalar(f > 0 && f < 1 ? 0.085 * smooth(f * 6) * smooth((1 - f) * 6) : 1e-5); o.updateMatrix(); petals.setMatrixAt(j, o.matrix); curl.setX(j, 0.7);
    });
    for (const m of [petals, buds, calyx, hearts, leaves, drops]) m.instanceMatrix.needsUpdate = true;
    buds.instanceColor.needsUpdate = curl.needsUpdate = true;

    // the bee: flies in from the upper right, hovers by the biggest blossom, leaves
    const come = smooth((v - 4.9) / 1.2), go = smooth((v - 7.5) / 1.1);
    bug.group.visible = v > 4.9 && v < 8.6;
    if (go > 0) away.getPoint(go, P); else path.getPoint(come, P);
    const hover = come * (1 - go);
    P.x += 0.014 * Math.sin(v * 7.3) * hover; P.y += 0.012 * Math.sin(v * 11) - 0.035 * bump(v, 6.5, 0.8); P.x -= 0.03 * bump(v, 6.5, 0.8);
    bug.group.position.copy(P); bug.group.scale.setScalar(1.3);
    bug.group.rotation.set(0.25, -0.2 - 0.3 * go, 0.18 * hover + 0.05 * Math.sin(v * 5) - 0.7 * go);
    bug.wings.forEach((wg, i) => { wg.rotation.x = (i ? 1 : -1) * (-0.55 + 0.6 * Math.sin(v * 83)); });
  } };
}
export const SCENES = { 'q-spring-twig': make };
