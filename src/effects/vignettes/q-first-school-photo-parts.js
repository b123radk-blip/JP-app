// Props of 入学: the school gate, the schoolhouse with its clock, the cherry tree, the tripod camera and the big red satchel.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

export const gy = (z) => 0.055 - 0.13 * z;                        // the ground rises toward the back (plan u)
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, r < 0.004 ? 1 : 2).translate(x, y, z);

export function ground(u) {
  const g = new THREE.Group(); g.name = 'ground';
  const slab = still(u, [[box(1.26, 0.04, 0.82, 0, -0.02, 0, 0.012), 0xc9bda8],
    ...Array.from({ length: 5 }, (_, i) => [box(0.34, 0.006, 0.13, 0, 0.0015, -0.3 + i * 0.15), i % 2 ? 0xded3c0 : 0xd6cab6]),
    ...Array.from({ length: 90 }, (_, i) => [ball(0.011, -0.6 + 1.2 * ((i * 0.7549) % 1), 0.002, -0.38 + 0.76 * ((i * 0.5698) % 1), 1.2, 0.2, 0.9, 6), i % 3 ? 0xffc4d6 : 0xfff0f4])], 'ground-slab', { glow: 0.25 });
  slab.rotation.x = Math.atan(0.13); g.add(slab);
  return g;
}

export function school(u) {
  const list = [[box(0.8, 0.5, 0.04, 0, 0.25, 0), 0xf1e6cf], [box(0.84, 0.035, 0.07, 0, 0.51, 0), 0x9c5a46],
    [box(0.26, 0.16, 0.05, 0, 0.57, 0.004), 0xf1e6cf], [box(0.3, 0.03, 0.075, 0, 0.66, 0.004), 0x9c5a46],
    [lathe([[0.001, -0.006], [0.062, -0.006], [0.062, 0.006], [0.001, 0.006]]).rotateX(Math.PI / 2).translate(0, 0.575, 0.033), 0xfffdf6],
    [new THREE.TorusGeometry(0.062, 0.008, 8, 40).translate(0, 0.575, 0.04), 0x5a4a44],
    [box(0.007, 0.042, 0.004, 0, 0.592, 0.042, 0.002), 0x222226], [box(0.03, 0.008, 0.004, 0.012, 0.575, 0.042, 0.002), 0x222226]];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    const x = -0.3 + i * 0.15, y = 0.17 + r * 0.2;
    list.push([box(0.1, 0.12, 0.012, x, y, 0.02), 0xffffff], [box(0.084, 0.104, 0.012, x, y, 0.023, 0.003), 0x86aecb],
      [box(0.006, 0.104, 0.006, x, y, 0.031, 0.002), 0xffffff], [box(0.084, 0.006, 0.006, x, y + 0.012, 0.031, 0.002), 0xffffff], [box(0.116, 0.012, 0.024, x, y - 0.065, 0.026, 0.003), 0xd8c8ae]);
  }
  return still(u, list, 'schoolhouse', { glow: 0.22 });
}

// two stone pillars with caps, and a swag of paper flowers between them
export function gate(u, x0, x1) {
  const g = new THREE.Group(); g.name = 'gate';
  const stone = [], paper = [];
  for (const x of [x0, x1]) stone.push(box(0.115, 0.81, 0.11, x, 0.405, 0, 0.012), box(0.14, 0.05, 0.14, x, 0.025, 0, 0.01), box(0.15, 0.045, 0.15, x, 0.83, 0, 0.012), box(0.11, 0.025, 0.11, x, 0.865, 0, 0.01), ball(0.042, x, 0.9, 0, 1, 1, 1, 24));
  g.add(solid(u, mat.stone(u, 0x9d9a96), 'gate-stone', ...stone));
  const cols = [0xff6f8f, 0xffffff, 0xffd23e, 0xff9ec0];
  const flower = (x, y, z, c, s) => {
    for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2; paper.push([ball(0.016 * s, x + 0.017 * s * Math.cos(a), y + 0.017 * s * Math.sin(a), z, 1, 1, 0.8, 8), c]); }
    paper.push([ball(0.017 * s, x, y, z + 0.008, 1, 1, 1, 10), c === 0xffd23e ? 0xffffff : 0xffe58a]);
  };
  const N = 19, sag = (f) => [x0 + (x1 - x0) * f, 0.82 - 0.085 * Math.sin(Math.PI * f) - 0.035 * Math.abs(Math.sin(Math.PI * f * 2)), 0.07];
  paper.push([tube(Array.from({ length: 21 }, (_, i) => sag(i / 20)), 0.008, 60), 0x4f9a4a]);
  for (let i = 0; i <= N; i++) { const [x, y, z] = sag(i / N); flower(x, y, z + 0.006, cols[i % 4], 0.95); }
  for (const x of [x0, x1]) { flower(x, 0.8, 0.07, 0xff5c7c, 1.7); paper.push([box(0.022, 0.13, 0.006, x - 0.018, 0.69, 0.064, 0.002), 0xe8455f], [box(0.022, 0.11, 0.006, x + 0.018, 0.7, 0.064, 0.002), 0xffffff]); }
  g.add(still(u, paper, 'gate-garland', { glow: 0.4 }));
  return g;
}

