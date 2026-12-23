// Props of q-autumn-hill: a model hillside (terrain with baked long shadows), broadleaf crowns, farmhouse, fence, bales,
// maple leaves and geese. All in unit space (u = 1); the scene scales its root group.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mergeColored, kitMaterial } from '../pieces/kit-rig.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const X0 = 0.14, X1 = 1.42, Z0 = -0.4, Z1 = 0.34;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
export function height(x, z) {
  const back = (0.27 + 0.33 * bell(x, 0.9, 0.36)) * bell(z, -0.31, 0.13);
  const mid = (0.14 + 0.2 * bell(x, 0.36, 0.25)) * bell(z, -0.15, 0.085);
  const fold = (0.09 + 0.15 * bell(x, 1.27, 0.23)) * bell(z, -0.035, 0.075);
  const hill = Math.pow(back ** 4 + mid ** 4 + fold ** 4, 0.25);
  const taper = 0.35 + 0.65 * sm(X0 - 0.04, X0 + 0.26, x) * (1 - sm(X1 - 0.26, X1 + 0.04, x));
  return 0.035 + hill * taper + 0.006 * Math.sin(x * 23 + z * 11);
}
export const laneZ = (x) => 0.135 + 0.038 * Math.sin(x * 5.2 + 0.6);

// trees: dart throwing over the slopes, spaced as the viewer sees them, so the wood is full with no bare flank
export function trees(hx, hz) {
  const out = [];
  for (let i = 0; i < 2600 && out.length < 60; i++) {
    const x = 0.175 + 1.2 * rand(i, 31), z = Z0 + 0.035 + 0.47 * rand(i, 32), y = height(x, z);
    if (z > laneZ(x) - 0.055 || (Math.abs(x - hx) < 0.17 && z > hz - 0.13)) continue;
    const r = 0.05 + 0.028 * rand(i, 33), sy = y - 0.26 * z;
    if (out.some((t) => Math.hypot(t.x - x, (t.y - 0.26 * t.z - sy) * 1.25) < (t.r + r) * 0.68 || Math.hypot(t.x - x, t.z - z) < (t.r + r) * 0.6)) continue;
    out.push({ x, z, y, r, tall: 0.9 + 0.35 * rand(i, 34) });
  }
  return out;
}

