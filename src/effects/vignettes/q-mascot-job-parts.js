// Props of アルバイト q-mascot-job: the pink rabbit costume (head, body, arms, legs), balloons, cart, box, clock, big wheel,
// ground, pay envelope and text book. All lengths x u.
import * as THREE from 'three';
import { still, ball, tube, lathe, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { rbox } from './scene-kit.js';

export const PINK = 0xf27fae, DARK = 0xdc5f93, BELLY = 0xffd9e6, DENIM = 0x3f6fb8, BOXTOP = 0.09;
export const gy = (z) => -z * 0.15;                       // the square leans a little toward the viewer
const box = (w, h, d, r = 0.008) => rbox(w, h, d, Math.min(r, h / 2.2, d / 2.2, w / 2.2), 2);

// fluff: little tufts over an ellipsoid, skipping what keep() refuses
function tufts(list, n, r, [cx, cy, cz], [a, b, c], color, keep = () => true) {
  for (let i = 0; i < n; i++) {
    const p = 1 - 2 * ((i * 0.7549) % 1), th = 2 * Math.PI * ((i * 0.5698) % 1), s = Math.sqrt(1 - p * p);
    const x = s * Math.cos(th), y = p, z = s * Math.sin(th);
    if (!keep(x, y, z)) continue;
    list.push([new THREE.SphereGeometry(r, 5, 3).translate(cx + x * a, cy + y * b, cz + z * c), color]);
  }
}
const oval = (r, x, y, z, sx, sy, sz, seg = 14) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);

// the head, origin at its middle: radius about 0.2, ears up to 0.4
export function bunnyHead(u) {
  const l = [[oval(0.2, 0, 0, 0, 1.08, 0.94, 0.96, 36), PINK]];
  tufts(l, 420, 0.014, [0, 0, 0], [0.213, 0.186, 0.19], PINK, (x, y, z) => !(z > 0.55 && y < 0.55));
  for (const s of [-1, 1]) {
    const ear = (g) => g.rotateZ(-s * 0.2).translate(s * 0.085, 0.27, -0.02);
    l.push([ear(oval(0.06, 0, 0, 0, 1, 2.45, 0.6)), PINK], [ear(oval(0.037, 0, -0.005, 0.028, 1, 3.0, 0.4)), BELLY]);
    l.push([oval(0.038, s * 0.074, 0.042, 0.172, 0.95, 1.2, 0.5), 0xffffff], [oval(0.025, s * 0.072, 0.036, 0.19, 1, 1.25, 0.45), 0x1c1420], [ball(0.008, s * 0.064, 0.052, 0.203), 0xffffff]);
    l.push([tube([[s * 0.035, 0.092, 0.18], [s * 0.075, 0.11, 0.178], [s * 0.112, 0.09, 0.164]], 0.006, 12), DARK]);
    l.push([oval(0.028, s * 0.13, -0.035, 0.145, 1, 0.7, 0.4), DARK]);
    l.push([oval(0.055, s * 0.036, -0.045, 0.165, 1, 0.82, 0.75), BELLY]);
    for (const d of [-0.012, 0.012]) l.push([tube([[s * 0.07, -0.04 + d, 0.205], [s * 0.14, -0.035 + d * 2, 0.2], [s * 0.21, -0.035 + d * 3, 0.17]], 0.0022, 10), 0xffffff]);
  }
  l.push([oval(0.022, 0, -0.012, 0.212, 1.25, 0.85, 0.8), 0xc0306a]);
  // the fixed grin: a wide dark half moon with two teeth
  const grin = new THREE.Shape(); grin.moveTo(-0.082, 0); grin.quadraticCurveTo(0, -0.016, 0.082, 0); grin.bezierCurveTo(0.06, -0.082, -0.06, -0.082, -0.082, 0);
  l.push([new THREE.ExtrudeGeometry(grin, { depth: 0.04, bevelEnabled: false, curveSegments: 20 }).translate(0, -0.074, 0.152), 0x5a0f2c]);
  l.push([oval(0.03, 0, -0.118, 0.188, 1.2, 0.55, 0.3), 0xe85a72]);
  for (const s of [-1, 1]) l.push([box(0.027, 0.033, 0.012, 0.005).translate(s * 0.016, -0.094, 0.196), 0xffffff]);
  l.push([new THREE.CircleGeometry(0.11, 24).rotateX(Math.PI / 2).translate(0, -0.187, 0), 0x3a1a2a]);
  return still(u, l, 'bunny-head', { glow: 0.34 });
}

