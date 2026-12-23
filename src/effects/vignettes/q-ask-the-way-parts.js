// Props of おまわりさん: the police box on its corner, the little bridge, the officer's cap, bicycle, can, map and bundle.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const ground = (z) => Math.max(0, 0.34 - z) * 0.12;                 // the street leans toward the viewer
const box = (w, h, d, x, y, z, r = 0.008, n = 1) => rbox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), n).translate(x, y, z);
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);
const flat = (x0, x1, z0, z1, lift) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 6, 8).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getZ(i)) + lift);
  g.computeVertexNormals(); return g;
};

export function street(u) {                                                  // pavement, the road off to the left, the canal and its red bridge
  const list = [[flat(0.14, 1.46, -0.42, 0.42, -0.012), 0xc9c2b4], [flat(0.14, 1.0, -0.02, 0.24, -0.008), 0x8f9298], [flat(0.15, 0.6, -0.4, -0.16, -0.006), 0x4f9fc4]];
  for (let i = 0; i < 6; i++) list.push([flat(0.18 + i * 0.14, 0.25 + i * 0.14, 0.105, 0.12, -0.005), 0xf2efe4]);
  const red = 0xc8402f, z0 = -0.28, y0 = ground(z0), arch = (x) => y0 + 0.02 + 0.11 * Math.sin(Math.PI * (x - 0.17) / 0.42);
  const xs = [0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.59];
  for (const z of [z0 - 0.07, z0 + 0.07]) {
    list.push([tube(xs.map((x) => [x, arch(x), z]), 0.017, 20), 0x8e2c22], [tube(xs.map((x) => [x, arch(x) + 0.09, z]), 0.012, 20), red]);
    for (const x of xs) list.push([tube([[x, arch(x), z], [x, arch(x) + 0.1, z]], 0.009, 1), red], [orb(0.015, x, arch(x) + 0.11, z, 1, 1, 1, 8), 0x3a2a26]);
  }
  for (let i = 0; i < 12; i++) { const x = 0.19 + i * 0.035; list.push([box(0.038, 0.012, 0.13, 0, 0, 0, 0.003).rotateZ(Math.cos(Math.PI * (x - 0.17) / 0.42) * 0.7).translate(x, arch(x), z0), 0xb98a5a]); }
  for (let i = 0; i < 14; i++) {                                             // shrubs behind the canal and along the wall
    const x = 0.2 + i * 0.052, z = -0.41;
    list.push([orb(0.045 + 0.018 * ((i * 7) % 3), x, ground(z) + 0.03, z, 1, 0.85, 0.6), i % 2 ? 0x5a9a48 : 0x77b152]);
  }
  return still(u, list, 'street', { glow: 0.25 });
}

export function policeBox(u) {                                               // origin at the foot of its front wall
  const white = 0xf4f1e8, trim = 0x3d4d63, glass = 0x8fc4de;
  const list = [[box(0.44, 0.62, 0.16, 0, 0.31, -0.085, 0.014, 2), white], [box(0.45, 0.07, 0.17, 0, 0.035, -0.084, 0.008), 0x9a948a],
    [box(0.52, 0.055, 0.24, 0, 0.645, -0.075, 0.018, 3), trim], [box(0.46, 0.035, 0.2, 0, 0.69, -0.085, 0.012, 2), 0x55677f],
    [box(0.45, 0.028, 0.17, 0, 0.57, -0.083, 0.006), 0x2f6fb0],
    // door
    [box(0.19, 0.44, 0.014, -0.08, 0.22, -0.002), trim], [box(0.15, 0.3, 0.01, -0.08, 0.26, 0.005), glass], [box(0.007, 0.3, 0.008, -0.08, 0.26, 0.011), trim], [box(0.15, 0.007, 0.008, -0.08, 0.27, 0.011), trim], [orb(0.01, -0.02, 0.2, 0.01), 0xe0b84a],
    // window
    [box(0.16, 0.2, 0.014, 0.12, 0.33, -0.002), trim], [box(0.132, 0.172, 0.01, 0.12, 0.33, 0.005), glass], [box(0.007, 0.172, 0.008, 0.12, 0.33, 0.011), trim], [box(0.19, 0.022, 0.035, 0.12, 0.22, 0.008), white],
    // the lamp's foot on the roof and a gold round emblem
    [box(0.05, 0.02, 0.05, -0.083, 0.685, 0.035), trim], [new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20).rotateX(Math.PI / 2).translate(0.12, 0.5, 0.002), 0xe0b84a], [orb(0.012, 0.12, 0.5, 0.01, 1, 1, 0.5), 0xfff0b0]];
  return still(u, list, 'police-box', { glow: 0.3 });
}
export function lamp(u) {                                                    // the round red lamp, its own glow
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.038 * u, 20, 14), new THREE.MeshStandardMaterial({ color: 0xe02a20, emissive: 0xc4180e, emissiveIntensity: 0.75, roughness: 0.25 }));
  m.name = 'red-lamp'; return m;
}

