// Props of 社長: the corner office (carpet, window wall, skyline), the great desk and what lies on it, the black leather
// chair and the bulldog in his pin-stripe jacket. All lengths x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { mat, rbox, solid, joined } from './scene-kit.js';
import { rand } from './timeline.js';

const M = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export function office(u) {
  const g = new THREE.Group(); g.name = 'office';
  const carpet = mat.cloth(u, 0x6b2430), band = M(0xb08a48, 0.8), frame = M(0x2a211c, 0.4, 0.5);
  g.add(solid(u, carpet, 'carpet', rbox(1.3, 0.05, 0.8, 0.012).translate(0.8, -0.025, -0.03)));
  g.add(solid(u, band, 'carpet-band', rbox(1.2, 0.006, 0.014, 0.002).translate(0.8, 0.001, 0.32), rbox(0.014, 0.006, 0.68, 0.002).translate(0.2, 0.001, -0.02), rbox(0.014, 0.006, 0.68, 0.002).translate(1.4, 0.001, -0.02)));
  const bars = [rbox(1.12, 0.045, 0.04, 0.008).translate(0.87, 0.012, -0.4), rbox(1.12, 0.04, 0.04, 0.008).translate(0.87, 1.02, -0.4), rbox(1.12, 0.012, 0.016, 0.003).translate(0.87, 0.77, -0.4)];
  for (const x of [0.32, 0.59, 0.87, 1.15, 1.42]) bars.push(rbox(0.018, 1.02, 0.03, 0.004).translate(x, 0.52, -0.4));
  g.add(solid(u, frame, 'window-frame', ...bars));
  // the evening sky in the windows, then the skyline
  const pane = new THREE.PlaneGeometry(1.1, 1.01, 1, 3).translate(0.87, 0.515, -0.53), y = pane.attributes.position, c = [];
  const tones = [0xffb066, 0xf08a6a, 0x9a6a9a, 0x3c4a86].map((h) => new THREE.Color(h)).reverse();
  for (let i = 0; i < y.count; i++) c.push(...tones[Math.floor(i / 2)].toArray());
  pane.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.add(solid(u, new THREE.MeshBasicMaterial({ vertexColors: true }), 'evening-sky', pane));
  const far = [], near = [], lit = [];
  const tower = (list, x, w, h, z, i) => {
    list.push(rbox(w, h, 0.04, 0.006).translate(x, h / 2, z), rbox(w * 0.5, 0.035, 0.03, 0.005).translate(x + w * 0.1 * (rand(i, 3) - 0.5), h + 0.016, z));
    if (rand(i, 7) > 0.6) list.push(G.cyl(0.003, 0.004, 0.08, x, h + 0.07, z));
    for (let r = 0; r < Math.floor(h / 0.035) - 1; r++) for (let c = 0; c < 3; c++) if (rand(i * 31 + r, c) > 0.55)
      lit.push(new THREE.PlaneGeometry(w * 0.17, 0.013).translate(x + (c - 1) * w * 0.28, 0.06 + r * 0.035, z + 0.022));
  };
  [0.4, 0.55, 0.69, 0.82, 0.98, 1.11, 1.24, 1.36].forEach((x, i) => tower(i % 2 ? near : far, x, 0.09 + rand(i, 1) * 0.04, 0.36 + rand(i, 2) * 0.28 + (i === 6 ? 0.1 : 0), i % 2 ? -0.45 : -0.49, i));
  g.add(solid(u, M(0x4a4470, 0.9, 0, { emissive: 0x2a2448 }), 'towers-far', ...far), solid(u, M(0x2e2a4c, 0.9, 0, { emissive: 0x141228 }), 'towers-near', ...near));
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xffd58a }), 'tower-lights', ...lit));
  return g;
}

