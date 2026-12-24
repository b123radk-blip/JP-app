// Props of 大事 (q-nest-in-rain): the fork of an old apple tree, a woven nest, turquoise eggs, a thrush whose wings open.
import * as THREE from 'three';
import { still, ball, sheet } from './toy-people-kit.js';
import { mat, solid } from './scene-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { rand } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a limb that thins along its way
function limb(pts, r0, r1, seg = 28) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), g = new THREE.TubeGeometry(c, seg, 1, 12), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const t = i / seg, mid = c.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= 12; j++) { const k = i * 13 + j, v = V().fromBufferAttribute(p, k).sub(mid).multiplyScalar(r * (1 + 0.12 * Math.sin(j / 12 * 25.13 + t * 17))).add(mid); p.setXYZ(k, v.x, v.y, v.z); } }
  return g;
}
const leafShape = (len, w) => sheet(6, 6, (s, t) => { const a = t * 2 - 1, q = w * Math.sin(Math.PI * Math.pow(s, 0.8)) * a; return [s * len, q, 0.02 * a * a - 0.012 * Math.sin(Math.PI * s)]; });

export function tree(u) {
  const g = new THREE.Group(); g.name = 'tree';
  const limbs = [limb([[0.82, -0.02, -0.14], [0.76, 0.1, -0.11], [0.77, 0.22, -0.09]], 0.11, 0.09, 14),
    limb([[0.77, 0.19, -0.09], [0.55, 0.24, -0.12], [0.36, 0.4, -0.18], [0.27, 0.66, -0.2], [0.2, 0.9, -0.22]], 0.08, 0.016),
    limb([[0.77, 0.19, -0.09], [0.99, 0.23, -0.12], [1.18, 0.36, -0.16], [1.27, 0.62, -0.2], [1.4, 0.8, -0.22]], 0.074, 0.014),
    limb([[0.36, 0.42, -0.18], [0.3, 0.45, -0.17], [0.19, 0.49, -0.14]], 0.022, 0.005, 10), limb([[1.19, 0.38, -0.16], [1.3, 0.4, -0.13], [1.42, 0.47, -0.1]], 0.022, 0.005, 10),
    limb([[0.27, 0.68, -0.2], [0.36, 0.82, -0.2], [0.38, 0.96, -0.22]], 0.018, 0.004, 10), limb([[1.26, 0.6, -0.2], [1.19, 0.76, -0.2], [1.21, 0.92, -0.22]], 0.018, 0.004, 10)];
  g.add(solid(u, mat.wood(u, 0x46362e, { along: 'y', gloss: 0.15, light: 0.24 }), 'bark', ...limbs));
  const leaves = [], tips = [[0.2, 0.9], [0.19, 0.49], [0.38, 0.96], [1.4, 0.8], [1.4, 0.47], [1.21, 0.92], [0.3, 0.72], [1.26, 0.66]];
  tips.forEach(([x, y], i) => { for (let j = 0; j < 7; j++) { const n = i * 7 + j, a = rand(n, 1) * 6.28; leaves.push([leafShape(0.075 + rand(n, 2) * 0.03, 0.024).rotateX(rand(n, 3) - 0.5).rotateZ(a).translate(x + (rand(n, 4) - 0.5) * 0.04, y + (rand(n, 5) - 0.5) * 0.04, -0.19 + rand(n, 6) * 0.06), [0x2c4a34, 0x3b5a38, 0x24403a][j % 3]]); } });
  const green = still(u, leaves, 'leaves', { glow: 0.2 }); green.material.side = THREE.DoubleSide; g.add(green);
  return g;
}

