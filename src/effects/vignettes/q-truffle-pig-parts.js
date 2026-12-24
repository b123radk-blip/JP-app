// Props for 見つける: the oak wood, the leaf carpet, the pig, the great mushroom, the old woman's things.
import * as THREE from 'three';
import { still, ball, tube, lathe, pillow, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';

// the floor leans toward the viewer: height at depth z
export const floor = (z) => (0.3 - z) * 0.2;
const LEAF = [0xc9812c, 0xa9551f, 0xd9a43a, 0x8a4a22, 0xb86a26, 0x6e4a26];

// one fallen leaf: a pointed, slightly cupped blade
function leaf(x, y, z, s, turn, tilt) {
  const g = sheet(4, 2, (a, b) => { const w = Math.sin(Math.PI * a) ** 0.8 * 0.42 * (1 + 0.18 * Math.sin(a * 17)); return [(a - 0.5) * s, (Math.abs(b - 0.5) * 0.3 + (a - 0.5) ** 2 * 0.35) * s, (0.5 - b) * w * s * 2]; });
  return g.rotateX(tilt).rotateY(turn).translate(x, y, z);
}
export function ground(u) {
  const soil = sheet(24, 10, (a, b) => { const x = 0.13 + a * 1.34, z = -0.45 + b * 0.76; const e = 1 - 0.07 * Math.max(0, b - 0.7) / 0.3 * (1 + Math.sin(a * 37)); return [0.8 + (x - 0.8) * (1 - 0.1 * Math.abs(b - 0.5)), floor(z * e) - 0.012, z * e + (b > 0.999 ? Math.sin(a * 61) * 0.012 : 0)]; });
  const list = [[soil, 0x5a3a20]];
  for (let i = 0; i < 850; i++) {
    const x = 0.15 + ((i * 0.7549) % 1) * 1.3, z = -0.44 + ((i * 0.5698) % 1) * 0.74;
    list.push([leaf(x, floor(z) - 0.006 + rand(i, 3) * 0.012, z, 0.045 + rand(i, 1) * 0.03, rand(i, 2) * 6.3, (rand(i, 4) - 0.5) * 0.5), LEAF[i % 6]]);
  }
  return still(u, list, 'leaf-floor', { glow: 0.22 });
}
// a thick oak trunk with ridged bark, flaring roots and moss
function trunk(list, x, z, r, h, bark, moss, seed) {
  const y0 = floor(z) - 0.02;
  const g = sheet(22, 36, (a, b) => {
    const th = b * Math.PI * 2, y = a * h, flare = 1 + 1.1 * Math.exp(-y / 0.06) * (0.6 + 0.4 * Math.sin(th * 5 + seed)), ridge = 1 + 0.07 * Math.sin(th * 11 + Math.sin(y * 17 + seed) * 2) + 0.035 * Math.sin(th * 23 + y * 31);
    const R = r * flare * ridge * (1 - a * 0.12);
    return [x + Math.sin(th) * R + Math.sin(y * 3 + seed) * 0.012, y0 + y, z + Math.cos(th) * R];
  });
  list.push([g, bark]);
  for (let i = 0; i < 44; i++) {
    const th = -1.3 + rand(i, seed) * 2.1, y = i < 18 ? 0.02 + rand(i, seed + 1) * 0.12 : rand(i, seed + 2) * h * 0.75, R = r * (1 + 1.1 * Math.exp(-y / 0.06) * 0.6);
    list.push([ball(0.008 + rand(i, seed + 3) * 0.014, 0, 0, 0, 1, 1.3, 0.28, 8).rotateY(th).translate(x + Math.sin(th) * R * 0.98, y0 + y, z + Math.cos(th) * R * 0.98), moss]);
  }
  for (const s of [-1, 1]) list.push([tube([[x + s * r * 0.8, y0 + 0.07, z + r * 0.4], [x + s * r * 1.7, y0 + 0.02, z + r * 0.9], [x + s * r * 2.5, y0 - 0.005, z + r * 1.3]], r * 0.2, 12), bark]);
}
export function wood(u) {
  const list = [];
  trunk(list, 0.52, -0.36, 0.085, 1.12, 0x5d4632, 0x6f7f2c, 2);
  trunk(list, 1.3, -0.3, 0.11, 1.12, 0x54402e, 0x67782a, 9);
  trunk(list, 0.95, -0.43, 0.04, 1.02, 0x80705c, 0x8a9450, 5);
  trunk(list, 0.74, -0.44, 0.022, 0.9, 0x8d8070, 0x8a9450, 11);
  list.push([tube([[0.52, 0.8, -0.36], [0.68, 0.93, -0.34], [0.86, 0.99, -0.32]], 0.022, 16), 0x5d4632], [tube([[1.28, 0.74, -0.3], [1.14, 0.89, -0.27], [0.97, 0.97, -0.26]], 0.027, 16), 0x54402e]);
  for (let i = 0; i < 640; i++) {                                    // the crowns, in clumps
    const c = [[0.45, 1.05], [0.62, 1.12], [0.82, 1.02], [1.0, 1.11], [1.18, 1.01], [1.34, 1.1], [1.38, 0.93], [0.4, 0.92]][i % 8], a = rand(i, 21) * 6.3, d = Math.sqrt(rand(i, 22));
    list.push([leaf(c[0] + Math.cos(a) * d * 0.13, c[1] + Math.sin(a) * d * 0.1, -0.34 + rand(i, 23) * 0.09, 0.05 + rand(i, 24) * 0.025, rand(i, 25) * 6.3, 1.2 + rand(i, 26)), [0xd9a43a, 0xc9812c, 0xa9551f, 0xe0b84a][i % 4]]);
  }
  return still(u, list, 'oaks', { glow: 0.2 });
}

// the pig: faces +x, stands on y = 0
export function pig(u) {
  const PINK = 0xf2a4a6, DEEP = 0xe0868c, HOOF = 0x6a4440, RED = 0xc92a2a, DARK = 0x241416;
  const group = new THREE.Group(); group.name = 'pig';
  const body = new THREE.Group(); group.add(body);
  const hull = new THREE.SphereGeometry(1, 40, 28), hp = hull.attributes.position;
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), f = 1 - 0.06 * Math.cos(x * 5); hp.setXYZ(i, -0.012 + x * 0.2, 0.19 + hp.getY(i) * 0.133 * f, hp.getZ(i) * 0.128 * f); }
  hull.computeVertexNormals();
  body.add(still(u, [[hull, PINK]], 'pig-body'));
  const tail = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 3.4, r = 0.026 - i * 0.0005; tail.push([-0.195 - i * 0.0019, 0.23 + Math.sin(a) * r, Math.cos(a) * r - 0.026]); }
  body.add(still(u, [[tube(tail, 0.009, 60), DEEP]], 'pig-tail'));
  const legs = [[0.095, 0.075], [-0.11, 0.075], [0.095, -0.07], [-0.11, -0.07]].map(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x * u, 0.13 * u, z * u); g.name = `pig-leg-${i}`;
    g.add(still(u, [[lathe([[0.001, -0.115], [0.027, -0.11], [0.03, -0.06], [0.043, 0], [0.001, 0.03]]), i < 2 ? PINK : DEEP], [lathe([[0.001, -0.13], [0.029, -0.128], [0.026, -0.105], [0.001, -0.102]]), HOOF]], 'trotter'));
    group.add(g); return g;
  });
  const head = new THREE.Group(); head.position.set(0.13 * u, 0.235 * u, 0); head.name = 'pig-head'; group.add(head);
  head.add(still(u, [[ball(1, 0.062, 0.012, 0, 0.1, 0.098, 0.102, 40), PINK], [ball(1, 0.025, -0.012, 0, 0.09, 0.095, 0.095, 32), PINK],
    [lathe([[0.001, 0], [0.056, 0], [0.047, 0.04], [0.049, 0.062], [0.044, 0.072], [0.001, 0.074]]).rotateZ(-Math.PI / 2).translate(0.13, -0.008, 0), PINK],
    [ball(1, 0.205, -0.008, 0, 0.008, 0.043, 0.043), DEEP], ...[-1, 1].map((s) => [ball(1, 0.212, -0.008, s * 0.017, 0.005, 0.014, 0.008), DARK]),
    [tube([[0.165, -0.056, 0.035], [0.135, -0.072, 0.06], [0.1, -0.064, 0.08]], 0.005, 12), 0x8a3a44], [tube([[0.165, -0.056, -0.035], [0.135, -0.072, -0.06], [0.1, -0.064, -0.08]], 0.005, 12), 0x8a3a44],
    ...[-1, 1].map((s) => [ball(0.02, 0.09, -0.028, s * 0.092, 1.1, 0.8, 0.3), 0xf08088])], 'pig-face', { glow: 0.28 }));
  const eyes = still(u, [-1, 1].flatMap((s) => [[ball(0.015, 0.14, 0.04, s * 0.068), DARK], [ball(0.005, 0.153, 0.047, s * 0.07), 0xffffff]]), 'pig-eyes'); head.add(eyes);
  const glad = still(u, [-1, 1].map((s) => [tube([[0.13, 0.034, s * 0.08], [0.146, 0.055, s * 0.07], [0.157, 0.036, s * 0.052]], 0.0055, 12), DARK]), 'pig-glad-eyes'); head.add(glad);
  const ears = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(0.035 * u, 0.09 * u, s * 0.058 * u); g.name = 'pig-ear';
    const flap = (c, o) => sheet(10, 6, (a, b) => { const w = Math.sin(Math.PI * Math.min(1, a * 0.82 + 0.16)) * 0.064 * (1 - a * a * 0.45); return [a * 0.11 + o, Math.sin(a * 2.4) * 0.03 - a * a * 0.04 + Math.abs(b - 0.5) * 0.02 + o, (b - 0.5) * 2 * w + s * a * 0.045]; });
    g.add(still(u, [[flap(0, 0), DEEP], [flap(0, 0.004), PINK]], 'ear-flap')); g.children[0].material.side = THREE.DoubleSide; head.add(g); return g;
  });
  head.add(still(u, [[new THREE.TorusGeometry(0.092, 0.018, 10, 36).rotateY(Math.PI / 2).translate(-0.008, -0.014, 0), RED],
    [sheet(8, 8, (a, b) => { const w = (1 - a) * 0.075; return [0.0 + a * 0.02 + Math.sin(b * Math.PI) * 0.018, -0.095 - a * 0.07, (b - 0.5) * 2 * w + 0.045]; }), RED],
    ...[0, 1, 2].map((i) => [ball(0.007, 0.022 + (i % 2) * 0.008, -0.108 - i * 0.015, 0.03 + i * 0.012), 0xf6e8d8])], 'neckerchief'));
  head.children[head.children.length - 1].material.side = THREE.DoubleSide;
  return { group, body, head, legs, ears, eyes, glad };
}

