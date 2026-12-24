// Props of 医学: the student's room (wall, floor, rainy window), desk, books, green lamp, brass microscope, stethoscope,
// the anatomical heart, the teaching skeleton on its wheeled stand, and the blanket.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox, glow } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const gy = (z) => 0.05 - 0.12 * z;
export const DESK = 0.37;                                          // the desk top, world height in u
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, r < 0.004 ? 1 : 2).translate(x, y, z);
const rod = (a, b, r, seg = 8) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); return new THREE.CylinderGeometry(r, r, L, seg, 1).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())).translate(A.x, A.y, A.z); };

export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  g.add(solid(u, mat.plaster(u, 0x2c3c46, { light: 0.2 }), 'wall', box(1.08, 1.14, 0.03, 0.9, 0.62, -0.47)));
  const floor = solid(u, mat.wood(u, 0x54321f), 'floor', box(1.24, 0.03, 0.86, 0, -0.015, 0, 0.008));
  floor.position.set(0.8 * u, gy(0) * u, -0.02 * u); floor.rotation.x = Math.atan(0.12); g.add(floor);
  const wx = 0.66, wy = 0.86, W = 0.34, H = 0.36, frame = [];
  frame.push([box(W, H, 0.008, wx, wy, -0.452, 0.002), 0x152848]);
  for (let i = 0; i < 26; i++) frame.push([ball(0.004 + 0.004 * rand(i, 3), wx - W / 2 + 0.03 + (W - 0.06) * rand(i, 1), wy - H / 2 + 0.02 + 0.11 * rand(i, 2), -0.446, 1, 1, 0.3, 6), i % 3 ? 0xe8b25a : 0x9ac0e0]);
  for (const s of [-1, 1]) frame.push([box(0.028, H + 0.04, 0.03, wx + s * W / 2, wy, -0.44), 0x9a8a72], [box(W + 0.05, 0.028, 0.03, wx, wy + s * H / 2, -0.44), 0x9a8a72]);
  frame.push([box(0.014, H, 0.014, wx, wy, -0.438, 0.003), 0x9a8a72], [box(W + 0.09, 0.025, 0.06, wx, wy - H / 2 - 0.022, -0.43), 0xa89880]);
  g.add(still(u, frame, 'window', { glow: 0.35 }));
  const rain = many([[G.capsule(0.0022 * u, 0.026 * u), 0xbcd8ff]], 44, 0.8); rain.name = 'rain'; rain.userData.flies = true; g.add(rain);
  g.userData.rain = (f) => {
    for (let i = 0; i < 44; i++) { const k = (f * (8 + (i % 4) * 2) + rand(i, 5)) % 1; rain.set(i, (wx - W / 2 + 0.025 + (W - 0.05) * rand(i, 6) - 0.01 * k) * u, (wy + H / 2 - 0.035 - (H - 0.07) * k) * u, -0.434 * u, 1, -0.12); }
    rain.commit();
  };
  return g;
}

export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x7a4526), 'desk-wood', box(0.9, 0.035, 0.34, 0.65, DESK - 0.018, 0.1, 0.01),
    box(0.82, 0.075, 0.02, 0.65, DESK - 0.07, 0.235, 0.006), box(0.05, DESK - 0.03, 0.05, 0.24, (DESK - 0.03) / 2, 0.22), box(0.05, DESK - 0.03, 0.05, 1.06, (DESK - 0.03) / 2, 0.22),
    box(0.05, DESK - 0.03, 0.05, 0.24, (DESK - 0.03) / 2, -0.03), box(0.05, DESK - 0.03, 0.05, 1.06, (DESK - 0.03) / 2, -0.03),
    box(0.3, 0.3, 0.025, 0.66, 0.34, -0.22, 0.012), box(0.26, 0.035, 0.22, 0.66, 0.2, -0.13), box(0.035, 0.22, 0.035, 0.54, 0.11, -0.2), box(0.035, 0.22, 0.035, 0.78, 0.11, -0.2)));
  g.add(still(u, [[box(0.22, 0.008, 0.008, 0.65, DESK - 0.07, 0.249, 0.003), 0x4a2814], [ball(0.014, 0.65, DESK - 0.07, 0.252), 0xc09a48]], 'drawer'));
  return g;
}