// the body, origin at the hips: 0.29 tall, dungarees
export function bunnyBody(u) {
  const prof = [[0.01, -0.05], [0.1, -0.035], [0.158, 0.04], [0.162, 0.11], [0.142, 0.2], [0.11, 0.26], [0.085, 0.285]];
  const l = [[lathe(prof, 0.86), PINK], [lathe(prof.slice(0, 4).map(([r, y]) => [r * 1.035, y]).concat([[0.166, 0.125]]), 0.86), DENIM]];
  l.push([ring(0.166, 0.009, 0, 0.123, 0, 0.86), 0x2e5592], [ring(0.092, 0.027, 0, 0.283, 0, 0.86), BELLY]);
  l.push([box(0.15, 0.1, 0.022, 0.01).rotateX(-0.14).translate(0, 0.162, 0.139), DENIM], [box(0.066, 0.045, 0.012, 0.006).rotateX(-0.14).translate(0, 0.148, 0.153), 0x335fa3]);
  for (const s of [-1, 1]) l.push([tube([[s * 0.06, 0.2, 0.14], [s * 0.078, 0.252, 0.11], [s * 0.086, 0.278, 0.05]], 0.013, 14), DENIM], [ball(0.014, s * 0.056, 0.198, 0.152), 0xffd24a]);
  l.push([ball(0.05, 0, 0.02, -0.16), BELLY]);
  return still(u, l, 'bunny-body', { glow: 0.3 });
}

// an arm from the shoulder, hanging along -y; the paw's middle is 0.23 down
export function bunnyArm(u) {
  const l = [[new THREE.CapsuleGeometry(0.046, 0.15, 6, 18).translate(0, -0.09, 0), PINK], [oval(0.062, 0, -0.215, 0, 1, 1.05, 0.85), PINK], [oval(0.028, 0, -0.222, 0.047, 1, 0.9, 0.35), BELLY]];
  for (const x of [-0.028, 0, 0.028]) l.push([ball(0.011, x, -0.258, 0.038), BELLY]);
  tufts(l, 50, 0.01, [0, -0.09, 0], [0.047, 0.11, 0.047], PINK);
  return still(u, l, 'bunny-arm');
}
export const thigh = (u) => still(u, [[new THREE.CapsuleGeometry(0.063, 0.09, 6, 18).translate(0, -0.06, 0), DENIM]], 'bunny-thigh');
export function shin(u) {                                  // knee at the origin, sole 0.135 below
  return still(u, [[new THREE.CapsuleGeometry(0.052, 0.04, 6, 16).translate(0, -0.035, 0), PINK], [ring(0.05, 0.014, 0, -0.055, 0), DENIM],
    [oval(0.075, 0, -0.098, 0.035, 0.95, 0.52, 1.35), PINK], [oval(0.042, 0, -0.096, 0.13, 1, 0.55, 0.35), BELLY]], 'bunny-shin');
}

