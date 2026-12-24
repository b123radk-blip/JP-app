// Props of q-origami-grandma: folding paper (a real square that folds along lines or crumples), the crane, frog and rose, the paper window.
import * as THREE from 'three';
import { mat, solid, rbox } from './scene-kit.js';

export const hash = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

// paper: coloured in front, white behind (the sheet is drawn twice: its two sides)
export function paperMat(color, { side = THREE.DoubleSide, vertex = false, glow = 0.24 } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, side, flatShading: true, transparent: true, vertexColors: vertex, emissive: color, emissiveIntensity: glow });
}

// A square standing on its corner (half diagonal d, u = 1). folds: [{ p: [x, z], n: [x, z] }] in the folded plane, n towards the part that moves.
export function sheet(u, color, d, folds, R = 0.07) {
  const N = 8, at = (i, j) => { const a = i / N - 0.5, b = j / N - 0.5; return [(a - b) * d, (a + b) * d]; };
  let faces = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) faces.push({ pts: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], map: (q) => q, move: [] });
  for (const f of folds) {
    const l = Math.hypot(...f.n), n = [f.n[0] / l, f.n[1] / l], side = (q) => (q[0] - f.p[0]) * n[0] + (q[1] - f.p[1]) * n[1], next = [];
    for (const face of faces) {
      const s = face.pts.map((q) => side(face.map(q)));
      for (const sign of [1, -1]) {
        const out = [];
        face.pts.forEach((q, i) => { const j = (i + 1) % face.pts.length, r = face.pts[j];
          if (s[i] * sign >= -1e-9) out.push(q);
          if (s[i] * s[j] < -1e-12) { const k = s[i] / (s[i] - s[j]); out.push([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]); } });
        if (out.length < 3 || !s.some((x) => x * sign > 1e-7)) continue;
        const old = face.map, map = sign > 0 ? (q) => { const m = old(q), k = 2 * side(m); return [m[0] - k * n[0], m[1] - k * n[1]]; } : old;
        next.push({ pts: out, map, move: [...face.move, sign > 0] });
      }
    }
    faces = next;
  }
  const verts = [];
  for (const f of faces) for (let i = 1; i < f.pts.length - 1; i++) {
    let [a, b, c] = [f.pts[0], f.pts[i], f.pts[i + 1]];
    if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b];
    for (const q of [a, b, c]) verts.push({ q, move: f.move });
  }
  const pos = new Float32Array(verts.length * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mesh = new THREE.Group(); mesh.name = 'paper';
  for (const [c, side, glow] of [[color, THREE.FrontSide, 0.24], [0xf1ede2, THREE.BackSide, 0.3]]) { const m = new THREE.Mesh(g, paperMat(c, { side, glow })); m.name = side === THREE.FrontSide ? 'paper-face' : 'paper-back'; m.frustumCulled = false; mesh.add(m); }
  const where = (q, move, a, crumple, out) => {
    let x = q[0], y = 0, z = q[1];
    folds.forEach((f, j) => {
      if (!move[j] || a[j] <= 0) return;
      const l = Math.hypot(...f.n), nx = f.n[0] / l, nz = f.n[1] / l, th = Math.PI * a[j] * 0.985, h = (x - f.p[0]) * nx + (z - f.p[1]) * nz, c = Math.cos(th), s = Math.sin(th);
      const h2 = h * c - y * s; y = h * s + y * c + 0.0025 * a[j]; x += (h2 - h) * nx; z += (h2 - h) * nz;
    });
    if (crumple > 0) {
      const s = q[0] / d, w = q[1] / d, k = Math.round(q[0] * 997) * 31 + Math.round(q[1] * 991), r = R * (0.68 + 0.6 * hash(k)), th = -s * 2.7 + hash(k + 5) * 0.5, ph = w * 1.4;
      const ear = Math.max(0, -w - 0.5);
      const X = r * Math.cos(ph) * Math.sin(th) * (1 - ear), Y = R * 0.85 + r * Math.sin(ph) * 0.85 + ear * R * 6, Z = r * Math.cos(ph) * Math.cos(th) * (1 - ear * 0.8);
      x += (X - x) * crumple; y += (Y - y) * crumple + 0.04 * Math.sin(Math.PI * crumple) * hash(k + 9); z += (Z - z) * crumple;
    }
    return out.set(x, y, z);
  };
  const v = new THREE.Vector3();
  return {
    mesh,
    set(a, crumple = 0) { verts.forEach((p, i) => { where(p.q, p.move, a, crumple, v); pos.set([v.x * u, v.y * u, v.z * u], i * 3); }); g.attributes.position.needsUpdate = true; },
    // where the sheet's point q is now (group units, in the mesh's own frame)
    point(q, a) { const move = folds.map((f, j) => { let m = q; for (let i = 0; i < j; i++) { const F = folds[i], l = Math.hypot(...F.n), s = ((m[0] - F.p[0]) * F.n[0] + (m[1] - F.p[1]) * F.n[1]) / l; if (s > 0) m = [m[0] - 2 * s * F.n[0] / l, m[1] - 2 * s * F.n[1] / l]; } return (m[0] - f.p[0]) * f.n[0] + (m[1] - f.p[1]) * f.n[1] > 1e-6; });
      return where(q, move, a, 0, new THREE.Vector3()).multiplyScalar(u); },
  };
}

