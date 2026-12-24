// Props for q-grandpa-ward: the pale green room with a tree in the window, the white hospital bed with rails and raised
// back, the leg in plaster in its sling, drip stand, monitor on a cabinet, chair, fruit basket, tray and felt pen.
import * as THREE from 'three';
import { still, ball, ring, tube, pillow, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

const WHITE = 0xf8f8f4, STEEL = 0xaab6c2, BLUE = 0x8fc3e8;
const rod = (a, b, r, c) => [[tube([a, b], r, 6), c], [ball(r, ...a, 1, 1, 1, 10), c], [ball(r, ...b, 1, 1, 1, 10), c]];

export function ward(u) {
  const g = new THREE.Group(); g.name = 'ward';
  g.add(solid(u, mat.plaster(u, 0xb8dcc0), 'wall', rbox(1.22, 1.1, 0.02, 0.006).translate(0.84, 0.55, -0.43)));
  g.add(solid(u, mat.china(0xd8d4c4), 'floor', rbox(1.28, 0.03, 0.92, 0.006).translate(0.82, -0.016, 0.03)));
  const X = 0.62, Y = 0.93, W = [[pillow(0.36, 0.3, 0.015, 0.2).translate(X, Y, -0.415), 0xaadcf6],
    [ball(0.095, X + 0.05, Y + 0.02, -0.405, 1.1, 0.95, 0.1), 0x58a050], [ball(0.07, X - 0.03, Y - 0.02, -0.403, 1.1, 0.9, 0.1), 0x6cb45c], [ball(0.06, X + 0.09, Y - 0.04, -0.401, 1, 0.9, 0.1), 0x4a8c44],
    [pillow(0.022, 0.13, 0.008, 0.4).translate(X + 0.045, Y - 0.085, -0.4), 0x7a5034], [pillow(0.34, 0.04, 0.008, 0.5).translate(X, Y - 0.13, -0.399), 0x8cc878]];
  for (const x of [-0.185, 0, 0.185]) W.push(...rod([X + x, Y - 0.16, -0.39], [X + x, Y + 0.16, -0.39], 0.011, WHITE));
  for (const y of [-0.16, 0.16]) W.push(...rod([X - 0.19, Y + y, -0.39], [X + 0.19, Y + y, -0.39], 0.013, WHITE));
  W.push([rbox(1.21, 0.05, 0.012, 0.004).translate(0.84, 0.36, -0.415), 0x86b898], [rbox(1.21, 0.035, 0.012, 0.003).translate(0.84, 0.02, -0.415), WHITE]);
  g.add(still(u, W, 'window', { glow: 0.45 }));
  return g;
}

// the bed lies along x, head end left; mattress top at y = 0.36
export function hospitalBed(u) {
  const g = new THREE.Group(); g.name = 'hospital-bed';
  const L = [];
  for (const [x, h] of [[0.2, 0.7], [1.03, 0.47]]) {
    for (const z of [-0.17, 0.17]) L.push(...rod([x, 0.04, z], [x, h, z], 0.018, STEEL), [ball(0.03, x, 0.03, z, 0.7, 1, 1), 0x444a54]);
    L.push(...rod([x, h, -0.17], [x, h, 0.17], 0.018, STEEL), ...rod([x, h - 0.1, -0.17], [x, h - 0.1, 0.17], 0.01, STEEL));
  }
  // the side rail at the front, low enough to see him over it
  for (const x of [0.62, 0.74, 0.86, 0.98]) L.push(...rod([x, 0.25, 0.185], [x, 0.36, 0.185], 0.007, STEEL));
  L.push(...rod([0.6, 0.365, 0.185], [1.0, 0.365, 0.185], 0.014, STEEL));
  g.add(still(u, [
    [rbox(0.82, 0.16, 0.33, 0.03).translate(0.615, 0.19, 0), 0xe4e8ea], [rbox(0.82, 0.075, 0.33, 0.035).translate(0.615, 0.31, 0), WHITE],
    [rbox(0.07, 0.42, 0.34, 0.03).rotateZ(0.42).translate(0.29, 0.51, -0.06), 0xe4e8ea],
    // the blanket over his lap and the good leg
    [pillow(0.34, 0.13, 0.32, 0.55).translate(0.53, 0.36, 0.015), BLUE], [pillow(0.44, 0.075, 0.17, 0.7).translate(0.78, 0.355, 0.08), BLUE],
    [pillow(0.64, 0.17, 0.025, 0.3).translate(0.68, 0.29, 0.165), BLUE], [rbox(0.06, 0.03, 0.33, 0.014).translate(0.41, 0.42, 0.015), WHITE],
  ], 'bedding', { glow: 0.22 }));
  // the frame the plaster hangs from
  L.push(...rod([1.05, 0.36, -0.15], [1.05, 0.94, -0.15], 0.015, STEEL), ...rod([1.05, 0.94, -0.15], [0.93, 0.94, 0.04], 0.013, STEEL), [ring(0.022, 0.008).rotateX(Math.PI / 2).translate(0.93, 0.92, 0.04), 0x444a54]);
  g.add(still(u, L, 'bed-rails', { glow: 0.2, roughness: 0.3 }));
  return g;
}
export const pillowPart = (u) => still(u, [[pillow(0.24, 0.3, 0.09, 0.75), 0xffffff]], 'pillow', { glow: 0.3 });

export const LEG = { len: 0.37, r: 0.062 };
// a leg in thick plaster along +x from the hip; bare toes at the end
export function plasterLeg(u) {
  const g = new THREE.Group(); g.name = 'plaster-leg';
  const { len, r } = LEG;
  // pyjama leg down to the knee, rolled up; plaster on the shin and on a foot that stands up from it; five bare toes
  const SKIN = 0xf2bd92, CLOTH = 0xa9d6f4, knee = 0.13, stripe = [0.5, 1.3, 2.1, 2.9].map((q) => [tube([[-0.02, 0, 0], [knee, 0, 0]].map(([x]) => [x, Math.cos(q) * r * 1.27, Math.sin(q) * r * 1.27]), 0.005, 4), 0x3f74c0]);
  g.add(still(u, [[G.cyl(r * 1.2, r * 1.3, knee + 0.02, knee / 2 - 0.01, 0, 0, 0, 0, -Math.PI / 2, 32), CLOTH], [ball(r * 1.3, -0.02, 0, 0), CLOTH], ...stripe,
    [new THREE.TorusGeometry(r * 1.17, 0.017, 10, 32).rotateY(Math.PI / 2).translate(knee, 0, 0), 0x3f74c0],
    [G.cyl(r * 0.86, r * 1.06, len - 0.06, (len - 0.06) / 2, 0, 0, 0, 0, -Math.PI / 2, 32), WHITE],
    [ball(r * 1.02, len - 0.035, -0.002, 0), WHITE], [ball(0.062, len - 0.01, 0.055, 0, 0.8, 1.5, 0.98), WHITE],
    ...[0, 1, 2, 3, 4].map((i) => [ball(0.027 - i * 0.003, len - 0.012, 0.152 - i * 0.007, 0.044 - i * 0.023, 0.9, 1.15, 0.9), SKIN])], 'plaster', { glow: 0.3 }));
  return g;
}

// a little cat drawn on the front of the plaster: one strip that is drawn on by its draw range; points in the leg's frame
const stroke = (pts, n) => pts.slice(1).flatMap((p, i) => Array.from({ length: n }, (_, k) => [pts[i][0] + (p[0] - pts[i][0]) * k / n, pts[i][1] + (p[1] - pts[i][1]) * k / n])).concat([pts.at(-1)]);
const circle = (cx, cy, rx, ry, n = 24) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * 6.283 + 1.57) * rx, cy + Math.sin(i / n * 6.283 + 1.57) * ry]);
export function catDrawing(u, cx) {
  const lines = [circle(0, 0, 0.036, 0.029), stroke([[-0.033, 0.012], [-0.034, 0.044], [-0.014, 0.027]], 6), stroke([[0.014, 0.027], [0.034, 0.044], [0.033, 0.012]], 6),
    circle(-0.013, 0.005, 0.004, 0.006, 8), circle(0.013, 0.005, 0.004, 0.006, 8), stroke([[-0.008, -0.009], [0, -0.014], [0.008, -0.009]], 4),
    stroke([[-0.018, -0.008], [-0.055, -0.004]], 4), stroke([[-0.018, -0.014], [-0.052, -0.022]], 4), stroke([[0.018, -0.008], [0.055, -0.004]], 4), stroke([[0.018, -0.014], [0.052, -0.022]], 4)];
  const at = ([x, y]) => new THREE.Vector3(cx + x * 1.3, y * 1.25, Math.sqrt(Math.max(0, LEG.r ** 2 - (y * 1.25) ** 2)) + 0.005);
  const curves = lines.map((l) => new THREE.CatmullRomCurve3(l.map((p) => at(p).multiplyScalar(u))));
  const len = curves.map((c) => c.getLength()), total = len.reduce((a, b) => a + b, 0);
  // all strokes in ONE mesh, in drawing order, so the draw range draws them on one after the other
  const geos = curves.map((c) => new THREE.TubeGeometry(c, 40, 0.0052 * u, 6)), pos = [], idx = [];
  for (const g of geos) { const base = pos.length / 3; pos.push(...g.attributes.position.array); for (const i of g.index.array) idx.push(i + base); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1c1a2c })); mesh.name = 'ink';
  const g = new THREE.Group(); g.name = 'drawing'; g.add(mesh);
  // k 0..1 of the whole drawing -> returns where the pen is (leg frame, group units)
  g.userData.draw = (k) => {
    let left = k * total, tip = curves[0].getPointAt(0), count = 0;
    for (let i = 0; i < curves.length; i++) {
      const f = Math.min(1, Math.max(0, left / len[i]));
      count += Math.round(f * 40) * 36;
      if (left > 0) tip = curves[i].getPointAt(f);
      // the pen travels to the next stroke instead of jumping there
      if (left > 0 && i && f < 0.6) tip.lerp(curves[i - 1].getPointAt(1), 1 - f / 0.6);
      left -= len[i];
    }
    geo.setDrawRange(0, count); mesh.visible = count > 0;
    return tip;
  };
  return g;
}

