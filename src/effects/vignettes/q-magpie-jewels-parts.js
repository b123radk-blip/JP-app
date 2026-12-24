// Props for アクセサリー q-magpie-jewels: the bare crown, the twig nest, the magpie, the jewellery and the hand mirror. u = 1.
import * as THREE from 'three';
import { still, ball, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

const std = (color, metalness, roughness, emissive) => new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, side: THREE.DoubleSide });
const gold = () => std(0xffc648, 0.5, 0.24, 0x4a2c02), silver = () => std(0xe4ebf6, 0.45, 0.2, 0x3a4250), pearl = () => std(0xfbf1ea, 0.1, 0.2, 0x6a5a62);
const gem = (c, e) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, clearcoat: 1, metalness: 0.15, emissive: e });
function mesh(mat, name, geos) {                       // one draw call from several shapes
  const pos = [], nor = [];
  for (let g of geos) { g = g.index ? g.toNonIndexed() : g; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const m = new THREE.Mesh(out, mat); m.name = name; return m;
}
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; g.add(...kids); return g; };
const S = (r, x, y, z, seg = 12) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)).translate(x, y, z);
const T = (R, r, x = 0, y = 0, z = 0, seg = 36) => new THREE.TorusGeometry(R, r, 8, seg).translate(x, y, z);
const chain = (pts, r, n) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return Array.from({ length: n }, (_, i) => c.getPointAt(i / (n - 1))).map((p, i) => S(r, p.x, p.y, p.z, 10)); };

