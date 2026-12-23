// props for 塩: a slate board, a turned wooden bowl with a heap of coarse salt, a slice of tomato, crystals and glints
import * as THREE from 'three';
import { rand } from './timeline.js';

const C = new THREE.Color(), TAU = Math.PI * 2;
// a surface from fn(s, t) -> [x, y, z, colour]; u scales it; closed round in t
function surface(u, ns, nt, fn) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) { const [x, y, z, c] = fn(i / ns, j / nt); pos.push(x * u, y * u, z * u); C.set(c); col.push(C.r, C.g, C.b); }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k)));
const mat = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, ...o });
const named = (g, m, name) => { const x = new THREE.Mesh(g, m); x.name = name; return x; };
// a profile of [r, y] turned round the y axis
const turned = (u, prof, nt, colour, wob = () => 1) => surface(u, prof.length - 1, nt, (s, t) => { const i = Math.round(s * (prof.length - 1)), [r, y] = prof[i], a = t * TAU, q = r * wob(a, r, y); return [q * Math.cos(a), y, q * Math.sin(a), colour(r, y, a, i)]; });

export function board(u, w, d) {                                  // dark slate, a rounded slab with a chipped edge
  const e = 0.35, sq = (v) => Math.sign(v) * Math.abs(v) ** e, rows = [[0, 0], [0.5, 0], [0.8, 0], [0.93, 0], [0.975, -0.004], [0.992, -0.012], [1, -0.03], [0.985, -0.055], [0.9, -0.06], [0, -0.06]];
  const g = surface(u, rows.length - 1, 120, (s, t) => {
    const [k, y] = rows[Math.round(s * (rows.length - 1))], a = t * TAU, chip = 1 + (k > 0.9 ? 0.012 * Math.sin(a * 13 + 1) + 0.008 * Math.sin(a * 29) : 0);
    const x = sq(Math.cos(a)) * w / 2 * k * chip, z = sq(Math.sin(a)) * d / 2 * k * chip;
    const n = Math.sin(x * 23 + Math.sin(z * 31)) * Math.sin(z * 41 + x * 7);
    return [x, y, z, y < -0.005 ? mix(0x8a919c, 0x23262c, -y / 0.04) : mix(0x343942, 0x59606c, 0.35 + 0.35 * n - x * 0.8)];
  });
  return named(g, mat({ roughness: 0.82, emissive: 0x08090b }), 'board');
}

export const BOWL = { r: 0.19, h: 0.1 };
export function bowl(u) {                                         // turned olive wood: foot, belly, rounded lip, hollow
  const prof = [[0, 0.002], [0.1, 0.002], [0.108, 0.008], [0.105, 0.016], [0.13, 0.022], [0.165, 0.042], [0.185, 0.068], [0.19, 0.09], [0.189, 0.1], [0.183, 0.106], [0.174, 0.106], [0.168, 0.1], [0.163, 0.085], [0.14, 0.055], [0.1, 0.038], [0, 0.034]];
  const colour = (r, y, a) => { const n = Math.sin(y * 260 + 2.4 * Math.sin(a * 2 + y * 30) + Math.sin(a * 5)), k = 0.5 + 0.5 * n; return mix(0x9a6232, 0x5a3318, k * k * 0.9 + (Math.abs(y - 0.03) < 0.003 || Math.abs(y - 0.082) < 0.003 ? 0.6 : 0)); };
  return named(turned(u, prof, 72, colour), mat({ roughness: 0.38, emissive: 0x160b04 }), 'bowl');
}

// the heap's height at (r, a): a cone with a soft top, its slope lumpy
export const HEAP_R = 0.165, heapY = (r, a) => { const k = Math.min(1, r / HEAP_R); return 0.086 + 0.165 * (1 - Math.sqrt(k * k + 0.03) * 0.985) + 0.008 * Math.sin(a * 3 + r * 60) * Math.sin(Math.PI * k); };
export function heap(u) {
  const g = surface(u, 16, 56, (s, t) => { const r = s * HEAP_R, a = t * TAU; return [r * Math.cos(a), heapY(r, a) - 0.006, r * Math.sin(a), mix(0xf4f6f8, 0x8d98ac, s * 0.2 + 0.75 * Math.max(0, Math.cos(a + 0.3)) * Math.min(1, s * 2.5))]; });
  return named(g, mat({ roughness: 0.5, emissive: 0x262a32 }), 'salt-heap');
}