export const DESK = { x: 0.8, z: 0.06, top: 0.3, w: 0.78 };
export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  const wood = mat.wood(u, 0x4a2414, { along: 'x' }), brass = M(0xd0a548, 0.3, 0.55, { emissive: 0x3a2808 });
  const { x, z, top, w } = DESK, geo = [rbox(w, 0.035, 0.25, 0.012).translate(x, top - 0.018, z), rbox(w - 0.05, 0.022, 0.23, 0.006).translate(x, top - 0.045, z)];
  for (const s of [-1, 1]) geo.push(rbox(0.19, 0.25, 0.2, 0.008).translate(x + s * 0.27, 0.125, z), rbox(0.14, 0.17, 0.012, 0.004).translate(x + s * 0.27, 0.13, z + 0.102), rbox(0.205, 0.028, 0.215, 0.006).translate(x + s * 0.27, 0.015, z));
  geo.push(rbox(0.36, 0.2, 0.02, 0.005).translate(x, 0.145, z + 0.06), rbox(0.28, 0.13, 0.014, 0.004).translate(x, 0.15, z + 0.074));
  g.add(solid(u, wood, 'desk-wood', ...geo));
  const trim = [rbox(w - 0.02, 0.006, 0.006, 0.002).translate(x, top - 0.034, z + 0.122)];
  for (const s of [-1, 1]) trim.push(G.sphere(0.011, x + s * 0.27, 0.19, z + 0.112), G.sphere(0.011, x + s * 0.27, 0.085, z + 0.112));
  g.add(solid(u, brass, 'desk-brass', ...trim));
  // the brass lamp
  const lx = x - 0.33, lz = z - 0.03;
  g.add(solid(u, brass, 'lamp', lathe([[0.001, 0], [0.042, 0], [0.04, 0.012], [0.012, 0.022], [0.008, 0.03]]).translate(lx, top, lz), G.cyl(0.006, 0.006, 0.13, lx, top + 0.09, lz),
    lathe([[0.062, 0], [0.058, 0.022], [0.042, 0.046], [0.012, 0.058], [0.001, 0.064]]).translate(lx, top + 0.135, lz), G.torus(0.061, 0.004, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(lx, top + 0.136, lz)));
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xffe2a4 }), 'lamp-bulb', new THREE.CircleGeometry(0.056, 24).rotateX(Math.PI / 2).translate(lx, top + 0.138, lz), ball(0.022, lx, top + 0.13, lz)));
  // pen stand and telephone
  const px = x + 0.21, pz = z - 0.07;
  g.add(still(u, [[rbox(0.075, 0.022, 0.035, 0.008).translate(px, top + 0.011, pz), 0x15120f], [tube([[px - 0.02, top + 0.02, pz], [px - 0.045, top + 0.105, pz]], 0.005, 4), 0x1a1a22],
    [tube([[px + 0.02, top + 0.02, pz], [px + 0.04, top + 0.105, pz]], 0.005, 4), 0x1a1a22], [ball(0.007, px - 0.046, top + 0.108, pz), 0xd0a548], [ball(0.007, px + 0.041, top + 0.108, pz), 0xd0a548]], 'pens', { glow: 0.2, roughness: 0.3 }));
  const tx = x + 0.32, tz = z + 0.02;
  const cord = []; for (let i = 0; i <= 60; i++) cord.push([tx + 0.05 + 0.009 * Math.sin(i * 1.3), top + 0.012 + 0.009 * Math.cos(i * 1.3), tz + 0.03 - i * 0.0011]);
  g.add(still(u, [[pillow(0.11, 0.05, 0.095, 0.4).translate(tx, top + 0.022, tz), 0x23232c], [G.cyl(0.028, 0.028, 0.006, tx, top + 0.048, tz + 0.012, 0.25, 0, 0, 32), 0xcfc8b8], [G.cyl(0.012, 0.012, 0.008, tx, top + 0.051, tz + 0.013, 0.25, 0, 0), 0x23232c],
    [tube([[tx - 0.055, top + 0.07, tz - 0.02], [tx - 0.03, top + 0.082, tz - 0.025], [tx + 0.03, top + 0.082, tz - 0.025], [tx + 0.055, top + 0.07, tz - 0.02]], 0.01, 20), 0x2c2c36],
    [pillow(0.034, 0.026, 0.038, 0.6).translate(tx - 0.056, top + 0.064, tz - 0.02), 0x2c2c36], [pillow(0.034, 0.026, 0.038, 0.6).translate(tx + 0.056, top + 0.064, tz - 0.02), 0x2c2c36], [tube(cord, 0.0028, 120), 0x23232c]], 'telephone', { glow: 0.2, roughness: 0.3 }));
  // the silver bone on its cushion
  const bx = x + 0.17, bz = z + 0.07;
  g.add(still(u, [[pillow(0.18, 0.055, 0.09, 0.55).translate(bx, top + 0.024, bz), 0x8c1630], ...[-1, 1].flatMap((s) => [-1, 1].map((q) => [ball(0.01, bx + s * 0.085, top + 0.024, bz + q * 0.038), 0xe0b450]))], 'cushion', { glow: 0.3 }));
  const bone = [G.cyl(0.016, 0.016, 0.1, bx, top + 0.074, bz, 0, 0, Math.PI / 2, 20)];
  for (const s of [-1, 1]) for (const q of [-1, 1]) bone.push(ball(0.024, bx + s * 0.058, top + 0.074 + q * 0.016, bz, 1, 1, 1, 20));
  g.add(solid(u, M(0xdfe6ee, 0.18, 0.55, { emissive: 0x55606c }), 'silver-bone', ...bone));
  return g;
}