export function balloons(u) {                              // origin where the strings are held
  const g = new THREE.Group(); g.name = 'balloons';
  const at = [[-0.09, 0.27, 0, 0xe8323c], [0.035, 0.33, -0.03, 0xffc928], [-0.02, 0.23, 0.05, 0x2f8fe0], [0.085, 0.25, 0.01, 0x3fb86a]], l = [];
  for (const [x, y, z, c] of at) {
    l.push([oval(0.056, x, y, z, 1, 1.18, 1, 20), c], [new THREE.ConeGeometry(0.014, 0.022, 12).translate(x, y - 0.07, z), c], [ball(0.012, x - 0.02, y + 0.028, z + 0.05, 1, 1.4, 0.4), 0xffffff]);
    l.push([tube([[0, 0, 0], [x * 0.55, y * 0.45, z * 0.5], [x, y - 0.075, z]], 0.0025, 14), 0x6a5a66]);
  }
  g.add(still(u, l, 'balloon-bunch', { roughness: 0.3, glow: 0.4 }));
  return g;
}

function cartList() {                                     // a balloon seller's cart with a striped roof
  const l = [[box(0.27, 0.19, 0.13, 0.02).translate(0, 0.17, 0), 0x2f9d9a], [box(0.29, 0.025, 0.15).translate(0, 0.273, 0), 0xf6ead0], [box(0.19, 0.1, 0.012).translate(0, 0.17, 0.067), 0xf6ead0]];
  for (const s of [-1, 1]) {
    l.push([new THREE.TorusGeometry(0.058, 0.013, 8, 24).translate(s * 0.09, 0.07, 0.08), 0x4a3a34], [ball(0.018, s * 0.09, 0.07, 0.085), 0xffc928]);
    for (let k = 0; k < 4; k++) l.push([G.cyl(0.004, 0.004, 0.11, s * 0.09, 0.07, 0.08, 0, 0, k * Math.PI / 4, 6), 0x8a7468]);
    l.push([G.cyl(0.008, 0.008, 0.3, s * 0.12, 0.42, 0, 0, 0, 0, 8), 0xf6ead0]);
  }
  for (let i = 0; i < 8; i++) {
    const x = -0.14 + i * 0.04, c = i % 2 ? 0xffffff : 0xe8484e;
    l.push([box(0.04, 0.03, 0.18, 0.012).translate(x, 0.585 - Math.abs(x) * 0.12, 0), c], [ball(0.021, x, 0.566 - Math.abs(x) * 0.12, 0.085, 1, 1.1, 0.4), c]);
  }
  return l;
}
function crateList() {                                     // a wooden crate, top at BOXTOP
  const l = [[box(0.25, BOXTOP, 0.17).translate(0, BOXTOP / 2, 0), 0xb98550]];
  for (const y of [0.016, 0.074]) l.push([box(0.262, 0.022, 0.18).translate(0, y, 0), 0x96683a]);
  return l;
}
function postList() {                                      // the clock's post, face and fixed hour hand (at three)
  const l = [[G.cyl(0.016, 0.022, 0.83, 0, 0.415, 0, 0, 0, 0, 12), 0x2f4a48], [G.cyl(0.05, 0.065, 0.045, 0, 0.022, 0, 0, 0, 0, 20), 0x2f4a48],
    [G.cyl(0.11, 0.11, 0.05, 0, 0.93, 0, Math.PI / 2, 0, 0, 36), 0x2f4a48], [G.cyl(0.092, 0.092, 0.008, 0, 0.93, 0.025, Math.PI / 2, 0, 0, 36), 0xfbf6e8],
    [box(0.052, 0.012, 0.005, 0.003).translate(0.018, 0.93, 0.033), 0x1c1a20]];
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; l.push([new THREE.CapsuleGeometry(0.0042, i % 3 ? 0.006 : 0.018, 2, 6).rotateZ(-a).translate(Math.sin(a) * 0.074, 0.93 + Math.cos(a) * 0.074, 0.031), 0x1c1a20]); }
  return l;
}
// everything that never moves, one mesh. at: [[x, y, z] in u for cart, crate, post]; y includes the slope of the ground
export function scenery(u, cartAt, crateAt, postAt, wheelAt) {
  const l = [[box(1.36, 0.05, 0.7, 0.02).translate(0.78, -0.026, -0.02), 0xd9c4a4]];
  for (let j = 0; j < 4; j++) l.push([box(1.32, 0.004, 0.006, 0.001).translate(0.78, 0, -0.27 + j * 0.17), 0xbfa885]);
  for (let i = 0; i < 9; i++) l.push([box(0.006, 0.004, 0.66, 0.001).translate(0.2 + i * 0.145, 0, -0.02), 0xbfa885]);
  for (const x of l) x[0].rotateX(Math.atan(0.15));
  const put = (list, [x, y, z]) => list.forEach(([g, c]) => l.push([g.translate(x, y, z), c]));
  put(cartList(), cartAt); put(crateList(), crateAt); put(postList(), postAt);
  for (const s of [-1, 1]) put([[tube([[0, 0, -0.02], [s * 0.17, -0.57, -0.02]], 0.014, 6), 0x9fb0cc]], wheelAt);
  return still(u, l, 'scenery', { glow: 0.24 });
}
export function clockMoving(u) {                           // the minute hand and the chime bell
  const minute = still(u, [[box(0.008, 0.076, 0.006, 0.002).translate(0, 0.03, 0), 0x1c1a20], [ball(0.01, 0, 0, 0), 0x1c1a20]], 'clock-hand');
  const bell = still(u, [[lathe([[0.001, 0.05], [0.02, 0.045], [0.028, 0.02], [0.042, 0]], 1, 24), 0xf0b83a], [ball(0.01, 0, 0, 0), 0x8a6a20]], 'bell');
  return { minute, bell };
}
export function bigWheel(u) {                              // pale, far behind; rim and 10 gondolas
  const rim = [[new THREE.TorusGeometry(0.33, 0.011, 6, 64), 0xc4cfe4], [new THREE.TorusGeometry(0.27, 0.006, 5, 56), 0xc4cfe4], [ball(0.035, 0, 0, 0), 0xe8a0a8]];
  for (let i = 0; i < 10; i++) rim.push([G.cyl(0.004, 0.004, 0.66, 0, 0, 0, 0, 0, i * Math.PI / 10, 6), 0xc4cfe4]);
  const spin = still(u, rim, 'wheel-rim');
  const cars = many([[box(0.07 * u, 0.055 * u, 0.04 * u, 0.015 * u).translate(0, -0.04 * u, 0.02 * u), 0xf2a8b4], [box(0.08 * u, 0.016 * u, 0.046 * u, 0.006 * u).translate(0, -0.008 * u, 0.02 * u), 0xf4f0ea]], 10, 0.35);
  return { spin, cars };
}

