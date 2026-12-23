// Props of 角: a model of an old quarter on its board. Block coordinates: p runs from the corner tip along the left face
// (back left), q along the right face (back right); the tip (0, 0) points at the viewer. All lengths in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const S = Math.SQRT1_2;
export const W = (p, q) => [(q - p) * S, -(p + q) * S];                      // block -> board [x, z]
export const YAW = { right: Math.PI / 4, left: -Math.PI / 4, tip: 0 };      // a thing facing out of that wall
export const PAVE = 0.095, ROAD = 0.23, LANE = 0.255, H = 0.46, SIDE = 0.34, CR = 0.075;

// a path that runs parallel to the two faces at distance d, turning the corner with radius R (from the far right to the far left)
export function path(d, R, far) {
  const c = R - d, a = far - c, arc = R * Math.PI / 2, len = 2 * a + arc;
  const at = (s) => {
    let p, q, np, nq;
    if (s < a) { p = -d; q = far - s; np = -1; nq = 0; }
    else if (s < a + arc) { const t = (s - a) / R; np = -Math.cos(t); nq = -Math.sin(t); p = c + R * np; q = c + R * nq; }
    else { q = -d; p = c + (s - a - arc); np = 0; nq = -1; }
    const [x, z] = W(p, q), [nx, nz] = W(np, nq);
    return { x, z, nx, nz };
  };
  return { at, len, a, arc };
}
// the ground: painted by where each point is (pavements, two streets with their lines and crossings, long afternoon shade)
export function ground(u) {
  const s = new THREE.Shape(), X = 0.6, Z0 = -0.6, Z1 = 0.45, r = 0.09;       // in shape space y = -z
  s.moveTo(-X + r, -Z1); s.lineTo(X - r, -Z1); s.quadraticCurveTo(X, -Z1, X, -Z1 + r); s.lineTo(X, -Z0 - r); s.quadraticCurveTo(X, -Z0, X - r, -Z0);
  s.lineTo(-X + r, -Z0); s.quadraticCurveTo(-X, -Z0, -X, -Z0 - r); s.lineTo(-X, -Z1 + r); s.quadraticCurveTo(-X, -Z1, -X + r, -Z1);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, -0.058, 0).scale(u, u, u);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uK = { value: 1 / u };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position * uK;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vK;
      float band(float a, float lo, float hi) { float w = fwidth(a) + 1e-4; return smoothstep(lo - w, lo + w, a) - smoothstep(hi - w, hi + w, a); }`).replace('#include <color_fragment>', `#include <color_fragment>
      float p = -(vK.x + vK.z) * 0.7071, q = (vK.x - vK.z) * 0.7071, PV = ${PAVE.toFixed(3)}, RD = ${(PAVE + ROAD).toFixed(3)}, MID = ${(PAVE + ROAD / 2).toFixed(3)};
      vec3 col = vec3(0.56, 0.42, 0.29);
      vec2 tile = abs(fract(vec2(p, q) / 0.035) - 0.5); col *= 1.0 - 0.13 * step(0.455, max(tile.x, tile.y));
      float onA = band(p, -RD, -PV) * step(-RD, q), onB = band(q, -RD, -PV) * step(-RD, p), road = max(onA, onB);
      vec3 asphalt = vec3(0.075, 0.072, 0.082);
      float kerb = max(band(p, -PV, -PV + 0.012) * step(-PV, q), band(q, -PV, -PV + 0.012) * step(-PV, p));
      kerb = max(kerb, max(band(p, -RD - 0.012, -RD) * step(-RD, q), band(q, -RD - 0.012, -RD) * step(-RD, p)));
      float outer = max(step(p, -RD - 0.075), step(q, -RD - 0.075));
      vec3 grass = vec3(0.17, 0.23, 0.065) * (0.9 + 0.2 * fract(sin(dot(floor(vec2(p, q) / 0.012), vec2(12.9, 78.2))) * 43758.5));
      col = mix(col, grass, outer); col = mix(col, vec3(0.82, 0.72, 0.56), kerb); col = mix(col, asphalt, road);
      float dashA = band(p, -MID - 0.005, -MID + 0.005) * step(0.5, fract(q / 0.09)) * step(0.16, q);
      float dashB = band(q, -MID - 0.005, -MID + 0.005) * step(0.5, fract(p / 0.09)) * step(0.16, p);
      float zebA = onA * band(q, 0.03, 0.14) * step(0.5, fract((p + PV) / 0.046));
      float zebB = onB * band(p, 0.03, 0.14) * step(0.5, fract((q + PV) / 0.046));
      col = mix(col, vec3(0.88, 0.84, 0.74), clamp(dashA + dashB + zebA + zebB, 0.0, 1.0) * 0.92);
      col *= 1.0 - 0.34 * smoothstep(0.02, -0.02, abs(p - 0.2) - 0.3) * smoothstep(0.02, -0.02, abs(q + 0.02) - 0.09) * step(0.0, p);
      diffuseColor.rgb = vK.y > -0.004 ? col : vec3(0.2, 0.09, 0.04);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.2;');
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'ground'; return mesh;
}
const foot = (size, d = 0) => {   // the corner building's plan, grown by d
  const s = new THREE.Shape(), P = (p, q) => { const [x, z] = W(p, q); return [x, -z]; };
  s.moveTo(...P(size, size)); s.lineTo(...P(-d, size)); s.lineTo(...P(-d, CR));
  for (let i = 1; i <= 14; i++) { const t = i / 14 * Math.PI / 2; s.lineTo(...P(CR - (CR + d) * Math.cos(t), CR - (CR + d) * Math.sin(t))); }
  s.lineTo(...P(size, -d)); s.closePath(); return s;
};
const storey = (size, d, y, h, b = 0.004) => new THREE.ExtrudeGeometry(foot(size, d), { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, y + b, 0);
// windows: on both faces and on the rounded tip
const bays = () => {
  const list = [{ x: 0, z: -(CR - CR) - CR * (Math.SQRT2 - 1) + 0, yaw: 0, tip: true }];
  list[0].z = W(CR - CR * S, CR - CR * S)[1];
  for (const d of [0.125, 0.205, 0.285]) { const [x, z] = W(0, d), [x2, z2] = W(d, 0); list.push({ x, z, yaw: YAW.right }, { x: x2, z: z2, yaw: YAW.left }); }
  return list;
};
const place = (g, b, y, out) => g.rotateY(b.yaw).translate(b.x + Math.sin(b.yaw) * out, y, b.z + Math.cos(b.yaw) * out);
const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2 - w / 2); s.absarc(0, h / 2 - w / 2, w / 2, 0, Math.PI); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 10 }); };