export function inkAndPaper(u) {
  const g = new THREE.Group(); g.name = 'papers';
  const { x, z, top } = DESK;
  g.add(still(u, [[rbox(0.08, 0.024, 0.07, 0.008).translate(x - 0.2, top + 0.012, z + 0.06), 0x1c1a18], [rbox(0.062, 0.008, 0.052, 0.003).translate(x - 0.2, top + 0.025, z + 0.06), 0x9a1f22]], 'ink-pad', { glow: 0.25 }));
  // the sheet lies on a small leather slope, so that it can be seen
  const slope = new THREE.Group(); slope.name = 'slope'; slope.position.set((x - 0.055) * u, (top + 0.048) * u, (z + 0.07) * u); slope.rotation.x = 0.75; g.add(slope);
  slope.add(still(u, [[rbox(0.15, 0.014, 0.14, 0.005).translate(0, -0.01, 0), 0x2e4a36], [rbox(0.12, 0.005, 0.12, 0.002), 0xf6f1e4]], 'sheet', { glow: 0.35 }));
  const print = still(u, [[ball(0.026, 0, 0.004, 0.014, 1.15, 0.08, 0.85), 0xa81c22], ...[-0.036, -0.013, 0.013, 0.036].map((px, i) => [ball(0.0115, px, 0.004, i === 1 || i === 2 ? -0.027 : -0.014, 0.9, 0.2, 1.15), 0xa81c22])], 'paw-print', { glow: 0.3 });
  slope.add(print);
  return { group: g, print };
}

export const CHAIR = { x: 0.8, z: -0.16 };
export function chair(u) {
  const g = new THREE.Group(); g.name = 'chair';
  const hide = new THREE.MeshPhysicalMaterial({ color: 0x1b181d, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: 0x0c0a0e });
  const outline = (hw, y0, y1) => [[-hw, y0, 0], [-hw * 1.06, (y0 + y1) / 2, 0], [-hw * 0.95, y1 - 0.07, 0], [-hw * 0.55, y1, 0], [hw * 0.55, y1, 0], [hw * 0.95, y1 - 0.07, 0], [hw * 1.06, (y0 + y1) / 2, 0], [hw, y0, 0]];
  const shape = new THREE.Shape(); shape.moveTo(-0.165, 0.2); shape.quadraticCurveTo(-0.2, 0.55, -0.175, 0.82); shape.quadraticCurveTo(-0.15, 0.93, 0, 0.93); shape.quadraticCurveTo(0.15, 0.93, 0.175, 0.82); shape.quadraticCurveTo(0.2, 0.55, 0.165, 0.2); shape.closePath();
  const back = [G.slab(shape, 0.05, 0.022).translate(0, 0, -0.11), pillow(0.33, 0.06, 0.24, 0.45).translate(0, 0.22, 0)];
  for (const s of [-1, 1]) back.push(pillow(0.07, 0.6, 0.075, 0.55).translate(s * 0.15, 0.55, -0.075), pillow(0.065, 0.045, 0.21, 0.55).translate(s * 0.19, 0.345, 0), pillow(0.04, 0.13, 0.05, 0.4).translate(s * 0.19, 0.27, -0.03));
  back.push(pillow(0.25, 0.14, 0.07, 0.6).translate(0, 0.83, -0.07), pillow(0.2, 0.09, 0.04, 0.6).translate(0, 0.62, -0.14));
  g.add(solid(u, hide, 'chair-leather', ...back));
  const brass = M(0xc9a050, 0.3, 0.55, { emissive: 0x33240a }), pins = [tube(outline(0.172, 0.24, 0.915).map(([a, b]) => [a, b, -0.066]), 0.004, 60), tube(outline(0.172, 0.24, 0.915).map(([a, b]) => [a, b, -0.145]), 0.004, 60)];
  for (const y of [0.42, 0.55, 0.68]) for (const bx of [-0.08, 0, 0.08]) pins.push(ball(0.009, bx, y, -0.139));
  g.add(solid(u, brass, 'chair-brass', ...pins));
  const foot = [G.cyl(0.022, 0.03, 0.17, 0, 0.11, 0)];
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + 0.3; foot.push(tube([[0, 0.05, 0], [Math.sin(a) * 0.14, 0.028, Math.cos(a) * 0.14]], 0.012, 4), ball(0.018, Math.sin(a) * 0.14, 0.018, Math.cos(a) * 0.14)); }
  g.add(solid(u, M(0x6a6660, 0.35, 0.55), 'chair-foot', ...foot));
  return g;
}

