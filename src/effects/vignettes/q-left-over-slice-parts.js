// Props of q-left-over-slice: the cake in eight wedges, the stand, the party table, chairs, garland, lamp, the guests' hands.
import * as THREE from 'three';
import { still, sheet, tube, ball, lathe } from './toy-people-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';

export const R = 0.215, HIGH = 0.12, BIG = 1.2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a sector of a flat ring: the apex at the origin, centred on +x, `span` wide, from height y0 up h
function sector(r, span, y0, h, bevel = 0.003) {
  const s = new THREE.Shape(), a = span / 2 - 0.016;
  s.moveTo(bevel, 0); s.lineTo(r * Math.cos(a), r * Math.sin(a)); s.absarc(0, 0, r, a, -a, true); s.lineTo(bevel, 0);
  return new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, y0 + bevel, 0);
}
export function slices(u) {
  const q = Math.PI / 4, l = [
    [sector(R, q, 0, 0.034), 0xe9b85e], [sector(R * 1.004, q, 0.034, 0.014), 0xfff6ea], [sector(R * 0.996, q, 0.040, 0.007), 0xd8435c],
    [sector(R, q, 0.048, 0.034), 0xf2c66c], [sector(R * 1.004, q, 0.082, 0.011), 0xfff6ea], [sector(R * 1.012, q, 0.093, 0.027, 0.008), 0xffd9e2],
  ];
  for (let i = -3; i <= 3; i++) { const a = i * 0.1; l.push([ball(0.012, R * Math.cos(a), 0.094 - 0.006 * (i % 2 ? 1 : 0), -R * Math.sin(a), 1, 1.3, 1), 0xffd9e2]); }
  const x = R * 0.72;
  l.push([ball(0.024, x, HIGH + 0.004, 0, 1.15, 0.6, 1.15), 0xfffaf2], [lathe([[0.001, 0], [0.016, 0.004], [0.024, 0.02], [0.018, 0.034], [0.001, 0.037]]).translate(x, HIGH + 0.008, 0), 0xd5243a]);
  for (let i = 0; i < 4; i++) l.push([ball(0.009, x + 0.008 * Math.cos(i * 1.57), HIGH + 0.044, 0.008 * Math.sin(i * 1.57), 1.2, 0.3, 0.7), 0x4f9a3c]);
  const m = many(l.map(([g, c]) => [g.scale(u * BIG, u * BIG * 1.08, u * BIG), c]), 8, 0.3); m.name = 'cake'; return m;
}
export const plates = (u) => Object.assign(many([[lathe([[0.001, 0], [0.07, 0], [0.098, 0.012], [0.094, 0.017], [0.068, 0.007], [0.001, 0.007]]).scale(u, u, u), 0xe8eef5]], 7, 0.25), { name: 'plates' });
// a guest's hand holding a plate from outside: mitten and thumb; the sleeve takes each guest's colour
export function guestHands(u) {
  const hand = many([[ball(0.031, 0, 0, 0, 1.35, 0.7, 1.05).scale(u, u, u), 0xf0b794], [ball(0.012, -0.012, 0.018, 0.024, 1.6, 0.9, 0.9).scale(u, u, u), 0xf0b794]], 7, 0.25);
  const arm = many([[tube([[0.03, 0, 0], [0.1, 0.006, 0], [0.2, 0.012, 0]], 0.029).scale(u, u, u), 0xffffff],
    [ball(0.034, 0.042, 0.002, 0, 0.6, 1, 1).scale(u, u, u), 0xdddddd], [ball(0.029, 0.2, 0.012, 0).scale(u, u, u), 0xffffff]], 7, 0.2);
  hand.name = 'guest-hands'; arm.name = 'guest-sleeves'; return { hand, arm };
}
export const stand = (u) => still(u, [
  [lathe([[0.001, 0], [0.1, 0], [0.095, 0.012], [0.04, 0.022], [0.026, 0.05], [0.045, 0.07], [0.19, 0.078], [0.262, 0.084], [0.266, 0.097], [0.25, 0.098], [0.2, 0.09], [0.001, 0.09]]), 0xdfe6ee],
  [new THREE.TorusGeometry(0.264, 0.004, 8, 56).rotateX(Math.PI / 2).translate(0, 0.096, 0), 0xd2a53c],
  [new THREE.TorusGeometry(0.098, 0.004, 8, 40).rotateX(Math.PI / 2).translate(0, 0.006, 0), 0xd2a53c],
], 'stand', { glow: 0.22, roughness: 0.3 });
// the round table under a cloth with soft folds; its top at y = 0, the middle at the origin
export function tableCloth(u, r, drop) {
  const cloth = sheet(96, 10, (i, j) => {
    const a = i * Math.PI * 2, fold = Math.max(0, j - 0.15) ** 0.8 * 0.03 * Math.sin(a * 16), rr = j < 0.001 ? r - 0.006 : r + j * 0.015 + fold;
    return [Math.cos(a) * rr, -j * drop, Math.sin(a) * rr];
  });
  const top = sheet(96, 2, (i, j) => { const a = -i * Math.PI * 2; return [Math.cos(a) * j * r, 0, Math.sin(a) * j * r]; });
  const l = [[cloth, 0x1f6466], [top, 0x2a7a7a], [new THREE.TorusGeometry(r - 0.002, 0.007, 8, 72).rotateX(Math.PI / 2).translate(0, -0.004, 0), 0x3a9290]];
  for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 0.29 + (r - 0.33) * ((i * 37 % 11) / 11); l.push([ball(0.007, Math.cos(a) * q, 0.002, Math.sin(a) * q, 1.6, 0.3, 0.8), [0xffc94a, 0xf06a8a, 0x7fd0e8, 0xffffff][i % 4]]); }
  return still(u, l, 'table', { glow: 0.2 });
}
export function chair(u, way) {                                       // way: +1 the back rest on its +x side
  const W = 0xa8703f, l = [[G.slab(rounded(0.17, 0.15), 0.022, 0.006).rotateX(Math.PI / 2).translate(0, 0.19, 0), W]];
  for (const z of [-0.065, 0.065]) {
    l.push([tube([[way * 0.075, 0, z], [way * 0.072, 0.2, z], [way * 0.096, 0.44, z]], 0.014), W], [tube([[-way * 0.075, 0, z], [-way * 0.07, 0.185, z]], 0.014), W]);
  }
  for (const y of [0.3, 0.37, 0.43]) l.push([tube([[way * (0.072 + (y - 0.2) * 0.1), y, -0.065], [way * (0.082 + (y - 0.2) * 0.1), y + 0.006, 0], [way * (0.072 + (y - 0.2) * 0.1), y, 0.065]], y > 0.4 ? 0.017 : 0.01), W]);
  return still(u, l, 'chair', { glow: 0.22 });
}
function rounded(w, d) {
  const s = new THREE.Shape(), x = w / 2, y = d / 2, r = 0.025;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
}
export function garland(u) {
  const at = (k) => [0.18 + 1.22 * k, 1.1 - 0.13 * Math.sin(Math.PI * ((k * 2) % 1 || (k ? 1 : 0))), -0.36];
  const l = [[tube(Array.from({ length: 25 }, (_, i) => at(i / 24)), 0.004), 0x8a7a66]];
  for (let i = 0; i < 17; i++) {
    const [x, y, z] = at((i + 0.5) / 17), s = new THREE.Shape(); s.moveTo(-0.03, 0); s.lineTo(0.03, 0); s.quadraticCurveTo(0.012, -0.04, 0, -0.072); s.quadraticCurveTo(-0.012, -0.04, -0.03, 0);
    l.push([new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 4 }).translate(x, y, z), [0xf06a8a, 0xffc94a, 0x5cc0d8, 0x8ed07a][i % 4]]);
  }
  return still(u, l, 'garland', { glow: 0.3 });
}
// a hanging lamp: the origin at the bulb
export function lamp(u) {
  const shade = still(u, [[lathe([[0.125, -0.015], [0.12, 0.012], [0.085, 0.062], [0.03, 0.082], [0.018, 0.108], [0.001, 0.11]]), 0xd9603c],
    [new THREE.TorusGeometry(0.124, 0.006, 8, 48).rotateX(Math.PI / 2).translate(0, -0.013, 0), 0xd2a53c],
    [tube([[0, 0.1, 0], [0, 0.32, 0]], 0.004), 0x2a2420]], 'lamp-shade', { glow: 0.22 });
  const bulb = still(u, [[ball(0.034, 0, -0.008, 0, 1, 0.9, 1), 0xfff0b8]], 'bulb', { glow: 1 });
  return { shade, bulb };
}
export function candle(u) {
  return still(u, [[lathe([[0.001, 0], [0.05, 0], [0.056, 0.014], [0.044, 0.016], [0.001, 0.008]]), 0xc59a40], [new THREE.TorusGeometry(0.022, 0.006, 8, 20).translate(0.066, 0.012, 0), 0xc59a40],
    [lathe([[0.001, 0.008], [0.017, 0.008], [0.016, 0.085], [0.008, 0.09], [0.001, 0.087]]), 0xf8efdc], [tube([[0, 0.088, 0], [0.002, 0.102, 0]], 0.002), 0x2a2420]], 'candle');
}
export const flame = (u) => still(u, [[lathe([[0.001, -0.012], [0.01, -0.004], [0.012, 0.006], [0.006, 0.022], [0.001, 0.038]]), 0xffc043], [ball(0.005, 0, 0, 0.008, 1, 1.6, 1), 0xfff4c0]], 'flame', { glow: 1 });
// a fork held at its handle: along +x, the tines at x = 0.13, with the bite on them as its own mesh
export function fork(u) {
  const l = [[tube([[-0.02, 0, 0], [0.05, 0.004, 0], [0.09, 0, 0]], 0.0065), 0xcfd6de], [ball(0.012, 0.093, 0, 0, 1.3, 0.45, 1.2), 0xcfd6de]];
  for (const z of [-0.01, -0.0034, 0.0034, 0.01]) l.push([tube([[0.098, 0, z], [0.115, -0.001, z], [0.134, 0.006, z]], 0.0024), 0xcfd6de]);
  const g = new THREE.Group(); g.name = 'fork'; g.add(still(u, l, 'fork-steel', { glow: 0.35, roughness: 0.3 }));
  const bite = still(u, [[ball(0.022, 0.124, 0.014, 0, 1, 0.75, 0.9), 0xf2c66c], [ball(0.018, 0.124, 0.029, 0, 1.1, 0.55, 1), 0xffd9e2]], 'bite'); g.add(bite);
  return { group: g, bite };
}
export function napkin(u) {
  const bib = sheet(12, 10, (i, j) => { const x = (i - 0.5) * 2, w = 0.075 * (1 - j * 0.82); return [x * w, -j * 0.14 + 0.012 * x * x * (1 - j), 0.008 * Math.cos(x * 6) * j - 0.02 * x * x]; });
  return still(u, [[bib, 0xfaf6ee], [tube([[-0.076, 0.012, -0.02], [-0.04, 0.003, 0], [0, 0, 0.004], [0.04, 0.003, 0], [0.076, 0.012, -0.02]], 0.006), 0xe8506a]], 'napkin', { glow: 0.3 });
}
