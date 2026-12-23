// The little hat shop shared by この その あの どの: panelled wall, lamps, counter, hats, the two grown-ups.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, pillow, ball, lathe, tube, sheet } from './toy-people-kit.js';
import { AGES, DEPTH, profile, radiusAt } from './toy-people-body.js';
import { glow, mat, rbox, solid } from './scene-kit.js';

export const GREEN = 0x1e4a3a, BRASS = 0xc09a48, WOOD = 0x5c2c18;

// the back wall from x0 to x1 (plan u, from the word's edge) at depth z, with raised panels, a cornice and a plank floor
export function shop(u, L, { x0 = 0.34, x1 = 1.48, h = 1.14, z = -0.44, wall = GREEN, floor = true, panels = 3 } = {}) {
  const g = new THREE.Group(); g.name = 'shop';
  const w = x1 - x0, at = L((x0 + x1) / 2, 0, z); 
  const back = solid(u, mat.plaster(u, wall), 'wall', rbox(w, h, 0.02, 0.008).translate(0, h / 2, 0)); back.position.copy(at); g.add(back);
  const hi = new THREE.Color(wall).lerp(new THREE.Color(0x8fb89a), 0.16).getHex(), list = [];
  const frame = (cx, cy, fw, fh) => { for (const [a, b, c, d] of [[0, fh / 2, fw, 0.016], [0, -fh / 2, fw, 0.016], [-fw / 2, 0, 0.016, fh], [fw / 2, 0, 0.016, fh]]) list.push([rbox(c, d, 0.02, 0.007).translate(cx + a, cy + b, 0.018), hi]); };
  const pw = (w - 0.06) / panels;
  for (let i = 0; i < panels; i++) { const cx = -w / 2 + 0.03 + pw * (i + 0.5); frame(cx, 0.2, pw - 0.06, 0.24); frame(cx, 0.72, pw - 0.06, 0.62); }
  list.push([rbox(w, 0.028, 0.035, 0.01).translate(0, 0.37, 0.02), 0x3a1c10], [rbox(w + 0.02, 0.05, 0.05, 0.015).translate(0, h - 0.02, 0.02), 0x3a1c10], [rbox(w + 0.02, 0.012, 0.055, 0.004).translate(0, h - 0.055, 0.022), BRASS], [rbox(0.035, h, 0.04, 0.012).translate(-w / 2 + 0.01, h / 2, 0.015), 0x3a1c10]);
  const trim = still(u, list, 'wall-trim', { glow: 0.16 }); trim.position.copy(at); g.add(trim);
  if (floor) { const f = solid(u, mat.wood(u, 0x6a3c22), 'floor', rbox(1.28, 0.028, 0.8, 0.008).translate(0, -0.015, 0)); f.position.copy(L(0.82, 0, -0.06)); g.add(f); }
  return g;
}

// a polished counter; its top is at y = h
export function counter(u, L, x0, x1, { h = 0.35, z = -0.04, d = 0.17 } = {}) {
  const g = new THREE.Group(); g.name = 'counter'; const w = x1 - x0, at = L((x0 + x1) / 2, 0, z);
  const body = solid(u, mat.wood(u, WOOD), 'counter-body', rbox(w - 0.04, h - 0.03, d - 0.04, 0.012).translate(0, (h - 0.03) / 2, 0));
  const top = solid(u, mat.lacquer(0x6e2e18), 'counter-top', rbox(w, 0.035, d, 0.012).translate(0, h - 0.0175, 0));
  const n = Math.max(2, Math.round(w / 0.24)), pw = (w - 0.08) / n, list = [];
  for (let i = 0; i < n; i++) list.push([rbox(pw - 0.04, h - 0.13, 0.016, 0.007).translate(-w / 2 + 0.04 + pw * (i + 0.5), (h - 0.03) / 2, d / 2 - 0.02), 0x70381f]);
  list.push([rbox(w - 0.02, 0.014, 0.014, 0.006).translate(0, h - 0.048, d / 2 - 0.012), BRASS], [rbox(w - 0.03, 0.03, 0.02, 0.008).translate(0, 0.02, d / 2 - 0.018), 0x32160c]);
  const trim = still(u, list, 'counter-trim', { glow: 0.18 });
  for (const m of [body, top, trim]) { m.position.copy(at); g.add(m); }
  return g;
}