const FAWN = 0xc9874c, CREAM = 0xf6ead6, DARK = 0x2a1a16, JACKET = 0x2c3756, STRIPE = 0xaab4cc;
// the body: hips at the origin, shoulders 0.17 up
export function dogTorso(u) {
  const prof = [[0.001, 0], [0.1, 0.005], [0.112, 0.06], [0.118, 0.12], [0.112, 0.165], [0.08, 0.2], [0.04, 0.215], [0.001, 0.22]], D = 0.78;
  const list = [[lathe(prof).scale(1, 1, D), JACKET]];
  for (let i = -8; i <= 8; i++) { const a = i * 0.19; if (Math.abs(i) < 2) continue; list.push([tube(prof.slice(1, 7).map(([r, y]) => [Math.sin(a) * (r + 0.0005), y, Math.cos(a) * (r + 0.0005) * D]), 0.0017, 24), STRIPE]); }
  const V = new THREE.Shape(); V.moveTo(-0.055, 0.21); V.lineTo(0.055, 0.21); V.lineTo(0, 0.07); V.closePath();
  list.push([G.slab(V, 0.008, 0.004).translate(0, 0, 0.087), 0xfbfaf5]);
  const tie = new THREE.Shape(); tie.moveTo(-0.014, 0.18); tie.lineTo(0.014, 0.18); tie.lineTo(0.025, 0.09); tie.lineTo(0, 0.062); tie.lineTo(-0.025, 0.09); tie.closePath();
  list.push([G.slab(tie, 0.008, 0.004).translate(0, 0, 0.099), 0xc0222e], [pillow(0.038, 0.028, 0.024, 0.6).translate(0, 0.185, 0.104), 0x9a1622], [G.cyl(0.004, 0.004, 0.04, 0, 0.12, 0.111, 0, 0, Math.PI / 2), 0xe0b450]);
  for (const s of [-1, 1]) list.push([tube([[s * 0.062, 0.212, 0.07], [s * 0.06, 0.16, 0.096], [s * 0.028, 0.105, 0.102], [s * 0.003, 0.066, 0.1]], 0.011, 24), 0x1f2842], [ball(0.028, s * 0.028, 0.208, 0.082, 1.1, 0.45, 0.6), 0xfbfaf5]);
  list.push([ball(0.009, 0, 0.038, 0.09), 0xd0a548], [rbox(0.03, 0.02, 0.008, 0.002).translate(0.066, 0.135, 0.085).rotateY(0.04), 0xc0222e]);
  return still(u, list, 'dog-jacket', { glow: 0.35 });
}