export function terrain(list) {
  const NX = 80, NZ = 56, pos = [], col = [], idx = [], c = new THREE.Color(), d = new THREE.Color();
  const grass = new THREE.Color(0x718436), grass2 = new THREE.Color(0x94983e), straw = new THREE.Color(0xc4a04e), lane = new THREE.Color(0xb7966a), soil = new THREE.Color(0x4a3020), shade = new THREE.Color(0x1c1a2a);
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = X0 + (X1 - X0) * i / NX, z = Z0 + (Z1 - Z0) * j / NZ, lz = laneZ(x);
    pos.push(x, height(x, z), z);
    c.copy(grass).lerp(grass2, 0.5 + 0.5 * Math.sin(x * 17 + z * 29) * Math.sin(x * 7 - z * 13));
    if (z > lz + 0.028) c.copy(straw).multiplyScalar(0.86 + 0.22 * (0.5 + 0.5 * Math.sin((z * 1.0 + 0.012 * Math.sin(x * 9)) * 420)) + 0.08 * (rand(i, j) - 0.5));
    c.lerp(lane, 1 - sm(0.022, 0.032, Math.abs(z - lz)));
    let s = 0;
    for (const t of list) { const dx = (x - t.x - t.r * 1.7) / (t.r * 2.5), dz = (z - t.z - 0.006) / (t.r * 0.75); s = Math.max(s, 1 - sm(0.55, 1.15, Math.hypot(dx, dz))); }
    c.lerp(shade, s * 0.52);
    d.copy(c).multiplyScalar(0.96 + 0.08 * rand(i + 7, j)); col.push(d.r, d.g, d.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const top = new THREE.BufferGeometry();
  top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.setIndex(idx); top.computeVertexNormals();
  // the cut earth round the model: front and both ends, down to the ground
  const wall = (pts) => { const p = [], k = [], ix = [];
    pts.forEach(([x, z], i) => { const h = height(x, z); p.push(x, h, z, x, h - 0.016, z, x, 0, z); for (const q of [grass, soil, soil]) { const e = q.clone().multiplyScalar(q === soil ? 0.8 + 0.2 * rand(i, 3) : 0.8); k.push(e.r, e.g, e.b); } if (i) { const a = (i - 1) * 3, b = i * 3; ix.push(a, a + 1, b, b, a + 1, b + 1, a + 1, a + 2, b + 1, b + 1, a + 2, b + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const line = (a, b) => Array.from({ length: 61 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 60, a[1] + (b[1] - a[1]) * i / 60]);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.name = 'land';
  const meshes = [top, wall(line([X0, Z1], [X1, Z1])), wall(line([X0, Z0], [X0, Z1])), wall(line([X1, Z1], [X1, Z0]))];
  const merged = mergeKeep(meshes); const m = new THREE.Mesh(merged, mat); m.name = 'terrain'; g.add(m);
  return { group: g, material: mat };
}
function mergeKeep(list) {
  const pos = [], nor = [], col = [], idx = []; let n = 0;
  for (const g of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); col.push(...g.attributes.color.array); for (const k of g.index.array) idx.push(k + n); n += g.attributes.position.count; g.dispose(); }
  const o = new THREE.BufferGeometry(); for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) o.setAttribute(name, new THREE.Float32BufferAttribute(a, 3)); o.setIndex(idx); return o;
}

// a full rounded crown of uneven lumps, radius about 1; its vertex colour is the low sun from the left (multiplies the tree's own)
export function crownGeo(seed) {
  const lumps = [[0, 0, 0, 0.82]];
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, y = -0.35 + 0.95 * rand(i, seed), rr = 0.72 * Math.sqrt(Math.max(0.1, 1 - y * y * 0.8)); lumps.push([Math.cos(a) * rr, y * 0.75, Math.sin(a) * rr * 0.8, 0.36 + 0.14 * rand(i, seed + 1)]); }
  const sun = new THREE.Vector3(-0.75, 0.5, 0.45).normalize(), n = new THREE.Vector3(), p = new THREE.Vector3();
  const parts = lumps.map(([x, y, z, r], k) => {
    const g = new THREE.SphereGeometry(r, k ? 10 : 14, k ? 8 : 10), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const w = 1 + 0.11 * Math.sin(p.x * 17 + k) * Math.sin(p.y * 19 + seed) * Math.sin(p.z * 15 + 1) + 0.05 * Math.sin(p.x * 31 + p.y * 27); a.setXYZ(i, p.x * w + x, p.y * w + y, p.z * w + z); }
    g.computeVertexNormals();
    const c = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i); n.copy(p).normalize().lerp(new THREE.Vector3().fromBufferAttribute(g.attributes.normal, i), 0.45).normalize();
      const l = sm(-0.35, 0.95, n.dot(sun)), sp = 0.9 + 0.22 * rand(Math.round(p.x * 40) + Math.round(p.y * 40) * 97, Math.round(p.z * 40));
      c.set([(0.48 + 0.85 * l) * sp, (0.44 + 0.76 * l) * sp, (0.55 + 0.45 * l) * sp], i * 3);
    }
    // what lies inside another lump is never seen: left out (about half of the triangles)
    const ix = g.index.array, keep = [], q = new THREE.Vector3(), in1 = (v) => { q.fromBufferAttribute(a, v); return lumps.findIndex(([X, Y, Z, R], j) => j !== k && Math.hypot(q.x - X, q.y - Y, q.z - Z) < R * 0.86); };
    const hid = Array.from({ length: a.count }, (_, v) => in1(v)); for (let i = 0; i < ix.length; i += 3) if (hid[ix[i]] < 0 || hid[ix[i + 1]] < 0 || hid[ix[i + 2]] < 0) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    g.setIndex(keep); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  });
  return mergeKeep(parts);
}
export const trunkGeo = () => mergeColored([[G.cyl(0.1, 0.17, 1, 0, 0.5, 0), 0x5a3a26], [G.cyl(0.04, 0.07, 0.55, -0.16, 0.8, 0, 0, 0, 0.6), 0x5a3a26], [G.cyl(0.04, 0.07, 0.55, 0.16, 0.8, 0, 0, 0, -0.6), 0x5a3a26]]);

