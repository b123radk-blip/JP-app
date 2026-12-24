// Props of 意見 (q-odd-sculpture): the bronze lump on its plinth, the three speech bubbles with their little bronzes
// (swan, teapot, boot), the gallery, and what the three people carry and wear.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, sheet, ball, tube, pillow, lathe } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const bronze = () => new THREE.MeshStandardMaterial({ color: 0xc8863a, metalness: 0.5, roughness: 0.3, emissive: 0x3a1e08, emissiveIntensity: 0.6 });
const near = (a, b, w) => Math.exp(-((Math.atan2(Math.sin(a - b), Math.cos(a - b)) / w) ** 2));

// a broad, low, smooth ring-like lump: thick on one side, so the hole sits off centre, with two unlike swellings
export function sculpture(u) {
  const g = sheet(120, 40, (s, t) => {
    const a = s * Math.PI * 2, b = t * Math.PI * 2;
    const r = 0.052 + 0.028 * Math.cos(a - 3.5) + 0.012 * near(a, 0.2, 0.5);
    const out = 0.04 * near(a, 1.05, 0.28) + 0.026 * near(a, 2.75, 0.22);
    const cx = (0.135 + out) * Math.cos(a), cy = (0.078 + out) * Math.sin(a);
    const nx = Math.cos(a) * 0.55, ny = Math.sin(a), l = Math.hypot(nx, ny);
    return [(cx + r * Math.cos(b) * nx / l) * u, (cy + r * Math.cos(b) * ny / l) * u, (r * 1.15 * Math.sin(b) + 0.055 * Math.sin(a + 0.6) * Math.abs(Math.cos(a)) + 0.02 * Math.sin(a * 2 + 1)) * u];
  });
  const m = new THREE.Mesh(g, bronze()); m.material.side = THREE.DoubleSide; m.name = 'sculpture';
  return m;
}
export const plinth = (u) => solid(u, mat.plaster(u, 0xb9b4ac), 'plinth', rbox(0.3, 0.16, 0.22, 0.012).translate(0, 0.08, 0));

// the little bronzes, each about 0.24 wide, centred
const swan = () => [
  pillow(0.17, 0.09, 0.1, 0.9).translate(0.02, -0.055, 0), ball(0.035, 0.085, -0.035, 0, 1.3, 0.6, 0.9).rotateZ(0.2),
  ball(0.045, 0.04, -0.028, 0.035, 1.4, 0.6, 0.45), tube([[-0.035, -0.05, 0], [-0.09, -0.025, 0], [-0.085, 0.025, 0], [-0.045, 0.06, 0], [-0.06, 0.092, 0]], 0.017),
  ball(0.027, -0.068, 0.092, 0, 1.15, 1, 1), new THREE.ConeGeometry(0.015, 0.05, 16).rotateZ(Math.PI / 2 + 0.35).translate(-0.11, 0.078, 0),
  lathe([[0, -0.108], [0.08, -0.103], [0, -0.096]]),
];
const teapot = () => [
  lathe([[0, -0.085], [0.045, -0.085], [0.05, -0.072], [0.082, -0.045], [0.088, -0.01], [0.07, 0.028], [0.04, 0.042], [0, 0.042]]),
  lathe([[0, 0.038], [0.048, 0.04], [0.04, 0.056], [0, 0.062]]), ball(0.017, 0, 0.074, 0),
  tube([[-0.07, -0.04, 0], [-0.11, -0.02, 0], [-0.12, 0.015, 0], [-0.142, 0.045, 0]], 0.015),
  new THREE.TorusGeometry(0.048, 0.012, 12, 32, Math.PI * 1.3).rotateZ(-Math.PI * 0.65).translate(0.09, -0.012, 0),
];
const boot = () => [
  new THREE.CylinderGeometry(0.052, 0.044, 0.13, 32).translate(0.035, 0.015, 0), new THREE.TorusGeometry(0.052, 0.009, 10, 32).rotateX(Math.PI / 2).translate(0.035, 0.08, 0),
  pillow(0.17, 0.075, 0.098, 0.75).translate(-0.01, -0.058, 0), ball(0.045, -0.06, -0.06, 0, 1.1, 0.85, 1.05),
  rbox(0.19, 0.018, 0.108, 0.008).translate(-0.012, -0.1, 0), rbox(0.06, 0.022, 0.104, 0.006).translate(0.052, -0.112, 0),
  ...[0.0, 0.03, 0.06].map((y) => tube([[-0.02, y - 0.01, 0.042], [0.02, y + 0.01, 0.05]], 0.006)),
];