// the nest, its middle at the origin, the cup's floor near y = -0.02
export function nest(u) {
  const g = new THREE.Group(); g.name = 'nest';
  const twigs = [], cols = [0x7a5a34, 0x93713f, 0x5c432a, 0xa98a54, 0x6e5330];
  for (let i = 0; i < 230; i++) {
    const a0 = rand(i, 1) * 6.283, span = 0.6 + rand(i, 2) * 1.2, k = rand(i, 3), y = -0.085 + k * 0.115, R = 0.165 + 0.085 * Math.min(1, k * 1.5) + (rand(i, 4) - 0.5) * 0.04;
    const pt = (f) => { const a = a0 + span * f, r = R + (rand(i, 5) - 0.5) * 0.06 * (f - 0.5); return V(Math.cos(a) * r, y + (rand(i, 6) - 0.5) * 0.06 * (f - 0.5) + (rand(i, 7) - 0.5) * 0.012, Math.sin(a) * r * 0.66); };
    twigs.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pt(0), pt(0.34), pt(0.67), pt(1)]), 8, 0.0032 + rand(i, 8) * 0.0028, 4), cols[i % 5]]);
  }
  twigs.push([new THREE.SphereGeometry(0.2, 32, 12, 0, 6.283, Math.PI * 0.55, Math.PI * 0.45).scale(1, 0.5, 0.66), 0x4c3822]);
  for (let i = 0; i < 46; i++) { const a = rand(i, 11) * 6.283; twigs.push([ball(0.012 + rand(i, 12) * 0.012, Math.cos(a) * 0.19, -0.075 + rand(i, 13) * 0.055, Math.sin(a) * 0.135, 1.2, 0.6, 1.1), i % 2 ? 0x4f6a2a : 0x657f34]); }
  const red = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 4.4 + 0.4; red.push(V(Math.cos(a) * 0.238, -0.03 + 0.028 * Math.sin(a * 5), Math.sin(a) * 0.168)); }
  red.push(V(0.02, -0.11, 0.17), V(0.05, -0.15, 0.175));
  twigs.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(red), 120, 0.005, 6), 0xd4262c]);
  const m = still(u, twigs, 'twigs', { glow: 0.22, roughness: 0.9 }); m.material.side = THREE.DoubleSide; g.add(m);
  return g;
}

// one egg, its middle at the origin: turquoise, speckled, glowing from within
export function egg(u, i) {
  const geo = new THREE.SphereGeometry(1, 36, 26), p = geo.attributes.position, col = [], base = new THREE.Color(0x46d8cc), dot = new THREE.Color(0x1d6f70), pale = new THREE.Color(0xa4f6e6);
  const spots = Array.from({ length: 22 }, (_, j) => V(rand(j, i + 1) - 0.5, rand(j, i + 9) * 0.9 - 0.25, rand(j, i + 17) - 0.5).normalize());
  for (let k = 0; k < p.count; k++) { const v = V().fromBufferAttribute(p, k), hit = spots.some((s, j) => v.distanceTo(s) < 0.07 + 0.08 * rand(j, i + 3)); const c = hit ? dot : base.clone().lerp(pale, Math.max(0, v.z * 0.5 + v.y * 0.4)); col.push(c.r, c.g, c.b); }
  for (let k = 0; k < p.count; k++) { const y = p.getY(k), n = 1 - 0.14 * Math.max(0, y); p.setXYZ(k, p.getX(k) * 0.052 * n * u, y * 0.068 * u, p.getZ(k) * 0.052 * n * u); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: 0x2fbcb0, emissiveIntensity: 0.55 });
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'egg' + i;
  return mesh;
}

// ---- the thrush, facing +z, its body's middle at the origin ----
const BROWN = 0x8a6440, DARK = 0x5e4128, CREAM = 0xe4d2ac, SPOT = 0x4a3220;
export function thrushBody(u) {
  const list = [[ball(1, 0, 0, 0, 0.118, 0.145, 0.112), BROWN], [ball(1, 0, -0.022, 0.028, 0.102, 0.12, 0.1), CREAM]];
  for (let i = 0; i < 60; i++) { const a = (rand(i, 21) - 0.5) * 1.9, b = (rand(i, 22) - 0.55) * 1.7; const n = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b));
    list.push([new THREE.SphereGeometry(1, 8, 6).scale(0.0075, 0.012, 0.004).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)).translate(n.x * 0.103, -0.022 + n.y * 0.121, 0.028 + n.z * 0.101), SPOT]); }
  for (let j = -2; j <= 2; j++) list.push([ball(1, 0, 0, 0, 0.022, 0.105, 0.009).translate(0, -0.085, 0).rotateZ(j * 0.17).rotateX(0.75).translate(0, -0.06, -0.085), j % 2 ? DARK : BROWN]);
  return still(u, list, 'thrush-body', { glow: 0.22 });
}
// the head, turning about the top of the neck; eyes: their own group (for blinking)
export function thrushHead(u) {
  const g = new THREE.Group(); g.name = 'thrush-head';
  const list = [[ball(0.08, 0, 0, 0, 1, 0.95, 1), BROWN], [ball(0.062, 0, -0.026, 0.028, 1, 0.8, 1), CREAM],
    [new THREE.ConeGeometry(0.025, 0.075, 16).rotateX(Math.PI / 2).translate(0, -0.006, 0.108), 0x4a3424], [new THREE.ConeGeometry(0.017, 0.055, 14).rotateX(Math.PI / 2).translate(0, -0.023, 0.097), 0xe8a93a]];
  for (const s of [-1, 1]) { list.push([ball(0.024, s * 0.046, 0.014, 0.057, 1, 1, 0.7), CREAM]); list.push([ball(0.012, s * 0.052, -0.022, 0.066, 1.4, 0.5, 0.6), SPOT]); }
  g.add(still(u, list, 'skull', { glow: 0.22 }));
  const eyes = new THREE.Group(); eyes.name = 'thrush-eyes'; eyes.position.set(0, 0.015 * u, 0);
  eyes.add(still(u, [-1, 1].flatMap((s) => [[ball(0.0165, s * 0.048, 0, 0.067), 0x0e0a08], [ball(0.0048, s * 0.048 + 0.006, 0.006, 0.0825), 0xffffff]]), 'eye-balls', { glow: 0.35, roughness: 0.2 }));
  g.add(eyes); g.userData.eyes = eyes;
  return g;
}
// the arm of the open wing: from the shoulder, out, up and forward over the nest; also where the rain runs
export const arch = (side, s) => [side * (0.075 + 0.31 * s), 0.04 + 0.155 * Math.sin(Math.PI * s * 0.82) - 0.11 * s * s, -0.01 + 0.13 * s];
const closed = (side, s) => [side * (0.092 + 0.028 * Math.sin(Math.PI * s) - 0.04 * s * s), 0.04 - 0.14 * s, 0.01 - 0.11 * s];

