// Props for q-tortoise-century: the giant tortoise, the tree that grows, the garden with its wall, a bench, ribbon and leaf.
import * as THREE from 'three';
import { still, sheet, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

const V = (...p) => new THREE.Vector3(...p);
const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
// a smooth tube whose radius follows radius(s), 0..1 along it
function taper(pts, radius, n = 36, m = 20) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false), F = c.computeFrenetFrames(n, false);
  return sheet(n, m, (s, t) => {
    const i = Math.round(s * n), p = c.getPointAt(s), r = radius(s), a = -t * Math.PI * 2, N = F.normals[i], B = F.binormals[i];
    return [p.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x), p.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y), p.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z)];
  });
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function shellGeo() {
  const centres = [];
  for (const a of [-62, -31, 0, 31, 62]) { const r = a * Math.PI / 180; centres.push(V(0, Math.cos(r), Math.sin(r))); }
  for (const s of [-1, 1]) for (const z of [-0.62, -0.21, 0.22, 0.62]) centres.push(V(s * 0.82, 0.52, z).normalize());
  for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * Math.PI * 2; centres.push(V(Math.sin(a), 0.09, Math.cos(a)).normalize()); }
  const scars = [[V(0.5, 0.75, 0.45), V(0.8, 0.45, 0.3)], [V(0.55, 0.7, 0.55), V(0.78, 0.52, 0.42)], [V(-0.3, 0.8, -0.5), V(-0.65, 0.6, -0.35)]].map((s) => s.map((p) => p.normalize()));
  const g = new THREE.SphereGeometry(1, 100, 46, 0, Math.PI * 2, 0, Math.PI * 0.53), p = g.attributes.position, col = [];
  const dark = new THREE.Color(0x14100a), edge = new THREE.Color(0x4a3a1c), mid = new THREE.Color(0x7a5c26), top = new THREE.Color(0xb08a3c), c = new THREE.Color(), d = V(0, 0, 0), q = V(0, 0, 0);
  const line = new THREE.Line3();
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize();
    let a = 9, b = 9;
    for (const k of centres) { const x = d.distanceTo(k); if (x < a) { b = a; a = x; } else if (x < b) b = x; }
    const e = b - a, plate = smooth(0.0, 0.13, e), ring = Math.sin(e * 80);
    let r = 1 + 0.085 * plate + 0.008 * ring * smooth(0.02, 0.06, e) + 0.05 * smooth(0.25, 0.0, d.y);
    c.copy(edge).lerp(mid, smooth(0.04, 0.14, e)).lerp(top, smooth(0.14, 0.3, e));
    c.multiplyScalar(1 + 0.22 * ring * (1 - smooth(0.15, 0.25, e)));
    c.lerp(dark, 1 - smooth(0.008, 0.035, e));
    for (const [s0, s1] of scars) { line.set(s0, s1); line.closestPointToPoint(d, true, q); const x = q.distanceTo(d); if (x < 0.025) { c.lerp(new THREE.Color(0xc8b888), 1 - x / 0.025); r -= 0.02 * (1 - x / 0.025); } }
    p.setXYZ(i, d.x * r * 0.235, Math.max(-0.06, d.y) * r * 0.31, d.z * r * 0.31);
    col.push(c.r, c.g, c.b);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

