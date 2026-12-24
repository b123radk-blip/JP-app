// Props for 合う (q-old-key-fits): the oak box and its brass lock, the keys, the ring on its hook, the attic.
import * as THREE from 'three';
import { still, tube, lathe, ball } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const S = 0.085;                         // the keyhole's unit
// the clover keyway: round above, a three-leaved notch below. [x, y, r] discs and a neck, in units of S
const DISCS = [[0, 0.4, 0.43], [-0.38, -0.46, 0.31], [0.38, -0.46, 0.31], [0, -0.8, 0.31]];
export function clover(len, grow = 0, z0 = 0) {
  const list = DISCS.map(([x, y, r], i) => new THREE.CylinderGeometry((r + grow) * S, (r + grow) * S, len - i * 0.0004, 36).rotateX(Math.PI / 2).translate(x * S, y * S, z0 + len / 2));
  list.push(new THREE.BoxGeometry((0.3 + grow * 2) * S, 1.05 * S, len - 0.002).translate(0, -0.14 * S, z0 + len / 2));
  return list;
}
const rodZ = (r, z0, z1, seg = 16) => new THREE.CylinderGeometry(r, r, z1 - z0, seg).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);
const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.5, emissive: color, emissiveIntensity: 0.22, ...o });
// a bow: a ring lying in the plane of the stem (seen whole when the key hangs, thin when it is held level)
const bow = (R, r, z) => new THREE.TorusGeometry(R, r, 10, 36).rotateX(Math.PI / 2).translate(0, 0, z + R);

