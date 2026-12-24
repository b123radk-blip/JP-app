// Props of 見物: the red open-top bus and its wheels, the street, the five sights, the tourists' hats, camera and map.
// The bus faces -x (it drives from right to left). All lengths x u.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';

const RED = 0xc8201e, DARKRED = 0x8e1414, CREAM = 0xf2e6c4, CHROME = 0xd6dce2, GLASS = 0x2c4a66, BLACK = 0x17161a;
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, Math.max(w, h) > 0.5 ? 3 : Math.max(w, h) > 0.2 ? 2 : 1).translate(x, y, z);
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = r > 0.05 ? 14 : r > 0.02 ? 10 : 7) => ball(r, x, y, z, sx, sy, sz, seg);

export const DECK = 0.37, AXLE = 0.085, WHEELS = [0.45, 1.13];
export function bus(u) {
  const c = [];
  c.push([box(1.1, 0.29, 0.28, 0.8, 0.235, 0, 0.045), RED], [box(1.1, 0.04, 0.29, 0.8, DECK - 0.012, 0, 0.012), CREAM], [box(1.09, 0.016, 0.292, 0.8, 0.195, 0, 0.006), CREAM]);
  for (let i = 0; i < 6; i++) { const x = 0.475 + i * 0.138; c.push([box(0.122, 0.11, 0.01, x, 0.279, 0.139, 0.004), CHROME], [box(0.106, 0.094, 0.012, x, 0.279, 0.141, 0.004), GLASS], [tube([[x - 0.038, 0.25, 0.148], [x - 0.008, 0.315, 0.148]], 0.003, 4), 0x9fc4dc]); }
  c.push([box(0.09, 0.21, 0.012, 0.335, 0.222, 0.14, 0.004), CHROME], [box(0.035, 0.19, 0.014, 0.314, 0.222, 0.141, 0.003), GLASS], [box(0.035, 0.19, 0.014, 0.356, 0.222, 0.141, 0.003), GLASS]);
  // front: screen, lamp, bumper, mirror; back: lamp, bumper
  c.push([box(0.02, 0.12, 0.25, 0.253, 0.275, 0, 0.008), GLASS], [orb(0.022, 0.258, 0.165, 0.11, 0.7, 1, 1), 0xfff0b8], [box(0.05, 0.035, 0.3, 0.262, 0.105, 0, 0.014), CHROME], [box(0.05, 0.035, 0.3, 1.34, 0.105, 0, 0.014), CHROME],
    [box(0.014, 0.05, 0.03, 1.349, 0.19, 0.1, 0.005), 0xff6a30], [tube([[0.265, 0.33, 0.12], [0.215, 0.345, 0.15], [0.215, 0.3, 0.16]], 0.005, 10), BLACK], [box(0.022, 0.05, 0.028, 0.215, 0.28, 0.16, 0.008), BLACK]);
  for (const x of WHEELS) c.push([G.torus(0.102, 0.012, Math.PI, x, AXLE, 0.143, 0), DARKRED], [new THREE.CircleGeometry(0.098, 32, 0, Math.PI).translate(x, AXLE, 0.1415), BLACK]);
  // the open deck: a low red wall, a chrome rail on posts, a small wind screen at the front, a flag of colour at the back
  for (const z of [-0.132, 0.132]) c.push([box(1.06, 0.055, 0.018, 0.81, DECK + 0.03, z, 0.008), RED], [box(1.065, 0.012, 0.024, 0.81, DECK + 0.062, z, 0.005), CREAM]);
  c.push([box(0.02, 0.06, 0.28, 1.34, DECK + 0.03, 0, 0.008), RED], [box(0.022, 0.065, 0.28, 0.27, DECK + 0.033, 0, 0.008), RED]);
  for (let i = 0; i < 8; i++) c.push([G.cyl(0.005, 0.005, 0.055, 0.31 + i * 0.146, DECK + 0.09, 0.132, 0, 0, 0, 10), CHROME]);
  c.push([tube([[0.3, DECK + 0.118, 0.134], [0.8, DECK + 0.118, 0.134], [1.34, DECK + 0.118, 0.134]], 0.0075, 30), CHROME]);
  c.push([tube([[0.265, DECK + 0.06, 0.12], [0.285, DECK + 0.14, 0.13], [0.33, DECK + 0.17, 0.13], [0.34, DECK + 0.07, 0.13]], 0.006, 24), CHROME]);
  return still(u, c, 'bus', { glow: 0.22, roughness: 0.4 });
}
export function wheel(u) {
  const c = [[new THREE.TorusGeometry(0.062, 0.023, 10, 28), BLACK], [G.cyl(0.048, 0.048, 0.03, 0, 0, 0, Math.PI / 2, 0, 0, 28), CHROME], [new THREE.TorusGeometry(0.047, 0.005, 8, 32).translate(0, 0, 0.016), 0x8a929c], [orb(0.016, 0, 0, 0.018, 1, 1, 0.7), RED]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.push([orb(0.008, Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.017, 1, 1, 0.5), BLACK]); }
  return still(u, c, 'wheel', { glow: 0.2, roughness: 0.55 });
}
export function street(u) {
  return still(u, [[box(1.27, 0.03, 0.42, 0.79, -0.028, 0.08, 0.008), 0x55555e], [box(1.27, 0.045, 0.3, 0.79, -0.02, -0.28, 0.01), 0xc9bda8], [box(1.27, 0.012, 0.014, 0.79, 0.002, -0.128, 0.004), 0xeee6d4]], 'street', { glow: 0.2 });
}
export function dash(u) { return still(u, [[box(0.12, 0.004, 0.016, 0, 0, 0, 0.002), 0xf4eedc]], 'dash'); }