export function tortoise(u) {
  const group = new THREE.Group(); group.name = 'tortoise';
  const shell = new THREE.Group(); shell.name = 'shell'; shell.position.y = 0.17 * u; group.add(shell);
  const sm = new THREE.Mesh(shellGeo().scale(u, u, u), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.35, emissive: 0x100a04 })); sm.name = 'scutes'; shell.add(sm);
  const SKIN = 0x7d775a, DARK = 0x5c573f, BELLY = 0xa89568;
  const body = [[pillow(0.4, 0.11, 0.53, 0.7).translate(0, 0.14, 0), BELLY]];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const pts = [[x * 0.12, 0.17, z * 0.14], [x * 0.235, 0.12, z * 0.2], [x * 0.25, 0.025, z * 0.215]];
    body.push([taper(pts, (s) => lerp(0.075, 0.056, s) * (1 + 0.05 * Math.sin(s * 40)), 14, 14), SKIN], [sph(0.062, x * 0.25, 0.03, z * 0.215, 1, 0.55, 1.05), SKIN]);
    for (let i = 0; i < 18; i++) { const a = rand(i, 3) * 2.4 - 1.2, h = 0.04 + rand(i, 4) * 0.09, rr = 0.058; body.push([sph(0.014, x * (0.25 - h * 0.1) + Math.sin(a) * rr * (z > 0 ? 1 : x), h, z * 0.21 + Math.cos(a) * rr * (z > 0 ? 1 : 0.6), 1, 0.8, 0.5, 8, 6), i % 2 ? DARK : 0x8c8564]); }
    for (let i = -1; i <= 1; i++) body.push([sph(0.014, x * 0.25 + i * 0.028, 0.014, z * 0.215 + 0.06, 0.8, 0.8, 1.4, 8, 6), 0xd8cca0]);
  }
  body.push([taper([[0, 0.17, -0.26], [0, 0.13, -0.33]], (s) => lerp(0.035, 0.004, s), 8, 10), SKIN]);
  group.add(still(u, body, 'legs', { roughness: 0.85, glow: 0.25 }));
  // the neck: one unit long, stretched from the shell to the head
  const neck = new THREE.Group(); neck.name = 'neck'; group.add(neck);
  neck.add(still(u, [[taper([[0, 0, 0], [0, -0.006 / 1, 0.5], [0, 0, 1]], (s) => lerp(0.075, 0.043, smooth(0, 0.8, s)) * (1 + 0.09 * Math.sin(s * 42) * (1 - s * 0.6)), 44, 22), SKIN]], 'necktube', { roughness: 0.85, glow: 0.25 }));
  const head = new THREE.Group(); head.name = 'head'; group.add(head);
  const h = [[sph(1, 0, 0.008, 0.01, 0.06, 0.047, 0.07, 26, 18), SKIN], [sph(0.04, 0, 0.002, 0.052, 1.2, 0.82, 1), 0x8a8260]];
  for (const s of [-1, 1]) h.push([sph(0.0055, s * 0.014, 0.014, 0.089), 0x24200f], [sph(0.024, s * 0.047, 0.028, 0.03, 0.6, 1, 1), DARK], [tube([[s * 0.051, -0.012, 0.01], [s * 0.036, -0.018, 0.065], [0, -0.016, 0.094]], 0.0035, 16), 0x3a3420]);
  for (let i = 0; i < 9; i++) h.push([sph(0.013, (rand(i, 1) - 0.5) * 0.06, 0.047 - Math.abs(rand(i, 2) - 0.5) * 0.008, -0.03 + rand(i, 2) * 0.07, 1, 0.3, 1, 8, 6), DARK]);
  head.add(still(u, h, 'skull', { roughness: 0.8, glow: 0.25 }));
  const eyes = new THREE.Group(); eyes.name = 'eyes'; eyes.position.set(0, 0.028 * u, 0.04 * u); head.add(eyes);
  const e = [];
  for (const s of [-1, 1]) e.push([sph(0.0165, s * 0.055, 0, 0), 0x140c06], [sph(0.0048, s * 0.069, 0.007, 0.007, 1, 1, 1, 8, 6), 0xffffff]);
  eyes.add(still(u, e, 'eyeballs', { roughness: 0.2 }));
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(0, -0.016 * u, 0.0); head.add(jaw);
  jaw.add(still(u, [[sph(1, 0, -0.013, 0.038, 0.044, 0.017, 0.05, 18, 12), 0x95895e]], 'mandible', { roughness: 0.8 }));
  return { group, shell, neck, head, eyes, jaw };
}

export function tree(u) {
  const group = new THREE.Group(); group.name = 'tree';
  const bark = [[taper([[0, -0.04, 0], [0.012, 0.25, 0], [-0.008, 0.46, 0], [0, 0.66, 0]], (s) => lerp(0.075, 0.032, s) * (1 + 0.3 * smooth(0.18, 0, s) + 0.05 * Math.sin(s * 30)), 30, 16), 0x5c4028]];
  for (const [x, y, z] of [[-0.22, 0.74, 0.02], [0.2, 0.76, 0], [-0.09, 0.9, -0.03], [0.09, 0.86, 0.04]]) bark.push([taper([[0, 0.42, 0], [x * 0.45, 0.42 + (y - 0.42) * 0.65, z], [x, y, z]], (s) => lerp(0.032, 0.007, s), 14, 10), 0x5c4028]);
  group.add(still(u, bark, 'trunk', { roughness: 0.95, glow: 0.2 }));
  const lg = new THREE.CircleGeometry(1, 8).scale(0.036 * u, 0.022 * u, 1);
  const leaves = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0x000000, side: THREE.DoubleSide }), 900);
  leaves.name = 'canopy';
  const d = new THREE.Object3D(), c = new THREE.Color();
  const blobs = [[0, 0.88, 0, 0.2], [-0.21, 0.76, 0.02, 0.15], [0.2, 0.77, 0, 0.16], [-0.1, 0.96, -0.02, 0.14], [0.11, 0.94, 0.03, 0.14], [0, 0.73, 0.02, 0.13]];
  for (let i = 0; i < 900; i++) {
    const b = blobs[i % blobs.length], th = rand(i, 1) * Math.PI * 2, y = rand(i, 2) * 2 - 1, q = Math.sqrt(1 - y * y), r = b[3] * (0.72 + 0.3 * rand(i, 3));
    d.position.set((b[0] + q * Math.cos(th) * r) * u, (b[1] + y * r * 0.8) * u, (b[2] + q * Math.sin(th) * r * 0.65) * u);
    d.rotation.set(rand(i, 4) * 1.4 - 0.7, rand(i, 5) * 1.4 - 0.7, rand(i, 6) * 6.3); d.updateMatrix(); leaves.setMatrixAt(i, d.matrix);
    leaves.setColorAt(i, c.setScalar(0.55 + 0.45 * rand(i, 7) + 0.25 * Math.max(0, y)));
  }
  group.add(leaves);
  return { group, leaves };
}

