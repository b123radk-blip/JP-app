// Props of q-put-on-shoes, unit space (u = 1): lofted feet, socks, trousers and brown leather shoes, and the entrance.
// A foot's own frame: +z toward the toes, +y up, x sideways; the floor at y = 0.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { EASE } from './timeline.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h), X = V(1, 0, 0);
export const skinMat = (glow = 0x3c1c10, rough = 0.6, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, emissive: glow, side });

// a tube of rings: set(fn) with fn(q 0..1, out) filling out = { c, t, rx, ry, color, a0, a1, floor }
export function loft(nr, ns, material, name) {
  const g = new THREE.BufferGeometry(), N = (nr + 1) * (ns + 1), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), idx = [];
  for (let i = 0; i < nr; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + 1, c = a + ns + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, material); mesh.name = name; mesh.frustumCulled = false;
  const r = { c: V(0, 0, 0), t: V(0, 0, 1), rx: 0, ry: 0, color: C(0), a0: 0, a1: Math.PI * 2, floor: -9 }, n = V(0, 0, 0), side = V(0, 0, 0);
  let last = null;
  return { mesh, set(fn, key) {
    if (key !== undefined && key === last) return;   // a still foot costs nothing
    last = key;
    for (let i = 0; i <= nr; i++) {
      r.a0 = 0; r.a1 = Math.PI * 2; r.floor = -9; fn(i / nr, r);
      side.copy(X).addScaledVector(r.t, -r.t.x).normalize(); n.crossVectors(side, r.t).normalize(); if (n.y < 0 && Math.abs(r.t.z) > 0.9) n.negate();
      for (let j = 0; j <= ns; j++) {
        const th = r.a0 + (j / ns) * (r.a1 - r.a0), a = Math.cos(th) * r.rx, b = Math.sin(th) * r.ry, k = (i * (ns + 1) + j) * 3;
        pos[k] = r.c.x + side.x * a + n.x * b; pos[k + 1] = Math.max(r.floor, r.c.y + side.y * a + n.y * b); pos[k + 2] = r.c.z + side.z * a + n.z * b;
        col[k] = r.color.r; col[k + 1] = r.color.g; col[k + 2] = r.color.b;
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  } };
}

// ---------------- the foot's line, toe tip -> heel -> up the shin: [y, z, rx, ry, how much it bends with the ankle] ----
const ST = [[0.028, 0.262, 0.008, 0.006, 1], [0.028, 0.247, 0.062, 0.023, 1], [0.031, 0.218, 0.079, 0.03, 1], [0.033, 0.18, 0.08, 0.033, 1], [0.038, 0.13, 0.072, 0.038, 1],
  [0.052, 0.07, 0.061, 0.047, 1], [0.064, 0.02, 0.059, 0.062, 1], [0.08, -0.018, 0.058, 0.077, 0.75], [0.14, -0.027, 0.045, 0.05, 0.15], [0.2, -0.032, 0.046, 0.05, 0], [0.27, -0.039, 0.058, 0.062, 0], [0.34, -0.042, 0.06, 0.064, 0]];
const path = new THREE.CatmullRomCurve3(ST.map(([y, z]) => V(0, y, z)), false, 'centripetal');
const DENSE = [];
for (let i = 0; i <= 110; i++) {
  const k = (i / 110) * (ST.length - 1), a = Math.min(ST.length - 2, Math.floor(k)), f = k - a, m = (j) => THREE.MathUtils.lerp(ST[a][j], ST[a + 1][j], f);
  DENSE.push({ p: path.getPoint(i / 110), t: path.getTangent(i / 110), rx: m(2), ry: m(3), w: m(4), s: 0 });
  if (i) DENSE[i].s = DENSE[i - 1].s + DENSE[i].p.distanceTo(DENSE[i - 1].p);
}
export const LEN = DENSE[DENSE.length - 1].s;
const PIVOT = V(0, 0.13, -0.022);
// the point of the line at arc length s, moved by the foot's pose f = { y, z, x, pitch (+ toes down), yaw }
export function footAt(s, f, r) {
  let i = 1; while (i < DENSE.length - 1 && DENSE[i].s < s) i++;
  const a = DENSE[i - 1], b = DENSE[i], k = THREE.MathUtils.clamp((s - a.s) / (b.s - a.s), 0, 1), w = THREE.MathUtils.lerp(a.w, b.w, k);
  r.c.lerpVectors(a.p, b.p, k).sub(PIVOT).applyAxisAngle(X, f.pitch * w).add(PIVOT); r.c.x += f.x; r.c.y += f.y; r.c.z += f.z;
  r.t.lerpVectors(a.t, b.t, k).applyAxisAngle(X, f.pitch * w).normalize();
  r.rx = THREE.MathUtils.lerp(a.rx, b.rx, k); r.ry = THREE.MathUtils.lerp(a.ry, b.ry, k);
  return r;
}
export function movePoint(p, f, w = 1) { p.sub(PIVOT).applyAxisAngle(X, f.pitch * w).add(PIVOT); p.x += f.x; p.y += f.y; p.z += f.z; return p; }
export const toeGeo = () => [[new THREE.CapsuleGeometry(0.0155, 0.026, 8, 16).rotateX(Math.PI / 2), 0xf2b891], [G.sphere(0.01, 0, 0.0125, 0.014, 1, 0.45, 1.15), 0xffd9cc]];

// ---------------- a shoe: upper (open from the heel to the instep), lining, sole, tongue, laces -------------------
const SH = [[-0.108, 0.012, 0.055, 0.6], [-0.098, 0.064, 0.108, 1], [-0.04, 0.078, 0.1, 1], [0.03, 0.08, 0.108, 0.85], [0.085, 0.084, 0.122, 0], [0.16, 0.096, 0.102, 0], [0.225, 0.098, 0.102, 0], [0.276, 0.078, 0.082, 0], [0.302, 0.02, 0.052, 0], [0.306, 0.0002, 0.0205, 0]];
function shoeRing(q, r) {
  const k = q * (SH.length - 1), a = Math.min(SH.length - 2, Math.floor(k)), f = k - a, m = (j) => THREE.MathUtils.lerp(SH[a][j], SH[a + 1][j], f);
  const top = m(2), open = m(3) * 1.15;
  r.c.set(0, 0.022 + (top - 0.022) * 0.42, m(0)); r.t.set(0, 0, 1); r.rx = m(1); r.ry = (top - 0.022) * 0.58 + (top - 0.022) * 0.001; r.floor = 0.02;
  r.a0 = Math.PI * 2.5 - open; r.a1 = Math.PI / 2 + open;   // round this way the upper's faces point outward
}
export function shoe() {
  const g = new THREE.Group(); g.name = 'shoe';
  const outer = loft(40, 32, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05, emissive: 0x2a1206, side: THREE.FrontSide }), 'shoe-upper');
  const toe = C(0x9a5226), cap = C(0x7a3c18), welt = C(0xc98b52);
  outer.set((q, r) => { shoeRing(q, r); r.color.copy(q > 0.78 || q < 0.13 ? cap : Math.abs(q - 0.77) < 0.015 ? welt : toe); });
  const inner = new THREE.Mesh(outer.mesh.geometry, new THREE.MeshStandardMaterial({ color: 0x8a6444, roughness: 0.9, side: THREE.BackSide, emissive: 0x241408 })); inner.name = 'shoe-lining';
  g.add(outer.mesh, inner);
  const rim = [-1, 1].map((s) => { const pts = []; for (let i = 0; i <= 12; i++) { const r = { c: V(0, 0, 0), t: V(0, 0, 1), a0: 0, a1: 0 }; shoeRing(0.015 + (i / 12) * 0.48, r); const th = s > 0 ? r.a0 : r.a1; pts.push([-Math.cos(th) * r.rx * 1.0, r.c.y + Math.sin(th) * r.ry, r.c.z]); } return pts; });
  const outline = (k) => { const s = new THREE.Shape(); s.moveTo(-0.07 * k, 0.085); s.quadraticCurveTo(0, 0.125 * k, 0.07 * k, 0.085); s.bezierCurveTo(0.09 * k, -0.02, 0.11 * k, -0.11, 0.098 * k, -0.19);
    s.bezierCurveTo(0.09 * k, -0.33 * k, -0.09 * k, -0.33 * k, -0.098 * k, -0.19); s.bezierCurveTo(-0.11 * k, -0.11, -0.09 * k, -0.02, -0.07 * k, 0.085); return s; };
  const sole = new THREE.ExtrudeGeometry(outline(1), { depth: 0.016, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0.008, 0);
  g.add(still(1, [[sole, 0x3a2012], [tube(rim[0], 0.0075), 0xc98b52], [tube(rim[1], 0.0075), 0xc98b52], [pillow(0.17, 0.014, 0.085, 0.4).translate(0, 0.005, -0.06), 0x2a160c],
    ...[0.095, 0.125, 0.155].map((z, i) => [tube([[-0.035, 0.117 - i * 0.008, z], [0, 0.128 - i * 0.009, z + 0.008], [0.035, 0.117 - i * 0.008, z]], 0.006), 0xf6e6bd])], 'shoe-sole', { glow: 0.3, roughness: 0.5 }));
  const tongue = new THREE.Group(); tongue.name = 'tongue'; tongue.position.set(0, 0.108, 0.09);
  tongue.add(still(1, [[pillow(0.072, 0.014, 0.1, 0.45).translate(0, 0, -0.045), 0xb4683a]], 'tongue-mesh', { glow: 0.3, roughness: 0.45 }));
  g.add(tongue);
  const bow = new THREE.Group(); bow.name = 'bow'; bow.position.set(0, 0.127, 0.085); g.add(bow);
  bow.add(still(1, [...[-1, 1].flatMap((s) => [
    [tube([[0, 0.004, 0], [s * 0.035, 0.05, 0], [s * 0.078, 0.047, 0.006], [s * 0.07, 0.018, 0.012], [s * 0.028, 0.008, 0.008], [0, 0.004, 0]], 0.0068), 0xf6e6bd],
    [tube([[0, 0.004, 0], [s * 0.03, -0.002, 0.03], [s * 0.066, -0.018, 0.04], [s * 0.09, -0.05, 0.042]], 0.0065), 0xf6e6bd],
  ]), [G.sphere(0.014, 0, 0.006, 0), 0xf6e6bd]], 'laces', { glow: 0.3, roughness: 0.6 }));
  return { group: g, tongue, tie(k) { bow.visible = k > 0.01; bow.scale.set(Math.max(0.001, k), Math.max(0.001, EASE.back(k)), 1); } };
}