// ---- the sights, standing on y = 0 around x = 0 ----
const shape = (f) => { const s = new THREE.Shape(); f(s); return s; };
function pagoda() {
  const c = [[box(0.3, 0.07, 0.18, 0, 0.035, 0, 0.012), 0x9a948a]];
  let y = 0.07;
  for (let i = 0; i < 5; i++) {
    const w = 0.21 - i * 0.022, h = i ? 0.105 : 0.23;
    c.push([box(w, h, 0.11, 0, y + h / 2, 0, 0.006), 0xc8422a], [box(w * 0.34, h * 0.55, 0.012, 0, y + h * 0.4, 0.056, 0.004), 0x3a1a14], [box(w * 1.08, 0.012, 0.125, 0, y + h * 0.82, 0, 0.004), 0xf0e2c0]);
    for (const k of [-1, 1]) c.push([box(0.012, h, 0.012, k * w * 0.42, y + h / 2, 0.058, 0.004), 0x8a2416]);
    y += h;
    const R = w / 2 + 0.09, top = w / 2 - 0.02;
    c.push([G.slab(shape((s) => { s.moveTo(-R, 0.03); s.quadraticCurveTo(-R * 0.7, 0.002, 0, 0); s.quadraticCurveTo(R * 0.7, 0.002, R, 0.03); s.quadraticCurveTo(R * 0.55, 0.026, top, 0.062); s.lineTo(-top, 0.062); s.quadraticCurveTo(-R * 0.55, 0.026, -R, 0.03); }), 0.15, 0.005), 0x39404e]);
    c.push([tube([[-R, y + 0.03, 0.082], [-R * 0.62, y + 0.006, 0.082], [0, y + 0.002, 0.082], [R * 0.62, y + 0.006, 0.082], [R, y + 0.03, 0.082]], 0.0055, 16), 0xd9a83c]);
    for (const k of [-1, 1]) c.push([orb(0.009, k * R, y + 0.022, 0.082), 0xe8bc48]);
    c[c.length - 4][0].translate(0, y, 0);
    y += 0.052;
  }
  c.push([G.cyl(0.006, 0.008, 0.16, 0, y + 0.07, 0, 0, 0, 0, 12), 0xd9a83c], [orb(0.018, 0, y + 0.155, 0), 0xf0c850]);
  for (let i = 0; i < 4; i++) c.push([ring(0.02 - i * 0.002, 0.005, 0, y + 0.035 + i * 0.025, 0), 0xd9a83c]);
  return c;
}
function lion() {
  const B = 0x5f7a5e, D = 0x3f5642, L = 0x8fa882, c = [[box(0.34, 0.3, 0.2, 0, 0.15, 0, 0.012), 0xb9ad98], [box(0.39, 0.04, 0.23, 0, 0.31, 0, 0.012), 0xd0c5ae], [box(0.39, 0.16, 0.23, 0, -0.03, 0, 0.012), 0xa99d88]];
  c.push([orb(0.11, 0.06, 0.45, -0.01, 1.05, 1.15, 0.8), B], [orb(0.085, -0.035, 0.52, 0.01, 0.9, 1.35, 0.8), B]);
  for (const x of [-0.11, -0.04]) c.push([tube([[x, 0.53, 0.07], [x - 0.005, 0.43, 0.08], [x - 0.008, 0.355, 0.085]], 0.026, 14), B], [orb(0.034, x - 0.022, 0.352, 0.09, 1.3, 0.75, 1), L]);
  c.push([orb(0.062, 0.1, 0.39, 0.07, 1.4, 0.9, 0.8), B], [tube([[0.14, 0.36, -0.02], [0.2, 0.4, 0.05], [0.185, 0.52, 0.04]], 0.012, 20), B], [orb(0.026, 0.182, 0.54, 0.04, 1, 1.3, 1), D]);
  for (let ringN = 0; ringN < 2; ringN++) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + ringN * 0.22, r = 0.108 - ringN * 0.03; c.push([orb(0.04 - ringN * 0.006, -0.055 + Math.cos(a) * r, 0.68 + Math.sin(a) * r, 0.02 + ringN * 0.035, 1, 1, 0.75), ringN ? B : D]); }
  c.push([orb(0.077, -0.055, 0.68, 0.09, 1, 1.05, 0.85), B], [orb(0.036, -0.075, 0.65, 0.15, 1.15, 0.8, 0.9), L], [orb(0.014, -0.08, 0.667, 0.185, 1.3, 0.9, 1), 0x26332a]);
  for (const k of [-1, 1]) c.push([orb(0.009, -0.06 + k * 0.03, 0.7, 0.155), 0x1b231d], [tube([[-0.06 + k * 0.012, 0.718, 0.156], [-0.06 + k * 0.05, 0.722, 0.15]], 0.006, 6), D], [orb(0.024, -0.055 + k * 0.066, 0.755, 0.08, 1, 1, 0.6), B]);
  return c;
}
function tower() {
  const c = [[box(0.24, 1.04, 0.13, 0, 0.52, 0, 0.05), 0x5ab4d8], [box(0.15, 0.09, 0.09, 0.02, 1.08, 0, 0.03), 0x3d8cb4], [G.cyl(0.004, 0.006, 0.12, 0.02, 1.18, 0, 0, 0, 0, 8), CHROME], [orb(0.012, 0.02, 1.245, 0), 0xe84a3a]];
  for (let j = 1; j < 17; j++) c.push([box(0.243, 0.007, 0.133, 0, j * 0.06, 0, 0.003), 0xe4f4fa]);
  for (const x of [-0.06, 0, 0.06]) c.push([box(0.006, 0.99, 0.006, x, 0.51, 0.066, 0.002), 0xe4f4fa]);
  c.push([tube([[-0.095, 0.55, 0.07], [-0.03, 0.95, 0.07]], 0.012, 2), 0xbfe8f6]);
  return c;
}
function fountain() {
  const S = 0xd6ccb8, W = 0xd4f2ff, c = [[lathe([[0, 0], [0.19, 0], [0.2, 0.09], [0.22, 0.11], [0.2, 0.125], [0.17, 0.1], [0, 0.1]]), S], [lathe([[0.05, 0.1], [0.028, 0.25], [0.04, 0.43], [0.14, 0.49], [0.15, 0.515], [0, 0.5]]), S], [lathe([[0.025, 0.51], [0.016, 0.62], [0.075, 0.66], [0.08, 0.68], [0, 0.67]]), S]];
  for (const k of [-1, -0.45, 0.45, 1]) c.push([tube([[0, 0.69, 0], [k * 0.07, 0.98 - Math.abs(k) * 0.06, 0.02], [k * 0.14, 0.85, 0.03], [k * 0.18, 0.55, 0.04]], 0.01, 16), W]);
  c.push([tube([[0, 0.69, 0], [0, 1.08, 0]], 0.015, 6), W], [orb(0.032, 0, 1.085, 0, 1, 1.2, 1), 0xffffff]);
  for (const [x, y] of [[-0.19, 0.5], [0.19, 0.48], [-0.05, 1.03], [0.06, 1.0], [-0.16, 0.34], [0.165, 0.36]]) c.push([orb(0.013, x, y, 0.04, 1, 1.4, 1), W]);
  return c;
}
// a narrow crooked house with a real opening for its window at WIN
export const WIN = { y: 0.68, w: 0.19, h: 0.2 };
function house() {
  const P = 0xf0d9a0, T = 0x6a4326, y0 = WIN.y - WIN.h / 2, y1 = WIN.y + WIN.h / 2, side = 0.05, W = WIN.w + 2 * side, c = [];
  c.push([box(W, y0, 0.07, 0, y0 / 2, 0, 0.008), P], [box(W, 0.11, 0.07, 0, y1 + 0.055, 0, 0.008), P], [box(WIN.w + 0.01, WIN.h, 0.008, 0, WIN.y, -0.075, 0.002), 0x4a3426]);
  for (const k of [-1, 1]) c.push([box(side, WIN.h, 0.07, k * (WIN.w + side) / 2, WIN.y, 0, 0.006), P], [box(0.016, y1 + 0.1, 0.012, k * (W / 2 - 0.008), (y1 + 0.1) / 2, 0.038, 0.004), T], [box(0.035, WIN.h, 0.014, k * (WIN.w / 2 + 0.02), WIN.y, 0.042, 0.004), 0x3f7a5a], [box(0.012, WIN.h + 0.02, 0.012, k * WIN.w / 2, WIN.y, 0.04, 0.003), T]);
  c.push([box(WIN.w + 0.07, 0.024, 0.06, 0, y0 - 0.008, 0.04, 0.006), T], [box(WIN.w + 0.02, 0.016, 0.02, 0, y1 + 0.004, 0.038, 0.004), T], [tube([[-W / 2, 0.4, 0.04], [0, 0.34, 0.04], [W / 2, 0.42, 0.04]], 0.008, 16), T],
    [box(0.1, 0.2, 0.014, -0.04, 0.1, 0.036, 0.006), 0x7a3a28], [orb(0.008, -0.008, 0.1, 0.048), 0xe0b848]);
  const yr = y1 + 0.1;
  c.push([G.slab(shape((s) => { s.moveTo(-W / 2 - 0.035, yr); s.quadraticCurveTo(-0.07, yr + 0.05, -0.035, yr + 0.19); s.quadraticCurveTo(0.05, yr + 0.07, W / 2 + 0.035, yr + 0.01); s.lineTo(-W / 2 - 0.035, yr); }), 0.11, 0.008), 0x8a4a3a],
    [box(0.04, 0.11, 0.04, 0.085, yr + 0.1, 0, 0.006).translate(0, 0, 0), 0x9a5a44], [orb(0.022, 0.095, yr + 0.185, 0), 0xe8e4e0], [orb(0.028, 0.12, yr + 0.22, 0), 0xf2eeea]);
  return c;
}
export function sights(u) {
  return [pagoda(), lion(), tower(), fountain(), house()].map((c, i) => still(u, c, ['pagoda', 'lion', 'tower', 'fountain', 'house'][i], { glow: 0.25, roughness: i === 2 ? 0.25 : 0.7 }));
}

