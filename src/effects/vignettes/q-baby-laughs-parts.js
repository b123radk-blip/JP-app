// Props for q-baby-laughs: the baby (head and face from the toy people), the wooden high chair, the basset hound, the
// colander, the rattle and the room. Unit space (u = 1) scaled by still().
import * as THREE from 'three';
import { still, ball, ring, tube, pillow, lathe } from './toy-people-kit.js';
import { headParts, SHAPE } from './toy-people-head.js';
import { makeFace, FACES } from './toy-people-face.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

FACES.stern = { lid: 0.2, bt: -0.11, by: -0.045, w: 0.1, up: -0.65, my: -0.02 };
const SKIN = 0xf9d2b0, DENIM = 0x3f6fae, SHIRT = 0xfaf3e6, BIB = 0xffc928, HAIR = 0xb8742c, SILVER = 0xc9ced6;
const caps = (a, b, r) => tube([a, b], r, 4);
const limbSeg = (a, b, r, c) => [[caps(a, b, r), c], [ball(r, ...a), c], [ball(r, ...b), c]];

export function baby(u) {
  const group = new THREE.Group(); group.name = 'baby';        // origin: the middle of its seat
  const trunk = new THREE.Group(); trunk.name = 'trunk'; group.add(trunk);
  trunk.add(still(u, [
    [ball(0.1, 0, 0.065, 0, 1.08, 0.85, 0.9, 23), DENIM], [ball(0.087, 0, 0.13, 0, 1.05, 1.05, 0.85, 23), SHIRT],
    [ball(0.092, 0, 0.085, 0.006, 1.02, 0.78, 0.9, 23), DENIM],
    [tube([[-0.05, 0.11, 0.075], [-0.072, 0.17, 0.052], [-0.062, 0.2, 0]], 0.013), DENIM], [tube([[0.05, 0.11, 0.075], [0.072, 0.17, 0.052], [0.062, 0.2, 0]], 0.013), DENIM],
    [ball(0.012, -0.055, 0.125, 0.079), 0xffd45a], [ball(0.012, 0.055, 0.125, 0.079), 0xffd45a],
    // the bib: a broad round cloth with a red edge
    [ball(0.074, 0, 0.125, 0.074, 1, 0.92, 0.2, 26), BIB], [ring(0.072, 0.007).rotateX(Math.PI / 2).scale(1, 0.92, 1).translate(0, 0.125, 0.077), 0xe2533a],
    [ball(0.02, 0, 0.118, 0.089, 1, 1, 0.3), 0xe2533a], [ring(0.05, 0.012, 0, 0.188, 0.005), BIB],
  ], 'baby-body'));
  const R = 0.165;
  const head = new THREE.Group(); head.name = 'baby-head'; head.rotation.order = 'YXZ'; head.position.y = 0.19 * u; group.add(head);
  const hp = headParts(R, { skin: SKIN, hair: 'none', hairColor: HAIR, cap: false });
  const curl = [];
  for (let i = 0; i <= 26; i++) { const k = i / 26, a = -1.6 + k * 5.6, r = 0.055 * (1 - 0.55 * k); curl.push([Math.cos(a) * r + 0.005, R * 0.99 + 0.045 + Math.sin(a) * r, 0.045 + 0.02 * k]); }
  const cheeks = [-1, 1].map((s) => [ball(R * 0.2, s * R * 0.64, -R * 0.36, R * 0.68, 1.1, 0.9, 0.62, 18), 0xf7a9a0]);
  const skull = still(u, [[hp.skull.geometry, SKIN], ...hp.list, ...cheeks,
    [tube([[-0.02, R * 0.98, 0.02], [-0.04, R + 0.025, 0.035], curl[0]], 0.016), HAIR], [tube(curl, 0.0145, 60), HAIR], [ball(0.0145, ...curl.at(-1)), HAIR]], 'baby-skull');
  skull.geometry.attributes.color.array.set(hp.skull.colors.subarray(0, hp.skull.geometry.attributes.position.count * 3));
  const HC = 0.135; skull.position.y = HC * u; head.add(skull);
  const face = makeFace(u, R, SHAPE, 0x9a6030); face.object.position.y = HC * u; head.add(face.object);
  // chubby arms (pivot at the shoulder, hanging along -y) and legs (pivot at the hip, along +z)
  const arms = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.name = 'baby-arm'; g.position.set(s * 0.09 * u, 0.158 * u, 0.012 * u); group.add(g);
    g.add(still(u, [...limbSeg([0, 0, 0], [s * 0.008, -0.055, 0], 0.033, SHIRT), ...limbSeg([s * 0.008, -0.06, 0], [0, -0.115, 0], 0.029, SKIN),
      [ball(0.038, 0, -0.135, 0, 1, 1, 0.95, 18), SKIN], [ball(0.016, -s * 0.031, -0.128, 0.018), SKIN], [ring(0.028, 0.006, 0, -0.108, 0), 0xf0b79a]], 'arm'));
    return g;
  });
  const spoon = new THREE.Group(); spoon.name = 'spoon'; spoon.position.y = -0.135 * u; arms[0].add(spoon);
  spoon.add(still(u, [...limbSeg([0, -0.05, 0.022], [0, 0.11, 0.022], 0.011, SILVER), [ball(0.038, 0, 0.14, 0.022, 0.85, 1.2, 0.4, 18), SILVER], [ball(0.025, 0, 0.14, 0.035, 0.85, 1.2, 0.2), 0x8d949e]], 'spoon-metal', { glow: 0.25, roughness: 0.3 }));
  const legs = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.name = 'baby-leg'; g.position.set(s * 0.058 * u, 0.04 * u, 0.04 * u); group.add(g);
    g.add(still(u, [...limbSeg([0, 0, 0], [s * 0.015, 0.005, 0.1], 0.042, DENIM), ...limbSeg([s * 0.015, 0.005, 0.11], [s * 0.02, -0.09, 0.145], 0.033, DENIM),
      [ring(0.031, 0.01, s * 0.02, -0.092, 0.146), 0x2f568c], [ball(0.039, s * 0.022, -0.115, 0.162, 0.95, 0.85, 1.2, 18), 0xf4f1ea]], 'leg'));
    return g;
  });
  return { group, trunk, head, face, arms, legs };
}