// ---------------- the entrance, in scene coordinates -----------------------------------------------------------
export function entrance() {
  const g = new THREE.Group(); g.name = 'entrance';
  g.add(solid(1, mat.plaster(1, 0x4a3a34), 'wall', rbox(1.2, 1.5, 0.05, 0.01).translate(1.16, 0.75, -0.58)));
  g.add(solid(1, mat.stone(1, 0x8b8580), 'floor', rbox(1.45, 0.05, 0.9, 0.012).translate(0.99, -0.026, -0.08)));
  g.add(solid(1, mat.wood(1, 0xb07a48, { along: 'x' }), 'step', rbox(1.05, 0.06, 0.42, 0.012).translate(1.2, 0.27, -0.4), rbox(1.05, 0.24, 0.05, 0.008).translate(1.2, 0.12, -0.235)));
  // the open front door: morning outside, the frame, the leaf swung in
  g.add(still(1, [[rbox(0.4, 1.3, 0.01, 0.002).translate(0.56, 0.65, -0.55), 0xe9c98c], [rbox(0.4, 0.34, 0.011, 0.002).translate(0.56, 0.17, -0.548), 0x93a872],
    [G.sphere(0.11, 0.5, 0.36, -0.55, 1, 0.8, 0.05), 0x8fb46a], [G.sphere(0.09, 0.66, 0.33, -0.55, 1, 0.8, 0.05), 0x7aa35c]], 'outside', { glow: 0.42 }));
  g.add(still(1, [[rbox(0.04, 1.35, 0.07, 0.01).translate(0.35, 0.67, -0.53), 0x6a4428], [rbox(0.04, 1.35, 0.07, 0.01).translate(0.775, 0.67, -0.53), 0x6a4428], [rbox(0.47, 0.04, 0.07, 0.01).translate(0.56, 1.32, -0.53), 0x6a4428],
    [rbox(0.035, 1.28, 0.2, 0.008).translate(0.75, 0.66, -0.43), 0x8a5a34], [G.sphere(0.02, 0.725, 0.62, -0.35), 0xd9b25c]], 'door', { glow: 0.2 }));
  // a low shoe rack with two pairs on it
  const rack = [];
  for (const y of [0.34, 0.47]) rack.push([rbox(0.34, 0.018, 0.16, 0.005).translate(1.02, y, -0.48), 0x9a6c42]);
  for (const x of [0.86, 1.18]) rack.push([rbox(0.02, 0.22, 0.15, 0.005).translate(x, 0.4, -0.48), 0x7a5232]);
  for (const [x, y, c] of [[0.93, 0.375, 0x33405e], [1.0, 0.375, 0x33405e], [1.08, 0.505, 0x8a2f34], [1.14, 0.505, 0x8a2f34]]) rack.push([pillow(0.055, 0.045, 0.14, 0.7).translate(x, y, -0.47), c]);
  g.add(still(1, rack, 'rack', { glow: 0.18 }));
  // the sitter's back, lost in the shadow of the hall
  const back = new THREE.CapsuleGeometry(0.23, 0.95, 10, 28), p = back.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const k = THREE.MathUtils.smoothstep(p.getY(i), -0.7, 0.05), c = C(0x303650).lerp(C(0x241c1e), k); col.push(c.r, c.g, c.b); }
  back.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const bm = new THREE.Mesh(back.scale(1, 1, 0.8).rotateY(-0.7).translate(1.24, 0.98, -0.37), new THREE.MeshBasicMaterial({ vertexColors: true })); bm.name = 'back'; g.add(bm);
  return g;
}