export function envelope(u) {                              // a small brown pay envelope, no writing
  return still(u, [[box(0.105, 0.15, 0.014), 0xc08a4a], [box(0.105, 0.038, 0.006, 0.003).translate(0, 0.056, 0.009), 0x9a6a34], [ball(0.013, 0, 0.038, 0.014, 1, 1, 0.4), 0xd8404a]], 'envelope');
}

export function textBook(u) {                              // thick; origin on the spine, two halves that open
  const group = new THREE.Group(); group.name = 'textbook';
  const halves = [-1, 1].map((s) => {
    const l = [[box(0.11, 0.015, 0.15, 0.006).translate(s * 0.056, 0, 0), 0x1f6f5c], [box(0.098, 0.026, 0.136, 0.008).translate(s * 0.052, 0.018, 0), 0xfdf8ea]];
    for (let i = 0; i < 6; i++) l.push([box(0.07 - (i % 3) * 0.008, 0.002, 0.006, 0.0008).translate(s * 0.052 - 0.004 * (i % 3), 0.031, -0.048 + i * 0.019), 0x5a5a66]);
    const h = new THREE.Group(); h.name = 'book-half'; h.add(still(u, l, 'book-half-mesh')); group.add(h); return h;
  });
  return { group, open: (k) => { halves[0].rotation.z = -(1 - k) * Math.PI * 0.5 - k * 0.12; halves[1].rotation.z = (1 - k) * Math.PI * 0.5 + k * 0.12; } };
}
