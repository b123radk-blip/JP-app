// Props of 注意 (q-low-beam): the old inn's corridor, its low striped beams, paper lamps, the finger and the rucksack.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

// yellow and black diagonal stripes, as a small texture that repeats along the padding
function stripes(repeat) {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const yellow = ((x + y) % n) < n / 2;
    data.set(yellow ? [255, 196, 10, 255] : [18, 14, 12, 255], 4 * (y * n + x));
  }
  const t = new THREE.DataTexture(data, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, repeat); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// one hanging beam, its middle at the group's origin: dark wood on two short posts, the padding on its +x lower edge
export function beamOf(u, k) {
  const g = new THREE.Group(); g.name = `beam${k}`;
  const wood = mat.wood(u, 0x3a2012, { along: 'z' });
  g.add(solid(u, wood, `beam-wood${k}`, rbox(0.15, 0.16, 0.5, 0.014),
    rbox(0.06, 0.2, 0.06, 0.008).translate(-0.02, 0.15, -0.18), rbox(0.06, 0.2, 0.06, 0.008).translate(-0.02, 0.15, 0.1)));
  const map = stripes(6);
  const pad = new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.32, roughness: 0.6 });
  const roll = new THREE.Mesh(new THREE.CapsuleGeometry(0.064 * u, 0.46 * u, 8, 24).rotateX(Math.PI / 2), pad);
  roll.name = `pad${k}`; roll.position.set(0.062 * u, -0.05 * u, 0); g.add(roll);
  return g;
}

// a round paper lamp on a cord; origin at the middle of the paper
export function lampOf(u) {
  const g = new THREE.Group(); g.name = 'low-lamp';
  g.add(still(u, [[ball(0.085, 0, 0, 0, 1, 1.05, 1, 28), 0xffd28a]], 'lamp-paper', { glow: 0.75 }));
  const list = [[G.cyl(0.04, 0.045, 0.028, 0, 0.09, 0), 0x2a1a10], [G.cyl(0.045, 0.04, 0.028, 0, -0.09, 0), 0x2a1a10], [G.cyl(0.004, 0.004, 0.3, 0, 0.25, 0), 0x2a1a10]];
  for (const y of [-0.05, 0, 0.05]) list.push([new THREE.TorusGeometry(Math.sqrt(0.085 ** 2 - (y / 1.05) ** 2), 0.0028, 6, 40).rotateX(Math.PI / 2).translate(0, y, 0), 0xc07a3a]);
  g.add(still(u, list, 'lamp-frame'));
  return g;
}

// the floor (boards along the corridor) and the back wall with its paper screens; all still
export function corridor(u) {
  const g = new THREE.Group(); g.name = 'corridor';
  const boards = [], W = 1.36, x0 = 0.82;
  for (let i = 0; i < 5; i++) boards.push(rbox(W, 0.05, 0.116, 0.006).translate(x0, -0.026, -0.3 + i * 0.12));
  g.add(solid(u, mat.wood(u, 0x8a5128, { along: 'x' }), 'floor', ...boards));
  g.add(still(u, [[rbox(W, 1.12, 0.03, 0.004).translate(x0, 0.56, -0.37), 0xc9b48c]], 'wall', { glow: 0.22 }));
  g.add(solid(u, mat.wood(u, 0x2e1a0e, { along: 'x' }), 'rails', rbox(W, 0.09, 0.09, 0.01).translate(x0, 1.15, -0.32),
    rbox(W, 0.05, 0.035, 0.006).translate(x0, 0.3, -0.345), rbox(W, 0.04, 0.035, 0.006).translate(x0, 0.03, -0.345)));
  return g;
}
// one upright of the wall: a dark post and the lattice of the screen beside it (it scrolls with the walk)
export function postOf(u, i) {
  const list = [[rbox(0.05, 1.08, 0.04, 0.008).translate(0, 0.56, 0), 0x2e1a0e]];
  for (const x of [0.09, 0.18, 0.27]) list.push([rbox(0.008, 0.76, 0.008, 0.002).translate(x, 0.69, -0.008), 0x5a3a20]);
  for (const y of [0.5, 0.7, 0.9]) list.push([rbox(0.33, 0.008, 0.008, 0.002).translate(0.18, y, -0.008), 0x5a3a20]);
  return still(u, list, `post${i}`, { glow: 0.2 });
}
export const seamOf = (u, i) => still(u, [[rbox(0.007, 0.003, 0.59, 0.001).translate(0, 0.001, -0.06), 0x3a2010]], `seam${i}`);

// her raised forefinger (a mitten has none), pointing up from the palm
export const fingerOf = (u) => still(u, [[G.capsule(0.019, 0.08, 0, 0.06, 0), 0xf4c7a1]], 'finger');

// the kimono: a broad sash and the crossed collar, in the torso's own space (from the hips)
export function kimono(u) {
  return still(u, [
    [new THREE.CylinderGeometry(0.103, 0.107, 0.075, 36, 1, true).scale(1, 1, 0.86).translate(0, 0.055, 0), 0x5a4a6a],
    [new THREE.TorusGeometry(0.107, 0.008, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.86).translate(0, 0.055, 0), 0xd8c690],
    [tube([[-0.06, 0.232, 0.05], [-0.022, 0.18, 0.093], [0.03, 0.105, 0.098]], 0.012), 0xf2ece0],
    [tube([[0.06, 0.232, 0.05], [0.028, 0.185, 0.094], [0.004, 0.15, 0.099]], 0.012), 0xf2ece0],
  ], 'kimono');
}
export function rucksack(u) {
  return still(u, [
    [pillow(0.19, 0.27, 0.13, 0.55).translate(0, 0.14, -0.14), 0x2f6b4f],
    [pillow(0.13, 0.11, 0.05, 0.55).translate(0, 0.08, -0.215), 0x3f8563],
    [pillow(0.16, 0.08, 0.14, 0.7).translate(0, 0.275, -0.14), 0x25573f],
    [G.capsule(0.033, 0.14, 0, 0.33, -0.13, Math.PI / 2), 0xb4442c],
    [tube([[0.07, 0.24, -0.08], [0.075, 0.262, 0.02], [0.07, 0.17, 0.092], [0.075, 0.07, 0.06]], 0.011), 0x1c3c2c],
    [tube([[-0.07, 0.24, -0.08], [-0.075, 0.262, 0.02], [-0.07, 0.17, 0.092], [-0.075, 0.07, 0.06]], 0.011), 0x1c3c2c],
  ], 'rucksack');
}