// a brass wall lamp with a warm shade; origin at the shade
export function lamp(u, { k = 0.55 } = {}) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[tube([[0, 0.035, 0], [0, 0.085, -0.02], [0, 0.06, -0.07], [0, 0, -0.08]], 0.007), BRASS], [ball(0.022, 0, 0, -0.08, 1, 1.5, 0.5), BRASS], [ball(0.012, 0, 0.04, 0), BRASS]], 'lamp-arm', { glow: 0.25, roughness: 0.35 }));
  const shade = still(u, [[lathe([[0.052, -0.032], [0.047, -0.008], [0.032, 0.022], [0.012, 0.035]], 1, 28), 0xffd28a], [ball(0.022, 0, -0.026, 0), 0xfff0c8]], 'lamp-shade', { glow: 0.85 }); shade.material.side = THREE.DoubleSide; g.add(shade);
  const gl = glow(u, { color: 0xffa850, w: 0.34, power: 2.2 }); gl.position.z = -0.02 * u; gl.set(k); g.add(gl);
  return g;
}

// hats, all sitting with the brim's underside at y = 0, crown up
function revolve(pts, fn) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), 56), p = g.attributes.position;
  if (fn) { for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), [a, b, c] = fn(x, y, z, Math.atan2(x, z), Math.hypot(x, z)); p.setXYZ(i, a, b, c); } g.computeVertexNormals(); }
  return g;
}
// crown radius c, brim radius b, crown height h
function body(c, b, h, { top = 0.55, curl = 0, ridge = 0, wave = 0, pinch = 0, waist = 0.93 } = {}) {
  const t = 0.012, pts = [[0, h - 0.016], [c * 0.78, h - 0.028], [c - 0.01, h * 0.5], [c - 0.008, 0]];
  const n = 10; for (let i = 0; i <= n; i++) { const r = c + (b - c) * i / n; pts.push([r, curl * (i / n) ** 3 + (ridge && i % 2 ? -ridge : 0)]); }
  pts.push([b + 0.006, curl + t * 0.5]);
  for (let i = n; i >= 0; i--) { const r = c + (b - c) * i / n; pts.push([r, curl * (i / n) ** 3 + t + (ridge && i % 2 ? ridge : 0)]); }
  for (let i = 1; i <= 6; i++) pts.push([c * (1 - (1 - waist) * i / 6) + (ridge && i % 2 ? ridge : 0), t + (h * (1 - top * 0.5) - t) * i / 6]);
  for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push([c * waist * Math.cos(a) ** top, h * (1 - top * 0.5) + h * top * 0.5 * Math.sin(a) ** 0.8]); }
  return revolve(pts, wave || pinch ? (x, y, z, a, r) => {
    let yy = y + wave * Math.max(0, (r - c) / (b - c)) * Math.sin(a * 3 + 0.6);
    if (pinch && y > h * 0.6) yy -= pinch * Math.exp(-((x / (c * 0.42)) ** 2)) * ((y - h * 0.6) / (h * 0.4));
    return [x * (pinch && z > 0 && y > h * 0.5 ? 1 - 0.2 * (y / h - 0.5) : 1), yy, z];
  } : null);
}
const band = (c, y, hh) => new THREE.CylinderGeometry(c * 0.99, c * 1.015, hh, 48, 1, true).translate(0, y, 0);
export function hat(u, kind, color, { glowK = 0.34 } = {}) {
  const g = new THREE.Group(); g.name = `hat-${kind}`; let main, extra = [];
  if (kind === 'straw') { main = body(0.112, 0.186, 0.142, { ridge: 0.0028, top: 0.6 }); extra = [[band(0.115, 0.034, 0.032), 0x2e2438], [pillow(0.035, 0.034, 0.02, 0.7).translate(0.085, 0.034, 0.082), 0x3e3050], [tube([[0.085, 0.03, 0.084], [0.105, 0.008, 0.096], [0.112, -0.028, 0.102]], 0.008), 0x2e2438], [tube([[0.088, 0.03, 0.084], [0.132, 0.012, 0.074], [0.148, -0.018, 0.076]], 0.008), 0x2e2438]]; }
  else if (kind === 'fedora') { main = body(0.098, 0.162, 0.122, { pinch: 0.03, curl: 0.008, top: 0.5, waist: 0.88 }); extra = [[band(0.099, 0.032, 0.03), 0x3a1418], [pillow(0.02, 0.042, 0.02, 0.6).translate(0.096, 0.032, 0.026), 0x2a0e12]]; }
  else if (kind === 'bowler') { main = body(0.062, 0.088, 0.1, { curl: 0.018, top: 1, waist: 1 }); extra = [[band(0.063, 0.024, 0.02), 0x1c3a26]]; }
  else if (kind === 'sun') { main = body(0.052, 0.098, 0.082, { wave: 0.012, top: 0.75 }); extra = [[band(0.053, 0.024, 0.02), 0x3a6ab0]]; }
  else if (kind === 'top') { main = body(0.055, 0.086, 0.13, { curl: 0.012, top: 0.14, waist: 1.04 }); extra = [[band(0.057, 0.028, 0.024), 0x7a2030]]; }
  else if (kind === 'beret') { main = revolve([[0, 0], [0.048, 0], [0.052, 0.02], [0.074, 0.028], [0.09, 0.046], [0.082, 0.066], [0.05, 0.082], [0, 0.088]]); extra = [[G.capsule(0.007, 0.022, 0.004, 0.096, 0), 0xa84a10], [band(0.05, 0.01, 0.022), 0xa84a10]]; }
  else if (kind === 'plume') { main = body(0.062, 0.1, 0.14, { curl: 0.014, top: 0.3, waist: 0.95 }); extra = [[band(0.063, 0.032, 0.028), BRASS], [ball(0.018, 0.04, 0.036, 0.055), 0xfff0c0]];
    for (let f = 0; f < 3; f++) { const P = [[0.04, 0.04, 0.05], [0.09 + f * 0.012, 0.15 + f * 0.02, 0.02], [0.08 + f * 0.04, 0.24 - f * 0.02, -0.01], [0.13 + f * 0.04, 0.24 - f * 0.07, -0.02]], curve = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), col = [0x46d0e8, 0x2a62d8, 0x8ae4f0][f];
      const vane = (side) => sheet(36, 8, (i, j) => {         // one smooth vane with notched barbs, both faces
        const q = curve.getPoint(i), d = curve.getTangent(i), k = side > 0 ? j : 1 - j, w = 0.052 * Math.sin(Math.PI * (0.06 + 0.9 * i)) ** 0.7 * (1 - 0.13 * ((i * 11) % 1)), o = (k - 0.5) * w;
        return [q.x - d.y * o, q.y + d.x * o, q.z + side * 0.002 - 0.012 * Math.abs(k - 0.5) + f * 0.004];
      });
      extra.push([vane(1), col], [vane(-1), col], [tube(P.map((p) => [p[0], p[1], p[2] + 0.006 + f * 0.004]), 0.0028), 0xe8fbff]); } }
  const m = new THREE.Mesh(main.scale(u, u, u), new THREE.MeshStandardMaterial({ color, roughness: kind === 'top' ? 0.35 : 0.8, emissive: color, emissiveIntensity: glowK, side: THREE.DoubleSide }));
  m.name = 'hat-body'; g.add(m);
  g.add(still(u, extra, 'hat-trim', { glow: glowK }));
  return g;
}