// seat top at y = h; the tray in front at h + 0.09
export function highChair(u, h) {
  const g = new THREE.Group(); g.name = 'high-chair';
  const wood = mat.wood(u, 0xc98a4a, { along: 'y' }), W = [];
  const rod = (a, b, r) => { W.push(tube([a, b], r, 6), ball(r, ...b)); };
  for (const x of [-1, 1]) {
    rod([x * 0.13, h, 0.06], [x * 0.19, 0, 0.13], 0.02);
    rod([x * 0.13, h, -0.09], [x * 0.19, 0, -0.14], 0.02);
    rod([x * 0.13, h, -0.09], [x * 0.14, h + 0.29, -0.13], 0.019);
    rod([x * 0.14, h + 0.1, -0.11], [x * 0.155, h + 0.095, 0.07], 0.015);
    rod([x * 0.13, h, 0.06], [x * 0.155, h + 0.095, 0.07], 0.014);
    rod([x * 0.175, h * 0.3, 0.11], [x * 0.175, h * 0.3, -0.12], 0.01);
  }
  for (const x of [-0.07, 0, 0.07]) rod([x, h, -0.09], [x, h + 0.27, -0.125], 0.008);
  rod([-0.175, h * 0.3, 0.115], [0.175, h * 0.3, 0.115], 0.013);
  g.add(solid(u, wood, 'chair-wood', ...W, rbox(0.3, 0.035, 0.2, 0.014).translate(0, h - 0.017, -0.015), rbox(0.31, 0.06, 0.028, 0.013).translate(0, h + 0.285, -0.128)));
  const tray = new THREE.Group(); tray.position.set(0, (h + 0.085) * u, 0.125 * u); tray.rotation.x = 0.12; g.add(tray);
  tray.add(solid(u, mat.wood(u, 0xe0aa6a), 'tray', rbox(0.34, 0.022, 0.125, 0.01), rbox(0.34, 0.016, 0.016, 0.007).translate(0, 0.014, 0.056)));
  return g;
}

