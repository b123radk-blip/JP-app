// Props for 昼間: the meadow and village, the old oak with its hole, the tawny owl, and the busy day round it.
import * as THREE from 'three';
import { still, ball, tube, lathe, pillow, sheet } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const floor = (z) => (0.3 - z) * 0.2;
export const TRUNK = { x: 0.7, z: -0.2, r: 0.215 };
// one oak leaf outline: lobed edge
const oakShape = (s) => { const p = new THREE.Shape(), N = 48; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, lobe = 1 + 0.2 * Math.cos(a * 9); const x = Math.cos(a) * s * lobe, y = Math.sin(a) * s * 0.55 * lobe; if (i) p.lineTo(x, y); else p.moveTo(x, y); } return p; };
const flatLeaf = (x, y, z, s, rz, ry = 0, rx = 0) => new THREE.ShapeGeometry(oakShape(s), 1).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z);

export function meadow(u) {
  const list = [...village(),[sheet(30, 10, (a, b) => { const x = 0.13 + a * 1.34, z = -0.4 + b * 0.71; return [x, floor(z) - 0.008 + 0.008 * Math.sin(a * 17) * (1 - b), z]; }), 0x74b83c]];
  list.push([sheet(30, 1, (a, b) => [0.13 + a * 1.34, floor(0.31) - 0.008 - b * 0.03, 0.31]), 0x5a7a2c]);
  for (let i = 0; i < 420; i++) { const x = 0.15 + ((i * 0.7549) % 1) * 1.3, z = -0.38 + ((i * 0.5698) % 1) * 0.67;
    list.push([new THREE.ConeGeometry(0.006, 0.028 + rand(i, 2) * 0.024, 3).rotateZ((rand(i, 3) - 0.5) * 0.7).translate(x, floor(z) + 0.01, z), [0x8fd048, 0x5c9c2c, 0xa8d858][i % 3]]); }
  for (let i = 0; i < 46; i++) { const x = 0.16 + ((i * 0.7549 + 0.3) % 1) * 1.27, z = -0.1 + ((i * 0.5698 + 0.1) % 1) * 0.39; list.push([ball(0.009, x, floor(z) + 0.022, z, 1, 0.6, 1, 8), i % 3 ? 0xffffff : 0xffd83a], [ball(0.004, x, floor(z) + 0.029, z + 0.004, 1, 1, 1, 8), 0xf0a020]); }
  const m = still(u, list, 'meadow', { glow: 0.3 }); m.material.side = THREE.DoubleSide; return m;
}
// the village far below, small and pale on its own hills
function village() {
  const list = [[ball(1, 1.2, 0.1, -0.44, 0.27, 0.19, 0.03), 0x8cc070], [ball(1, 0.42, 0.1, -0.45, 0.22, 0.15, 0.03), 0x9acb80]];
  [[1.06, 0.25, 1], [1.14, 0.285, 0.8], [1.23, 0.26, 1.1], [1.33, 0.275, 0.9], [1.39, 0.23, 0.8], [0.3, 0.215, 0.8], [0.39, 0.235, 0.7]].forEach(([x, y, s], i) => {
    list.push([rbox(0.052 * s, 0.042 * s, 0.02, 0.003, 1).translate(x, y, -0.4), 0xf4ead8], [new THREE.ConeGeometry(0.043 * s, 0.034 * s, 4).rotateY(Math.PI / 4).scale(1, 1, 0.5).translate(x, y + 0.038 * s, -0.4), i % 3 ? 0xc8553a : 0xa84030], [rbox(0.01 * s, 0.016 * s, 0.002, 0.001, 1).translate(x, y - 0.008 * s, -0.388), 0x5a6a8a]);
  });
  list.push([rbox(0.028, 0.09, 0.02, 0.003, 1).translate(1.28, 0.3, -0.41), 0xf0e4d0], [new THREE.ConeGeometry(0.022, 0.07, 12).translate(1.28, 0.38, -0.41), 0x4a5a70]);
  return list;
}
export function oak(u) {
  const { x, z, r } = TRUNK, y0 = floor(z) - 0.03, list = [];
  const bark = sheet(64, 40, (a, b) => { const th = b * Math.PI * 2, y = a * 0.99, flare = 1 + 0.55 * Math.exp(-y / 0.07) * (0.7 + 0.5 * Math.sin(th * 5)), ridge = 1 + 0.05 * Math.sin(th * 17 + Math.sin(y * 15) * 2.2) + 0.025 * Math.sin(th * 31 + y * 40), waist = 0.92 + 0.14 * (a - 0.5) ** 2;
    const R = r * flare * ridge * waist; return [x + Math.sin(th) * R, y0 + y, z + Math.cos(th) * R * 0.85]; });
  list.push([bark, 0x7a5a3c], ...hole());
  for (const [pts, rad] of [[[[0.85, 0.7, -0.2], [1.02, 0.74, -0.12], [1.3, 0.73, -0.06]], 0.032], [[[0.6, 0.92, -0.2], [0.5, 1.04, -0.2], [0.38, 1.1, -0.24]], 0.035], [[[0.8, 0.92, -0.2], [0.98, 1.03, -0.2], [1.2, 1.07, -0.22]], 0.04]]) list.push([tube(pts, rad, 20), 0x6e5034]);
  for (let i = 0; i < 620; i++) { const c = [[0.46, 1.1], [0.64, 1.07], [0.82, 1.11], [1.0, 1.06], [1.17, 1.11], [1.31, 1.02], [1.34, 0.76]][i % 7], a = rand(i, 3) * 6.3, d = Math.sqrt(rand(i, 4)) * (i % 7 === 6 ? 0.6 : 1);
    list.push([flatLeaf(c[0] + Math.cos(a) * d * 0.12, c[1] + Math.sin(a) * d * 0.075, -0.17 + rand(i, 5) * 0.11, 0.028 + rand(i, 6) * 0.012, rand(i, 7) * 6.3, (rand(i, 8) - 0.5), (rand(i, 9) - 0.5)).clone(), [0x4f9a30, 0x6cb83c, 0x3f8428, 0x86c846][i % 4]]); }
  const m = still(u, list.map(([g, c]) => [g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]), c]), 'oak', { glow: 0.25 }); m.material.side = THREE.DoubleSide; return m;
}
// the hollow: a dark mouth with a thick lip of bark
const hole = () => [[new THREE.CircleGeometry(0.162, 48).scale(1, 1.12, 1), 0x241408], [new THREE.TorusGeometry(0.168, 0.028, 12, 56).scale(1, 1.12, 0.8).translate(0, 0, 0.005), 0x8a6844], [new THREE.TorusGeometry(0.202, 0.012, 8, 56).scale(1, 1.12, 0.6).translate(0, 0, -0.012), 0x5a4028]].map(([g, c]) => [g.translate(0.69, 0.52, TRUNK.z + TRUNK.r * 0.85), c]);

