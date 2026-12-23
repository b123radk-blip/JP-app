// Props of かばん: the leather satchel (body, bent flap, straps, buckles, shoulder strap), the four things that go into it,
// the bench and the window.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe, tube, ball, V3 } from './toy-people-kit.js';
import { mat, solid, rbox, joined } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

// ---- textures made of numbers ----
function tex(n, fn, rx = 1, ry = rx) {
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = fn(x / n, y / n, x, y); d.set([c[0], c[1], c[2], 255], (y * n + x) * 4); }
  const t = new THREE.DataTexture(d, n, n); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.repeat.set(rx, ry); t.needsUpdate = true; return t;
}
const vn = (x, y, p, k) => { const i = Math.floor(x * p), j = Math.floor(y * p), f = x * p - i, g = y * p - j, s = (a) => a * a * (3 - 2 * a), h = (a, b) => rand((a % p) + (b % p) * p, k);
  return lerp(lerp(h(i, j), h(i + 1, j), s(f)), lerp(h(i, j + 1), h(i + 1, j + 1), s(f)), s(g)); };
const leatherTex = (base) => tex(256, (x, y) => {
  const soft = vn(x, y, 5, 1), fine = vn(x, y, 64, 2), pore = vn(x, y, 128, 3), scuff = Math.max(0, vn(x, y, 9, 4) * vn(x, y, 23, 5) - 0.34) * 1.1;
  const k = 0.82 + 0.24 * soft + 0.18 * (fine - 0.5) + 0.16 * (pore - 0.5);
  return base.map((c, i) => Math.min(255, c * k + scuff * [110, 82, 52][i]));
});
export function leather(base = [128, 70, 32]) {
  const map = leatherTex(base);
  return new THREE.MeshPhysicalMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.1, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
}
const plaid = (rx, ry) => { const map = tex(64, (a, b, x, y) => { const s = (x % 32 < 12 ? 1 : 0) + (y % 32 < 12 ? 1 : 0), line = x % 32 === 22 || y % 32 === 22; return line ? [160, 118, 68] : [[140, 116, 90], [88, 46, 40], [52, 26, 28]][s]; }, rx, ry);
  return new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.1, roughness: 0.95, side: THREE.DoubleSide }); };

// ---- a grid surface rewritten from fn(a, b) -> [x, y, z] in u ----
export function surface(u, nu, nv, material, name, uvk = [1, 1]) {
  const geo = new THREE.BufferGeometry(), idx = [], uv = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uv.push(j / nv * uvk[0], i / nu * uvk[1]);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, material); m.name = name; m.frustumCulled = false;
  m.shape = (fn) => {
    const p = geo.attributes.position;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv); p.setXYZ(i * (nv + 1) + j, q[0] * u, q[1] * u, q[2] * u); }
    p.needsUpdate = true; geo.computeVertexNormals(); geo.boundingBox = null; geo.computeBoundingSphere();
  };
  return m;
}

export const W = 0.72, HF = 0.37, HB = 0.47, FZ = 0.12, BZ = -0.12;   // width, front and back height, face planes
const stitch = (pts, list) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.028), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; list.push([G.capsule(0.0042, 0.012, lerp(a[0], b[0], f), lerp(a[1], b[1], f), a[2], ang - Math.PI / 2), 0xf0d9a8]); } } };
const brassRing = (w, h, r, x, y, z) => G.tube([[-w, -h], [0, -h * 1.04], [w, -h], [w * 1.06, 0], [w, h], [0, h * 1.04], [-w, h], [-w * 1.06, 0]].map(([a, b]) => [x + a, y + b, z]), r, true);