export function building(u) {
  const walls = [[storey(SIDE, 0, 0, 0.155), 0x7a3320], [storey(SIDE, 0, 0.155, H - 0.155), 0xf0c590], [storey(SIDE, 0.012, 0.155, 0.022), 0xfaeed6], [storey(SIDE, 0.008, 0.305, 0.012), 0xfaeed6],
    [storey(SIDE, 0.022, H, 0.03, 0.007), 0xfaeed6], [storey(SIDE, -0.012, H + 0.03, 0.035, 0.012), 0x4d5a70]];
  const up = [], shop = [];
  for (const b of bays()) for (const y of [0.24, 0.385]) {
    walls.push([place(arch(0.052, 0.098), b, y, -0.001), 0xfaeed6], [place(rbox(0.066, 0.01, 0.022, 0.003), b, y - 0.053, 0.006), 0xfaeed6]);
    walls.push([place(rbox(0.004, 0.086, 0.004, 0.001), b, y - 0.002, 0.009), 0xfaeed6], [place(rbox(0.04, 0.004, 0.004, 0.001), b, y + 0.008, 0.009), 0xfaeed6]);
    up.push(place(arch(0.04, 0.086), b, y, 0.001));
  }
  for (const b of bays()) { const w = b.tip ? 0.05 : 0.066;
    walls.push([place(rbox(w + 0.012, 0.11, 0.006, 0.002), b, 0.064, 0.001), 0x2a1712], [place(rbox(0.004, 0.096, 0.004, 0.001), b, 0.064, 0.009), 0x2a1712]);
    shop.push(place(rbox(w, 0.096, 0.006, 0.002), b, 0.064, 0.004));
  }
  for (const [p, q] of [[0.2, 0.1], [0.1, 0.24]]) { const [x, z] = W(p, q); walls.push([rbox(0.04, 0.07, 0.04, 0.006).translate(x, H + 0.085, z), 0x9a4a30], [rbox(0.05, 0.012, 0.05, 0.003).translate(x, H + 0.122, z), 0xfaeed6]); }
  const glow = (geos, name) => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0x223040 }); for (const geo of geos) g.add(new THREE.Mesh(geo, m)); const one = new THREE.Mesh(mergeFlat(geos).scale(u, u, u), m); one.name = name; return one; };
  return { walls: still(u, walls, 'corner-house', { glow: 0.24 }), up: glow(up, 'upper-windows'), shop: glow(shop, 'shop-windows') };
}
function mergeFlat(geos) {
  const pos = [];
  for (const g of geos) { const n = g.index ? g.toNonIndexed() : g; pos.push(...n.attributes.position.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.computeBoundingSphere(); return out;
}
// the striped awning, wrapping both faces round the tip, with its hanging scallops
export function awning(u) {
  const P = path(0, CR, 0.315), pos = [], col = [], N = 220, a = new THREE.Color(0x14785a), b = new THREE.Color(0xfff0d2);
  const pt = (s, out, y) => { const o = P.at(s); return [o.x + o.nx * out, y, o.z + o.nz * out]; };
  const quad = (p0, p1, p2, p3, c) => { for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
  for (let i = 0; i < N; i++) {
    const s0 = i / N * P.len, s1 = (i + 1) / N * P.len, c = Math.floor((s0 + s1) / 2 / 0.033) % 2 ? b : a, mid = (((s0 + s1) / 2) % 0.033) / 0.033;
    quad(pt(s0, 0.004, 0.172), pt(s1, 0.004, 0.172), pt(s1, 0.04, 0.155), pt(s0, 0.04, 0.155), c);
    quad(pt(s0, 0.04, 0.155), pt(s1, 0.04, 0.155), pt(s1, 0.066, 0.128), pt(s0, 0.066, 0.128), c);
    const dip = 0.012 * Math.sin(Math.PI * mid);
    quad(pt(s0, 0.066, 0.128), pt(s1, 0.066, 0.128), pt(s1, 0.067, 0.112 - dip), pt(s0, 0.067, 0.112 - dip), c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x20140c })); m.name = 'awning';
  const lamps = [], L = P.len; for (let i = 0; i < 9; i++) lamps.push(new THREE.SphereGeometry(0.0085, 10, 8).translate(...pt(L / 2 + (i - 4) * 0.066, 0.052, 0.112)));
  const bulbs = new THREE.Mesh(mergeFlat(lamps).scale(u, u, u), new THREE.MeshBasicMaterial({ color: 0x6a5a48 })); bulbs.name = 'awning-lamps';
  return { cloth: m, bulbs };
}
// the lower houses of the quarter, trees, tables with chairs, the lamp post
export function quarter(u) {
  const list = [];
  const house = (p, q, w, d, h, wall, roof, yaw) => {
    const [x, z] = W(p, q), put = (g, y, c) => list.push([g.rotateY(yaw).translate(x, y, z), c]);
    put(rbox(w, h, d, 0.008), h / 2, wall);
    const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.012, 0); s.lineTo(w / 2 + 0.012, 0); s.lineTo(0, 0.065); s.closePath();
    put(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005 }).translate(0, 0, -d / 2), h, roof);
    for (const i of [-1, 1]) for (let y = 0.06; y < h - 0.02; y += 0.09) { put(rbox(0.032, 0.048, 0.004, 0.001).translate(i * w * 0.22, 0, d / 2 + 0.001), y, 0x3a4658); put(rbox(0.004, 0.048, 0.032, 0.001).translate(w / 2 + 0.001, 0, i * d * 0.22), y, 0x3a4658); }
  };
  house(0.425, 0.085, 0.13, 0.14, 0.29, 0xe08a5c, 0x7a3a30, -Math.PI / 4); house(0.085, 0.425, 0.14, 0.13, 0.32, 0x9fb0a0, 0x4d5a70, Math.PI / 4);
  house(0.45, 0.27, 0.15, 0.14, 0.22, 0xf2d9a8, 0x9a4a30, -Math.PI / 4); house(0.27, 0.45, 0.14, 0.15, 0.24, 0xc77460, 0x5a4048, Math.PI / 4);
  for (const [p, q, k] of [[-0.39, 0.02, 0.85], [0.02, -0.39, 0.85], [-0.4, 0.3, 1], [0.3, -0.4, 1], [0.5, 0.5, 1.2], [-0.39, -0.14, 0.7], [-0.14, -0.39, 0.7]]) {
    const [x, z] = W(p, q);
    list.push([G.cyl(0.007, 0.01, 0.07 * k, x, 0.035 * k, z), 0x5a3a24]);
    for (const [dx, dy, dz, r, c] of [[0, 0.1, 0, 0.045, 0x5f7d32], [0.028, 0.08, 0.01, 0.032, 0x6f8c38], [-0.026, 0.085, 0.012, 0.033, 0x4f6e2c], [0.004, 0.135, 0.004, 0.028, 0x86a044]]) list.push([new THREE.SphereGeometry(r * k, 14, 10).translate(x + dx * k, dy * k, z + dz * k), c]);
  }
  for (let i = 0; i < 44; i++) { const k = 0.41 + (i % 4) * 0.022, o = -0.1 + Math.floor(i / 4) * 0.026, [x, z] = W(i % 8 < 4 ? -k : o, i % 8 < 4 ? o : -k); if (Math.abs(x) < 0.55 && z < 0.4) list.push([new THREE.SphereGeometry(0.009, 8, 6).translate(x, 0.008, z), [0xe8506a, 0xf6c945, 0xfaf2e2, 0xc8407a][(i * 5) % 4]]); }
  for (const [p, q] of [[-0.028, 0.095], [0.095, -0.028]]) {
    const [x, z] = W(p, q);
    list.push([G.cyl(0.027, 0.027, 0.006, x, 0.045, z), 0xfaf2e2], [G.cyl(0.004, 0.004, 0.045, x, 0.022, z), 0x26242a], [G.cyl(0.015, 0.018, 0.004, x, 0.003, z), 0x26242a]);
    for (const k of [-0.043, 0.043]) { const [cx, cz] = W(p + (p < q ? 0 : k), q + (p < q ? k : 0)); list.push([G.cyl(0.015, 0.015, 0.006, cx, 0.028, cz), 0x14785a], [G.cyl(0.003, 0.004, 0.028, cx, 0.014, cz), 0x26242a], [pillow(0.008, 0.036, 0.024, 0.5).translate(cx + (cx - x) * 0.3, 0.048, cz + (cz - z) * 0.3), 0x14785a]); }
  }
  const [lx, lz] = W(0.045, -0.092);
  list.push([G.cyl(0.006, 0.01, 0.24, lx, 0.12, lz), 0x1e2630], [G.cyl(0.015, 0.019, 0.02, lx, 0.012, lz), 0x1e2630], [G.cyl(0.024, 0.008, 0.02, lx, 0.285, lz), 0x1e2630], [G.sphere(0.006, lx, 0.3, lz), 0x1e2630]);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.02 * u, 14, 12), new THREE.MeshBasicMaterial({ color: 0x8a7a60 })); lamp.name = 'lamp-glass'; lamp.position.set(lx * u, 0.26 * u, lz * u);
  return { still: still(u, list, 'quarter', { glow: 0.22 }), lamp };
}
// a small rounded car pointing along +x (its right side is +z), wheels on y = 0
export function carParts(colour) {
  const prof = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const c of pts.slice(1)) c.length === 4 ? s.quadraticCurveTo(...c) : s.lineTo(...c); return s; };
  const ex = (s, w, b) => new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -w / 2 + b);
  const list = [[ex(prof([[-0.105, 0.028], [0.1, 0.028], [0.115, 0.04, 0.11, 0.058], [0.105, 0.072, 0.05, 0.076], [-0.09, 0.078], [-0.113, 0.072, -0.11, 0.05]]), 0.11, 0.01), colour],
    [ex(prof([[-0.082, 0.074], [0.042, 0.074], [0.012, 0.118], [0.0, 0.126, -0.03, 0.126], [-0.072, 0.122, -0.078, 0.11]]), 0.096, 0.008), colour],
    [ex(prof([[-0.07, 0.082], [0.028, 0.082], [0.004, 0.114], [-0.062, 0.114]]), 0.1005, 0.001), 0x22354a],
    [rbox(0.006, 0.033, 0.103, 0.001).translate(-0.024, 0.098, 0), colour]];
  const wind = rbox(0.004, 0.046, 0.082, 0.001).rotateZ(0.6).translate(0.035, 0.1, 0); list.push([wind, 0x39506a]);
  for (const z of [-0.035, 0.035]) list.push([G.sphere(0.011, 0.112, 0.055, z, 0.5, 1, 1), 0xfff0b0], [rbox(0.006, 0.012, 0.022, 0.002).translate(-0.114, 0.06, z), 0x7a1010]);
  return list;
}
export const wheels = (x) => [-0.054, 0.054].flatMap((z) => [[G.cyl(0.028, 0.028, 0.022, x, 0.028, z, Math.PI / 2, 0, 0, 20), 0x18161a], [G.cyl(0.014, 0.014, 0.025, x, 0.028, z, Math.PI / 2, 0, 0, 14), 0xd8d8d4], [rbox(0.004, 0.022, 0.027, 0.001).translate(x, 0.028, z), 0x8a8a90]]);
export function parked(u) {
  const list = [];
  for (const [p, q, yaw, c] of [[-0.135, 0.44, Math.PI / 4 + Math.PI, 0x2f6a9a], [0.3, -0.135, -Math.PI / 4 + Math.PI, 0xe8e0cc], [0.49, -0.135, -Math.PI / 4 + Math.PI, 0xd99a2b]]) {
    const [x, z] = W(p, q);
    for (const [g, col] of [...carParts(c), ...wheels(-0.065), ...wheels(0.065)]) list.push([g.scale(0.85, 0.85, 0.85).rotateY(yaw).translate(x, 0, z), col]);
  }
  return still(u, list, 'parked-cars', { glow: 0.2, roughness: 0.45 });
}