// the head, its middle at the origin; lids are returned apart so it can blink
export function dogHead(u) {
  const g = new THREE.Group(); g.name = 'dog-head';
  const list = [[pillow(0.25, 0.2, 0.19, 0.75), FAWN], [ball(0.05, 0, 0.022, 0.068, 0.55, 1.55, 0.6), CREAM]];
  for (const s of [-1, 1]) {
    list.push([ball(0.06, s * 0.047, -0.048, 0.076, 1.02, 0.95, 0.78), CREAM], [ball(0.034, s * 0.07, -0.078, 0.076, 0.9, 1, 0.8), CREAM]);   // jowls
    list.push([ball(0.034, s * 0.062, 0.018, 0.074, 1, 0.95, 0.6), 0x8e5630], [ball(0.019, s * 0.061, 0.016, 0.092), 0xfdfaf2], [ball(0.0135, s * 0.059, 0.014, 0.1055), 0x2a1206], [ball(0.0042, s * 0.059 - 0.005, 0.02, 0.119), 0xffffff]);
    list.push([tube([[s * 0.028, 0.04, 0.092], [s * 0.062, 0.052, 0.095], [s * 0.095, 0.036, 0.075]], 0.009, 14), FAWN]);                       // brow
    list.push([tube([[s * 0.006, -0.043, 0.128], [s * 0.04, -0.074, 0.122], [s * 0.076, -0.098, 0.096]], 0.0028, 16), 0xb8957c]);              // the lip
    list.push([G.cyl(0.001, 0.0085, 0.022, s * 0.022, -0.078, 0.116), 0xfffdf4]);                                                                // underbite
    list.push([ball(0.048, s * 0.106, 0.083, -0.005, 1.0, 0.72, 0.32).rotateZ(0), 0x8a5030], [ball(0.033, s * 0.128, 0.055, 0.012, 0.75, 1.15, 0.3), 0x8a5030]);  // folded ears
    for (let i = 0; i < 3; i++) list.push([ball(0.0028, s * (0.028 + i * 0.016), -0.045 - (i % 2) * 0.012, 0.12), 0x8a5a40]);
  }
  list.push([ball(0.04, 0, -0.098, 0.062, 1.35, 0.6, 0.9), CREAM], [pillow(0.065, 0.036, 0.034, 0.7).translate(0, -0.022, 0.12), DARK], [ball(0.006, -0.016, -0.022, 0.138), 0x050303], [ball(0.006, 0.016, -0.022, 0.138), 0x050303], [ball(0.004, -0.012, -0.008, 0.135), 0x8a7a78]);
  list.push([tube([[0, -0.035, 0.133], [0, -0.052, 0.13]], 0.0035, 3), 0x5a2a20]);
  for (const [y, w, z] of [[0.072, 0.032, 0.083], [0.088, 0.022, 0.07]]) list.push([tube([[-w, y - 0.005, z], [0, y + 0.005, z + 0.008], [w, y - 0.005, z]], 0.0035, 14), 0x8e5630]);
  g.add(still(u, list, 'dog-skull', { glow: 0.33 }));
  const lids = [-1, 1].map((s) => { const m = still(u, [[new THREE.SphereGeometry(0.0215, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xb4743f]], 'lid'); m.position.set(s * 0.061 * u, 0.016 * u, 0.093 * u); g.add(m); return m; });
  return { group: g, lids };
}

// a paw with its toes, and a sleeve of length 1 along +y (scaled and turned each frame)
export function paw(u) {
  const list = [[pillow(0.072, 0.042, 0.075, 0.8), CREAM], ...[-0.024, -0.008, 0.008, 0.024].map((x, i) => [ball(0.0135, x, -0.006, i === 1 || i === 2 ? 0.038 : 0.032, 0.9, 1, 1.15), CREAM]),
    ...[-0.016, 0, 0.016].map((x) => [ball(0.0028, x, -0.002, 0.052), 0x8a6a5a]), [G.torus(0.027, 0.01, Math.PI * 2, 0, 0.002, -0.03), 0xfbfaf5]];
  return still(u, list, 'dog-paw', { glow: 0.35 });
}
export function sleeve(u) {
  return still(u, [[G.cyl(0.028, 0.04, 1, 0, 0.5, 0, 0, 0, 0, 20), JACKET], ...[-1, 0, 1].map((i) => [tube([[Math.sin(i * 0.7) * 0.041, 0, Math.cos(i * 0.7) * 0.041], [Math.sin(i * 0.7) * 0.029, 1, Math.cos(i * 0.7) * 0.029]], 0.0016, 4), STRIPE])], 'dog-sleeve', { glow: 0.35 });
}

export function folder(u) {
  return still(u, [[rbox(0.1, 0.13, 0.012, 0.004), 0x2f6a62], [rbox(0.088, 0.118, 0.004, 0.001).translate(0.004, 0.006, -0.004), 0xf4efe2], [rbox(0.012, 0.13, 0.015, 0.004).translate(-0.045, 0, 0), 0x22504a]], 'folder', { glow: 0.3 });
}
// a chart with a rising red line, no writing
export function chart(u) {
  const list = [[rbox(0.19, 0.15, 0.012, 0.005), 0x6a4a2a], [rbox(0.17, 0.13, 0.004, 0.001).translate(0, 0, 0.007), 0xfbf8ee],
    [G.cyl(0.0022, 0.0022, 0.11, -0.068, -0.002, 0.011), 0x444450], [G.cyl(0.0022, 0.0022, 0.142, 0.002, -0.05, 0.011, 0, 0, Math.PI / 2), 0x444450]];
  const p = [[-0.064, -0.042], [-0.032, -0.018], [-0.012, -0.028], [0.018, 0.01], [0.034, 0.0], [0.062, 0.045]];
  for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; list.push([tube([[a[0], a[1], 0.013], [b[0], b[1], 0.013]], 0.0055, 4), 0xd01c24], [ball(0.0065, b[0], b[1], 0.013), 0xd01c24]); }
  list.push([G.cyl(0.001, 0.015, 0.026, 0.068, 0.052, 0.013, 0, 0, -0.85), 0xd01c24]);
  return still(u, list, 'chart', { glow: 0.4 });
}
