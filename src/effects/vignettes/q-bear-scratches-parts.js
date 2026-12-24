// Props of 背中 (q-bear-scratches): a jointed furry bear, a rough-barked pine, a squirrel, the forest floor.
// Everything is built in units of u; the scene scales its root by u.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const BROWN = 0x6b4224, DARK = 0x3d2616, TAN = 0xb98a5a, PALE = 0xd2a46a;
const fur = (color = 0xffffff) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: 0x241408, emissiveIntensity: 0.35 });
const tuftGeo = () => new THREE.LatheGeometry([[0, 0], [0.24, 0.14], [0.22, 0.5], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 5);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1), C = new THREE.Color();
// one tuft as a part of a static mesh
function tuft(at, dir, len, wide, color) { Q.setFromUnitVectors(UP, dir); S.set(wide, len, wide); return [tuftGeo().applyMatrix4(M.compose(at, Q, S)), color]; }
const shade = (base, k, d = 0.07) => C.set(base).offsetHSL(0, 0, (k - 0.5) * d).getHex();
function inst(geo, mat, n, name) { const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.frustumCulled = false; return m; }
export function setAt(m, i, at, dir, len, wide = len) { Q.setFromUnitVectors(UP, dir); S.set(wide, len, wide); m.setMatrixAt(i, M.compose(at, Q, S)); }

// torso outline [r, y]; its back is at -z
const PROF = [[0, -0.115], [0.085, -0.1], [0.135, -0.045], [0.15, 0.03], [0.14, 0.11], [0.13, 0.18], [0.136, 0.24], [0.128, 0.3], [0.098, 0.355], [0.055, 0.39], [0, 0.4]];
const radius = (y) => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const [a, b] = [PROF[i - 1], PROF[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return 0; };
function skin(y, a) { const r = radius(y); return { p: V(Math.sin(a) * r, y, Math.cos(a) * r * 0.96), n: V(Math.sin(a), 0, Math.cos(a)) }; }

function limb(r1, r2, len, name, n) {
  const list = [[lathe([[0, -len - r2 * 0.8], [r2 * 0.75, -len - r2 * 0.55], [r2, -len], [(r1 + r2) / 2 + 0.004, -len * 0.5], [r1, 0], [r1 * 0.7, r1 * 0.7], [0, r1]]), BROWN]];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, a = i * 2.4, r = r1 + (r2 - r1) * k;
    list.push(tuft(V(Math.sin(a) * r * 0.9, -k * len + 0.015, Math.cos(a) * r * 0.9), V(Math.sin(a) * 0.3, -1, Math.cos(a) * 0.3).normalize(), 0.05, 0.04, shade(BROWN, rand(i, 3))));
  }
  return still(1, list, name, { glow: 0.12, roughness: 0.95 });
}