export function books(u) {
  const list = [], cols = [0x7a2b30, 0x274c6b, 0x35603f, 0x8a6a2c, 0x5a3560];
  const book = (x, y, z, w, h, d, c, turn) => {
    const put = (geo) => geo.rotateY(turn).translate(x, y + h / 2, z);
    list.push([put(box(w, 0.008, d, 0, h / 2 - 0.004, 0, 0.003)), c], [put(box(w, 0.008, d, 0, -h / 2 + 0.004, 0, 0.003)), c], [put(box(0.016, h, d, -w / 2 + 0.008, 0, 0, 0.007)), c],
      [put(box(w - 0.02, h - 0.014, d - 0.014, 0.004, 0, 0, 0.003)), 0xe8ddc0], [put(box(0.018, h * 0.2, d + 0.002, -w / 2 + 0.008, 0, 0, 0.002)), 0xd0ac5a]);
  };
  let y = DESK; for (let i = 0; i < 4; i++) { const h = 0.036 + 0.014 * rand(i, 2); book(0.27 + 0.014 * (rand(i, 3) - 0.5), y, -0.02, 0.14 - 0.008 * i, h, 0.1, cols[i], 0.25 * (rand(i, 4) - 0.5)); y += h; }
  y = DESK; for (let i = 0; i < 3; i++) { book(1.02, y, 0.01, 0.12, 0.038, 0.09, cols[(i + 2) % 5], 0.3 * (rand(i, 7) - 0.5)); y += 0.038; }
  return still(u, list, 'books', { glow: 0.28 });
}

// the open book: two curved pages with drawings of a bone and a heart (no letters)
export function openBook(u) {
  const list = [[box(0.29, 0.014, 0.17, 0, 0.007, 0, 0.006), 0x5a2a24]];
  const hump = (x) => 0.016 + 0.014 * Math.sin(Math.min(1, Math.abs(x) / 0.135) * Math.PI * 0.8);
  for (const s of [-1, 1]) {
    const page = new THREE.BoxGeometry(0.133, 0.008, 0.154, 12, 1, 1).translate(s * 0.068, 0, 0), p = page.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + hump(p.getX(i)));
    page.computeVertexNormals(); list.push([page, 0xf4ecd6]);
  }
  const line = (pts, c, r = 0.0028) => list.push([tube(pts.map(([x, z]) => [x, hump(x) + 0.006, z]), r, 20), c]);
  line([[-0.108, 0.035], [-0.07, 0], [-0.035, -0.035]], 0x7a5a3c, 0.006); for (const [x, z] of [[-0.11, 0.028], [-0.1, 0.043], [-0.04, -0.043], [-0.028, -0.03]]) list.push([ball(0.008, x, hump(x) + 0.006, z, 1, 0.4, 1), 0x7a5a3c]);
  list.push([ball(0.03, 0.068, hump(0.068) + 0.004, 0.012, 1, 0.14, 1.15), 0xc04850]);
  line([[0.06, -0.018], [0.056, -0.052], [0.082, -0.058], [0.098, -0.038]], 0xb03038, 0.006); line([[0.078, -0.02], [0.092, -0.04], [0.112, -0.05]], 0x3858a8, 0.005);
  line([[0.035, 0.055], [0.11, 0.055]], 0xa89c84, 0.0015); line([[-0.11, 0.062], [-0.045, 0.062]], 0xa89c84, 0.0015);
  return still(u, list, 'open-book', { glow: 0.35 });
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[lathe([[0.001, 0], [0.065, 0], [0.06, 0.016], [0.015, 0.026], [0.001, 0.028]]), 0xc59a3e], [rod([0, 0.02, 0], [0, 0.23, 0], 0.008), 0xc59a3e], [ball(0.014, 0, 0.23, 0), 0xc59a3e], [rod([0, 0.23, 0], [0.04, 0.25, 0.03], 0.007), 0xc59a3e]], 'lamp-brass', { glow: 0.3, roughness: 0.3 }));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * u, 0.052 * u, 0.17 * u, 28, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: 0x1f9a5c, emissive: 0x12704a, emissiveIntensity: 0.9, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide }));
  shade.position.set(0.05 * u, 0.255 * u, 0.035 * u); shade.name = 'lamp-shade'; g.add(shade);
  const light = new THREE.Mesh(new THREE.CapsuleGeometry(0.017 * u, 0.12 * u, 6, 14).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9b0 })); light.position.set(0.05 * u, 0.246 * u, 0.035 * u); light.name = 'lamp-bulb'; g.add(light);
  return g;
}