// leaves, snow and petals of the years going by
export function falling(u, n) {
  const m = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 8).scale(0.017 * u, 0.012 * u, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), n);
  m.name = 'seasons'; m.userData.flies = true; m.frustumCulled = false; return m;
}

// a rounded stone block
function block(w, h, d) {
  const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** 0.22;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}
export function garden(u) {
  const group = new THREE.Group(); group.name = 'garden';
  const ground = new THREE.Group(); ground.name = 'lawn'; ground.rotation.x = 0.16; group.add(ground);
  const tufts = [[rbox(1.36, 0.07, 0.76, 0.03).translate(0.83, -0.037, 0.02), 0x567230]];
  for (let i = 0; i < 180; i++) {
    const x = 0.18 + rand(i, 1) * 1.3, z = -0.33 + rand(i, 2) * 0.71;
    tufts.push([new THREE.ConeGeometry(0.006, 0.026 + rand(i, 3) * 0.02, 5).translate(x, 0.01, z), [0x6a8c34, 0x7c9c3c, 0x4e7028][i % 3]]);
  }
  ground.add(still(u, tufts, 'tufts', { roughness: 1, glow: 0.2 }));
  const stones = [];
  for (let r = 0; r < 5; r++) {
    let x = 0.38;
    for (let i = 0; x < 1.5; i++) {
      const w = Math.min(0.11 + rand(r, i) * 0.11, 1.52 - x), h = 0.072;
      stones.push([block(w - 0.008, h - 0.007, 0.07 + rand(i, r + 9) * 0.02).translate(x + w / 2, 0.075 + r * h, -0.36), [0x8c8474, 0x776f64, 0x9a9080][(i + r) % 3]]); x += w;
    }
  }
  group.add(still(u, stones, 'wall', { roughness: 0.95, glow: 0.18 }));
  return group;
}

export function bench(u) {
  const group = new THREE.Group(); group.name = 'bench';
  const g = [rbox(0.34, 0.028, 0.16, 0.008).translate(0, 0.19, 0)];
  for (const x of [-0.145, 0.145]) for (const z of [-0.06, 0.06]) g.push(rbox(0.026, 0.23, 0.026, 0.006).translate(x, 0.075, z));
  for (const x of [-0.145, 0.145]) g.push(rbox(0.024, 0.22, 0.022, 0.006).translate(x, 0.3, -0.085));
  for (const y of [0.32, 0.39]) g.push(rbox(0.34, 0.045, 0.016, 0.006).translate(0, y, -0.078));
  group.add(solid(u, mat.wood(u, 0x9a6a3c, { along: 'x' }), 'benchwood', ...g));
  return group;
}

export function ribbon(u) {
  const g = new THREE.Group(); g.name = 'ribbon';
  const loop = (s) => taper([[0, 0, 0], [s * 0.038, 0.03, 0], [s * 0.066, 0.004, 0], [s * 0.038, -0.022, 0], [0, 0, 0]], () => 0.012, 24, 8);
  g.add(still(u, [[loop(-1), 0xe0202c], [loop(1), 0xe0202c], [sph(0.018, 0, 0, 0.004), 0xb8101c], [tube([[0, 0, 0], [-0.025, -0.045, 0.004], [-0.033, -0.08, 0]], 0.009), 0xe0202c], [tube([[0, 0, 0], [0.022, -0.045, 0.004], [0.034, -0.078, 0]], 0.009), 0xe0202c]], 'bow', { glow: 0.5 }));
  return g;
}
// a leaf held by its stem at the origin, the blade toward +z
export function leaf(u) {
  const g = new THREE.Group(); g.name = 'leaf';
  const blade = still(u, [[tube([[0, 0, -0.028], [0, 0, 0.012]], 0.006), 0x4a7a20], [sph(1, 0, 0, 0.048, 0.04, 0.009, 0.054, 20, 12), 0x96dc34], [tube([[0, 0.009, 0], [0, 0.011, 0.09]], 0.003), 0xd8f488]], 'blade', { glow: 0.45 });
  blade.rotation.z = 1.0; g.add(blade);
  return { group: g, blade };
}