export function farmhouse() {
  const tri = new THREE.Shape(); tri.moveTo(-0.062, 0); tri.lineTo(0.062, 0); tri.lineTo(0, 0.052); tri.closePath();
  const list = [[pillow(0.16, 0.09, 0.1, 0.12).translate(0, 0.043, 0), 0xe9d9bc], [G.slab(tri, 0.156, 0.04).rotateY(Math.PI / 2).translate(0, 0.085, 0), 0xe0cba8]];
  for (const s of [-1, 1]) list.push([pillow(0.185, 0.012, 0.09, 0.15).rotateX(s * 0.7).translate(0, 0.113, s * 0.033), s > 0 ? 0x8a3a2a : 0x6c2c22]);
  list.push([pillow(0.188, 0.012, 0.016, 0.5).translate(0, 0.141, 0), 0x5a241c], [pillow(0.022, 0.065, 0.022, 0.15).translate(0.045, 0.14, -0.008), 0x9a5a44], [pillow(0.028, 0.01, 0.028, 0.2).translate(0.045, 0.176, -0.008), 0x5a3a30]);
  list.push([pillow(0.028, 0.052, 0.008, 0.15).translate(-0.005, 0.027, 0.05), 0x6a3f28]);
  for (const x of [-0.052, 0.046]) list.push([pillow(0.034, 0.034, 0.006, 0.12).translate(x, 0.05, 0.05), 0xf6efe0], [pillow(0.026, 0.026, 0.006, 0.12).translate(x, 0.05, 0.052), 0xffc45a], [G.box(0.003, 0.028, 0.002, x, 0.05, 0.056), 0x6a4a30], [G.box(0.028, 0.003, 0.002, x, 0.05, 0.056), 0x6a4a30]);
  return still(1, list, 'house', { glow: 0.22 });
}
// split-rail fence along the lane's near edge, and the stubble tufts of the field
export function fenceAndStubble() {
  const list = [], fz = (x) => laneZ(x) + 0.038, n = 17;
  for (let i = 0; i <= n; i++) {
    const x = X0 + 0.02 + (X1 - X0 - 0.04) * i / n, z = fz(x), y = height(x, z);
    list.push([pillow(0.015, 0.07, 0.015, 0.3).translate(x, y + 0.03, z), 0x8a6a48]);
    if (i < n) { const x2 = X0 + 0.02 + (X1 - X0 - 0.04) * (i + 1) / n, z2 = fz(x2), y2 = height(x2, z2); for (const h of [0.028, 0.052]) list.push([tube([[x, y + h, z], [x2, y2 + h, z2]], 0.0045, 4), 0xa07c54]); }
  }
  for (let i = 0; i < 420; i++) {
    const x = X0 + 0.01 + (X1 - X0 - 0.02) * rand(i, 1), lo = laneZ(x) + 0.05, z = lo + (Z1 - 0.006 - lo) * rand(i, 2);
    list.push([G.cyl(0.0016, 0.0028, 0.02, x, height(x, z) + 0.008, z, 0, 0, (rand(i, 3) - 0.5) * 0.7, 4), rand(i, 4) > 0.5 ? 0xe2c06a : 0xc89c48]);
  }
  return still(1, list, 'fence', { glow: 0.2 });
}
export function bales(spots) {
  const list = [];
  for (const [x, z, r, a] of spots) {
    const y = height(x, z) + r * 0.95, w = r * 1.35;
    const put = (g, c) => list.push([g.rotateY(a).translate(x, y, z), c]);
    put(G.lathe([[0, -w / 2], [r * 0.86, -w / 2], [r, -w * 0.34], [r, w * 0.34], [r * 0.86, w / 2], [0, w / 2]], 0, 0, 0, Math.PI / 2, 0, 0, 32), 0xd2a850);
    for (const k of [0.22, 0.45, 0.68]) put(G.torus(r * k, r * 0.045, Math.PI * 2, 0, 0, w / 2 + 0.001), 0x9a7430);
    for (const k of [-0.22, 0.22]) put(new THREE.TorusGeometry(r * 1.005, r * 0.035, 6, 36).translate(0, 0, w * k), 0x9c7a38);
    list.push([ball(r, x + r * 0.55, height(x, z) + 0.002, z - 0.004, 1.5, 0.06, 0.55), 0x5a4428]);
  }
  return still(1, list, 'bales', { glow: 0.2 });
}
// a maple leaf, size 1 across, folded along its midrib
export function leafGeo() {
  const half = [[0, 0.52], [0.1, 0.27], [0.21, 0.33], [0.18, 0.1], [0.45, 0.23], [0.41, 0.09], [0.52, 0.03], [0.27, -0.14], [0.31, -0.24], [0.04, -0.21], [0, -0.25]];
  const side = (s) => { const sh = new THREE.Shape(half.map(([x, y]) => new THREE.Vector2(s * x, y))); return new THREE.ShapeGeometry(sh).rotateY(-s * 0.45); };
  return mergeColored([[side(1), 0xffffff], [side(-1), 0xd8d0c8], [G.cyl(0.012, 0.022, 0.24, 0, -0.32, 0, 0, 0, 0.2, 6), 0x8a6a50], [G.cyl(0.006, 0.014, 0.7, 0, 0.05, 0.004, 0, 0, 0, 5), 0xb09080]]);
}
export function gooseGeos() {
  const body = mergeColored([[ball(0.024, 0, 0, 0, 1.6, 0.8, 0.8), 0x4a3c34], [ball(0.014, -0.022, -0.004, 0.002, 1.5, 0.7, 0.9), 0xcfc4b4], [tube([[0.022, 0.002, 0], [0.046, 0.01, 0], [0.062, 0.014, 0]], 0.0065, 8), 0x1e1a1a], [ball(0.01, 0.064, 0.015, 0, 1.3, 0.9, 0.9), 0x1e1a1a], [ball(0.005, 0.064, 0.011, 0.007, 1.2, 1, 0.6), 0xe8e0d0], [ball(0.012, -0.043, 0.003, 0, 1.6, 0.35, 0.9), 0x241e1c]]);
  const sh = new THREE.Shape(); sh.moveTo(0.018, 0); sh.quadraticCurveTo(0.014, 0.04, -0.018, 0.082); sh.quadraticCurveTo(-0.024, 0.04, -0.018, 0); sh.closePath();
  const wing = (s) => { const g = new THREE.ShapeGeometry(sh, 8).rotateX(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i), z * 0.8, s * z * 0.6); } g.computeVertexNormals(); return g; };
  return { body, wings: mergeColored([[wing(1), 0x3a302a], [wing(-1), 0x584a40]]) };
}
export function inst(geo, n, name, mat = kitMaterial(0.25, { roughness: 0.85 })) {
  const mesh = new THREE.InstancedMesh(geo, mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  mesh.name = name; mesh.frustumCulled = false;
  const set = (i, x, y, z, k, rx = 0, ry = 0, rz = 0, ky = k, kz = k) => mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), k === 0 ? s.set(0, 0, 0) : s.set(k, ky, kz)));
  for (let i = 0; i < n; i++) set(i, 0, 0, 0, 0);
  return Object.assign(mesh, { set, commit() { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; } });
}
// soft haze lying in the folds between the hills
export function haze() {
  const pos = [], col = [], idx = [], NX = 24, NY = 6; let n = 0;
  for (const [z, y, h, a] of [[-0.215, 0.3, 0.24, 0.8], [-0.075, 0.15, 0.16, 0.6]]) {
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) {
      const x = X0 + (X1 - X0) * i / NX, v = j / NY;
      pos.push(x, y + h * (v - 0.5) + 0.015 * Math.sin(x * 9), z);
      col.push(1, 0.82, 0.6, a * Math.sin(Math.PI * v) ** 2 * Math.sin(Math.PI * i / NX) ** 0.6);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const p = n + i * (NY + 1) + j, q = p + NY + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    n += (NX + 1) * (NY + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.name = 'haze'; return m;
}
