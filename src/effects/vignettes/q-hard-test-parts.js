// Props of q-hard-test: the exam hall (wall, high windows, clock), desks and chairs, the exam paper, pencil, waste paper.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe, tube } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const TILT = 0.55;                        // the front desk's top leans this far toward the viewer
export const CLOCK = [0.66, 1.13, -0.37];

function arch(w, h, x, y, z, d) {                // a tall window with a round head, its foot at y
  const s = new THREE.Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }).translate(x, y, z);
}

export function hall() {
  const g = new THREE.Group(); g.name = 'hall';
  g.add(solid(1, mat.plaster(1, 0x8fa39a), 'wall', rbox(1.26, 1.26, 0.03, 0.01).translate(0.85, 0.63, -0.425)));
  g.add(solid(1, mat.wood(1, 0x5d4030, { along: 'x' }), 'wainscot', rbox(1.26, 0.3, 0.03, 0.008).translate(0.85, 0.15, -0.4), rbox(1.26, 0.028, 0.05, 0.008).translate(0.85, 0.31, -0.392)));
  const list = [];
  for (const x of [0.36, 0.96, 1.29]) {
    list.push([arch(0.21, 0.47, x, 0.6, -0.42, 0.018), 0xf0ead8], [arch(0.172, 0.43, x, 0.618, -0.405, 0.012), 0xb9dcf2]);
    list.push([rbox(0.01, 0.42, 0.012, 0.003).translate(x, 0.83, -0.39), 0xf0ead8]);
    for (const y of [0.74, 0.87]) list.push([rbox(0.175, 0.01, 0.012, 0.003).translate(x, y, -0.39), 0xf0ead8]);
    list.push([rbox(0.24, 0.028, 0.04, 0.008).translate(x, 0.595, -0.4), 0xf0ead8]);
  }
  g.add(still(1, list, 'windows', { glow: 0.22 }));
  const c = [[G.cyl(0.108, 0.108, 0.035, 0, 0, 0, Math.PI / 2, 0, 0, 48), 0x2b2320], [G.cyl(0.092, 0.092, 0.04, 0, 0, 0.001, Math.PI / 2, 0, 0, 48), 0xfbf7ea],
    [G.torus(0.1, 0.009, Math.PI * 2, 0, 0, 0.02, 0), 0x9a7b45]];
  for (let i = 0; i < 12; i++) c.push([rbox(0.007, i % 3 ? 0.012 : 0.022, 0.004, 0.0015).translate(0, i % 3 ? 0.074 : 0.069, 0.023).rotateZ((i * Math.PI) / 6), 0x2b2320]);
  c.push([rbox(0.012, 0.052, 0.005, 0.002).translate(0, 0.02, 0.026).rotateZ(-2.1), 0x23201e]);
  const face = still(1, c, 'clock', { glow: 0.12 }); face.position.set(...CLOCK); g.add(face);
  const hand = still(1, [[rbox(0.009, 0.092, 0.005, 0.002).translate(0, 0.031, 0), 0x23201e], [G.sphere(0.012), 0xb42a22]], 'minute-hand');
  hand.position.set(CLOCK[0], CLOCK[1], CLOCK[2] + 0.033); g.add(hand);
  return { g, hand };
}

const METAL = 0x555b66, TOP = 0xc08a55;
function legs(list, w, h, d) {
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) list.push([G.cyl(0.0085, 0.0085, h, x, h / 2, z, 0, 0, 0, 10), METAL]);
}

export function frontDesk() {                    // origin on the floor under the middle of its top (height 0.355)
  const g = new THREE.Group(); g.name = 'front-desk';
  const list = []; legs(list, 0.5, 0.31, 0.13); g.add(still(1, list, 'front-legs'));
  const top = still(1, [[rbox(0.56, 0.028, 0.27, 0.009), TOP], [rbox(0.5, 0.014, 0.012, 0.004).translate(0, 0.02, 0.122), 0x8d5f37]], 'front-top');
  top.position.y = 0.355; top.rotation.x = TILT; g.add(top);
  return g;
}

export function smallDesk(chair = true) {
  const list = [[rbox(0.27, 0.022, 0.15, 0.007).translate(0, 0.27, 0.13), TOP]];
  for (const x of [-0.115, 0.115]) for (const z of [0.08, 0.18]) list.push([G.cyl(0.007, 0.007, 0.26, x, 0.13, z, 0, 0, 0, 10), METAL]);
  list.push([rbox(0.21, 0.004, 0.11, 0.0015).translate(0, 0.284, 0.13).rotateY(0.02), 0xfaf6ea]);
  if (chair) {
    list.push([rbox(0.17, 0.02, 0.13, 0.008).translate(0, 0.15, -0.04), 0x9a6c42], [rbox(0.17, 0.08, 0.018, 0.008).translate(0, 0.3, -0.11), 0x9a6c42]);
    for (const x of [-0.07, 0.07]) list.push([G.cyl(0.006, 0.006, 0.15, x, 0.075, 0.01, 0, 0, 0, 8), METAL], [G.cyl(0.006, 0.006, 0.33, x, 0.165, -0.11, 0, 0, 0, 8), METAL]);
  }
  return still(1, list, 'desk');
}