function feather(len, w, at, dir, lift) {
  const d = V(...dir).normalize(), n = V(...lift).addScaledVector(d, -V(...lift).dot(d)).normalize(), x = V().crossVectors(d, n);
  const g = sheet(7, 4, (s, t) => { const a = t * 2 - 1, q = w * a * Math.sqrt(Math.max(0, 1 - Math.pow(s * 1.6 - 0.6, 2))); return [q, s * len, 0.006 * (1 - a * a)]; });
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, d, n).setPosition(...at));
}
// one wing: folded along the body, or (morph 1) spread like a roof
export function wing(u, side) {
  const build = (open) => {
    const way = open ? arch : closed, parts = [], cols = [];
    const add = (g, c) => { parts.push(g); cols.push(c); };
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V(...way(side, i / 8)))), 24, 0.024, 8), BROWN);
    for (const [row, n, len, w, z] of [[0, 17, 0.15, 0.024, 0], [1, 14, 0.09, 0.023, 0.016], [2, 11, 0.05, 0.022, 0.027]]) for (let i = 0; i < n; i++) {
      const s = (i + 0.4) / n, p = way(side, s), at = [p[0], p[1] + 0.012 * row, p[2] + z * (open ? 1 : 0.3)];
      if (!open) at[0] += side * z * 0.5;
      const dir = open ? [side * (0.12 + 0.9 * s * s), -1, 0.12] : [side * 0.02, -0.55, -0.8];
      add(feather(len * (open ? 0.75 + 0.55 * s : 0.8), w, at, dir, open ? [side * 0.15, 0.3, 1] : [side, 0.1, 0.1]), row === 2 ? BROWN : row === 1 ? (i % 2 ? 0x9a744a : BROWN) : (i % 2 ? DARK : 0x704e30));
    }
    return mergeColored(parts.map((g, i) => [g, cols[i]])).scale(u, u, u);
  };
  const geo = build(false), spread = build(true);
  geo.morphAttributes.position = [spread.attributes.position]; geo.morphAttributes.normal = [spread.attributes.normal];
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x3a2818, emissiveIntensity: 0.45, roughness: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'wing' + (side < 0 ? 'L' : 'R'); mesh.updateMorphTargets(); mesh.frustumCulled = false;
  return mesh;
}
export const blade = (u) => [[leafShape(0.07, 0.022).translate(-0.035, 0, 0).scale(u, u, u), 0x6a7a3a]];
// a wisp of down: many thin curled barbs from one middle
export function down(u) {
  const list = Array.from({ length: 34 }, (_, i) => [leafShape(0.022 + rand(i, 41) * 0.02, 0.0018).rotateX(rand(i, 42) * 6.28).rotateZ(rand(i, 43) * 6.28).translate((rand(i, 44) - 0.5) * 0.02, (rand(i, 45) - 0.5) * 0.012, (rand(i, 46) - 0.5) * 0.012), 0xe6e4dc]);
  const m = still(u, list, 'down', { glow: 0.3, roughness: 1 }); m.material.side = THREE.DoubleSide;
  return m;
}
