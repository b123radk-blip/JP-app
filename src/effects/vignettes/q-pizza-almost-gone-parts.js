// Props of q-pizza-almost-gone: a ten-slice pizza, the floury cutting board under it, the dark table and the lamp.
import * as THREE from 'three';
import { rand } from './timeline.js';
export const R = 0.43, SLICE = Math.PI / 5;
const C = (h) => new THREE.Color(h), mix = (a, b, k) => a.clone().lerp(C(b), Math.min(1, Math.max(0, k)));
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const polar = (r, a, y) => [Math.cos(a) * r, y, -Math.sin(a) * r];

// a mesh builder with vertex colours: grids (fn(i, j) -> [point, colour]) and ready geometries
export function builder() {
  const pos = [], col = [], idx = [];
  const api = {
    grid(nu, nv, fn) { const o = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, c] = fn(i / nu, j / nv); pos.push(...p); col.push(c.r, c.g, c.b); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, d = a + nu + 1; idx.push(a, b, d, b, d + 1, d); } return api; },
    add(geo, colour) { const o = pos.length / 3, p = geo.attributes.position, c = C(colour); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      if (geo.index) for (const i of geo.index.array) idx.push(o + i); else for (let i = 0; i < p.count; i++) idx.push(o + i); return api; },
    mesh(u, material, name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((x) => x * u), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, material); m.name = name; return m; }
  };
  return api;
}
const food = (rough = 0.55) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, side: THREE.DoubleSide, transparent: true });

function cheese(x, z, r) {                                   // height and colour of the top at a point
  const n = noise(x * 26, z * 26), m = noise(x * 55 + 9, z * 55), blob = noise(x * 13 + 4, z * 13 + 7);
  let c = mix(C(0xf7e3a6), 0xfff6d8, n * 1.3 - 0.3);
  if (blob < 0.36) c = mix(C(0xc22a14), 0xe0491f, m);                        // sauce between the cheese
  else if (blob < 0.43) c = mix(C(0xe57a35), 0xf7dc98, (blob - 0.36) / 0.07);
  const brown = noise(x * 31 + 2, z * 31 + 5);
  if (brown > 0.64 && blob >= 0.4) c = mix(c, 0xb5651d, (brown - 0.64) * 6); if (brown > 0.78 && blob >= 0.4) c = mix(c, 0x6e3310, (brown - 0.78) * 7);
  if (r > R - 0.085) c = mix(c, 0xb62612, (r - (R - 0.085)) / 0.025);
  return [0.026 + (blob - 0.36) * 0.018 + n * 0.006, c];
}

export function slice(u, i) {
  const mid = -Math.PI / 2 + i * SLICE, a0 = mid - SLICE / 2 + 0.008, a1 = mid + SLICE / 2 - 0.008, b = builder(), rIn = R - 0.04;
  b.grid(14, 24, (s, t) => { const a = a0 + (a1 - a0) * s, r = Math.max(0.004, rIn * t), [x, , z] = polar(r, a, 0), [h, c] = cheese(x, z, r); return [[x, h, z], c]; });
  for (const a of [a0, a1]) b.grid(20, 3, (s, t) => { const r = Math.max(0.004, rIn * s), [x, , z] = polar(r, a, 0), [h] = cheese(x, z, r); return [[x, h * t, z], C(t > 0.8 ? 0xf2d488 : t > 0.45 ? 0xb23a1c : 0xd9a35c)]; });
  const crust = (s, v) => { const a = a0 + (a1 - a0) * s, th = v * Math.PI * 2, rr = 0.036 * (0.86 + 0.3 * noise(a * 17, 3)) + 0.004 * noise(a * 60, th * 4);
    const p = polar(R - 0.03 + Math.cos(th) * rr, a, 0.028 + Math.sin(th) * rr * 0.85); if (p[1] < 0.001) p[1] = 0.001;
    const n = noise(a * 34, th * 3.2), m = noise(a * 70 + 3, th * 6); let c = mix(C(0xd9963f), 0xf0bd6a, m * 1.4 - 0.2); if (n > 0.56) c = mix(c, 0x9a5418, (n - 0.56) * 5); if (n > 0.73) c = mix(c, 0x3f1e0a, (n - 0.73) * 7); return [p, c]; };
  b.grid(18, 16, crust);
  for (const s of [0, 1]) b.grid(16, 1, (v, t) => { const [p] = crust(s, v), c = polar(R - 0.03, a0 + (a1 - a0) * s, 0.028); return [t ? p : c, C(t ? 0xd9963f : 0xf4dcaa)]; });
  // olives: two or three rings, and basil
  const spot = (k, lo, hi) => { const r = lo + (hi - lo) * rand(i, k), a = mid + (rand(i, k + 1) - 0.5) * SLICE * 0.55; return [r, a, polar(r, a, 0)]; };
  for (let k = 0; k < (i ? 2 : 3); k++) { const [, , [x, , z]] = spot(k * 3 + 2, 0.12 + k * 0.08, 0.2 + k * 0.08);
    b.add(new THREE.TorusGeometry(0.017, 0.009, 8, 16).rotateX(-Math.PI / 2).translate(x, 0.035, z), k % 2 ? 0x2a1a22 : 0x1d1c14); }
  if (i === 0 || i % 2) { const [, , [x, , z]] = i ? spot(20, 0.24, 0.3) : [0, 0, polar(0.245, mid, 0)], turn = i ? rand(i, 30) * 6 : 2.3, len = i ? 0.085 : 0.11;
    b.grid(10, 6, (s, t) => { const w = (t - 0.5) * len * 0.62 * Math.pow(Math.sin(Math.PI * Math.min(0.96, s * 0.93 + 0.04)), 0.8), l = (s - 0.5) * len, y = 0.043 + Math.abs(t - 0.5) * 0.02 + 0.008 * (s - 0.5) * (s - 0.5) * 4;
      return [[x + l * Math.cos(turn) - w * Math.sin(turn), y, z + l * Math.sin(turn) + w * Math.cos(turn)], C(Math.abs(t - 0.5) < 0.05 ? 0x8fbf4a : t > 0.5 ? 0x2f7a1e : 0x3d8f26)]; }); }
  return b.mesh(u, food(0.45), `slice-${i}`);
}