// ---- what the tourists wear and hold (u = world kanji height) ----
export function sunHat(u, R, colour, band) {
  return still(u, [[lathe([[0, 1.04], [0.55, 0.96], [0.8, 0.66], [0.84, 0.46], [1.45, 0.34], [1.48, 0.4], [0.9, 0.54], [0.86, 0.74], [0.6, 1.04], [0, 1.14]].map(([r, y]) => [r * R, y * R])), colour], [ring(0.85 * R, 0.07 * R, 0, 0.56 * R, 0), band]], 'hat', { glow: 0.3 });
}
export function camera(u) {
  return still(u, [[box(0.11, 0.072, 0.045, 0, 0, 0, 0.012), 0x26252c], [box(0.112, 0.018, 0.047, 0, 0.032, 0, 0.006), CHROME], [box(0.034, 0.022, 0.03, 0.012, 0.05, 0, 0.006), 0x26252c], [orb(0.009, -0.035, 0.047, 0), RED],
    [G.cyl(0.03, 0.03, 0.04, -0.072, -0.004, 0, 0, 0, Math.PI / 2, 18), 0x3a3a44], [G.cyl(0.034, 0.034, 0.012, -0.095, -0.004, 0, 0, 0, Math.PI / 2, 18), CHROME], [G.cyl(0.024, 0.024, 0.004, -0.102, -0.004, 0, 0, 0, Math.PI / 2, 18), 0x6aa8e0]], 'camera', { glow: 0.3, roughness: 0.35 });
}
export function map(u) {
  const c = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.075 + i * 0.05, a = i % 2 ? 0.45 : -0.45, m = new THREE.Matrix4().makeRotationY(a).setPosition(x, 0, 0);
    const on = (g) => g.applyMatrix4(m);
    c.push([on(rbox(0.055, 0.125, 0.004, 0.0015)), i % 2 ? 0xf6eed6 : 0xe6dcbc], [on(tube([[-0.027, -0.03 + i * 0.018, 0.004], [0.027, -0.012 + i * 0.018, 0.004]], 0.004, 4)), 0x4a90c8], [on(orb(0.011, 0.004, i % 2 ? 0.03 : -0.02, 0.003, 1.3, 1, 0.25)), 0x6aa860], [on(tube([[0.006, -0.055, 0.004], [-0.008, 0.055, 0.004]], 0.0018, 4)), 0xc0503a]);
  }
  return still(u, c, 'map', { glow: 0.35 });
}
export function cup(u) { return still(u, [[lathe([[0, 0], [0.016, 0], [0.022, 0.034], [0.019, 0.034], [0.014, 0.006], [0, 0.006]]), 0xf8f6f0], [ring(0.012, 0.0035, 0, 0, 0).rotateX(Math.PI / 2).translate(0.024, 0.018, 0), 0xf8f6f0], [ring(0.019, 0.0025, 0, 0.03, 0), 0x3a6ab0]], 'cup', { glow: 0.4 }); }