// the great mushroom (a porcini): origin at the foot of its stem
export function mushroom(u) {
  const g = new THREE.Group(); g.name = 'mushroom';
  g.add(still(u, [[lathe([[0.001, 0], [0.07, 0.005], [0.096, 0.045], [0.084, 0.1], [0.062, 0.15], [0.062, 0.18], [0.001, 0.19]]), 0xf1e2c0],
    [lathe([[0.06, 0.165], [0.165, 0.15], [0.172, 0.158], [0.06, 0.19]]), 0xd9bc7c], ...[...Array(34)].map((_, i) => [tube([[Math.cos(i / 34 * 6.283) * 0.062, 0.164, Math.sin(i / 34 * 6.283) * 0.062], [Math.cos(i / 34 * 6.283) * 0.16, 0.149, Math.sin(i / 34 * 6.283) * 0.16]], 0.0025, 4), 0xb89458])], 'stem', { glow: 0.3 }));
  const pts = [[0.155, 0.148], [0.183, 0.158], [0.19, 0.176], [0.175, 0.212], [0.14, 0.253], [0.09, 0.283], [0.04, 0.296], [0.001, 0.299]].map(([r, y]) => new THREE.Vector2(r * u, y * u));
  const cap = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(30), 56), new THREE.MeshPhysicalMaterial({ color: 0x8f4418, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18, emissive: 0x4a1f08, emissiveIntensity: 0.45, side: THREE.DoubleSide }));
  cap.name = 'cap'; g.add(cap);
  g.add(still(u, [[ball(1, -0.06, 0.273, 0.085, 0.04, 0.008, 0.022).rotateY(0.1), 0xf0c28a], [ball(1, -0.11, 0.237, 0.1, 0.012, 0.007, 0.01), 0xf0c28a]], 'shine', { glow: 0.5 }));
  return g;
}
// a heap of leaves that covers the mushroom until the pig pushes it apart
export function clump(u, k) {
  const list = [];
  for (let i = 0; i < 34; i++) { const a = rand(i, 40 + k) * 6.3, d = Math.sqrt(rand(i, 50 + k)) * 0.085; list.push([leaf(Math.cos(a) * d, 0.008 + (0.085 - d) * 0.55 * rand(i, 60 + k), Math.sin(a) * d * 0.8, 0.05 + rand(i, 70 + k) * 0.025, rand(i, 80 + k) * 6.3, (rand(i, 90 + k) - 0.5) * 0.9), LEAF[(i + k) % 6]]); }
  return still(u, list, 'leaf-clump', { glow: 0.24 });
}
export const stone = (u) => still(u, [[ball(1, 0, 0.028, 0, 0.052, 0.033, 0.04), 0x8e8a86], [ball(1, 0.02, 0.022, 0.012, 0.034, 0.024, 0.03), 0x78746f], [ball(1, -0.012, 0.055, 0.006, 0.022, 0.008, 0.02), 0x6f7f2c]], 'stone');
export const boot = (u) => still(u, [[lathe([[0.001, 0.02], [0.033, 0.02], [0.03, 0.07], [0.038, 0.14], [0.041, 0.148], [0.031, 0.146], [0.001, 0.12]]).translate(-0.022, 0, 0), 0x4a5a3a],
  [pillow(0.115, 0.055, 0.07, 0.6).translate(0.012, 0.033, 0), 0x4a5a3a], [pillow(0.125, 0.018, 0.076, 0.4).translate(0.012, 0.009, 0), 0x2a2420], [ball(1, 0.035, 0.05, 0.03, 0.014, 0.01, 0.006), 0x8a6a3a]], 'old-boot');