// kinds: the tip is at the origin, the stem runs to +z; userData.grip = where the fingers hold the bow
export function key(u, kind, color) {
  const g = new THREE.Group(); g.name = `key-${kind}`;
  const m = std(color), geos = [];
  let grip = 0.2;
  if (kind === 'clover') {
    geos.push(...clover(0.12), rodZ(0.015, 0.115, 0.14), tube([[0, 0, 0.135], [0.006, 0, 0.15], [0.022, 0, 0.16], [0.014, 0, 0.176]], 0.013, 16), rodZ(0.022, 0.118, 0.126), bow(0.031, 0.009, 0.168).translate(0.012, 0, 0));
    g.add(solid(u, std(0xd8d0b8, { emissiveIntensity: 0.4 }), 'clover-face', ...clover(0.006, -0.012, -0.002), ...clover(0.006, -0.012, 0.116)));
    grip = 0.222;
  } else if (kind === 'big') {
    geos.push(rbox(0.15, 0.19, 0.035, 0.008).translate(0, -0.035, 0.018), rodZ(0.028, 0, 0.19), rodZ(0.04, 0.15, 0.168), bow(0.052, 0.015, 0.19)); grip = 0.28;
  } else if (kind === 'flat') {
    geos.push(rbox(0.012, 0.1, 0.05, 0.003).translate(0, -0.02, 0.025), rodZ(0.014, 0, 0.17), rodZ(0.024, 0.13, 0.142), bow(0.035, 0.01, 0.168)); grip = 0.225;
  } else {
    geos.push(rodZ(0.008, 0, 0.11, 10), rbox(0.008, 0.028, 0.02, 0.002).translate(0, -0.012, 0.012), bow(0.022, 0.0065, 0.108)); grip = 0.142;
  }
  g.add(solid(u, m, `${kind}-metal`, ...geos));
  g.userData.grip = grip * u;
  return g;
}
export function ringAndHook(u) {
  const g = new THREE.Group(); g.name = 'key-ring';
  g.add(solid(u, mat.metal(0xb08a3c), 'ring', new THREE.TorusGeometry(0.14, 0.0105, 10, 64).scale(1.25, 0.56, 1)));
  g.add(solid(u, mat.metal(0x6a625a), 'hook', tube([[0, 0.135, -0.06], [0, 0.13, 0.005], [0, 0.085, 0.018], [0, 0.055, 0.004], [0, 0.07, -0.014]], 0.01, 24)));
  return g;
}
export function post(u, h) {
  return solid(u, mat.wood(u, 0x4a2c18, { along: 'y' }), 'post', rbox(0.075, h, 0.06, 0.012).translate(0, h / 2, 0));
}
export function chest(u, w = 0.6, d = 0.26) {
  const g = new THREE.Group(); g.name = 'chest';
  const oak = mat.wood(u, 0x8c5626, { light: 0.3 }), iron = std(0x2c2a2c, { emissiveIntensity: 0.3 }), H = 0.37;
  g.add(solid(u, oak, 'chest-body', rbox(w, H, d, 0.014).translate(0, H / 2, -d / 2)));
  const bands = [], studs = [];
  for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) {
    bands.push(rbox(0.045, H + 0.006, d + 0.012, 0.005).translate(x, H / 2, -d / 2));
    for (const y of [0.04, 0.19, 0.33]) studs.push(ball(0.011, x, y, 0.009, 1, 1, 0.6));
  }
  bands.push(rbox(w + 0.008, 0.028, d + 0.01, 0.005).translate(0, 0.015, -d / 2));
  g.add(solid(u, iron, 'iron-bands', ...bands, ...studs));
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.y = H * u; g.add(lid);
  lid.add(solid(u, oak, 'lid-wood', rbox(w + 0.02, 0.085, d + 0.02, 0.03).translate(0, 0.045, -d / 2)));
  lid.add(solid(u, iron, 'lid-iron', ...[-w / 2 + 0.04, w / 2 - 0.04].map((x) => rbox(0.045, 0.092, d + 0.03, 0.008).translate(x, 0.046, -d / 2)), rbox(w + 0.03, 0.016, d + 0.03, 0.004).translate(0, 0.01, -d / 2)));
  g.userData.lid = lid; g.userData.H = H;
  return g;
}
// the brass lock plate (middle at the keyhole) and its round plug, which turns with the key
export function lock(u) {
  const g = new THREE.Group(); g.name = 'lock';
  const brass = mat.metal(0xa87c30);
  g.add(solid(u, brass, 'lock-plate', rbox(0.25, 0.27, 0.018, 0.04).translate(0, -0.008, 0.004)));
  g.add(solid(u, std(0x5a4018), 'lock-rivets', ...[[-0.096, 0.095], [0.096, 0.095], [-0.096, -0.11], [0.096, -0.11]].map(([x, y]) => ball(0.012, x, y, 0.014, 1, 1, 0.6)), new THREE.TorusGeometry(0.108, 0.005, 8, 56).translate(0, -0.012, 0.014)));
  const plug = new THREE.Group(); plug.name = 'plug'; g.add(plug);
  plug.add(solid(u, mat.metal(0xc8983c), 'plug-face', rodZ(0.103, 0.008, 0.016, 56).translate(0, -0.012, 0)));
  plug.add(solid(u, std(0xffe29a, { emissiveIntensity: 0.55 }), 'keyway-rim', ...clover(0.004, 0.13, 0.0155)));
  plug.add(solid(u, new THREE.MeshBasicMaterial({ color: 0x0c0806 }), 'keyway', ...clover(0.004, 0.025, 0.0175)));
  g.userData.plug = plug;
  return g;
}
export function planks(u, w, d) {
  const g = new THREE.Group(); g.name = 'planks';
  const m = mat.wood(u, 0x54341c), n = 4, list = [];
  for (let i = 0; i < n; i++) list.push(rbox(w, 0.045, d / n - 0.005, 0.008).translate(0, -0.0225, -d / 2 + (i + 0.5) * d / n));
  g.add(solid(u, m, 'table-top', ...list));
  g.add(solid(u, mat.wood(u, 0x3c2412, { along: 'y' }), 'table-legs', ...[-1, 1].map((s) => rbox(0.055, 0.15, 0.055, 0.01).translate(s * (w / 2 - 0.08), -0.11, d / 2 - 0.08))));
  return g;
}
export function rafters(u) {
  const list = [], r = (w, h, x, y, a) => rbox(w, h, 0.05, 0.01).rotateZ(a).translate(x, y, 0);
  list.push(r(0.82, 0.07, 0.3, 0.97, 0.5), r(0.82, 0.07, 1.0, 0.97, -0.5), r(0.07, 0.95, 0.04, 0.3, 0), r(0.66, 0.05, 0.65, 0.93, 0));
  return solid(u, mat.wood(u, 0x2a190e), 'rafters', ...list);
}