export function dripStand(u) {
  const g = new THREE.Group(); g.name = 'drip-stand';
  g.add(still(u, [...rod([0, 0.03, 0], [0, 1.07, 0], 0.012, STEEL), ...rod([-0.08, 0.03, 0], [0.08, 0.03, 0], 0.012, STEEL), ...rod([0, 0.03, -0.06], [0, 0.03, 0.06], 0.012, STEEL),
    ...rod([-0.075, 1.07, 0], [0.075, 1.07, 0], 0.009, STEEL), ...rod([-0.068, 1.07, 0], [-0.068, 1.045, 0], 0.005, STEEL), [pillow(0.084, 0.085, 0.045, 0.7).translate(-0.068, 0.945, 0), 0x6cbcee], [ball(0.016, -0.068, 0.865, 0), 0xd8eef8]], 'pole', { roughness: 0.3 }));
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.075 * u, 24, 16), mat.glass(0xd8f0ff, 0.6)); bag.name = 'bag'; bag.scale.set(0.8, 1.25, 0.45); bag.position.set(-0.068 * u, 0.965 * u, 0); g.add(bag);
  return g;
}

export function monitorCabinet(u) {
  const g = new THREE.Group(); g.name = 'cabinet';
  g.add(still(u, [[rbox(0.2, 0.42, 0.15, 0.015).translate(0, 0.21, 0), 0xf0ece0], [rbox(0.16, 0.1, 0.01, 0.006).translate(0, 0.32, 0.077), 0xd8d2c0], [rbox(0.16, 0.2, 0.01, 0.006).translate(0, 0.13, 0.077), 0xd8d2c0],
    [ball(0.009, 0, 0.32, 0.087), 0x6a7888], ...rod([0.04, 0.42, -0.04], [0.04, 0.9, -0.04], 0.012, STEEL),
    [rbox(0.22, 0.16, 0.05, 0.022).translate(0.02, 0.96, -0.035), 0xe8eaec], [rbox(0.188, 0.126, 0.012, 0.008).translate(0.02, 0.96, -0.008), 0x10242a]], 'cabinet-body', { glow: 0.22 }));
  const wave = [[-0.085, 0], [-0.05, 0], [-0.035, 0.014], [-0.02, -0.006], [-0.01, 0], [0.012, 0.042], [0.026, -0.022], [0.036, 0], [0.056, 0.014], [0.072, 0], [0.085, 0]];
  const curve = new THREE.CatmullRomCurve3(wave.map(([x, y]) => new THREE.Vector3((0.02 + x) * u, (0.95 + y) * u, 0.002 * u)), false, 'centripetal');
  const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 70, 0.0042 * u, 6), new THREE.MeshBasicMaterial({ color: 0x46e08a })); line.name = 'trace'; g.add(line);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.009 * u, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd8ffe4 })); dot.name = 'dot'; g.add(dot);
  g.userData.beat = (k) => dot.position.copy(curve.getPointAt(k));
  return g;
}