export function board(u) {
  const b = builder(), BR = 0.5;
  b.grid(120, 60, (s, t) => { const a = s * Math.PI * 2, r = Math.max(0.002, BR * t), x = Math.cos(a) * r, z = -Math.sin(a) * r;
    let c = mix(C(0xc48c52), 0xa66c38, noise(x * 7, z * 60) * 1.5 - 0.25); c = mix(c, 0xdcae74, noise(x * 3 + 8, z * 24) - 0.45);
    const flour = noise(x * 9 + 3, z * 9) * noise(x * 40, z * 40); if (flour > 0.25) c = mix(c, 0xf4e8d2, (flour - 0.25) * 2.2);
    const ringAt = Math.abs(r - (R - 0.055)); if (ringAt < 0.035 && noise(x * 30 + 1, z * 30) > 0.42) c = mix(c, 0x9c2a12, (1 - ringAt / 0.035) * 0.75);
    if (r < R - 0.08 && noise(x * 17 + 11, z * 17) > 0.7) c = mix(c, 0xb0461c, (noise(x * 17 + 11, z * 17) - 0.7) * 2.6);
    const k = ((a + Math.PI / 2 - SLICE / 2) % SLICE + SLICE) % SLICE, off = Math.min(k, SLICE - k) * r; if (off < 0.006 && r < R + 0.035) c = mix(c, 0x5e3616, 0.85);
    return [[x, 0, z], c]; });
  b.grid(120, 6, (s, t) => { const a = s * Math.PI * 2, th = t * Math.PI, r = BR + Math.sin(th) * 0.022; return [polar(r, a, -0.028 + Math.cos(th) * 0.028), mix(C(0x8a5428), 0xc08a50, noise(a * 30, t * 3) - 0.2)]; });
  for (let i = 0; i < 90; i++) { const a = rand(i, 41) * 7, r = Math.sqrt(rand(i, 42)) * 0.46, s = 0.004 + rand(i, 43) * 0.009;
    b.add(new THREE.IcosahedronGeometry(s, 1).scale(1.3, 0.6, 1).rotateY(a * 3).translate(...polar(r, a, s * 0.3)), [0xe0a455, 0xb8722c, 0xf3d9a0, 0xa9371a][i % 4]); }
  const m = b.mesh(u, food(0.75), 'board'); m.material.transparent = false; return m;
}

export function table(u) {
  const b = builder(), W = 0.6, D = 0.54;
  const sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.18);
  b.grid(90, 20, (s, t) => { const a = s * Math.PI * 2, x = sq(Math.cos(a)) * W * t, z = sq(Math.sin(a)) * D * t; let c = mix(C(0x2a170e), 0x45281a, noise(x * 5, z * 55)); if (Math.abs((z * 6 + 9) % 1) < 0.03) c = C(0x140a06); return [[x, -0.062, z], c]; });
  b.grid(90, 3, (s, t) => { const a = s * Math.PI * 2, k = 1 - 0.02 * t * t; return [[sq(Math.cos(a)) * W * k, -0.062 - t * 0.05, sq(Math.sin(a)) * D * k], C(t < 0.3 ? 0x5a3822 : 0x1c100a)]; });
  const m = b.mesh(u, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }), 'table'); return m;
}

export function lamp(u) {
  const b = builder(), lathe = (pts, c) => b.add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), c);
  lathe([[0.001, 0.11], [0.03, 0.108], [0.055, 0.085], [0.11, 0.055], [0.155, 0.004], [0.162, -0.004], [0.15, -0.004]], 0x23493c);
  lathe([[0.148, -0.002], [0.1, 0.045], [0.04, 0.07], [0.001, 0.075]], 0xffe2b0);
  b.add(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 10).translate(0, 0.18, 0), 0x17120e);
  b.add(new THREE.SphereGeometry(0.035, 20, 12).translate(0, 0.012, 0), 0xfff0cc);
  return b.mesh(u, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: 0x2a1a0a, side: THREE.DoubleSide }), 'lamp');
}