export function colander(u, R) {
  const g = new THREE.Group(); g.name = 'colander';
  const list = [[G.dome(R, R * 0.82), SILVER], [ring(R * 1.02, 0.011, 0, 0, 0), SILVER], [ring(R * 0.42, 0.012, 0, R * 0.86, 0), SILVER]];
  for (const s of [-1, 1]) list.push([tube([[s * R, 0.005, -0.04], [s * (R + 0.055), 0.015, -0.025], [s * (R + 0.055), 0.015, 0.025], [s * R, 0.005, 0.04]], 0.01), SILVER]);
  for (const [lat, n] of [[0.28, 14], [0.62, 11], [0.95, 8]]) for (let i = 0; i < n; i++) {
    const a = (i + (n % 2) * 0.5) / n * Math.PI * 2, c = Math.cos(lat);
    list.push([ball(0.0105, Math.sin(a) * c * R * 0.995, Math.sin(lat) * R * 0.82 * 0.995, Math.cos(a) * c * R * 0.995, 1, 1, 1, 10), 0x3c414a]);
  }
  g.add(still(u, list, 'colander-metal', { glow: 0.28, roughness: 0.32 }));
  return g;
}

export function rattle(u) {
  return still(u, [...limbSeg([0, -0.04, 0], [0, 0.05, 0], 0.012, 0xf4f1ea), [ball(0.052, 0, 0.095, 0, 1, 1, 1, 19), 0xe2533a], [ring(0.052, 0.009, 0, 0.095, 0), 0xffd45a], [ring(0.022, 0.009).rotateX(Math.PI / 2).translate(0, -0.062, 0), 0x3f9fd0]], 'rattle');
}

// an old basset hound lying down, facing +z; ears and head move
export function basset(u) {
  const group = new THREE.Group(); group.name = 'basset';
  const TAN = 0xa9662f, WHITE = 0xf1e7d8, DARK = 0x3f2c22, EAR = 0x8a4c22;
  group.add(still(u, [
    [ball(0.085, 0, 0.07, -0.05, 1.05, 0.82, 1.35, 23), TAN], [ball(0.075, 0, 0.105, -0.075, 1.05, 0.62, 1.3, 19), DARK], [ball(0.07, 0, 0.07, 0.035, 1.05, 1, 0.9, 19), WHITE],
    ...[-1, 1].flatMap((s) => [...limbSeg([s * 0.055, 0.045, 0.05], [s * 0.065, 0.025, 0.14], 0.026, WHITE), [ball(0.033, s * 0.066, 0.022, 0.155, 1.05, 0.66, 1.2, 15), WHITE],
      [ball(0.05, s * 0.08, 0.042, -0.1, 0.9, 0.85, 1.2, 15), TAN], [ball(0.025, s * 0.1, 0.018, -0.045, 1, 0.7, 1.4), WHITE]]),
    [tube([[0, 0.08, -0.15], [0.07, 0.11, -0.2], [0.11, 0.19, -0.19]], 0.015), TAN], [ball(0.016, 0.11, 0.19, -0.19), WHITE],
  ], 'basset-body'));
  const head = new THREE.Group(); head.name = 'basset-head'; head.rotation.order = 'YXZ'; head.position.set(0, 0.11 * u, 0.06 * u); group.add(head);
  head.add(still(u, [
    [ball(0.075, 0, 0.065, 0, 1.02, 1, 0.92, 23), TAN], [ball(0.03, 0, 0.1, 0.052, 0.65, 1.5, 0.7), WHITE],
    [ball(0.045, 0, 0.035, 0.07, 1.15, 0.85, 1.05, 19), WHITE], [ball(0.035, -0.026, 0.017, 0.07, 1, 1.05, 1), WHITE], [ball(0.035, 0.026, 0.017, 0.07, 1, 1.05, 1), WHITE],
    [ball(0.022, 0, 0.055, 0.115, 1.25, 0.85, 0.85, 15), 0x1d1512],
    ...[-1, 1].flatMap((s) => [[ball(0.0135, s * 0.033, 0.079, 0.064), 0x1d1512], [ball(0.004, s * 0.029, 0.083, 0.076), 0xffffff],
      [tube([[s * 0.016, 0.092, 0.067], [s * 0.035, 0.097, 0.069], [s * 0.054, 0.084, 0.058]], 0.0065), TAN], [tube([[s * 0.02, 0.066, 0.067], [s * 0.035, 0.061, 0.068], [s * 0.05, 0.069, 0.06]], 0.0038), 0xc96a5a]]),
  ], 'basset-face'));
  const ears = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.name = 'ear'; g.position.set(s * 0.062 * u, 0.105 * u, 0); head.add(g);
    g.add(still(u, [[ball(0.044, s * 0.02, -0.065, 0.01, 0.85, 1.85, 0.42, 19), EAR], [ball(0.028, s * 0.008, -0.008, 0, 1, 0.8, 0.7), EAR]], 'ear-flap'));
    return g;
  });
  return { group, head, ears };
}