export function makeBear() {
  const root = new THREE.Group(); root.name = 'bear';
  const torso = new THREE.Group(); torso.name = 'torso'; torso.rotation.order = 'YXZ'; root.add(torso);
  const body = new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(r, y)), 40).scale(1, 1, 0.96);
  const hide = [[body, BROWN], [ball(0.095, 0, 0.255, -0.035, 1.15, 0.95, 0.95), BROWN], [ball(0.026, 0, 0.0, -0.148, 1.1, 0.9, 0.9), BROWN]];
  const N = 760;   // y and a from two independent sequences, or the tufts fall into one spiral line
  for (let i = 0, j = 0; j < N; i++) {
    const y = -0.085 + 0.46 * ((i * 0.7548777) % 1), a = i * 0.5698403 * Math.PI * 2, back = Math.cos(a) < -0.35 && y > 0.14 && y < 0.34;
    if (back) continue;
    const s = skin(y, a);
    hide.push(tuft(s.p.multiplyScalar(0.96), V(s.n.x * 0.34, -1, s.n.z * 0.34).normalize(), 0.055 + rand(i, 1) * 0.02, 0.046, shade(Math.cos(a) > 0.75 && y < 0.3 ? 0x80532f : BROWN, rand(i, 2), 0.08))); j++;
  }
  torso.add(still(1, hide, 'trunk of bear', { glow: 0.12, roughness: 0.95 }));
  // the itching patch on the upper back: lighter, and it stands up
  const P = 170, patch = inst(tuftGeo(), fur(), P, 'itch patch'), at = [];
  for (let i = 0; i < P; i++) {
    const k = Math.sqrt((i + 0.5) / P), th = i * 2.39996, y = 0.235 + Math.sin(th) * k * 0.105, a = Math.PI + Math.cos(th) * k * 1.05, s = skin(y, a);
    const hump = Math.max(0, 1 - Math.hypot((y - 0.255) / 0.095, (a - Math.PI) / 0.9));
    at.push({ p: s.p.addScaledVector(s.n, 0.004 + hump * 0.008), n: s.n });
    patch.setColorAt(i, C.set(k > 0.82 ? TAN : PALE).offsetHSL(0, 0, (rand(i, 4) - 0.5) * 0.08));
  }
  torso.add(patch);
  const bristle = (lift, wig) => {
    at.forEach(({ p, n }, i) => { const o = 0.25 + lift * (0.55 + rand(i, 5) * 0.4); setAt(patch, i, p, V(n.x * o + wig * Math.sin(i * 2), -1 + lift * 0.45, n.z * o).normalize(), 0.052, 0.044); });
    patch.instanceMatrix.needsUpdate = true;
  };
  bristle(0, 0);
  // head
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.37, 0.02); torso.add(head);
  const skull = [[ball(0.1, 0, 0.07, 0.015, 1.08, 0.95, 0.95), BROWN], [ball(0.048, 0, 0.046, 0.108, 1, 0.82, 1.15), TAN], [ball(0.07, 0, 0.005, -0.005), BROWN],
    [ball(0.034, -0.076, 0.155, -0.005, 1, 1, 0.6), BROWN], [ball(0.034, 0.076, 0.155, -0.005, 1, 1, 0.6), BROWN], [ball(0.019, -0.074, 0.154, 0.015, 1, 1, 0.5), 0x9a6a48], [ball(0.019, 0.074, 0.154, 0.015, 1, 1, 0.5), 0x9a6a48],
    [ball(0.02, 0, 0.067, 0.16, 1.2, 0.85, 0.8), 0x140c0a], [tube([[-0.024, 0.032, 0.15], [-0.01, 0.022, 0.16], [0, 0.028, 0.163], [0.01, 0.022, 0.16], [0.024, 0.032, 0.15]], 0.0032), 0x2a1710]];
  const eyes = still(1, [-1, 1].flatMap((s) => [[ball(0.0125, s * 0.042, 0.098, 0.103), 0x120a08], [ball(0.0038, s * 0.042 - 0.003, 0.103, 0.114), 0xffffff]]), 'open eyes', { glow: 0.2, roughness: 0.3 });
  const shut = still(1, [-1, 1].map((s) => [tube([[s * 0.026, 0.094, 0.108], [s * 0.043, 0.107, 0.111], [s * 0.061, 0.095, 0.103]], 0.0042), 0x120a08]), 'happy eyes', { glow: 0.1 });
  head.add(eyes, shut);
  for (let i = 0, j = 0; j < 130 && i < 600; i++) {
    const y = 1 - (i + 0.5) / 160 * 1.0, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.sin(a) * r, y, Math.cos(a) * r);
    if (d.z > 0.35 && d.y > -0.7) continue;
    skull.push(tuft(V(d.x * 0.1, 0.07 + d.y * 0.088, 0.015 + d.z * 0.09), V(d.x * 0.45, -0.7, d.z * 0.45 - 0.5).normalize(), 0.044, 0.036, shade(BROWN, rand(i, 6), 0.08))); j++;
  }
  head.add(still(1, skull, 'skull', { glow: 0.14 }));
  // limbs: upper, lower, paw, all in the bear's own frame
  const pawGeo = still(1, [[ball(0.05, 0, 0, 0.018, 1, 0.66, 1.3), DARK], ...[-1, 0, 1].map((k) => [ball(0.018, k * 0.028, -0.006, 0.072), DARK])], 'paw', { glow: 0.12 });
  const paws = inst(pawGeo.geometry, pawGeo.material, 4, 'paws'); root.add(paws);
  const limbs = [0, 1, 2, 3].map((i) => {
    const arm = i < 2, side = i % 2 ? -1 : 1, up = limb(0.068, 0.054, 0.16, 'upper' + i, 36), lo = limb(0.054, 0.044, 0.15, 'lower' + i, 30);
    const paw = { position: V(0, 0, 0), quaternion: new THREE.Quaternion() };
    root.add(up, lo);
    return { i, arm, side, up, lo, paw, l1: 0.16, l2: 0.15 };
  });
  const a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), e = V(0, 0, 0);
  // two bones from the joint s to the point t, the elbow bent toward `pole`
  function reach(L, s, t, pole, flat = 1) {
    a.subVectors(t, s); const d = Math.min(a.length(), L.l1 + L.l2 - 0.002); a.normalize();
    const x = (L.l1 * L.l1 - L.l2 * L.l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L.l1 * L.l1 - x * x));
    b.copy(pole).addScaledVector(a, -pole.dot(a)).normalize();
    e.copy(s).addScaledVector(a, x).addScaledVector(b, h);
    c.copy(s).addScaledVector(a, d);
    L.up.position.copy(s); L.up.quaternion.setFromUnitVectors(DOWN, b.subVectors(e, s).normalize());
    L.lo.position.copy(e); L.lo.quaternion.setFromUnitVectors(DOWN, b.subVectors(c, e).normalize());
    L.paw.position.copy(c); L.paw.quaternion.setFromUnitVectors(DOWN, b).slerp(Q.identity(), flat);
    paws.setMatrixAt(L.i, M.compose(c, L.paw.quaternion, S.set(1, 1, 1))); paws.instanceMatrix.needsUpdate = true;
  }
  // its own materials, so fading the bear fades nothing else
  const own = new Map(); root.traverse((o) => { if (o.material) { if (!own.has(o.material)) own.set(o.material, Object.assign(o.material.clone(), { onBeforeCompile: o.material.onBeforeCompile, customProgramCacheKey: o.material.customProgramCacheKey })); o.material = own.get(o.material); } });
  return { root, torso, head, limbs, reach, bristle, eyes: (closed) => { eyes.visible = !closed; shut.visible = closed; } };
}