export function bag(u) {
  const g = new THREE.Group(); g.name = 'bag';
  const hide = leather([108, 58, 26]), top = leather([150, 86, 40]), dark = leather([96, 50, 24]), lining = plaid(5, 3), brass = mat.metal(0xd9a945);
  const fixed = new THREE.Group(); fixed.name = 'shell';
  const skin = (name, geo, m = hide) => { const o = solid(u, m, name, geo); fixed.add(o); return o; };
  // back wall, bottom, gussets: they stay; the front belly swells
  skin('bag-back', pillow(W, HB, 0.07, 0.16).translate(0, HB / 2, BZ));
  skin('bag-bottom', pillow(W, 0.07, 0.27, 0.18).translate(0, 0.035, 0), dark);
  for (const s of [-1, 1]) skin('bag-side', pillow(0.075, 0.37, 0.25, 0.25).translate(s * (W / 2 - 0.035), 0.195, 0), dark);
  const inner = surface(u, 1, 1, lining, 'lining', [1, 1]); inner.shape((a, b) => [lerp(-W / 2 + 0.04, W / 2 - 0.04, b), lerp(0.1, HB - 0.025, a), BZ + 0.04]); g.add(inner);
  const belly = new THREE.Group(); belly.name = 'belly'; g.add(belly);
  const worn = new THREE.Group(); worn.name = 'front-parts';
  const front = solid(u, hide, 'bag-front', pillow(W, HF, 0.085, 0.16).translate(0, HF / 2, 0)); worn.add(front);
  const sew = []; stitch([[-W / 2 + 0.045, HF - 0.02, 0.046], [-W / 2 + 0.045, 0.05, 0.046], [W / 2 - 0.045, 0.05, 0.046], [W / 2 - 0.045, HF - 0.02, 0.046]], sew);
  belly.add(still(u, sew, 'front-stitches', { glow: 0.35 }));
  // buckles with their keeper on the front
  const prongs = [];
  for (const s of [-1, 1]) {
    const x = s * 0.19;
    worn.add(solid(u, brass, 'buckle', brassRing(0.048, 0.036, 0.011, x, 0.135, 0.07)));
    worn.add(solid(u, dark, 'keeper', rbox(0.1, 0.045, 0.02, 0.008).translate(x, 0.075, 0.048)));
    const p = new THREE.Group(); p.name = 'prong'; p.position.set(x * u, 0.168 * u, 0.079 * u); p.add(solid(u, brass, 'prong-pin', G.capsule(0.007, 0.05, 0, -0.027, 0, 0))); belly.add(p); prongs.push(p);
  }
  belly.add(joined(worn));
  // side pockets: a front wall and floor, open at the top; a brass stud each
  const allPs = [];
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.055);
    skin('pocket', pillow(0.13, 0.25, 0.05, 0.2).translate(x, 0.155, 0.085));
    skin('pocket-back', pillow(0.12, 0.27, 0.04, 0.2).translate(x, 0.16, -0.055), dark);
    skin('pocket-side', pillow(0.035, 0.24, 0.16, 0.25).translate(x + s * 0.05, 0.15, 0.015), dark);
    skin('pocket-floor', pillow(0.13, 0.05, 0.17, 0.2).translate(x, 0.045, 0.015), dark);
    const ps = []; stitch([[x - 0.043, 0.255, 0.113], [x - 0.043, 0.06, 0.113], [x + 0.043, 0.06, 0.113], [x + 0.043, 0.255, 0.113], [x - 0.043, 0.255, 0.113]], ps);
    allPs.push(...ps);
    fixed.add(solid(u, brass, 'stud', ball(0.016, x, 0.215, 0.113, 1, 1, 0.6)));
    fixed.add(solid(u, brass, 'strap-ring', G.torus(0.035, 0.009, Math.PI * 2, s * (W / 2 - 0.015), 0.385, 0.03, 0)));
  }
  // carrying handle at the back edge
  skin('handle', tube([[-0.14, HB - 0.01, BZ], [-0.11, HB + 0.07, BZ - 0.01], [0, HB + 0.105, BZ - 0.01], [0.11, HB + 0.07, BZ - 0.01], [0.14, HB - 0.01, BZ]], 0.022), dark);
  for (const s of [-1, 1]) skin('handle-tab', pillow(0.06, 0.05, 0.05, 0.3).translate(s * 0.14, HB - 0.01, BZ), dark);

  g.add(still(u, allPs, 'pocket-stitches', { glow: 0.35 })); g.add(joined(fixed));
  // the flap: a sheet bent over the top; straps ride on it
  const flap = surface(u, 44, 16, top, 'flap', [1.2, 1]), under = surface(u, 44, 10, lining, 'flap-lining'), rim = surface(u, 100, 6, leather([70, 34, 16]), 'flap-rim');
  const seam = surface(u, 44, 2, mat.cloth(u, 0xf0d9a8), 'flap-seam-l'), seam2 = surface(u, 44, 2, seam.material, 'flap-seam-r'), seam3 = surface(u, 30, 2, seam.material, 'flap-seam-end');
  const straps = [-1, 1].map((s) => [s, surface(u, 48, 6, dark, 'strap', [0.3, 1.2])]);
  g.add(flap, under, rim, seam, seam2, seam3, ...straps.map((x) => x[1]));
  const LEN = 0.47, SMAX = 0.62, N = 62, path = new Float32Array((N + 1) * 3);
  let last = '';
  g.pose = (open, tail, swell) => {
    belly.position.z = (FZ + swell * 0.026) * u; belly.scale.set(1 + swell * 0.025, 1, 1 + swell * 0.35);
    for (const p of prongs) p.rotation.x = -0.9 * (1 - Math.min(1, Math.max(0, (tail - 0.03) / 0.09)));
    const key = `${open.toFixed(3)} ${tail.toFixed(3)} ${swell.toFixed(3)}`; if (key === last) return; last = key;
    let y = HB + 0.012, z = BZ - 0.01;
    const top = 0.22 + swell * 0.04;
    for (let i = 0; i <= N; i++) {
      const s = i / N * SMAX, k = Math.min(1, Math.max(0, (s - top) / 0.09)), phi = open * 1.82 - (1 - 0.82 * open) * Math.PI / 2 * k * k * (3 - 2 * k) + (s > 0.4 ? 0.08 * open : 0);
      path.set([y, z, phi], i * 3); y += Math.sin(phi) * SMAX / N; z += Math.cos(phi) * SMAX / N;
    }
    const at = (s, x, off) => { const f = Math.min(N - 1e-4, Math.max(0, s / SMAX * N)), i = Math.floor(f), k = f - i, v = (c) => lerp(path[i * 3 + c], path[i * 3 + 3 + c], k), phi = v(2);
      return [x, v(0) + Math.cos(phi) * off, v(1) - Math.sin(phi) * off]; };
    const R = 0.09, half = W / 2 + 0.008, len = (x) => LEN - R + Math.sqrt(Math.max(0, R * R - Math.max(0, Math.abs(x) - (half - R)) ** 2));
    flap.shape((a, b) => { const x = (b * 2 - 1) * half; return at(a * len(x), x, 0.012 - 0.012 * Math.abs(b * 2 - 1) ** 8); });
    under.shape((a, b) => { const x = (b * 2 - 1) * (half - 0.035); return at(a * (len(x) - 0.035), x, -0.012); });
    const edge = (a) => { const P = a < 0.3 ? [-half, a / 0.3 * (LEN - R)] : a > 0.7 ? [half, (1 - a) / 0.3 * (LEN - R)] : [((a - 0.3) / 0.4 * 2 - 1) * half, 0]; if (a >= 0.3 && a <= 0.7) P[1] = len(P[0]); return P; };
    rim.shape((a, b) => { const [x, s] = edge(a), t = b * Math.PI * 2, side = a < 0.3 ? -1 : a > 0.7 ? 1 : 0; return at(s + (side ? 0 : Math.cos(t) * 0.012), x + side * Math.cos(t) * 0.012, Math.sin(t) * 0.017); });
    for (const [m, s] of [[seam, -1], [seam2, 1]]) m.shape((a, b) => { const x = s * (half - 0.033) + (b - 0.5) * 0.008, on = (Math.floor(a * 44) % 2) ? 0 : 1; return at(a * (LEN - 0.05), x + (on ? 0 : -(b - 0.5) * 0.008), 0.0135); });
    seam3.shape((a, b) => { const x = (a * 2 - 1) * (half - 0.04), w = (Math.floor(a * 30) % 2) ? 0 : (b - 0.5) * 0.008; return at(len(x) - 0.035 + w, x, 0.0135); });
    const end = LEN + tail;
    for (const [s, m] of straps) m.shape((a, b) => { const c = b * Math.PI * 2, sAt = lerp(0.04, end, a), taper = a > 0.95 ? Math.sqrt(Math.max(0.05, 1 - ((a - 0.95) / 0.05) ** 2)) : 1;
      return at(sAt, s * 0.19 + Math.cos(c) * 0.033 * taper, 0.024 + Math.sin(c) * 0.008 + (sAt > 0.4 ? swell * 0.028 : 0) + Math.min(1, Math.max(0, (sAt - 0.42) / 0.1)) * 0.022 * (1 - open)); });
  };
  // the long shoulder strap: from ring to ring, lying behind, or lifted as if taken
  const long = surface(u, 70, 8, dark, 'shoulder-strap', [0.3, 3]), pad = surface(u, 16, 12, hide, 'shoulder-pad'); g.add(long, pad);
  const rest = new THREE.CatmullRomCurve3([[-W / 2 - 0.02, 0.39, 0.03], [-0.51, 0.3, -0.02], [-0.53, 0.04, -0.02], [-0.3, 0.012, -0.19], [0, 0.012, -0.2], [0.3, 0.012, -0.19], [0.55, 0.03, -0.1], [0.52, 0.32, -0.04], [W / 2 + 0.02, 0.39, 0.03]].map((p) => V3(...p)));
  const up = new THREE.CatmullRomCurve3([[-W / 2 - 0.02, 0.39, 0.03], [-0.45, 0.5, -0.04], [-0.33, 0.7, -0.1], [-0.19, 0.87, -0.1], [0, 0.93, -0.1], [0.19, 0.87, -0.1], [0.33, 0.7, -0.1], [0.45, 0.5, -0.04], [W / 2 + 0.02, 0.39, 0.03]].map((p) => V3(...p)));
  const A = V3(), B = V3(), T = V3(), S = V3(), Nn = V3(), Z = V3(0, 0, 1);
  let lk = -1;
  g.lift = (k) => {
    if (Math.abs(k - lk) < 1e-4) return; lk = k;
    const ribbon = (m, t0, t1, wide, thick) => m.shape((a, b) => { const t = lerp(t0, t1, a); rest.getPoint(t, A); up.getPoint(t, B); A.lerp(B, k); A.z -= 0.11 * Math.sin(Math.PI * k) * Math.sin(Math.PI * t) ** 0.5 || 0;
      rest.getTangent(t, T); up.getTangent(t, S); T.lerp(S, k).normalize(); Nn.crossVectors(Z, T).normalize(); S.crossVectors(T, Nn); const c = b * Math.PI * 2, e = m === pad ? Math.sin(Math.PI * Math.min(0.94, Math.max(0.06, a))) ** 0.3 : 1;
      return [A.x + Nn.x * Math.cos(c) * wide * e + S.x * Math.sin(c) * thick * e, A.y + Nn.y * Math.cos(c) * wide * e + S.y * Math.sin(c) * thick * e, A.z + Nn.z * Math.cos(c) * wide * e + S.z * Math.sin(c) * thick * e]; });
    ribbon(long, 0, 1, 0.022, 0.007); ribbon(pad, 0.38, 0.62, 0.036, 0.013);
  };
  return g;
}