export function microscope(u) {
  const brass = 0xd3a646, dark = 0x2c2a2c;
  return still(u, [[box(0.11, 0.022, 0.08, 0, 0.011, 0, 0.01), dark], [tube([[-0.03, 0.02, -0.01], [-0.052, 0.08, -0.01], [-0.042, 0.135, -0.01], [-0.008, 0.16, 0]], 0.012, 24), brass],
    [box(0.07, 0.01, 0.06, 0.008, 0.078, 0, 0.003), dark], [rod([0.012, 0.105, 0], [0.012, 0.19, 0], 0.019, 20), brass], [rod([0.012, 0.19, 0], [0.012, 0.215, 0], 0.012, 16), dark], [rod([0.012, 0.213, 0], [0.012, 0.222, 0], 0.017, 20), brass],
    [rod([0.012, 0.086, 0], [0.012, 0.106, 0], 0.008, 12), 0xb8b8bc], [ball(0.016, -0.045, 0.11, 0.012, 1, 1, 0.6), brass], [ball(0.016, 0.012, 0.043, 0, 1, 0.3, 1), 0xbcd8e8]], 'microscope', { glow: 0.35, roughness: 0.28 });
}

// it lies on the desk and hangs over the front edge, where it is seen
export function stethoscope(u) {
  const rubber = 0x3a3a48, chrome = 0xd8dce4, disc = (r, d, z, c) => [G.cyl(r, r, d, 0.075, -0.13, z, Math.PI / 2, 0, 0, 28), c];
  return still(u, [[tube([[-0.04, 0.012, -0.04], [-0.07, 0.01, 0.012], [-0.055, -0.004, 0.038], [-0.05, -0.075, 0.042], [-0.015, -0.135, 0.042], [0.03, -0.12, 0.042], [0.055, -0.128, 0.042]], 0.0075, 60), rubber],
    [tube([[-0.04, 0.012, -0.04], [-0.01, 0.014, -0.055], [0.0, 0.016, -0.025]], 0.0045, 16), chrome], [tube([[-0.04, 0.012, -0.04], [-0.065, 0.014, -0.065], [-0.04, 0.016, -0.085]], 0.0045, 16), chrome],
    [ball(0.01, 0.0, 0.016, -0.025), rubber], [ball(0.01, -0.04, 0.016, -0.085), rubber], disc(0.034, 0.016, 0.044, chrome), disc(0.024, 0.018, 0.047, 0x8a9098), disc(0.008, 0.02, 0.049, chrome)], 'stethoscope', { glow: 0.45, roughness: 0.3 });
}

export function heart(u) {
  const g = new THREE.Group(); g.name = 'heart';
  g.add(still(u, [[lathe([[0.001, 0], [0.055, 0], [0.05, 0.016], [0.012, 0.024], [0.001, 0.026]]), 0x5a3220], [rod([0, 0.02, 0], [0, 0.07, 0], 0.006), 0xc8ccd2]], 'heart-stand'));
  const body = new THREE.SphereGeometry(1, 36, 28), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), low = Math.max(0, -y), crease = 1 - 0.09 * Math.exp(-(((x - 0.35 * y) / 0.12) ** 2)) * (z > 0 ? 1 : 0);
    p.setXYZ(i, (x * (1 - 0.45 * low * low) - 0.28 * low * low) * 0.066 * crease, y * 0.072 * crease, z * (1 - 0.35 * low) * 0.05 * crease);
  }
  body.computeVertexNormals();
  const red = 0xb02430, blue = 0x2f5cb8;
  const beat = new THREE.Group(); beat.name = 'heart-beat'; beat.position.y = 0.128 * u; g.add(beat);
  beat.add(still(u, [[body, 0x982028], [ball(0.032, -0.032, 0.04, -0.004, 1, 1.1, 0.9), 0x84202c], [ball(0.028, 0.038, 0.038, 0.004), 0x8c1c24],
    [tube([[0, 0.05, 0], [0.002, 0.105, 0.008], [0.032, 0.12, 0], [0.052, 0.095, -0.012], [0.05, 0.05, -0.02]], 0.017, 40), red],
    [rod([0.005, 0.11, 0.008], [0, 0.14, 0.008], 0.007), red], [rod([0.028, 0.118, 0.002], [0.034, 0.147, 0], 0.007), red],
    [tube([[-0.006, 0.03, 0.038], [0.012, 0.072, 0.034], [0.04, 0.08, 0.016], [0.066, 0.072, 0]], 0.014, 30), blue],
    [tube([[-0.04, 0.04, -0.005], [-0.044, 0.09, -0.008], [-0.042, 0.12, -0.008]], 0.014, 16), blue],
    [tube([[0.004, 0.04, 0.047], [-0.004, 0.005, 0.052], [-0.022, -0.035, 0.038], [-0.03, -0.058, 0.02]], 0.0045, 30), red], [tube([[0.012, 0.038, 0.046], [0.012, 0.004, 0.051], [0.002, -0.03, 0.043]], 0.004, 24), blue],
    [tube([[-0.002, 0.012, 0.052], [0.026, -0.006, 0.047], [0.034, -0.026, 0.034]], 0.003, 20), red]], 'heart-muscle', { glow: 0.42, roughness: 0.3 }));
  return { group: g, beat };
}

