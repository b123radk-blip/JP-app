// Built-from-shapes pieces of the "early" scene (q-early.js): the classroom clock with its bell-time mark, the door,
// the desks with their chairs, and a book. Sizes are in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const scaled = (u, list) => list.map(([g, c]) => [g.scale(u, u, u), c]);
const prop = (u, list, glow, name) => { const m = solidProp(scaled(u, list), glow, { roughness: 0.7 }); m.name = name; return m; };

// a box with rounded edges and corners, its middle at x y z
function soft(w, h, d, r, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  return G.slab(s, d, Math.min(0.3, r / d)).translate(x, y, z);
}

// ---- the clock: one big red hand, and the school bell fixed at 3 where the hand has to get to ----
export const CLOCK_R = 0.255;
const hourAt = (h) => Math.PI / 2 - (h / 12) * Math.PI * 2;
export function clock(u) {
  const R = CLOCK_R, group = new THREE.Group(); group.name = 'clock';
  const list = [
    [G.cyl(R, R, 0.05, 0, 0, -0.025, Math.PI / 2, 0, 0, 56), 0xfffaf0],
    [G.torus(R, 0.028, Math.PI * 2, 0, 0, 0.002), 0x2f7fd8],
  ];
  for (let h = 0; h < 12; h++) {
    const a = hourAt(h), big = h % 3 === 0;
    list.push([G.sphere(big ? 0.018 : 0.011, Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8, 0.004, 1, 1, 0.5), 0x3a3550]);
  }
  group.add(prop(u, list, 0.32, 'clock-face'));

  // the time still to go: an orange wedge from the red hand round to the bell; it shrinks as the hand advances
  const N = 90;
  const geo = new THREE.CircleGeometry(R * 0.88 * u, N, hourAt(3), Math.PI * 2 * (5 / 12));      // from 10 round to 3
  const wedge = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffa51e, transparent: true, opacity: 0.85, depthWrite: false }));
  wedge.name = 'time-left'; wedge.position.z = 0.0025 * u; group.add(wedge);
  wedge.left = (k) => { const n = Math.round(Math.max(0, Math.min(1, k)) * N); geo.setDrawRange(0, n * 3); wedge.visible = n > 0; };

  const hand = (len, w, color, name, z) => {
    const h = new THREE.Group(); h.name = name; h.position.z = z * u;
    h.add(prop(u, [[G.capsule(w, len, 0, len / 2, 0), color], [G.sphere(w * 1.7, 0, len + w, 0, 1, 1, 0.6), color]], 0.3, name));
    group.add(h); return h;
  };
  const hour = hand(0.085, 0.017, 0x231d36, 'hour-hand', 0.018), minute = hand(0.16, 0.017, 0xe0363c, 'minute-hand', 0.036);
  group.add(prop(u, [[G.sphere(0.028, 0, 0, 0.05, 1, 1, 0.6), 0x231d36]], 0.3, 'pin'));

  // the bell-time mark: a brass school bell on a yellow disc, on the rim at 3
  const mark = new THREE.Group(); mark.name = 'bell-time'; mark.position.set((R + 0.05) * u, 0, 0.045 * u); group.add(mark);
  mark.add(prop(u, [
    [G.cyl(0.105, 0.105, 0.022, 0, 0, -0.014, Math.PI / 2, 0, 0, 40), 0xe0363c],
    [G.cyl(0.088, 0.088, 0.022, 0, 0, -0.008, Math.PI / 2, 0, 0, 40), 0xfff6e4],
  ], 0.4, 'mark-disc'));
  const bell = new THREE.Group(); bell.name = 'bell'; bell.position.set(0, 0.055 * u, 0.025 * u); mark.add(bell);
  bell.add(prop(u, [
    [G.sphere(0.014, 0, 0.004, 0), 0x6a4a30],
    [G.lathe([[0.066, -0.098], [0.052, -0.082], [0.045, -0.04], [0.03, -0.012], [0, -0.004]]), 0xffb814],
    [G.torus(0.063, 0.008).rotateX(Math.PI / 2).translate(0, -0.096, 0), 0xffd860],
    [G.sphere(0.018, 0, -0.11, 0), 0x8a5a20],
  ], 0.3, 'brass-bell'));
  return { group, wedge, hour, minute, mark, bell, angle: (h) => hourAt(h) - Math.PI / 2 };
}