// the man in the window: head, shoulders, and two arms (the right one holds the cup, the left one waves)
export function neighbour(u) {
  const SKIN = 0xf0b890, SHIRT = 0xf6f2ea, HAIR = 0x8a8a90, g = new THREE.Group(); g.name = 'neighbour';
  const body = still(u, [[pillow(0.15, 0.11, 0.07, 0.6).translate(0, -0.085, 0), SHIRT], [ball(0.022, 0, -0.038, 0, 1, 0.9, 1, 12), SKIN]], 'neighbour-body', { glow: 0.3 });
  const head = still(u, [[ball(0.055, 0, 0, 0, 1, 1.04, 0.95, 18), SKIN], [ball(0.022, -0.05, 0.008, -0.008, 0.6, 1.2, 1, 10), HAIR], [ball(0.022, 0.05, 0.008, -0.008, 0.6, 1.2, 1, 10), HAIR],
    [ball(0.0065, -0.019, 0.006, 0.05, 1, 1.2, 0.8, 8), 0x241c20], [ball(0.0065, 0.019, 0.006, 0.05, 1, 1.2, 0.8, 8), 0x241c20], [ball(0.008, 0, -0.008, 0.055, 1, 1, 1, 8), 0xe09a78],
    [tube([[-0.024, -0.026, 0.047], [0, -0.018, 0.056], [0.024, -0.026, 0.047]], 0.0055, 10), HAIR]], 'neighbour-head', { glow: 0.3 });
  const arm = (name, pts, hand) => { const a = new THREE.Group(); a.name = name; a.add(still(u, [[tube(pts, 0.014, 14), SHIRT], [ball(0.019, ...hand, 0.8, 1.15, 1, 12), SKIN]], name + '-mesh', { glow: 0.3 })); return a; };
  const hold = arm('arm-cup', [[0, 0, 0], [-0.035, -0.035, 0.03], [0, 0.004, 0.062]], [0, 0.012, 0.066]), wave = arm('arm-wave', [[0, 0, 0], [0.042, -0.005, 0.045], [0.04, 0.06, 0.062]], [0.038, 0.078, 0.064]), tea = cup(u);
  hold.position.set(-0.055 * u, -0.072 * u, 0); tea.position.set(0.012 * u, 0.008 * u, 0.082 * u); hold.add(tea); wave.position.set(0.062 * u, -0.07 * u, 0);
  g.add(body, head, hold, wave);
  return { group: g, head, hold, wave };
}