export function cherry(u) {
  const g = new THREE.Group(); g.name = 'cherry';
  const wood = [[tube([[0, 0, 0], [-0.02, 0.3, 0], [0.01, 0.55, 0], [-0.05, 0.8, 0]], 0.048, 40), 0x6a4a44], [ball(0.075, 0, 0.01, 0, 1.2, 0.6, 1, 20), 0x6a4a44],
    [tube([[0, 0.55, 0], [-0.22, 0.79, 0], [-0.45, 0.91, 0.02], [-0.68, 0.95, 0.04]], 0.022, 40), 0x6a4a44],
    [tube([[0, 0.7, 0], [0.08, 0.86, 0], [0.09, 0.98, 0]], 0.022), 0x6a4a44], [tube([[-0.25, 0.81, 0], [-0.26, 0.96, 0.01], [-0.34, 1.05, 0.02]], 0.014), 0x6a4a44]];
  const C = [[-0.72, 0.99, 0.1], [-0.56, 1.03, 0.13], [-0.39, 1.06, 0.15], [-0.2, 1.05, 0.16], [-0.02, 1.02, 0.17], [0.1, 0.92, 0.12], [-0.48, 0.93, 0.08], [0.07, 0.77, 0.09], [-0.13, 0.93, 0.11]];
  const puffs = [];
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = C[i % C.length], a = rand(i, 1) * 6.28, d = Math.sqrt(rand(i, 2)) * r * 0.75;
    puffs.push([ball(0.028 + 0.022 * rand(i, 3), x + d * Math.cos(a), y + d * Math.sin(a) * 0.65, 0.05 * (rand(i, 4) - 0.5), 1, 0.85, 0.8, 10), [0xf58db4, 0xfaa8c6, 0xe977a4][i % 3]]);
  }
  g.add(still(u, wood, 'cherry-wood', { glow: 0.2 }), still(u, puffs, 'cherry-puffs', { glow: 0.45 }));
  const N = 360, d = many([[blossom(u * 0.027), 0xffb4cd]], N, 0.65);
  for (let i = 0; i < N; i++) {
    const [x, y, r] = C[i % C.length], a = rand(i, 5) * 6.28, q = Math.sqrt(rand(i, 6)) * r;
    d.set(i, (x + q * Math.cos(a)) * u, (y + q * Math.sin(a) * 0.7) * u, (0.04 + 0.04 * rand(i, 7)) * u, 0.7 + 0.5 * rand(i, 8), rand(i, 9) * 6);
  }
  d.commit(); d.name = 'cherry-blossom'; g.add(d);
  return g;
}
function blossom(r) {
  const s = new THREE.Shape(), P = (a, q) => [Math.cos(a) * q * r, Math.sin(a) * q * r];
  s.moveTo(...P(0, 0.35));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; s.bezierCurveTo(...P(a - 0.1, 1.3), ...P(a + 0.45, 1.25), ...P(a + 0.63, 1.0)); s.bezierCurveTo(...P(a + 0.8, 1.25), ...P(a + 1.35, 1.3), ...P(a + 1.256, 0.35)); }
  return new THREE.ShapeGeometry(s, 4);
}
export function petal(r) {
  const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(r, -r * 0.5, r * 0.8, r, r * 0.2, r); s.lineTo(0, r * 0.7); s.lineTo(-r * 0.2, r); s.bezierCurveTo(-r * 0.8, r, -r, -r * 0.5, 0, -r);
  return new THREE.ShapeGeometry(s, 6);
}