// living room: wall with a window and a picture, plank floor leaning to the viewer, a round rug. floorY(z) = -0.16 z
export function livingRoom(u) {
  const g = new THREE.Group(); g.name = 'room';
  g.add(solid(u, mat.plaster(u, 0xf0d9a8), 'wall', rbox(1.2, 1.08, 0.02, 0.006).translate(0, 0.54, -0.42)));
  const floor = new THREE.Group(); floor.rotation.x = Math.atan(0.16); g.add(floor);
  floor.add(solid(u, mat.wood(u, 0xb5773f), 'floor', rbox(1.28, 0.035, 0.94, 0.008).translate(0, -0.018, 0.04)));
  floor.add(still(u, [...[0.43, 0.36, 0.2].map((r, i) => [G.cyl(r, r, 0.006, 0, 0.002 + i * 0.002, 0, 0, 0, 0, 56).scale(1.12, 1, 0.72).translate(-0.02, 0, 0.14), [0x3f7f86, 0xe9dcc0, 0x5d9ca0][i]])], 'rug', { glow: 0.2 }));
  g.add(still(u, [
    [pillow(0.32, 0.36, 0.02, 0.25).translate(-0.33, 0.8, -0.41), 0xfffaf0], [pillow(0.27, 0.31, 0.02, 0.25).translate(-0.33, 0.8, -0.402), 0x9fd4f0],
    [ball(0.075, -0.39, 0.69, -0.392, 1.2, 0.8, 0.1), 0x7db56a], [ball(0.09, -0.27, 0.68, -0.392, 1.3, 0.75, 0.1), 0x639c58],
    [caps([-0.33, 0.645, -0.388], [-0.33, 0.955, -0.388], 0.007), 0xfffaf0], [caps([-0.465, 0.8, -0.388], [-0.195, 0.8, -0.388], 0.007), 0xfffaf0],
    [pillow(0.2, 0.15, 0.02, 0.25).translate(0.33, 0.9, -0.41), 0x8a5a34], [pillow(0.165, 0.115, 0.02, 0.25).translate(0.33, 0.9, -0.403), 0xf6efe0],
    [ball(0.03, 0.31, 0.9, -0.394, 1, 1, 0.15), 0xe2533a], [ball(0.022, 0.36, 0.885, -0.394, 1, 1, 0.15), 0x3f6fae],
    [rbox(1.19, 0.045, 0.016, 0.004).translate(0, 0.085, -0.405), 0xfffaf0],
  ], 'wall-things', { glow: 0.3 }));
  return g;
}