// the owl: origin at its middle, facing +z
export function owl(u) {
  const BROWN = 0xb0743a, DARK = 0x6e4420, FACE = 0xf0d8ac, group = new THREE.Group(); group.name = 'owl';
  const body = new THREE.Group(); group.add(body);
  const list = [[ball(1, 0, 0, 0, 0.138, 0.158, 0.095, 40), BROWN], [ball(1, 0, -0.07, 0.04, 0.098, 0.08, 0.066, 32), 0xe8c48c]];
  for (let i = 0; i < 26; i++) { const x = (rand(i, 11) - 0.5) * 0.14, y = -0.04 - rand(i, 12) * 0.09, k = 1 - (x / 0.098) ** 2 - ((y + 0.07) / 0.08) ** 2; if (k > 0.05) list.push([ball(1, x, y, 0.04 + 0.066 * Math.sqrt(k), 0.006, 0.012, 0.004, 8), DARK]); }
  for (const s of [-1, 1]) list.push([ball(1, s * 0.047, 0.035, 0.062, 0.062, 0.066, 0.036, 32), FACE], [new THREE.TorusGeometry(0.061, 0.0065, 8, 40).scale(1, 1.06, 1).translate(s * 0.047, 0.035, 0.082), DARK],
    [ball(1, s * 0.036, -0.148, 0.07, 0.022, 0.014, 0.03), 0xe8b050]);
  list.push([tube([[-0.11, 0.075, 0.06], [-0.055, 0.112, 0.098], [0, 0.082, 0.108], [0.055, 0.112, 0.098], [0.11, 0.075, 0.06]], 0.009, 30), DARK],
    [new THREE.ConeGeometry(0.017, 0.048, 16).rotateX(Math.PI - 0.5).translate(0, -0.012, 0.112), 0xf0b030], [ball(1, 0, -0.033, 0.1, 0.013, 0.015, 0.008), 0x4a1808]);
  body.add(still(u, list, 'owl-body', { glow: 0.3 }));
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.108 * u, 0.02 * u, 0.02 * u); g.name = 'wing'; g.add(still(u, [[ball(1, s * 0.016, -0.07, 0.012, 0.042, 0.105, 0.05, 24), DARK], ...[0, 1, 2].map((i) => [ball(1, s * (0.012 + i * 0.008), -0.13 - i * 0.004, 0.045 - i * 0.022, 0.012, 0.048, 0.012, 10), 0x8a5a2c])], 'owl-wing')); body.add(g); return g; });
  const eyes = [-1, 1].map((s) => {
    const m = still(u, [[0.04, 0xff9410, 0, 0, 0], [0.022, 0x140804, 0, 0, 0.002], [0.007, 0xffffff, 0.01, 0.011, 0.004]].map(([r, c, x, y, z]) => [new THREE.CircleGeometry(r, 32).translate(x, y, z), c]), 'owl-eye');
    m.material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }); m.renderOrder = 7; m.position.set(s * 0.047 * u, 0.038 * u, 0.101 * u); body.add(m); return m; });
  const lids = still(u, [-1, 1].map((s) => [tube([[s * 0.047 - 0.035, 0.034, 0.099], [s * 0.047, 0.012, 0.105], [s * 0.047 + 0.035, 0.034, 0.099]], 0.0058, 16), 0x3a2008]), 'owl-shut-eyes'); body.add(lids);
  const jaw = still(u, [[ball(1, 0, -0.01, 0.004, 0.011, 0.012, 0.009), 0xc08020]], 'jaw'); jaw.position.set(0, -0.026 * u, 0.108 * u); body.add(jaw);
  return { group, body, wings, eyes, lids, jaw };
}
// the leaf the owl wears as a sleeping mask; origin at its middle
export const maskLeaf = (u) => {
  const m = still(u, [[new THREE.ExtrudeGeometry(oakShape(0.102), { depth: 0.004, bevelEnabled: false }).scale(1, 0.7, 1), 0x58a832], [tube([[-0.1, 0, 0.008], [0, 0.004, 0.01], [0.1, 0, 0.008]], 0.0035, 12), 0x2f6a1c],
    ...[-0.05, 0, 0.05].flatMap((x) => [-1, 1].map((s) => [tube([[x, 0.003, 0.009], [x + 0.022, s * 0.027, 0.008]], 0.0018, 4), 0x2f6a1c])), [tube([[0.1, 0, 0.004], [0.14, -0.012, 0.004]], 0.0045, 4), 0x6e5034]], 'mask-leaf', { glow: 0.35 });
  return m;
};
export function woodpecker(u) {
  const g = new THREE.Group(); g.name = 'woodpecker';
  g.add(still(u, [[ball(1, 0.052, -0.01, 0, 0.04, 0.062, 0.032), 0x1c1c22], [ball(1, 0.035, -0.012, 0.022, 0.024, 0.042, 0.016), 0xf4f0e8], [ball(1, 0.05, -0.052, 0.018, 0.022, 0.022, 0.018), 0xd8282a], [tube([[0.06, -0.05, 0], [0.045, -0.11, 0]], 0.009, 4), 0x1c1c22], [tube([[0.03, -0.05, 0.02], [0.004, -0.058, 0.02]], 0.004, 4), 0x505058]], 'pecker-body'));
  const head = new THREE.Group(); head.position.set(0.045 * u, 0.04 * u, 0); head.name = 'pecker-head'; g.add(head);
  head.add(still(u, [[ball(0.03, -0.004, 0.015, 0), 0x1c1c22], [ball(1, -0.01, 0.01, 0.02, 0.018, 0.013, 0.014), 0xf4f0e8], [ball(1, 0, 0.04, 0, 0.022, 0.018, 0.018), 0xe0282a], [new THREE.ConeGeometry(0.009, 0.056, 10).rotateZ(Math.PI / 2).translate(-0.056, 0.012, 0), 0x505058], [ball(0.0055, -0.018, 0.022, 0.027), 0xffffff], [ball(0.003, -0.019, 0.022, 0.032), 0x101010]], 'pecker-face'));
  return { group: g, head };
}
export function squirrel(u) {
  const F = 0xc85a20, g = new THREE.Group(); g.name = 'squirrel';
  g.add(still(u, [[ball(1, 0, 0.055, 0, 0.04, 0.056, 0.036), F], [ball(1, -0.012, 0.05, 0.022, 0.024, 0.04, 0.018), 0xf4dcb8], [ball(1, 0.002, 0.012, 0.012, 0.045, 0.018, 0.026), F],
    [tube([[0.025, 0.025, -0.01], [0.085, 0.045, -0.01], [0.092, 0.11, -0.01], [0.06, 0.15, -0.01]], 0.025, 20), 0xd8701c], [ball(0.027, 0.06, 0.15, -0.01), 0xd8701c]], 'squirrel-body'));
  const head = new THREE.Group(); head.position.set(-0.012 * u, 0.115 * u, 0.008 * u); head.name = 'squirrel-head'; g.add(head);
  head.add(still(u, [[ball(0.033, 0, 0, 0), F], [ball(1, -0.022, -0.009, 0.016, 0.018, 0.015, 0.016), 0xf4dcb8], [ball(0.006, -0.038, -0.006, 0.022), 0x301408], [ball(0.007, -0.01, 0.007, 0.03), 0x140804], ...[-1, 1].map((s) => [new THREE.ConeGeometry(0.009, 0.033, 10).translate(s * 0.016, 0.04, 0), F])], 'squirrel-face'));
  const nut = still(u, [[ball(1, 0, 0, 0, 0.017, 0.021, 0.017), 0xd8a050], [ball(1, 0, 0.015, 0, 0.019, 0.01, 0.019), 0x6a4626], ...[-1, 1].map((s) => [ball(0.01, s * 0.018, -0.008, 0), F])], 'nut'); nut.position.set(-0.038 * u, 0.074 * u, 0.042 * u); g.add(nut);
  return { group: g, head, nut };
}
export const bee = (u) => still(u, [[ball(1, 0, 0, 0, 0.028, 0.021, 0.021), 0xffc818], ...[-0.006, 0.01].map((x) => [new THREE.TorusGeometry(0.0195, 0.0045, 6, 20).rotateY(Math.PI / 2).translate(x, 0, 0), 0x1c1408]), [ball(0.015, -0.028, 0.003, 0), 0x1c1408], [ball(0.004, -0.036, 0.008, 0.012), 0xffffff], ...[-1, 1].map((s) => [ball(1, 0.004, 0.03, s * 0.01, 0.014, 0.022, 0.004), 0xe8f4ff])], 'bee', { glow: 0.4 });
export function kite(u) {
  const tri = (a, b, c, col) => { const g = new THREE.BufferGeometry().setFromPoints([a, b, c].map((p) => new THREE.Vector3(...p, 0))); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return [g, col]; };
  const T = [0, 0.085], R = [0.058, 0.015], B = [0, -0.085], Lf = [-0.058, 0.015], C = [0, 0.015];
  const list = [tri(T, C, R, 0xe8342a), tri(T, Lf, C, 0xffd02a), tri(Lf, B, C, 0xe8342a), tri(C, B, R, 0xffd02a), [tube([[0, 0.085, 0.002], [0, -0.085, 0.002]], 0.0028, 2), 0x6a4a26], [tube([[-0.058, 0.015, 0.002], [0.058, 0.015, 0.002]], 0.0028, 2), 0x6a4a26]];
  const m = still(u, list.map(([g, c]) => [g, c]), 'kite', { glow: 0.45 }); m.material.side = THREE.DoubleSide; return m;
}
export function cow(u) {
  const W = 0xf6f2ea, K = 0x2a2220, g = new THREE.Group(); g.name = 'cow';
  g.add(still(u, [[pillow(0.15, 0.082, 0.07, 0.6).translate(0, 0.085, 0), W], [ball(1, -0.02, 0.1, 0.03, 0.033, 0.026, 0.008), K], [ball(1, 0.045, 0.078, 0.03, 0.022, 0.026, 0.008), K], [ball(1, 0.03, 0.05, 0, 0.022, 0.014, 0.02), 0xf0a0a8], ...[[-0.055, 0.018], [-0.035, -0.02], [0.055, 0.018], [0.038, -0.02]].map(([x, z]) => [tube([[x, 0, z], [x, 0.06, z]], 0.011, 2), W]), [tube([[0.072, 0.11, 0], [0.095, 0.06, 0.01]], 0.005, 6), K]], 'cow-body'));
  const head = new THREE.Group(); head.position.set(-0.075 * u, 0.11 * u, 0); head.name = 'cow-head'; g.add(head);
  head.add(still(u, [[pillow(0.055, 0.058, 0.05, 0.7).translate(-0.018, 0.004, 0.008), W], [ball(1, -0.026, -0.022, 0.028, 0.025, 0.018, 0.018), 0xf0a0a8], ...[-1, 1].flatMap((s) => [[ball(1, -0.012 + s * 0.035, 0.028, 0.005, 0.018, 0.01, 0.008), K], [new THREE.ConeGeometry(0.006, 0.024, 8).translate(-0.016 + s * 0.015, 0.042, 0), 0xd8b878], [ball(0.0045, -0.02 + s * 0.013, 0.012, 0.034), K]]), [lathe([[0.001, -0.052], [0.018, -0.05], [0.012, -0.028], [0.001, -0.026]], 1, 16).translate(-0.004, -0.008, 0.028), 0xe8b020]], 'cow-face'));
  return { group: g, head };
}