// flat facets [a, b, c, shade] -> one mesh
function facets(u, list, material, name) {
  const pos = [], col = [];
  for (const [a, b, c, k = 1] of list) for (const p of [a, b, c]) { pos.push(p[0] * u, p[1] * u, p[2] * u); col.push(k, k, k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, material); m.name = name; m.frustumCulled = false; return m;
}

// the crane, head towards +x, about 0.34 wide; wings.L / wings.R turn about x at their root
export function crane(u, color) {
  const m = paperMat(color, { vertex: true }), group = new THREE.Group(); group.name = 'crane';
  const B = [0, 0, 0], F = [0.07, 0.075, 0], Rr = [-0.07, 0.075, 0], T = [0, 0.115, 0], body = [], wings = {};
  for (const z of [0.035, -0.035]) {
    const S = [0, 0.058, z];
    body.push([B, F, S, 0.8], [B, S, Rr, 0.95], [T, S, F, 1.1], [T, Rr, S, 0.9]);
    const h = z * 0.28, head = [0.165, 0.2, 0];
    body.push([[0.025, 0.035, h], F, head, 1.05], [[0.025, 0.035, h], head, [0.14, 0.196, 0], 0.85], [head, [0.215, 0.163, 0], [0.152, 0.187, h * 0.5], 0.72]);
    body.push([[-0.025, 0.035, h], [-0.195, 0.225, 0], Rr, 1], [[-0.025, 0.035, h], [-0.13, 0.14, 0], [-0.195, 0.225, 0], 0.82]);
  }
  group.add(facets(u, body, m, 'crane-body'));
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const w = new THREE.Group(); w.name = `wing-${side}`; w.position.set(0, 0.085 * u, s * 0.018 * u);
    const tip = [-0.03, 0.14, s * 0.235], a = [0.07, -0.005, 0], b = [-0.07, -0.005, 0], c = [0, 0.028, 0];
    w.add(facets(u, [[a, c, tip, 1.15], [c, b, tip, 0.88]], m, `wing-${side}-paper`)); group.add(w); wings[side] = w;
  }
  return { group, flap(k) { wings.L.rotation.x = -k; wings.R.rotation.x = k; }, tail: new THREE.Vector3(-0.19 * u, 0.218 * u, 0), keel: new THREE.Vector3(0.02 * u, 0.04 * u, 0) };
}