export function potFlower(u) {
  const list = [[lathe([[0, 0], [0.045, 0], [0.06, 0.085], [0.068, 0.09], [0.066, 0.105], [0.052, 0.105], [0.05, 0.09], [0, 0.088]], 1, 24), 0xc26a44], [tube([[0, 0.09, 0], [0.006, 0.15, 0], [0, 0.21, 0]], 0.007, 8), 0x3f8a3c]];
  for (const s of [-1, 1]) list.push([orb(0.028, s * 0.028, 0.13, 0, 1.3, 0.45, 0.7).rotateZ(s * 0.3).translate(s * 0.002, -s * 0.008, 0), 0x55a544]);
  for (let i = 0; i < 6; i++) list.push([orb(0.022, 0.028 * Math.cos(i * 1.047), 0.22 + 0.028 * Math.sin(i * 1.047), 0.004, 1, 1, 0.45), 0xffc62b]);
  list.push([orb(0.019, 0, 0.22, 0.014, 1, 1, 0.7), 0x8a4a22]);
  return still(u, list, 'flower-pot', { glow: 0.3 });
}
export function stool(u) {
  const list = [[new THREE.CylinderGeometry(0.075, 0.07, 0.028, 24).translate(0, 0.17, 0), 0x8a5a34]];
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; list.push([tube([[0.045 * Math.cos(a), 0.165, 0.045 * Math.sin(a)], [0.065 * Math.cos(a), 0, 0.065 * Math.sin(a)]], 0.011, 1), 0x6a4226]); }
  return still(u, list, 'stool');
}
export function can(u) {                                                     // origin at the handle's grip; the spout to -x
  const c = 0x2f9a78;
  return still(u, [[new THREE.CylinderGeometry(0.043, 0.047, 0.075, 24).translate(0, -0.062, 0), c], [tube([[-0.035, -0.028, 0], [-0.02, 0.008, 0], [0.025, 0.008, 0], [0.042, -0.04, 0]], 0.008, 16), c],
    [tube([[-0.038, -0.08, 0], [-0.085, -0.045, 0], [-0.118, -0.018, 0]], 0.01, 10), c], [orb(0.02, -0.12, -0.016, 0, 0.6, 1, 1), 0xd8b04a]], 'can');
}

export function officerCap(u) {                                              // rim at y = 0, around a head of radius 0.128
  const navy = 0x1c2746;
  return still(u, [[lathe([[0.122, 0], [0.124, 0.035], [0.15, 0.065], [0.14, 0.085], [0.07, 0.098], [0, 0.1]], 1, 36), navy], [new THREE.TorusGeometry(0.123, 0.012, 8, 36).rotateX(Math.PI / 2).translate(0, 0.014, 0), 0x0f1528],
    [orb(0.075, 0, 0.002, 0.118, 1.2, 0.13, 0.75, 18), 0x0c101e], [orb(0.026, 0, 0.052, 0.132, 1, 1.1, 0.4), 0xf2c14a], [orb(0.01, 0, 0.052, 0.144), 0xfff0b0]], 'officer-cap');
}
export function belt(u) {                                                    // on an adult's torso: belt, buckle, a pair of white gloves tucked in
  const list = [[new THREE.TorusGeometry(0.086, 0.012, 8, 36).rotateX(Math.PI / 2).scale(1, 1, 0.86).translate(0, 0.03, 0), 0x2a2420], [box(0.035, 0.028, 0.012, 0, 0.03, 0.083, 0.004), 0xe0b84a]];
  for (const [x, r] of [[0.05, 0.25], [0.069, 0.45]]) list.push([box(0.024, 0.06, 0.016, 0, 0, 0, 0.008).rotateZ(r).translate(x, 0.006, 0.079), 0xffffff]);
  for (const s of [-1, 1]) list.push([box(0.05, 0.032, 0.012, s * 0.045, 0.14, 0.085, 0.004), 0x86bde0], [orb(0.009, s * 0.062, 0.212, 0.058, 1, 0.7, 0.5), 0x1c2746]);
  return still(u, list, 'belt');
}