// a wooden head on a turned stand, its crown at y = 0.2
export const blockHead = (u) => still(u, [[lathe([[0.001, 0], [0.05, 0], [0.052, 0.012], [0.016, 0.03], [0.012, 0.075], [0.022, 0.09], [0.001, 0.094]]), 0x6a3a1c], [ball(0.05, 0, 0.14, 0, 0.92, 1.2, 0.96), 0xc08a54]], 'block-head', { glow: 0.2, roughness: 0.45 });

export function woman(u) {
  const t = toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'sweater', top: 0x84386a, bottom: 0x6c2c56, shoes: 0x2e1a24, trim: 0x9c4c80, skirt: true });
  const A = AGES.adult, P = profile(A), front = (y, o = 0.008) => radiusAt(P, y) * DEPTH + o, list = [];
  for (const y of [0.045, 0.095, 0.145]) list.push([ball(0.011, 0.012, y, front(y, 0.003), 1, 1, 0.6), BRASS]);
  for (const s of [-1, 1]) list.push([tube([[s * 0.04, 0.245, front(0.23, 0.0)], [s * 0.034, 0.215, front(0.21)], [s * 0.004, 0.17, front(0.17)]], 0.011), 0xa85a8c]);
  t.group.children[0].add(still(u, list, 'coat-trim', { glow: 0.3 }));
  return t;
}
export function keeper(u) {
  const t = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'sweater', top: 0xe6dcc8, bottom: 0x2e2c36, mustache: 0x8a8480, glasses: 0x6a5020 });
  const A = AGES.adult, P = profile(A);
  const vest = sheet(16, 48, (s, q) => {             // a waistcoat with a V opening
    const y = -0.01 + 0.245 * s, gap = 0.06 + 0.6 * Math.max(0, (y - 0.08) / 0.16), a = gap * 0.9 * (y > 0.08 ? 1 : 0.06) + q * (Math.PI * 2 - 2 * gap * 0.9 * (y > 0.08 ? 1 : 0.06)), r = radiusAt(P, y) + 0.0065;
    return [r * Math.sin(a), y, r * DEPTH * Math.cos(a)];
  }).scale(u, u, u);
  const vm = new THREE.Mesh(vest, new THREE.MeshStandardMaterial({ color: 0x7a3a1c, emissive: 0x7a3a1c, emissiveIntensity: 0.25, roughness: 0.7, side: THREE.DoubleSide })); vm.name = 'waistcoat'; t.group.children[0].add(vm);
  const fz = (y) => radiusAt(P, y) * DEPTH + 0.012, list = [];
  for (const s of [-1, 1]) list.push([pillow(0.036, 0.028, 0.016, 0.7).translate(s * 0.022, 0.238, fz(0.232)), 0x9a2430]);
  list.push([ball(0.01, 0, 0.238, fz(0.232) + 0.006), 0x6a141e]);
  for (const y of [0.02, 0.055, 0.09]) list.push([ball(0.008, 0, y, fz(y) - 0.002, 1, 1, 0.6), BRASS]);
  t.group.children[0].add(still(u, list, 'bow-tie', { glow: 0.3 }));
  return t;
}

// from plan-scene space to a person's own frame and back
const Y = new THREE.Vector3(0, 1, 0);
export const inLocal = (t, v) => v.clone().sub(t.group.position).applyAxisAngle(Y, -t.group.rotation.y);
export const inScene = (t, v) => v.clone().applyAxisAngle(Y, t.group.rotation.y).add(t.group.position);

// a forefinger for a mitten hand: finger(t, side, k, toward) after t.arm(...); toward is a point in t's own frame
export function forefinger(u, t, side) {
  const m = still(u, [[G.capsule(0.0115, 0.04, 0, 0.022, 0), 0xf9d2b0]], `finger-${side}`, { glow: 0.3 }); t.group.add(m);
  return (k, toward) => {
    m.visible = k > 0.05; if (!m.visible) return null;
    const h = t.handPos(side), d = toward.clone().sub(h).normalize();
    m.position.copy(h).addScaledVector(d, 0.02 * u); m.quaternion.setFromUnitVectors(Y, d); m.scale.setScalar(Math.min(1, k));
    return h.addScaledVector(d, 0.075 * u);          // the tip
  };
}