export function chair(u, h) {
  const w = [];
  for (const x of [-0.07, 0.07]) w.push(...rod([x, 0, 0.06], [x, h, 0.06], 0.014, 0xc88a4c), ...rod([x, 0, -0.07], [x, h + 0.19, -0.08], 0.014, 0xc88a4c));
  w.push([rbox(0.18, 0.03, 0.16, 0.012).translate(0, h - 0.015, 0), 0x3f8f80], [rbox(0.17, 0.07, 0.022, 0.01).translate(0, h + 0.16, -0.078), 0x3f8f80]);
  return still(u, w, 'chair', { glow: 0.22 });
}

export function basket(u) {
  const prof = [[0.0001, 0], [0.05, 0.002], [0.066, 0.03], [0.072, 0.055], [0.064, 0.055], [0.0001, 0.035]];
  const list = [[lathe(prof), 0xb47838], [ring(0.07, 0.007, 0, 0.055, 0), 0x8a5424], [ring(0.066, 0.004, 0, 0.032, 0), 0x8a5424],
    [tube([[-0.068, 0.055, 0], [-0.045, 0.13, 0], [0, 0.152, 0], [0.045, 0.13, 0], [0.068, 0.055, 0]], 0.007, 20), 0x8a5424],
    [ball(0.031, -0.03, 0.062, 0.01), 0xf59a20], [ball(0.03, 0.005, 0.06, -0.028), 0x8cbc3c],
    [tube([[-0.01, 0.06, 0.03], [0.025, 0.09, 0.02], [0.06, 0.088, -0.005]], 0.013, 14), 0xffd83c]];
  return still(u, list, 'basket', { glow: 0.3 });
}
export const apple = (u) => still(u, [[ball(0.034, 0, 0, 0, 1, 0.95, 1), 0xd8262c], [tube([[0, 0.028, 0], [0.008, 0.048, 0]], 0.004), 0x5a3a1c], [ball(0.012, 0.017, 0.042, 0, 1.3, 0.35, 0.8), 0x58a048]], 'apple', { glow: 0.3, roughness: 0.4 });
export const tray = (u) => still(u, [[rbox(0.19, 0.016, 0.11, 0.007), 0x6a8ab8], [lathe([[0.0001, 0], [0.022, 0], [0.027, 0.05], [0.022, 0.048], [0.018, 0.008], [0.0001, 0.008]]).translate(-0.04, 0.008, 0), WHITE], [rbox(0.055, 0.025, 0.04, 0.01).translate(0.04, 0.02, 0), 0xffc0c8]], 'tray', { glow: 0.3 });
// a thick felt pen along +y, tip at y = 0
export const pen = (u) => still(u, [[G.cyl(0.012, 0.012, 0.075, 0, 0.055, 0), 0x2a2a3a], [G.cyl(0.012, 0.004, 0.02, 0, 0.01, 0), 0xd0d4da], [ball(0.005, 0, 0.002, 0), 0x1c1a2c], [ball(0.013, 0, 0.095, 0), 0xe2533a]], 'pen');