export const acorn = (u) => still(u, [[ball(1, 0, 0.022, 0, 0.02, 0.027, 0.02), 0xc08a3c], [ball(1, 0, 0.042, 0, 0.023, 0.014, 0.023), 0x6a4a26], [tube([[0, 0.05, 0], [0.006, 0.068, 0]], 0.004, 6), 0x6a4a26]], 'acorn', { glow: 0.4 });

export const scarf = (u, headR, headY) => {
  const R = headR / u * 1.07, Y = headY / u;
  return still(u, [[new THREE.SphereGeometry(R, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(-0.6).translate(0, Y + 0.008, -0.004), 0xb83a30],
    [new THREE.TorusGeometry(R * 0.96, 0.012, 8, 40, Math.PI).rotateZ(Math.PI).scale(1, 1.02, 1).translate(0, Y, 0.012), 0xb83a30],
    [ball(0.022, 0, Y - R * 0.98, 0.03), 0xb83a30], [tube([[0, Y - R, 0.03], [-0.035, Y - R - 0.045, 0.045]], 0.011, 8), 0xb83a30], [tube([[0, Y - R, 0.03], [0.035, Y - R - 0.045, 0.045]], 0.011, 8), 0xb83a30]], 'headscarf');
};
export const basket = (u) => {
  const list = [[lathe([[0.001, -0.1], [0.06, -0.098], [0.082, -0.05], [0.088, -0.03], [0.078, -0.03], [0.06, -0.08], [0.001, -0.084]]), 0xb8894a], [new THREE.TorusGeometry(0.078, 0.008, 8, 32, Math.PI).translate(0, -0.032, 0), 0x8a6230]];
  for (const [y, r] of [[-0.09, 0.067], [-0.068, 0.076], [-0.046, 0.084], [-0.03, 0.088]]) list.push([new THREE.TorusGeometry(r, 0.0055, 6, 40).rotateX(Math.PI / 2).translate(0, y, 0), 0x8a6230]);
  return still(u, list, 'basket');
};
export const knife = (u) => still(u, [[pillow(0.022, 0.06, 0.018, 0.5), 0x6a4a26], [pillow(0.02, 0.085, 0.006, 0.6).translate(0, 0.068, 0), 0xc8ccd0]], 'knife');
export const slice = (u) => still(u, [[pillow(0.075, 0.055, 0.018, 0.5), 0xf1e2c0], [pillow(0.082, 0.022, 0.022, 0.7).translate(0, 0.03, 0), 0x8f4418]], 'slice', { glow: 0.45 });