// ---- the things ----
export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  const blue = mat.lacquer(0x1f5fa8); blue.roughness = 0.55; blue.clearcoat = 0.3;
  for (const z of [-0.033, 0.033]) g.add(solid(u, blue, 'cover', rbox(0.23, 0.29, 0.012, 0.006).translate(0, 0, z)));
  g.add(solid(u, blue, 'spine', rbox(0.03, 0.29, 0.078, 0.014).translate(-0.108, 0, 0)));
  g.add(still(u, [[rbox(0.215, 0.27, 0.052, 0.004).translate(0.002, 0, 0), 0xf3ead2], [rbox(0.216, 0.003, 0.053, 0.001).translate(0.002, 0.06, 0), 0xd6c8a8], [rbox(0.216, 0.003, 0.053, 0.001).translate(0.002, -0.05, 0), 0xd6c8a8], [rbox(0.022, 0.09, 0.004, 0.001).translate(0.04, -0.17, 0), 0xc23b30], [rbox(0.13, 0.009, 0.003, 0.001).translate(0.012, 0.09, 0.04), 0xd9a945], [rbox(0.13, 0.009, 0.003, 0.001).translate(0.012, -0.09, 0.04), 0xd9a945]], 'pages'));
  return joined(g);
}
export function lunch(u) {
  const g = new THREE.Group(); g.name = 'lunch';
  const map = tex(64, (a, b, x, y) => { const dx = (x % 16) - 8, dy = ((y + (Math.floor(x / 16) % 2) * 8) % 16) - 8; return dx * dx + dy * dy < 12 ? [246, 238, 222] : [190, 52, 44]; }, 3, 2);
  const cloth = new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.15, roughness: 0.9 });
  g.add(solid(u, cloth, 'wrapped-box', pillow(0.27, 0.14, 0.14, 0.3)));
  for (const s of [-1, 1]) g.add(solid(u, cloth, 'knot-ear', pillow(0.11, 0.048, 0.04, 0.8).rotateZ(s * 0.5).translate(s * 0.058, 0.105, 0.01)));
  g.add(solid(u, cloth, 'knot', pillow(0.06, 0.05, 0.06, 0.9).translate(0, 0.082, 0.01)));
  return joined(g);
}
export function apple(u) {
  const g = new THREE.Group(); g.name = 'apple';
  g.add(solid(u, mat.lacquer(0xb81f1c), 'apple-skin', lathe([[0, -0.05], [0.024, -0.062], [0.052, -0.045], [0.066, -0.005], [0.062, 0.034], [0.042, 0.055], [0.017, 0.053], [0, 0.04]])));
  g.add(still(u, [[tube([[0, 0.04, 0], [0.004, 0.07, 0], [0.018, 0.092, 0]], 0.006), 0x5a3a1c], [pillow(0.055, 0.012, 0.03, 0.9).rotateZ(0.35).translate(0.036, 0.072, 0), 0x4f8a2a]], 'stalk'));
  return g;
}
export function umbrella(u) {                       // origin at the tip, standing up
  const g = new THREE.Group(); g.name = 'umbrella';
  const green = mat.lacquer(0x2e5c4a); green.roughness = 0.6; green.clearcoat = 0.2;
  const canopy = lathe([[0.008, 0.06], [0.03, 0.12], [0.05, 0.24], [0.052, 0.36], [0.038, 0.42], [0.012, 0.47]], 1, 32), p = canopy.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.16 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
  canopy.computeVertexNormals();
  g.add(solid(u, green, 'canopy', canopy));
  g.add(solid(u, green, 'band', G.cyl(0.056, 0.056, 0.03, 0, 0.33, 0, 0, 0, 0, 24)));
  g.add(solid(u, mat.wood(u, 0x8a5a2c, { along: 'y' }), 'crook', tube([[0, 0.45, 0], [0, 0.56, 0], [0.012, 0.615, 0], [0.055, 0.63, 0], [0.085, 0.595, 0], [0.085, 0.56, 0]], 0.016)));
  g.add(solid(u, mat.metal(0xd9a945), 'tip', G.cyl(0.008, 0.005, 0.07, 0, 0.035, 0)));
  return joined(g);
}