// ---- the old pine: rough plated bark, a hole, boughs ----
export function trunkR(y) { return 0.108 - 0.02 * y + 0.06 * Math.exp(-y * 16); }
function bark() {
  const g = new THREE.CylinderGeometry(1, 1, 1.3, 84, 100, true).translate(0, 0.63, 0), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i));
    const ridge = Math.pow(Math.abs(Math.sin(a * 7 + Math.sin(y * 13 + a * 3) * 1.3 + Math.sin(y * 31) * 0.4)), 0.45);
    const plate = Math.min(1, Math.abs(Math.sin(y * 24 + Math.sin(a * 5) * 2.4 + Math.floor((a * 7) / Math.PI) * 1.9)) * 3);
    const d = ridge * (0.6 + 0.4 * plate), r = trunkR(y) * (0.9 + 0.17 * d) * (1 + 0.07 * Math.exp(-y * 14) * Math.sin(a * 6) * 4);
    p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r);
    C.set(0x2a170f).lerp(new THREE.Color(0x9a6544), d * d).offsetHSL(0, 0, (rand(Math.floor(y * 40), Math.floor(a * 7)) - 0.5) * 0.06); col.push(C.r, C.g, C.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x1c0f08, emissiveIntensity: 0.5 })); m.name = 'pine trunk';
  return m;
}
export function makeTree() {
  const g = new THREE.Group(); g.name = 'pine'; g.add(bark());
  const wood = [], clumps = [];
  [[-1, 0.86, 0.26, -0.05], [1, 1.1, 0.3, -0.04], [-1, 1.12, 0.22, 0.05], [1, 1.22, 0.16, 0.06], [-1, 1.25, 0.15, -0.02]].forEach(([s, y, len, z]) => {
    wood.push([tube([[s * 0.06, y, z * 0.5], [s * len * 0.55, y + 0.035, z], [s * len, y + 0.015, z]], 0.014), 0x4a2c1c]);
    for (let k = 0.45; k <= 1.01; k += 0.27) clumps.push(V(s * len * k, y + 0.04, z + (k % 0.5 - 0.25) * 0.1));
  });
  clumps.push(V(0, 1.3, 0.02), V(0.1, 1.29, 0), V(-0.09, 1.3, 0));
  wood.push([ball(0.031, 0.012, 0.985, 0.076, 0.95, 1.3, 0.5), 0x0c0705], [G.torus(0.038, 0.011, Math.PI * 2, 0.012, 0.985, 0.085), 0x6a4128]);
  g.add(still(1, wood, 'boughs and hole', { glow: 0.15, roughness: 0.95 }));
  const n = 90, needles = inst(new THREE.ConeGeometry(0.5, 1, 4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: 0x0d2012, emissiveIntensity: 0.6 }), clumps.length * n, 'pine needles');
  clumps.forEach((c, j) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, r = Math.sqrt(1 - y * y), k = j * n + i; setAt(needles, k, c, V(Math.sin(a) * r, y * 0.55 + 0.1, Math.cos(a) * r).normalize(), 0.055 + rand(k, 1) * 0.035, 0.009); needles.setColorAt(k, C.set(0x2f5a32).offsetHSL((rand(k, 2) - 0.5) * 0.05, 0, (rand(j, 3) - 0.5) * 0.09)); } });
  g.add(needles);
  return g;
}
export function makeSquirrel() {
  const g = new THREE.Group(); g.name = 'squirrel'; const R = 0xc2581f, W = 0xf3dfc2, K = 0x140a06;
  g.add(still(1, [[ball(0.034, 0, 0, 0, 1.05, 0.95, 0.95), R], [ball(0.019, 0, -0.011, 0.024, 1.2, 0.8, 0.9), W], [ball(0.006, 0, -0.004, 0.043), K],
    ...[-1, 1].flatMap((s) => [[ball(0.012, s * 0.02, 0.033, -0.004, 0.8, 1.6, 0.6), R], [ball(0.005, s * 0.022, 0.053, -0.004, 0.8, 1.8, 0.6), 0x7a3010], [ball(0.0085, s * 0.015, 0.008, 0.028), K], [ball(0.0025, s * 0.015 - 0.002, 0.011, 0.036), 0xffffff],
      [tube([[s * 0.004, 0.026, 0.029], [s * 0.028, 0.017, 0.027]], 0.0032), K], [ball(0.011, s * 0.024, -0.03, 0.022), R]])], 'squirrel head', { glow: 0.35 }));
  return g;
}