// crystals: a little cube with a soft bevel, many as one instanced mesh; size is the edge in u
export function crystals(u, n, name) {
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(), R = 0.16;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(...v.toArray().map((x) => (Math.abs(x) > 0.3 ? Math.sign(x) * 0.5 : Math.sign(x) * (0.5 - R)))); c.copy(v).clampScalar(-0.5 + R, 0.5 - R); v.sub(c).setLength(R).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.05, emissive: 0x9aa2ae, emissiveIntensity: 0.55 }), n);
  m.name = name; m.frustumCulled = false;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  m.set = (i, x, y, z, k, rx = 0, ry = 0, rz = 0) => m.setMatrixAt(i, M.compose(P.set(x * u, y * u, z * u), q.setFromEuler(e.set(rx, ry, rz)), S.setScalar(Math.max(1e-5, k * u))));
  for (let i = 0; i < n; i++) { m.set(i, 0, 0, 0, 0); m.setColorAt(i, C.setScalar(0.62 + 0.38 * rand(i, 91))); }
  m.commit = () => { m.instanceMatrix.needsUpdate = true; };
  return m;
}

// glints: tiny four-pointed flashes of light on the crystals
export function glints(u, n) {
  const pos = [], col = [];
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, pt = (r, b) => [Math.cos(a + b) * r, Math.sin(a + b) * r, 0]; pos.push(0, 0, 0, ...pt(0.13, -Math.PI / 4), ...pt(1, 0), 0, 0, 0, ...pt(1, 0), ...pt(0.13, Math.PI / 4)); col.push(1, 1, 1, 0.5, 0.5, 0.55, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0.5, 0.5, 0.55); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), n);
  m.name = 'glints'; m.frustumCulled = false; m.userData.flies = true;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  m.set = (i, x, y, z, k) => m.setMatrixAt(i, M.compose(P.set(x * u, y * u, z * u), q, S.setScalar(Math.max(1e-5, k * u))));
  m.commit = () => { m.instanceMatrix.needsUpdate = true; };
  return m;
}

export const SLICE = { r: 0.228, h: 0.07 };
const edge = (a) => 1 + 0.025 * Math.sin(a * 3 + 1) + 0.015 * Math.sin(a * 5);
export function tomato(u) {                                       // a thick slice: glossy skin, wall, five wet chambers, seeds
  const g = new THREE.Group(); g.name = 'tomato'; const { r: R, h: H } = SLICE;
  const skin = [[0, 0.001], [0.8, 0.001], [0.93, 0.008], [0.99, 0.022], [1, 0.038], [0.985, 0.053], [0.955, H - 0.001], [0.935, H]].map(([k, y]) => [k * R, y]);
  const wet = (o) => { const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide, ...o }); return m; };
  g.add(named(turned(u, skin, 80, (r, y) => mix(0xc4190f, 0xe0321a, y / H), edge), wet({ emissive: 0x2a0402 }), 'tomato-skin'));
  const chamber = (k, a) => { const w = a * 5 + 0.5 * Math.sin(a * 2 + 1); const s = Math.cos(w); return Math.max(0, Math.min(1, (s + 0.45) * 2.2)) * Math.max(0, 1 - ((k - 0.55) / (0.22 + 0.05 * s)) ** 4); };
  const face = surface(u, 30, 120, (s, t) => {
    const a = t * TAU, k = s * 0.937, q = k * R * edge(a), c = chamber(k, a);
    let col = mix(0xe8432c, 0xd6241a, (k - 0.7) * 6);
    if (k < 0.3) col = mix(0xf29a80, 0xe8503a, k / 0.3);
    if (k > 0.905) col = mix(0xc4190f, 0xc4190f, 0);
    col.lerp(mix(0x8e0f0a, 0xc2421c, 0.5 + 0.5 * Math.sin(a * 17 + k * 40)), c);
    return [q * Math.cos(a), H - 0.01 * c + (k < 0.3 ? 0.002 : 0), q * Math.sin(a), col];
  });
  g.add(named(face, wet({ emissive: 0x240502, roughness: 0.2 }), 'tomato-face'));
  const seed = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xf0c878, roughness: 0.3, clearcoat: 1, emissive: 0x3a2406 }), 30);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 30; i++) { const lobe = i % 5, j = Math.floor(i / 5), a0 = lobe * TAU / 5, a = a0 - 0.5 * Math.sin(a0 * 2 + 1) / 5 + (rand(i, 3) - 0.5) * 0.65, k = 0.42 + 0.27 * ((j * 0.37 + rand(i, 4) * 0.2) % 1);
    seed.setMatrixAt(i, M.compose(new THREE.Vector3(k * R * Math.cos(a) * u, (H - 0.006) * u, k * R * Math.sin(a) * u), Q.setFromAxisAngle(Y, -a + (rand(i, 5) - 0.5)), new THREE.Vector3(0.0095 * u, 0.004 * u, 0.0065 * u))); }
  seed.name = 'tomato-seeds'; g.add(seed);
  return g;
}