export function bicycle(u) {                                                 // front toward -x, the wheels' underside at y = 0
  const g = new THREE.Group(); g.name = 'bicycle';
  const green = 0x2e7d6b, steel = 0xc6ccd2, black = 0x22242a, R = 0.082, Y = 0.095;
  const frame = [], rod = (pts, r, c, n = 4) => frame.push([tube(pts, r, n), c]);
  rod([[0.15, Y, 0], [0.03, 0.085, 0]], 0.01, green); rod([[0.03, 0.085, 0], [0.06, 0.25, 0]], 0.01, green); rod([[0.03, 0.085, 0], [-0.105, 0.22, 0]], 0.011, green);
  rod([[0.06, 0.22, 0], [-0.11, 0.245, 0]], 0.01, green); rod([[0.15, Y, 0], [0.06, 0.23, 0]], 0.008, green); rod([[-0.15, Y, 0], [-0.11, 0.245, 0], [-0.095, 0.33, 0]], 0.01, green, 12);
  rod([[-0.095, 0.33, -0.055], [-0.095, 0.33, 0.055]], 0.007, steel); for (const s of [-1, 1]) frame.push([orb(0.013, -0.095, 0.33, s * 0.058), black]);
  frame.push([box(0.075, 0.022, 0.035, 0.062, 0.265, 0, 0.01, 3), 0x5a3a26], [box(0.11, 0.012, 0.07, 0.18, 0.205, 0, 0.004), steel], [box(0.075, 0.06, 0.07, -0.18, 0.265, 0, 0.012, 2), 0xb8bec6]);
  rod([[0.15, Y, 0], [0.18, 0.2, 0]], 0.006, steel); rod([[-0.15, 0.17, 0], [-0.18, 0.235, 0]], 0.006, steel); rod([[0.03, 0.085, 0.02], [0.03, 0.02, 0.045]], 0.006, black);
  g.add(still(u, frame, 'bike-frame'));
  const wheels = [-0.15, 0.15].map((x) => {
    const list = [[new THREE.TorusGeometry(R, 0.013, 8, 36), black], [new THREE.TorusGeometry(R - 0.014, 0.004, 6, 36), steel], [orb(0.014, 0, 0, 0), steel]];
    for (let i = 0; i < 4; i++) list.push([tube([[-(R - 0.014), 0, 0], [R - 0.014, 0, 0]], 0.0025, 1).rotateZ(i * Math.PI / 4), steel]);
    const w = still(u, list, 'wheel'); w.position.set(x * u, Y * u, 0); g.add(w); return w;
  });
  return { group: g, wheels };
}

export function map(u) {                                                     // a paper map: river, bridge, roads, houses (roofs up)
  const list = [[box(0.19, 0.14, 0.008, 0, 0, 0, 0.003), 0xfdf6e0], [box(0.035, 0.13, 0.004, -0.05, 0, 0.005, 0.001), 0x6ab6dd], [box(0.17, 0.014, 0.004, 0.005, -0.012, 0.007, 0.001), 0x9a9488],
    [box(0.014, 0.1, 0.004, 0.035, 0.012, 0.007, 0.001), 0x9a9488], [box(0.052, 0.03, 0.005, -0.05, -0.012, 0.008, 0.001), 0xc8402f]];
  for (const [x, y] of [[0.008, 0.022], [0.065, 0.022], [0.012, -0.052]]) {
    list.push([box(0.022, 0.017, 0.005, x, y, 0.007, 0.001), 0xe39b52]);
    const s = new THREE.Shape(); s.moveTo(-0.017, 0); s.lineTo(0.017, 0); s.lineTo(0, 0.019); s.closePath();
    list.push([new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }).translate(x, y + 0.008, 0.005), 0xc8402f]);
  }
  list.push([orb(0.015, 0.068, -0.04, 0.008, 1, 1, 0.3), 0x3f8a3c], [orb(0.011, 0.035, 0.065, 0.008, 1, 1, 0.4), 0xe0333c]);
  return still(u, list, 'map', { glow: 0.4 });
}
export function bundle(u) {                                                  // a big cloth bundle knotted on top, its middle at the origin
  const green = 0x2f7a4a, list = [[orb(0.088, 0, 0, 0, 1.08, 0.82, 0.92, 24), green], [orb(0.026, 0, 0.078, 0), 0x25623c]];
  for (const s of [-1, 1]) list.push([orb(0.03, s * 0.036, 0.093, 0, 1.25, 0.55, 0.65).rotateZ(0).translate(0, 0, 0), green]);
  for (let i = 0; i < 16; i++) {
    const a = i * 0.785 + (i > 7 ? 0.39 : 0), b = i > 7 ? -0.3 : 0.25;
    list.push([orb(0.013, 0.095 * Math.cos(b) * Math.sin(a), 0.072 * Math.sin(b), 0.081 * Math.cos(b) * Math.cos(a), 1, 1, 1, 8), 0xf1e7c6]);
  }
  return still(u, list, 'bundle', { glow: 0.3 });
}