// ---- the skeleton: root (stand, legs, pelvis) > spine (ribs) > skull; two arms in root space, posed by the scene ----
const IVORY = 0xeee4c6, SHADE = 0xd4c6a0, DARK = 0x2a2220, STEEL = 0x8a9098;
const bone = (a, b, r, list) => list.push([rod(a, b, r, 10), IVORY], [ball(r * 1.65, ...a), IVORY], [ball(r * 1.65, ...b), IVORY]);
export function skeleton(u) {
  const root = new THREE.Group(); root.name = 'skeleton';
  const low = [];
  for (const s of [-1, 1]) {
    bone([s * 0.05, 0.43, 0], [s * 0.042, 0.25, 0.012], 0.014, low); bone([s * 0.042, 0.232, 0.012], [s * 0.045, 0.062, 0.004], 0.011, low);
    low.push([rod([s * 0.058, 0.225, 0.004], [s * 0.06, 0.066, -0.004], 0.005), IVORY], [ball(0.013, s * 0.042, 0.242, 0.03), SHADE]);
    for (let i = 0; i < 4; i++) low.push([rod([s * 0.045, 0.058, 0.008], [s * (0.028 + i * 0.012), 0.046, 0.058], 0.0046, 6), IVORY]);
    low.push([G.torus(0.034, 0.014, Math.PI * 2, s * 0.038, 0.46, -0.004, -0.35 * s).scale(1, 1, 0.7), IVORY]);
  }
  low.push([pillow(0.05, 0.075, 0.035, 0.8).translate(0, 0.452, -0.012), SHADE], [ball(0.016, 0, 0.428, 0.012, 1.3, 0.8, 0.8), IVORY]);
  // stand: wheeled cross, the pole behind, the hook over the skull
  for (const a of [0, 1, 2]) { const x = Math.sin(a * 2.094) * 0.12, z = Math.cos(a * 2.094) * 0.09 - 0.05; low.push([rod([0, 0.028, -0.05], [x, 0.028, z], 0.008), STEEL], [ball(0.016, x, 0.016, z, 1, 1, 0.7), DARK]); }
  low.push([rod([0, 0.02, -0.05], [0, 0.5, -0.05], 0.0085), STEEL], [rod([0, 0.46, -0.05], [0, 0.46, -0.01], 0.006), STEEL]);
  root.add(still(u, low, 'skeleton-legs', { glow: 0.34, roughness: 0.55 }));
  const spine = new THREE.Group(); spine.name = 'skeleton-spine'; spine.position.y = 0.47 * u; root.add(spine);
  const up = [];
  for (let i = 0; i < 10; i++) up.push([pillow(0.03, 0.02, 0.028, 0.6).translate(0, 0.008 + i * 0.027, -0.022), i % 2 ? IVORY : SHADE]);
  const W = [0.062, 0.078, 0.087, 0.09, 0.086, 0.076, 0.062];
  W.forEach((w, i) => { const y = 0.082 + i * 0.03; for (const s of [-1, 1]) up.push([tube([[0, y + 0.018, -0.026], [s * w * 0.8, y + 0.012, -0.02], [s * w, y, 0.012], [s * w * 0.7, y - 0.014, 0.046], [s * (i < 1 ? 0.04 : 0.01), y - (i < 1 ? 0.02 : 0.008), 0.052]], 0.0068, 24), IVORY]); });
  up.push([pillow(0.022, 0.15, 0.012, 0.6).translate(0, 0.19, 0.053), SHADE]);
  for (const s of [-1, 1]) up.push([tube([[s * 0.006, 0.265, 0.046], [s * 0.055, 0.28, 0.034], [s * 0.105, 0.272, 0]], 0.0085, 16), IVORY], [ball(0.02, s * 0.108, 0.264, -0.004), IVORY], [pillow(0.05, 0.075, 0.012, 0.8).translate(s * 0.058, 0.22, -0.036), SHADE]);
  spine.add(still(u, up, 'skeleton-ribs', { glow: 0.34, roughness: 0.55 }));
  const skull = new THREE.Group(); skull.name = 'skeleton-skull'; skull.position.y = 0.29 * u; spine.add(skull);
  const head = [[ball(0.083, 0, 0.1, -0.004, 1, 0.98, 0.95), IVORY], [pillow(0.105, 0.05, 0.075, 0.7).translate(0, 0.042, 0.022), IVORY], [rod([0, -0.02, -0.022], [0, 0.04, -0.015], 0.012), SHADE],
    [ball(0.009, 0, 0.056, 0.077, 0.9, 1.4, 0.6), DARK], [tube([[-0.052, 0.035, 0.022], [-0.043, -0.004, 0.048], [0, -0.014, 0.064], [0.043, -0.004, 0.048], [0.052, 0.035, 0.022]], 0.013, 30), IVORY],
    [box(0.062, 0.014, 0.006, 0, 0.02, 0.06, 0.003), 0xfffcf0], [box(0.058, 0.012, 0.006, 0, 0.004, 0.064, 0.003), 0xfffcf0], [rod([0, 0.17, -0.02], [0, 0.205, -0.02], 0.004), STEEL], [ball(0.008, 0, 0.206, -0.02), STEEL]];
  for (const s of [-1, 1]) head.push([ball(0.023, s * 0.033, 0.086, 0.069, 1, 1.05, 0.45), DARK], [ball(0.006, s * 0.033, 0.089, 0.08), 0xffe9b0], [tube([[s * 0.008, 0.11, 0.075], [s * 0.034, 0.118, 0.074], [s * 0.062, 0.104, 0.058]], 0.008, 12), IVORY]);
  for (let i = -2; i <= 2; i++) head.push([box(0.002, 0.028, 0.002, i * 0.012, 0.012, 0.068, 0.001), DARK]);
  skull.add(still(u, head, 'skeleton-skull-bone', { glow: 0.34, roughness: 0.5 }));
  const arms = [-1, 1].map((s) => {
    const a = 0.17, b = 0.17, U = [], F = [];
    bone([0, 0, 0], [0, a, 0], 0.01, U);
    bone([0, 0, 0], [0, b - 0.012, 0], 0.0072, F); F.push([rod([s * 0.012, 0.01, 0], [s * 0.006, b - 0.02, 0], 0.0045), IVORY], [pillow(0.032, 0.03, 0.014, 0.7).translate(0, b + 0.006, 0), IVORY]);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.009, len = i === (s > 0 ? 0 : 3) ? 0.062 : 0.036; F.push([rod([x, b + 0.016, 0], [x * 1.3, b + 0.016 + len, 0.006], 0.0042, 6), IVORY], [ball(0.0055, x * 1.3, b + 0.016 + len, 0.006), IVORY]); }
    const upper = still(u, U, 'skeleton-upper-arm', { glow: 0.34 }), fore = still(u, F, 'skeleton-fore-arm', { glow: 0.34 }); root.add(upper, fore);
    return { s, a, b, upper, fore };
  });
  return { root, spine, skull, arms };
}