// a tapered limb through points
function limb(pts, r0, r1, seg = 24, sides = 9) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, sides), p = g.attributes.position, v = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const k = Math.floor(i / (sides + 1)) / seg; c.getPointAt(k, o); v.fromBufferAttribute(p, i).sub(o).multiplyScalar(r0 + (r1 - r0) * k).add(o); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export function treeList() {
  const bark = 0x4a3540, dark = 0x3a2a34, L = [];
  const add = (pts, r0, r1, c = bark) => L.push([limb(pts, r0, r1), c]);
  L.push([ball(0.34, 0.8, -0.03, -0.1, 1.35, 0.17, 0.75, 28), 0x34402c]);
  add([[0.83, -0.03, -0.12], [0.81, 0.02, -0.12], [0.79, 0.09, -0.115]], 0.17, 0.105);
  add([[0.8, -0.02, -0.12], [0.76, 0.09, -0.11], [0.75, 0.2, -0.1]], 0.11, 0.095);
  add([[0.75, 0.14, -0.11], [0.5, 0.25, -0.14], [0.34, 0.45, -0.17], [0.27, 0.72, -0.16], [0.2, 0.98, -0.14]], 0.07, 0.006);
  add([[0.76, 0.14, -0.11], [1.05, 0.24, -0.15], [1.26, 0.45, -0.17], [1.32, 0.72, -0.16], [1.46, 1.04, -0.14]], 0.072, 0.006);
  add([[0.3, 0.58, -0.16], [0.4, 0.8, -0.08], [0.52, 0.85, -0.03], [0.7, 0.96, -0.05]], 0.024, 0.004);
  add([[1.3, 0.6, -0.17], [1.18, 0.8, -0.07], [1.05, 0.85, -0.02], [0.9, 0.99, -0.05]], 0.024, 0.004);
  add([[0.27, 0.74, -0.16], [0.2, 0.83, -0.1], [0.18, 0.9, -0.08]], 0.012, 0.003, dark);
  add([[1.33, 0.76, -0.16], [1.45, 0.82, -0.12], [1.5, 0.9, -0.1]], 0.014, 0.003, dark);
  for (const [x, y, z] of [[0.52, 0.875, -0.03], [0.7, 0.965, -0.05], [1.05, 0.865, -0.02], [1.18, 0.83, -0.07], [0.2, 0.985, -0.14], [1.46, 1.045, -0.14], [0.18, 0.905, -0.08], [0.9, 0.995, -0.05]]) L.push([ball(0.014, x, y, z, 0.8, 1.2, 0.8), 0x7a4a48]);
  return L;
}
export function crown() {
  const L = treeList(), C = [0x3b2a20, 0x523a26, 0x6b4b2c, 0x2f2120, 0x84623a];
  L.push([ball(0.3, 0.75, 0.25, -0.05, 1.2, 0.34, 0.55, 28), 0x2a1c18], [ball(0.27, 0.75, 0.31, -0.02, 1.18, 0.14, 0.62, 28), 0x6e5234]);
  for (let i = 0; i < 230; i++) {
    const a = i * 0.7549 * Math.PI * 2 * 3.1, lev = (i * 0.5698) % 1, R = 0.3 + 0.09 * Math.sin(lev * Math.PI) + 0.035 * rand(i, 1), y = 0.17 + 0.18 * lev;
    const P = (d, up) => [0.75 + Math.cos(a + d) * R * 1.12, y + up + Math.sin(a + d) * -0.035, -0.03 + Math.sin(a + d) * R * 0.6];
    const flick = i % 9 === 0 ? 0.09 : 0.012;
    L.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(-0.45, (rand(i, 2) - 0.5) * 0.06), P(0, (rand(i, 3) - 0.5) * 0.03), P(0.45, (rand(i, 4) - 0.4) * flick * 2)].map((p) => new THREE.Vector3(...p))), 8, 0.0045 + 0.0045 * rand(i, 5), 5), C[i % 5]]);
  }
  return still(1, L, 'crown', { glow: 0.18, roughness: 0.95 });
}
// jewellery: each a group with its origin where it rests or hangs
export function ring() {
  const g = group('ring', mesh(gold(), 'band', [T(0.046, 0.012), T(0.016, 0.006, 0, 0.058, 0, 16)]), mesh(gem(0xd8143c, 0x60000c), 'ruby', [new THREE.SphereGeometry(0.024, 8, 6).scale(1, 0.85, 0.8).translate(0, 0.066, 0.004)]));
  return g;
}
export function necklace() {                            // pearls hung over a twig
  return group('necklace', mesh(pearl(), 'pearls', [...chain([[-0.035, 0.012, 0.02], [-0.095, -0.09, 0.035], [-0.07, -0.21, 0.04], [0, -0.255, 0.045], [0.07, -0.21, 0.04], [0.095, -0.09, 0.035], [0.035, 0.012, 0.02]], 0.019, 26)]));
}
export function earring() {                             // a drop earring: hook, gold bead, sapphire drop
  return group('earring', mesh(gold(), 'hook', [T(0.016, 0.0038, 0, -0.004, 0, 18), S(0.014, 0, -0.033, 0), T(0.012, 0.0032, 0, -0.054, 0, 14)]),
    mesh(gem(0x2a6ae8, 0x08205a), 'drop', [new THREE.LatheGeometry([[0.001, 0], [0.018, -0.015], [0.027, -0.038], [0.019, -0.055], [0.001, -0.062]].map((p) => new THREE.Vector2(...p)), 16).translate(0, -0.062, 0)]));
}
export function bracelet() { return group('bracelet', mesh(silver(), 'bangle', [T(0.075, 0.015), T(0.075, 0.005, 0, 0, 0.015), ...Array.from({ length: 14 }, (_, i) => S(0.0085, Math.cos(i / 14 * 6.283) * 0.075, Math.sin(i / 14 * 6.283) * 0.075, 0.019, 8))])); }
export function brooch() {                              // a beetle
  const legs = [];
  for (const s of [-1, 1]) for (const [y, dy] of [[0.022, 0.03], [-0.005, 0], [-0.03, -0.028]]) legs.push(limb([[s * 0.025, y, 0], [s * 0.058, y + dy * 0.4, 0.008], [s * 0.074, y + dy, 0]], 0.0055, 0.004, 8, 6));
  return group('brooch', mesh(gold(), 'beetlegold', [...legs, S(0.022, 0, 0.058, 0.004), T(0.02, 0.0035, -0.022, 0.085, 0, 14), T(0.02, 0.0035, 0.022, 0.085, 0, 14), new THREE.CylinderGeometry(0.0032, 0.0032, 0.1, 6).translate(0, -0.01, 0.032)]),
    mesh(gem(0x10b048, 0x045018), 'shell', [new THREE.SphereGeometry(0.047, 24, 16).scale(0.92, 1.18, 0.62).translate(0, -0.008, 0)]));
}
export function pendant() {                             // a chain over the rim with a green stone
  return group('pendant', mesh(gold(), 'chain', [...chain([[-0.11, 0.14, -0.02], [-0.065, 0.06, 0.02], [0, 0, 0.03], [0.065, 0.06, 0.02], [0.11, 0.14, -0.02]], 0.0085, 34), T(0.036, 0.008, 0, -0.04, 0.03, 24).scale(1, 1, 1)]),
    mesh(gem(0x10b048, 0x045018), 'emerald', [new THREE.SphereGeometry(0.033, 10, 8).scale(0.9, 1.15, 0.6).translate(0, -0.042, 0.034)]));
}
export function comb() {
  const teeth = Array.from({ length: 8 }, (_, i) => new THREE.CapsuleGeometry(0.0055, 0.075, 3, 8).translate(-0.052 + i * 0.015, -0.045, 0));
  const s = new THREE.Shape(); s.moveTo(-0.065, -0.008); s.lineTo(0.065, -0.008); s.quadraticCurveTo(0.065, 0.055, 0, 0.06); s.quadraticCurveTo(-0.065, 0.055, -0.065, -0.008);
  return group('comb', mesh(std(0xc0662a, 0.3, 0.25, 0x3a1602), 'shellcomb', [G.slab(s, 0.014, 0.005), ...teeth]), mesh(pearl(), 'combpearls', [-0.036, -0.012, 0.012, 0.036].map((x) => S(0.01, x, 0.026 + 0.01 * (1 - Math.abs(x) * 20), 0.013))));
}
export function mirror() {
  const frame = [T(0.1, 0.016, 0, 0, 0, 48).scale(0.85, 1.12, 1), limb([[0, -0.12, 0], [0.004, -0.19, 0], [0, -0.25, 0]], 0.019, 0.015, 12, 10), S(0.024, 0, -0.26, 0), S(0.024, 0, 0.128, 0), S(0.015, -0.026, 0.117, 0), S(0.015, 0.026, 0.117, 0)];
  const glass = mesh(std(0x8fa4d8, 0.5, 0.08, 0x2a3058), 'glass', [new THREE.CircleGeometry(0.1, 40).scale(0.85, 1.12, 1)]);
  const image = still(1, [[ball(0.036, 0, 0, 0.004, 1, 1, 0.15), 0x141420], [ball(0.035, 0.012, -0.05, 0.004, 1, 0.8, 0.15), 0xf0f0f4], [G.cone(0.012, 0.045, 0, 0, 0).rotateZ(-Math.PI / 2).translate(0.048, -0.003, 0.006), 0x141420], [ball(0.008, 0.012, 0.008, 0.01), 0xffffff]], 'reflection', { glow: 0.5 });
  const g = group('mirror', mesh(gold(), 'frame', frame), glass, image);
  return { g, image };
}
// the magpie faces -x; origin at its feet
export function magpie() {
  const BLACK = 0x14141f, WHITE = 0xf4f4f8;
  const root = new THREE.Group(); root.name = 'magpie';
  const legs = still(1, [-1, 1].flatMap((s) => [[[0, 0.085, 0], [0.012, 0.045, 0], [0, 0.008, 0]], [[0, 0.008, 0], [-0.038, 0.005, 0.012 * s]], [[0, 0.008, 0], [0.028, 0.005, 0]]].map((pts) => [tube(pts.map(([x, y, z]) => [x + 0.005, y, z + s * 0.033]), 0.007), 0x2a2630])), 'legs'); root.add(legs);
  const body = new THREE.Group(); body.name = 'body'; body.position.set(0.01, 0.135, 0); root.add(body);
  body.add(still(1, [[ball(0.082, 0, 0, 0, 1.4, 0.95, 0.92, 32), BLACK], [ball(0.066, -0.018, -0.022, 0.006, 1.34, 0.88, 1.02, 32), WHITE]], 'trunk', { glow: 0.22, roughness: 0.45 }));
  const feather = (len, w, x, y, z, rz, th = 0.12) => new THREE.SphereGeometry(1, 14, 8).scale(len / 2, w / 2, th * w / 2).translate(len / 2, 0, 0).rotateZ(rz).translate(x, y, z);
  const TEAL = 0x12808c, BLUE = 0x2458b8, shine = { glow: 0.3, roughness: 0.28 };
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0.085, 0.012, 0); body.add(tail);
  tail.add(still(1, [[feather(0.36, 0.055, 0, 0, 0, 0.05, 0.3), TEAL], [feather(0.31, 0.048, 0, 0.006, 0.012, 0.16), TEAL], [feather(0.3, 0.048, 0, -0.01, -0.012, -0.07), TEAL], [feather(0.13, 0.036, 0.22, 0.012, 0.012, 0.05, 0.4), BLUE]], 'tailfeathers', shine));
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'wing'; w.position.set(-0.035, 0.025, s * 0.07); body.add(w);
    w.add(still(1, [[feather(0.21, 0.06, 0.01, -0.012, s * 0.006, -0.04), BLUE], [feather(0.18, 0.045, 0.02, -0.035, s * 0.003, -0.02), BLUE], [feather(0.19, 0.038, 0.02, 0.012, s * 0.004, -0.1), BLUE],
      [ball(0.045, 0.035, 0.004, s * 0.011, 1.35, 0.6, 0.25), WHITE], [ball(0.042, 0.005, 0.022, s * 0.008, 1.4, 0.7, 0.4), BLACK]], 'wingfeathers', shine));
    return { w, s };
  });
  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(-0.07, 0.025, 0); body.add(neck);
  const head = new THREE.Group(); head.name = 'head'; head.position.set(-0.052, 0.07, 0); neck.add(head);
  neck.add(still(1, [[limb([[0.012, -0.008, 0], [-0.025, 0.035, 0], [-0.05, 0.067, 0]], 0.056, 0.042, 12, 16), BLACK]], 'throat', { glow: 0.22 }));
  const eyes = [-1, 1].flatMap((s) => [[ball(0.0145, -0.022, 0.012, s * 0.045), 0xc89048], [ball(0.0105, -0.025, 0.012, s * 0.055), 0x08060a], [ball(0.0036, -0.029, 0.017, s * 0.065), 0xffffff]]);
  head.add(still(1, [...eyes, [ball(0.054, 0, 0, 0, 1.08, 1, 0.95, 28), BLACK], [limb([[-0.035, 0.008, 0], [-0.08, 0.004, 0], [-0.122, -0.012, 0]], 0.022, 0.003, 10, 10), 0x3a3a48], [limb([[-0.035, -0.014, 0], [-0.075, -0.016, 0], [-0.11, -0.018, 0]], 0.012, 0.002, 10, 8), 0x2a2a36]], 'skull', { glow: 0.22, roughness: 0.35 }));
  const tip = new THREE.Object3D(); tip.position.set(-0.115, -0.018, 0); head.add(tip);
  const worn = group('worn', mesh(pearl(), 'collarpearls', Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return S(0.015, Math.cos(a) * 0.058, -Math.max(0, -Math.cos(a)) * 0.016, Math.sin(a) * 0.056, 10); })),
    mesh(gem(0xd8143c, 0x60000c), 'wornstone', [S(0.024, -0.064, -0.045, 0.024, 10)]));
  worn.position.set(-0.02, 0.027, 0); worn.rotation.z = 0.62; neck.add(worn);
  return { root, body, neck, head, tail, wings, legs, tip, worn };
}