// a camera on a tripod: its body looks along +x of the returned head
export function tripodCamera(u) {
  const g = new THREE.Group(); g.name = 'tripod-camera';
  const legs = [[-0.09, 0.05], [0.09, 0.05], [0, -0.09]].map(([x, z]) => [tube([[0, 0.3, 0], [x, 0.004, z]], 0.008, 12), 0x3a3a40]);
  g.add(still(u, [...legs, [ball(0.018, 0, 0.3, 0), 0x2a2a30], [tube([[0, 0.3, 0], [0, 0.34, 0]], 0.009, 4), 0x8a8a90]], 'tripod'));
  const head = new THREE.Group(); head.name = 'camera-head'; head.position.y = 0.375 * u; g.add(head);
  const barrel = (r, len, x) => lathe([[0.001, 0], [r, 0], [r, len], [r * 0.7, len]]).rotateZ(-Math.PI / 2).translate(x, -0.004, 0);
  head.add(still(u, [[box(0.11, 0.08, 0.07, 0, 0, 0, 0.014), 0x26262c], [box(0.112, 0.022, 0.072, 0, 0.033, 0, 0.006), 0xb8b6b0], [box(0.04, 0.02, 0.04, -0.01, 0.052, 0, 0.006), 0x26262c],
    [barrel(0.033, 0.04, 0.05), 0x18181c], [barrel(0.028, 0.012, 0.09), 0x55555c], [ball(0.018, 0.1, -0.004, 0, 0.35, 1, 1), 0x5a86c8], [ball(0.008, 0.02, 0.048, 0.022), 0xcfccc4]], 'camera-body', { glow: 0.3, roughness: 0.4 }));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.013 * u, 16, 12), new THREE.MeshBasicMaterial({ color: 0x701818 })); lamp.name = 'camera-lamp';
  lamp.position.set(0.035 * u, 0.012 * u, 0.04 * u); head.add(lamp);
  return { group: g, head, lamp };
}

// the new school satchel, far too big: lacquered red, its flap, gold clasp and stitching (middle at the origin, back = -z)
export function satchel(u) {
  const g = new THREE.Group(); g.name = 'satchel';
  const red = new THREE.MeshPhysicalMaterial({ color: 0xd81828, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0x4a0408 });
  g.add(solid(u, red, 'satchel-red', rbox(0.37, 0.35, 0.13, 0.06, 4), box(0.378, 0.3, 0.03, 0, 0.022, -0.07, 0.014), box(0.355, 0.05, 0.145, 0, 0.155, 0, 0.022)));
  const trim = [[box(0.036, 0.044, 0.012, 0, -0.105, -0.089, 0.005), 0xf0c04a], [new THREE.TorusGeometry(0.028, 0.006, 6, 16, Math.PI).translate(0, 0.182, 0), 0xa81020]];
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { trim.push([box(0.004, 0.009, 0.003, s * 0.168, -0.1 + i * 0.015, -0.087, 0.0015), 0xffc0b0]); if (i < 16) trim.push([box(0.009, 0.004, 0.003, s * (0.008 + i * 0.0102), -0.114, -0.087, 0.0015), 0xffc0b0]); }
  g.add(still(u, trim, 'satchel-trim', { glow: 0.35, roughness: 0.3 }));
  return g;
}

export function schoolHat(u, R) {                                  // R: head radius in u
  return still(u, [[lathe([[R * 1.42, 0.0], [R * 1.44, 0.012], [R * 1.12, 0.026], [R * 1.05, R * 0.34], [R * 0.82, R * 0.66], [R * 0.45, R * 0.82], [0.001, R * 0.86]]), 0xffd21e],
    [lathe([[R * 1.42, 0], [R * 0.95, 0.014]]), 0xe8b410], [ring(R * 1.085, 0.009, 0, 0.038, 0), 0xfff0a0]], 'school-hat', { glow: 0.4 });
}