export function bubble(u, kind) {
  const group = new THREE.Group(); group.name = `bubble-${kind}`;
  const shape = new THREE.Shape(), w = 0.18, h = 0.155, n = 72, f = (v) => Math.sign(v) * Math.abs(v) ** 0.7;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + 0.17 + (i / n) * (Math.PI * 2 - 0.34); shape[i ? 'lineTo' : 'moveTo'](w * f(Math.cos(a)), h * f(Math.sin(a))); }
  shape.lineTo(-0.012, -h - 0.07); shape.closePath();
  group.add(still(u, [[G.slab(shape, 0.02, 0.008).translate(0, 0, -0.07), 0xffffff]], `cloud-${kind}`, { glow: 0.55 }));
  const rim = new THREE.Mesh(G.slab(shape, 0.012, 0.004).scale(1.055 * u, 1.06 * u, u).translate(0, 0.001 * u, -0.09 * u), new THREE.MeshBasicMaterial({ color: 0x3c4658 })); rim.name = `rim-${kind}`; group.add(rim);
  const thing = solid(u, bronze(), `thing-${kind}`, ...{ swan, teapot, boot }[kind]().map((x) => (x.index ? x.toNonIndexed() : x)));
  thing.scale.setScalar(1.12); group.add(thing);
  return { group, thing };
}

export function gallery(u) {
  const g = new THREE.Group(); g.name = 'gallery';
  g.add(still(u, [[rbox(1.34, 1.3, 0.03, 0.004).translate(0.8, 0.63, -0.38), 0xd9dbda]], 'wall', { glow: 0.3 }));
  g.add(solid(u, mat.stone(u, 0xa5a39e), 'floor', rbox(1.34, 0.05, 0.66, 0.008).translate(0.8, -0.026, -0.05)));
  g.add(still(u, [[rbox(1.34, 0.03, 0.012, 0.003).translate(0.8, 0.015, -0.358), 0x8a8880]], 'skirting'));
  return g;
}

// the old man's beard (head space: the head's middle is at y = hc, radius R)
export const beard = (u, R, hc) => still(u, [
  [ball(R * 0.46, 0, hc - R * 0.74, R * 0.6, 1.25, 0.8, 0.75), 0xdfe3ea], [ball(R * 0.3, 0, hc - R * 1.05, R * 0.55, 1.1, 1, 0.7), 0xdfe3ea],
  [ball(R * 0.2, -R * 0.55, hc - R * 0.55, R * 0.66, 0.8, 1.2, 0.8), 0xdfe3ea], [ball(R * 0.2, R * 0.55, hc - R * 0.55, R * 0.66, 0.8, 1.2, 0.8), 0xdfe3ea],
], 'beard');
export const specs = (u, R, hc) => still(u, [
  ...[-1, 1].map((s) => [new THREE.TorusGeometry(R * 0.29, R * 0.045, 10, 36).translate(s * R * 0.36, hc - R * 0.04, R * 1.04), 0x8a1c2c]),
  [G.capsule(R * 0.035, R * 0.12, 0, hc + R * 0.02, R * 1.06, Math.PI / 2), 0x8a1c2c],
], 'specs');
// a cane from the palm (origin) down to the floor
export const cane = (u, len) => still(u, [
  [G.cyl(0.011, 0.01, len, 0, -len / 2, 0), 0x3a2014], [tube([[0, -0.01, 0], [0, 0.025, 0], [0.025, 0.04, 0], [0.048, 0.02, 0]], 0.012), 0x3a2014],
  [G.cyl(0.015, 0.015, 0.025, 0, -len + 0.012, 0), 0xb8b0a0],
], 'cane');
export function mop(u, len) {
  const list = [[G.cyl(0.01, 0.01, len + 0.14, 0, -len / 2 + 0.07, 0), 0xc09458], [pillow(0.15, 0.035, 0.07, 0.5).translate(0, -len + 0.045, 0), 0x4a6a8a]];
  for (let i = 0; i < 15; i++) { const x = (i - 7) * 0.012; list.push([tube([[x * 0.6, -len + 0.045, 0.01], [x, -len + 0.025, 0.035], [x * 1.25, -len + 0.004, 0.045 + (i % 2) * 0.012]], 0.008), 0xe4ded0]); }
  return still(u, list, 'mop');
}