// a jumping frog seen from above and in front: head towards +z
export function frog(u, color) {
  const m = paperMat(color, { vertex: true }), list = [];
  const nose = [0, 0.055, 0.1], rump = [0, 0.012, -0.075], back = [0, 0.075, -0.005];
  for (const s of [1, -1]) {
    const side = [s * 0.08, 0.035, 0.02], hip = [s * 0.06, 0.022, -0.055];
    list.push([nose, side, back, s > 0 ? 1.15 : 0.92], [back, side, hip, s > 0 ? 0.95 : 0.78], [back, hip, rump, 1.05], [nose, [s * 0.035, 0.012, 0.055], side, 0.7]);
    // front legs: upper leg out, forearm in again, a flat foot
    list.push([side, [s * 0.13, 0.012, 0.055], [s * 0.05, 0.015, -0.015], 1.1], [[s * 0.13, 0.012, 0.055], [s * 0.05, 0.004, 0.11], [s * 0.095, 0.01, 0.035], 0.8], [[s * 0.05, 0.004, 0.11], [s * 0.1, 0.004, 0.14], [s * 0.035, 0.004, 0.145], 1.15]);
    // hind legs: folded in a Z, broad
    list.push([hip, [s * 0.165, 0.045, 0.01], rump, 0.9], [[s * 0.165, 0.045, 0.01], [s * 0.055, 0.008, -0.105], [s * 0.085, 0.02, -0.035], 1.18], [[s * 0.055, 0.008, -0.105], [s * 0.175, 0.004, -0.085], [s * 0.09, 0.004, -0.135], 0.75]);
    list.push([[s * 0.014, 0.062, 0.078], [s * 0.055, 0.105, 0.048], [s * 0.05, 0.042, 0.04], s > 0 ? 1.2 : 1]);
  }
  const g = new THREE.Group(); g.name = 'frog'; g.add(facets(u, list, m, 'frog-paper'));
  const eyes = [], pupils = [];
  for (const s of [1, -1]) { eyes.push(new THREE.SphereGeometry(0.02, 16, 12).translate(s * 0.043, 0.088, 0.055)); pupils.push(new THREE.SphereGeometry(0.01, 12, 8).translate(s * 0.045, 0.092, 0.073)); }
  g.add(solid(u, paperMat(0xeef2d8, {}), 'frog-eyes', ...eyes), solid(u, paperMat(0x182018, { glow: 0 }), 'frog-pupils', ...pupils)); return g;
}

// a folded rose: a spiral heart and two rings of curled petals
export function rose(u, color) {
  const m = paperMat(color, { vertex: true }), list = [];
  const strip = (n, f, k) => { for (let i = 0; i < n; i++) { const [a, b] = f(i / n), [c, d] = f((i + 1) / n); list.push([a, c, d, k(i / n)], [a, d, b, k(i / n)]); } };
  strip(44, (t) => { const a = t * Math.PI * 5, r = 0.006 + 0.042 * t, P = (rr, y) => [Math.cos(a) * rr, y, Math.sin(a) * rr]; return [P(r * 0.8, 0.012), P(r, 0.105 - 0.028 * t + 0.008 * Math.sin(a * 2))]; }, (t) => 0.75 + 0.4 * ((t * 7) % 1));
  for (const [n, r, h, off, tone] of [[4, 0.062, 0.078, 0.4, 1.25], [4, 0.092, 0.045, 1.18, 0.85]]) for (let p = 0; p < n; p++) {
    const a0 = off + p / n * Math.PI * 2;
    for (let j = 0; j < 3; j++) strip(8, (t) => { const a = a0 + (t - 0.5) * 1.9, w = Math.sin(Math.PI * (0.12 + 0.76 * t)), P = (q) => { const rr = 0.02 + (r - 0.02) * Math.sin(q * 1.45) + Math.max(0, q - 0.75) * 0.06, y = 0.004 + h * w * q * q; return [Math.cos(a) * rr, y, Math.sin(a) * rr]; }; return [P(j / 3), P((j + 1) / 3)]; }, () => tone * (0.62 + j * 0.3));
  }
  const g = new THREE.Group(); g.name = 'rose'; g.add(facets(u, list, m, 'rose-paper')); return g;
}

export function paperWindow(u) {
  const g = new THREE.Group(); g.name = 'window';
  const paper = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, emissive: 0xe9ddc0, emissiveIntensity: 0.34, roughness: 1 });
  g.add(solid(u, paper, 'window-paper', rbox(0.98, 0.78, 0.01, 0.003).translate(0, 0.39, -0.012)));
  const bars = [];
  for (let i = 0; i <= 5; i++) bars.push(rbox(i % 5 ? 0.01 : 0.035, 0.78, 0.018, 0.003).translate(-0.49 + i * 0.196, 0.39, 0));
  for (let j = 0; j <= 4; j++) bars.push(rbox(0.98, j % 4 ? 0.01 : 0.035, 0.018, 0.003).translate(0, j * 0.195, 0.002));
  g.add(solid(u, mat.wood(u, 0x8a6038, { along: 'y' }), 'window-lattice', ...bars));
  return g;
}