export function chair(seat) {
  const list = [[rbox(0.24, 0.026, 0.18, 0.01).translate(0, seat - 0.015, -0.03), 0x9a6c42], [rbox(0.25, 0.1, 0.022, 0.01).translate(0, seat + 0.17, -0.14), 0x9a6c42]];
  for (const x of [-0.105, 0.105]) list.push([G.cyl(0.008, 0.008, seat, x, seat / 2, 0.04, 0, 0, 0, 8), METAL], [G.cyl(0.008, 0.008, seat + 0.2, x, (seat + 0.2) / 2, -0.14, 0, 0, 0, 8), METAL]);
  return still(1, list, 'chair');
}

export const BOXES = [[0.03, 0.035], [0.09, -0.015]];          // the two boxes he ticks (on the paper)

export function examPaper() {                    // faces +z, 0.3 x 0.22: a ruled head, rows of empty boxes, grey lines
  const g = new THREE.Group(); g.name = 'exam';
  const flat = (w, h, x, y, color, z = 0.0035) => [new THREE.PlaneGeometry(w, h).translate(x, y, z), color];
  const list = [[rbox(0.3, 0.22, 0.005, 0.002), 0xfdfaf0], flat(0.13, 0.014, -0.065, 0.088, 0x6d6f77), flat(0.07, 0.022, 0.095, 0.086, 0xb9bbc2)];
  for (let r = 0; r < 3; r++) {
    const y = 0.035 - r * 0.05;
    list.push(flat(0.1, 0.008, -0.08, y + 0.008, 0x9a9ca4), flat(0.075, 0.008, -0.092, y - 0.01, 0xaeb0b8));
    for (let c = 0; c < 3; c++) {
      const x = 0.03 + c * 0.04;
      list.push(flat(0.03, 0.03, x, y, 0x363a45, 0.0032), flat(0.022, 0.022, x, y, 0xfdfaf0, 0.0036));
    }
  }
  g.add(still(1, list, 'sheet-print', { glow: 0.18 }));
  const ticks = BOXES.map(([x, y], i) => {
    const t = still(1, [[rbox(0.02, 0.008, 0.003, 0.001).rotateZ(-0.75).translate(-0.009, -0.003, 0), 0x17244f], [rbox(0.042, 0.008, 0.003, 0.001).rotateZ(0.9).translate(0.011, 0.008, 0), 0x17244f]], 'tick-' + i);
    t.position.set(x, y, 0.006); g.add(t); return t;
  });
  return { g, ticks };
}

export function pencil() {                       // lies along x, middle at the origin, 0.17 long
  return still(1, [
    [G.cyl(0.0125, 0.0125, 0.11, -0.005, 0, 0, 0, 0, Math.PI / 2, 14), 0xf2b41c],
    [G.cyl(0.0128, 0.0128, 0.016, -0.068, 0, 0, 0, 0, Math.PI / 2, 14), 0xc9ced6],
    [G.cyl(0.012, 0.012, 0.018, -0.084, 0, 0, 0, 0, Math.PI / 2, 14), 0xe8798a],
    [lathe([[0.0125, 0], [0.004, 0.026], [0.001, 0.028]]).rotateZ(-Math.PI / 2).translate(0.05, 0, 0), 0xe0b785],
    [lathe([[0.0045, 0], [0.001, 0.012]]).rotateZ(-Math.PI / 2).translate(0.074, 0, 0), 0x2a2a30],
  ], 'pencil');
}

export function wildHair(R, y, color) {          // tufts standing up from a head of radius R whose middle is y up
  const tufts = [[-0.7, 0.75, 0.1, -1], [-0.3, 1, 0.3, -0.5], [0.1, 1.02, 0.1, 0.7], [0.5, 0.9, 0.2, 1], [0.85, 0.55, 0, 1], [-0.95, 0.35, 0, -1], [0, 0.95, -0.3, 0.3]];
  return still(1, tufts.map(([a, b, c, curl]) => {
    const n = new THREE.Vector3(a, b, c).normalize(), p = (k, s) => [n.x * R * k + s, y + n.y * R * k + Math.abs(s) * 0.3, n.z * R * k];
    return [tube([p(0.82, 0), p(1.13, curl * 0.01), p(1.27, curl * 0.042)], 0.0095), color];
  }), 'tufts');
}

export function crumpled(i) {                    // a ball of screwed-up paper, radius about 0.05
  const g = new THREE.IcosahedronGeometry(0.047, 4), p = g.attributes.position, v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k);
    const n = Math.abs(Math.sin(v.x * 52 + i + v.y * 23)) + Math.abs(Math.sin(v.y * 61 + i * 2 - v.z * 31)) + Math.abs(Math.sin(v.z * 47 - i + v.x * 19)) - 1.9;
    v.multiplyScalar(1 + 0.2 * n); p.setXYZ(k, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}

export function tray() {                         // the stand where papers are handed in
  return still(1, [[rbox(0.14, 0.018, 0.13, 0.006).translate(0, 0.29, 0), 0x7a5236], [G.cyl(0.012, 0.012, 0.28, 0, 0.14, 0, 0, 0, 0, 12), METAL],
    [rbox(0.11, 0.016, 0.09, 0.006).translate(0, 0.008, 0), METAL], [rbox(0.1, 0.02, 0.08, 0.002).translate(0, 0.308, 0), 0xf3efe2]], 'tray');
}
export const dropShape = () => G.sphere(0.012, 0, 0, 0, 1, 1.5, 0.8);
export { pillow };