// ---- the clearing: ground, ferns, stones, stream, far ridges ----
export const groundY = (x, z) => -0.13 * z + 0.008 * Math.sin(x * 9) * Math.cos(z * 13) - 0.008;
function ground() {
  const g = new THREE.RingGeometry(0.001, 1, 72, 24), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i), x = 0.83 + u * 0.66, z = -0.05 - v * 0.34, r = Math.hypot(u, v);
    p.setXYZ(i, x, groundY(x, z) - r ** 6 * 0.025, z);
    C.set(0x7c6238).lerp(new THREE.Color(0x4f7a2c), Math.min(1, Math.max(0, 0.6 + Math.sin(x * 17 + z * 7) * 0.5 + Math.sin(x * 41 - z * 29) * 0.3))); col.push(C.r, C.g, C.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, emissive: 0x202a10, emissiveIntensity: 0.45 })); m.name = 'forest floor';
  return m;
}
function ridge(z, base, amp, color, seed, x0, x1) {
  const s = new THREE.Shape(); s.moveTo(x0, -0.04);
  for (let i = 0; i <= 60; i++) { const k = i / 60, x = x0 + (x1 - x0) * k, e = Math.min(1, Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, k))) * 2.2); s.lineTo(x, (base + amp * (Math.sin(x * 7 + seed) * 0.6 + Math.sin(x * 17 + seed * 3) * 0.25 + Math.sin(x * 43 + seed) * 0.07)) * e); }
  s.lineTo(x1, -0.04);
  const out = [[new THREE.ShapeGeometry(s).translate(0, 0, z), color]];
  for (let i = 0; i < 24; i++) { const x = x0 + 0.08 + (x1 - x0 - 0.16) * rand(i, seed), h = 0.06 + rand(i, seed + 1) * 0.07, y = base * 0.55 + rand(i, seed + 2) * 0.08; out.push([new THREE.LatheGeometry([[0, y - 0.02], [h * 0.3, y], [h * 0.12, y + h * 0.35], [h * 0.21, y + h * 0.32], [h * 0.07, y + h * 0.7], [h * 0.11, y + h * 0.68], [0, y + h]].map(([r, v]) => new THREE.Vector2(r, v)), 7).translate(x, 0, 0).scale(1, 1, 0.2).translate(0, 0, z + 0.012), new THREE.Color(color).multiplyScalar(0.8).getHex()]); }
  return out;
}
export function makeForest() {
  const g = new THREE.Group(); g.name = 'forest'; g.add(ground());
  g.add(still(1, [...ridge(-0.5, 0.56, 0.11, 0x8fa9b4, 2, 0.36, 1.52), ...ridge(-0.42, 0.33, 0.07, 0x587866, 5, 0.34, 1.48)], 'ridges', { glow: 0.48, roughness: 1 }));
  const bits = [];
  [[0.27, 0.12, 1], [0.34, -0.18, 1.3], [1.36, -0.15, 1.35], [0.82, -0.3, 0.9], [1.14, -0.27, 0.8], [0.45, 0.2, 0.7], [1.43, 0.08, 0.8]].forEach(([x, z, k], j) => {
    for (let f = 0; f < 7; f++) {
      const a = f * 0.785 + j, len = (0.11 + rand(j, f) * 0.05) * k, y0 = groundY(x, z), P = (t) => V(x + Math.sin(a) * len * t, y0 + len * (1.5 * t - 1.05 * t * t), z + Math.cos(a) * len * t * 0.7);
      const green = f % 2 ? 0x4e8a34 : 0x67a23c;
      bits.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.33, 0.66, 1].map(P)), 6, 0.0026, 4), green]);
      for (let i = 1; i < 8; i++) { const t = i / 8, p = P(t), w = (1 - t * 0.7) * 0.026 * k; for (const s of [-1, 1]) bits.push([new THREE.OctahedronGeometry(1, 0).scale(w, w * 0.14, w * 0.33).rotateY(-s * 0.5 + a).rotateZ(s * 0.15).translate(p.x + Math.cos(a) * s * w * 0.8, p.y, p.z - Math.sin(a) * s * w * 0.8), green]); }
    }
  });
  const rocks = bits;
  for (let i = 0; i < 26; i++) { const x = 0.6 + rand(i, 11) * 0.8, z = 0.1 + (i % 2) * 0.14 + rand(i, 12) * 0.04 - (x - 0.6) * 0.09, r = 0.013 + rand(i, 13) * 0.02; rocks.push([new THREE.SphereGeometry(r, 8, 6).scale(1.3, 0.65, 1).translate(x, groundY(x, z), z), i % 4 ? 0x8a8a82 : 0x6f8a4a]); }
  for (const [x, z, r] of [[0.3, 0.02, 0.05], [1.3, -0.04, 0.045], [0.66, -0.27, 0.06]]) rocks.push([new THREE.SphereGeometry(r, 14, 10).scale(1.3, 0.8, 1).translate(x, groundY(x, z), z), 0x777b74], [new THREE.SphereGeometry(r * 0.8, 14, 8).scale(1.3, 0.45, 1).translate(x - 0.008, groundY(x, z) + r * 0.45, z), 0x5d8a34]);
  g.add(still(1, rocks, 'ferns, stones and moss', { glow: 0.26 }));
  const wg = new THREE.PlaneGeometry(1, 1, 60, 6), p = wg.attributes.position, uv = wg.attributes.uv;
  for (let i = 0; i < p.count; i++) { const k = uv.getX(i), x = 0.5 + k * 0.92, z = 0.25 - k * 0.1 + Math.sin(k * 9) * 0.018 + (uv.getY(i) - 0.5) * 0.11 * Math.min(1, Math.sin(Math.PI * k) * 1.8 + 0.1); p.setXYZ(i, x, groundY(x, z) + 0.008, z); }
  const U = { ph: { value: 0 } };
  const water = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ float T = 6.2831853; float a = sin(q.x * 70. - ph * T * 12. + sin(q.y * 9.) * 1.5), b = sin(q.x * 31. - ph * T * 7. + q.y * 17.); float s = smoothstep(.55, 1., a * b);
      vec3 c = mix(vec3(.12, .34, .38), vec3(.42, .68, .72), q.y * .7 + .15 * b); c += s * .5; gl_FragColor = vec4(c, .92 * smoothstep(0., .12, q.y) * smoothstep(1., .88, q.y) * smoothstep(0., .05, q.x) * smoothstep(1., .95, q.x));\n#include <colorspace_fragment>\n}` }));
  water.name = 'stream'; water.userData.flies = true; g.add(water);
  return { group: g, water: (k) => { U.ph.value = k; } };
}