// the blanket: one sheet with three shapes (morph targets): over the chair back, held up wide, and round her shoulders
export function blanket(u, chair, held, shoulders) {
  const NX = 30, NY = 10;
  const sheet = (fn) => {
    const g = new THREE.PlaneGeometry(1, 1, NX, NY), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const q = fn(p.getX(i) * 2, 0.5 - p.getY(i)); p.setXYZ(i, q[0] * u, q[1] * u, q[2] * u); }
    g.computeVertexNormals(); return g;
  };
  const geo = sheet((a, w) => [chair[0] + a * 0.075, chair[1] - (w < 0.5 ? 0 : (w - 0.5) * 0.34) - 0.008 * Math.sin(a * 7) * w, chair[2] + (w < 0.5 ? (w - 0.25) * 0.16 : 0.04 + 0.006 * Math.sin(a * 9))]);
  const up = sheet((a, w) => [held[0] + a * 0.17, held[1] - w * 0.24 - 0.035 * (1 - a * a) * (1 - w), held[2] + 0.02 * Math.sin(a * 8) * w]);
  const cape = sheet((a, w) => { const t = a * 2.55, r = 0.105 + 0.11 * Math.sqrt(w) + 0.008 * Math.sin(a * 16) * w; return [shoulders[0] + r * Math.sin(t) * 1.1, shoulders[1] + 0.045 - 0.02 * a * a - w * 0.2, shoulders[2] - r * Math.cos(t) * 0.82]; });
  geo.morphAttributes.position = [up.attributes.position, cape.attributes.position]; geo.morphAttributes.normal = [up.attributes.normal, cape.attributes.normal];
  const colors = [], c = new THREE.Color();
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { c.set((i % 6 === 2 || j % 5 === 3) ? 0xf0d8a0 : (i % 6 === 5 ? 0x7a2a22 : 0xc0503a)); colors.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x2a0c08 })); m.name = 'blanket'; m.frustumCulled = false;
  return m;
}
export { rod, glow };