// ---- the classroom door: a frame with the hall behind, a panel hinged on the right that swings away from the viewer ----
export const DOOR = { w: 0.4, h: 0.66 };
export function door(u) {
  const { w, h } = DOOR, group = new THREE.Group(); group.name = 'doorway';
  group.add(prop(u, [[soft(w + 0.02, h, 0.012, 0.004, 0, h / 2, -0.19), 0x9fc4dc]], 0.3, 'hall'));
  group.add(prop(u, [
    [soft(0.055, h + 0.04, 0.08, 0.018, -w / 2 - 0.026, (h + 0.04) / 2, 0), 0xfff1d8],
    [soft(0.055, h + 0.04, 0.08, 0.018, w / 2 + 0.026, (h + 0.04) / 2, 0), 0xfff1d8],
    [soft(w + 0.14, 0.06, 0.095, 0.022, 0, h + 0.03, 0), 0xfff1d8],
  ], 0.25, 'frame'));
  const panel = new THREE.Group(); panel.name = 'door'; panel.position.set((w / 2) * u, 0, 0.012 * u); group.add(panel);
  const x = -w / 2;
  panel.add(prop(u, [
    [soft(w - 0.006, h - 0.006, 0.036, 0.014, x, h / 2, 0), 0xc88a52],
    [soft(w * 0.64, h * 0.3, 0.014, 0.025, x, h * 0.72, 0.02), 0x9fd4ee], [soft(w * 0.64, h * 0.34, 0.014, 0.025, x, h * 0.27, 0.02), 0xb0713e],
    [G.sphere(0.026, -w + 0.05, h * 0.48, 0.035), 0xffd23c],
  ], 0.22, 'panel'));
  return { group, panel };
}

// a school desk (top TOP high, DEPTH in front of the chair) with its chair; the chair's middle is at the origin
export const TOP = 0.235, SEAT = 0.13, AHEAD = 0.165;
export function desk(u) {
  const leg = (x, z, h) => [G.capsule(0.013, h - 0.026, x, h / 2, z), 0x6c7890];
  return prop(u, [
    [soft(0.31, 0.034, 0.16, 0.014, 0, TOP - 0.017, AHEAD), 0xf0bc72],
    [soft(0.27, 0.075, 0.016, 0.012, 0, TOP - 0.075, AHEAD + 0.05), 0xd99a52],
    leg(-0.125, AHEAD + 0.055, TOP - 0.02), leg(0.125, AHEAD + 0.055, TOP - 0.02),
    leg(-0.125, AHEAD - 0.055, TOP - 0.02), leg(0.125, AHEAD - 0.055, TOP - 0.02),
    [soft(0.2, 0.026, 0.14, 0.012, 0, SEAT - 0.013, -0.01), 0xd99a52],
    [soft(0.21, 0.09, 0.022, 0.03, 0, SEAT + 0.135, -0.105), 0xd99a52],
    leg(-0.08, -0.105, SEAT + 0.12), leg(0.08, -0.105, SEAT + 0.12), leg(-0.08, 0.045, SEAT - 0.01), leg(0.08, 0.045, SEAT - 0.01),
  ], 0.25, 'desk');
}

// an open book held up a little: the bottom of its spine at the origin, covers toward the viewer
export function book(u) {
  const half = (s) => [
    [soft(0.086, 0.104, 0.012, 0.005, s * 0.043, 0.052, 0.004).rotateY(-s * 0.28), 0x3fa85c],
    [soft(0.076, 0.096, 0.014, 0.004, s * 0.041, 0.056, -0.008).rotateY(-s * 0.28), 0xfffdf4],
  ];
  return prop(u, [...half(-1), ...half(1), [G.capsule(0.008, 0.09, 0, 0.052, 0.008), 0x2c7a42],
    [soft(0.042, 0.022, 0.006, 0.005, 0.045, 0.062, 0.02).rotateY(-0.02), 0xffd23c]], 0.3, 'book');
}