export function bench(u, top) {                    // seat top at y = top, x 0.18..1.46 (plan u from the group's origin)
  const g = new THREE.Group(); g.name = 'bench';
  const wood = mat.wood(u, 0x9a6a3c), dark = mat.wood(u, 0x6a4426, { along: 'y' });
  for (let i = 0; i < 4; i++) g.add(solid(u, wood, 'slat', rbox(1.3, 0.045, 0.125, 0.014).translate(0.83, top - 0.022, -0.21 + i * 0.138)));
  g.add(solid(u, wood, 'apron', rbox(1.2, 0.05, 0.03, 0.01).translate(0.83, top - 0.068, 0.2)));
  for (const x of [0.28, 1.38]) for (const z of [-0.2, 0.2]) g.add(solid(u, dark, 'leg', rbox(0.07, top - 0.03 + 0.06, 0.06, 0.018).translate(x, (top - 0.03) / 2 - 0.03, z)));
  return joined(g);
}

export function windowWall(u) {
  const g = new THREE.Group(); g.name = 'window';
  const wall = mat.plaster(u, 0x8fa294), paint = mat.china(0xf1ead9), Z = -0.42;
  const box = (m, name, w, h, x, y, z = Z, d = 0.05) => g.add(solid(u, m, name, rbox(w, h, d, 0.012).translate(x, y, z)));
  // wall around the opening x 0.55..1.25, y 0.38..1.1
  box(wall, 'wall-l', 0.2, 1.34, 0.46, 0.55); box(wall, 'wall-r', 0.25, 1.34, 1.385, 0.55); box(wall, 'wall-b', 0.72, 0.5, 0.905, 0.13); box(wall, 'wall-t', 0.72, 0.13, 0.905, 1.155);
  const map = tex(64, (a, b) => { const hill = b < 0.2 + 0.09 * Math.sin(a * 7) + 0.05 * Math.sin(a * 17); return hill ? [150, 176, 126] : [lerp(255, 172, b), lerp(236, 206, b), lerp(196, 232, b)]; });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.72 * u, 0.74 * u).translate(0.905 * u, 0.73 * u, (Z - 0.02) * u), new THREE.MeshBasicMaterial({ map })); pane.name = 'view'; g.add(pane);
  for (const [w, h, x, y] of [[0.76, 0.05, 0.905, 1.09], [0.8, 0.055, 0.905, 0.37], [0.045, 0.74, 0.545, 0.73], [0.045, 0.74, 1.265, 0.73], [0.022, 0.72, 0.905, 0.73], [0.72, 0.022, 0.905, 0.79]]) box(paint, 'frame', w, h, x, y, Z + 0.035, 0.035);
  return joined(g);
}
