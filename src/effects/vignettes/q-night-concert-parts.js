// Props for コンサート: stage, roof truss, loudspeaker towers, drum kit, keyboard, electric guitar, microphone, crowd.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, ring } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const rod = (a, b, r, seg = 8) => {
  const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
};
const disc = (r, h, x, y, z, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2).translate(x, y, z);

export function stageSet(u) {
  const g = new THREE.Group(); g.name = 'stage-set';
  const floor = still(u, [
    [pillow(1.2, 0.2, 0.4, 0.15).translate(0.82, 0.1, -0.16), 0x2b2440],
    [pillow(1.21, 0.022, 0.41, 0.3).translate(0.82, 0.196, -0.16), 0x6a5a86],
    ...Array.from({ length: 11 }, (_, i) => [ball(0.011, 0.3 + i * 0.104, 0.165, 0.045), 0xffd9a0]),
  ], 'stage-floor', { glow: 0.22 });
  const iron = [], C = 0x5a6488;
  for (const x of [0.25, 1.39]) {
    for (const dx of [-0.028, 0.028]) iron.push([rod([x + dx, 0.2, -0.34], [x + dx, 1.13, -0.34], 0.007), C]);
    for (let i = 0; i < 10; i++) iron.push([rod([x + (i % 2 ? 0.028 : -0.028), 0.22 + i * 0.09, -0.34], [x + (i % 2 ? -0.028 : 0.028), 0.31 + i * 0.09, -0.34], 0.004, 6), C]);
  }
  for (const y of [1.07, 1.14]) iron.push([rod([0.22, y, -0.34], [1.42, y, -0.34], 0.007), C]);
  for (let i = 0; i < 16; i++) iron.push([rod([0.23 + i * 0.074, i % 2 ? 1.14 : 1.07, -0.34], [0.304 + i * 0.074, i % 2 ? 1.07 : 1.14, -0.34], 0.004, 6), C]);
  for (const x of [0.45, 0.62, 0.95, 1.12]) iron.push([rod([x, 1.07, -0.32], [x, 1.03, -0.3], 0.006), C], [ball(0.028, x, 1.02, -0.3, 1, 0.9, 1), 0x2c3048]);
  g.add(floor, still(u, iron, 'stage-truss', { glow: 0.35 }));
  const sp = [];
  for (const x of [0.27, 1.37]) for (let i = 0; i < 3; i++) {
    const y = 0.27 + i * 0.135;
    sp.push([pillow(0.13, 0.13, 0.09, 0.18).translate(x, y, -0.24), 0x20233a]);
    sp.push([disc(0.043, 0.012, x, y - 0.012, -0.19), 0x0c0d16], [G.torus(0.044, 0.005, Math.PI * 2, x, y - 0.012, -0.184), 0x7a80a0], [ball(0.014, x, y - 0.012, -0.184, 1, 1, 0.5), 0x50566e], [ball(0.012, x, y + 0.043, -0.193), 0x50566e]);
  }
  g.add(still(u, sp, 'stage-speakers', { glow: 0.25 }));
  return g;
}

// local: y = 0 on the stage floor, the bass drum faces +z
export function drumKit(u) {
  const chrome = 0xdfe4f0, red = 0x9a1830, skin = 0xf2ead8, brass = 0xf2c04a, L = [];
  L.push([disc(0.11, 0.09, 0, 0.115, 0), red], [disc(0.096, 0.094, 0, 0.115, 0.001), skin], [G.torus(0.108, 0.007, Math.PI * 2, 0, 0.115, 0.047), chrome], [disc(0.028, 0.1, 0, 0.115, 0.002, 24), red]);
  for (const s of [-1, 1]) {
    L.push([new THREE.CylinderGeometry(0.048, 0.048, 0.06, 32).rotateX(0.35).translate(s * 0.062, 0.265, 0), red], [ring(0.048, 0.005).rotateX(0.35).translate(s * 0.062, 0.295, 0.011), chrome], [new THREE.CylinderGeometry(0.044, 0.044, 0.008, 32).rotateX(0.35).translate(s * 0.062, 0.297, 0.012), skin]);
    L.push([rod([s * 0.135, 0, -0.01], [s * 0.135, 0.34, -0.01], 0.005), chrome], [new THREE.CylinderGeometry(0.004, 0.085, 0.018, 40).rotateZ(s * -0.18).rotateX(0.2).translate(s * 0.135, 0.343, -0.01), brass]);
    L.push([rod([s * 0.135, 0.07, -0.01], [s * 0.17, 0, 0.02], 0.004), chrome], [rod([s * 0.135, 0.07, -0.01], [s * 0.1, 0, 0.02], 0.004), chrome]);
    L.push([rod([s * 0.08, 0.06, 0.03], [s * 0.115, 0, 0.06], 0.005), chrome]);
  }
  L.push([rod([0, 0.22, 0], [0, 0.265, 0], 0.006), chrome]);
  return still(u, L, 'drum-kit', { glow: 0.42, roughness: 0.3 });
}

// local: y = 0 on the floor, keys face the player (-z), the front faces the viewer
export function keyboard(u, top) {
  const L = [[pillow(0.27, 0.045, 0.09, 0.3).translate(0, top, 0), 0x2a2e48], [pillow(0.25, 0.008, 0.012, 0.4).translate(0, top, 0.046), 0x38d8d0]];
  for (let i = 0; i < 15; i++) L.push([rbox(0.015, 0.01, 0.05, 0.003, 1).translate(-0.119 + i * 0.017, top + 0.024, -0.014), 0xf4f0e8]);
  for (let i = 0; i < 14; i++) if (![2, 6, 9, 13].includes(i)) L.push([rbox(0.008, 0.01, 0.03, 0.002, 1).translate(-0.11 + i * 0.017, top + 0.031, -0.002), 0x14141c]);
  for (const s of [-1, 1]) L.push([rod([s * 0.1, top - 0.02, 0], [-s * 0.1, 0, 0], 0.007), 0x8890a8]);
  return still(u, L, 'keyboard', { glow: 0.32 });
}

// local: origin in the middle of the body, neck to +x
export function guitar(u) {
  const s = new THREE.Shape();
  s.moveTo(0.06, 0.02); s.bezierCurveTo(0.07, 0.07, 0.03, 0.065, 0.005, 0.047); s.bezierCurveTo(-0.02, 0.035, -0.035, 0.078, -0.07, 0.066); s.bezierCurveTo(-0.11, 0.05, -0.11, -0.05, -0.07, -0.066);
  s.bezierCurveTo(-0.035, -0.078, -0.02, -0.038, 0.005, -0.046); s.bezierCurveTo(0.035, -0.06, 0.055, -0.055, 0.052, -0.022); s.lineTo(0.06, 0.02);
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -0.011);
  const L = [[body, 0xe01c28], [ball(0.038, -0.035, -0.008, 0.019, 1.2, 0.85, 0.12), 0xf6f2ea], [pillow(0.19, 0.022, 0.014, 0.3).translate(0.13, 0, 0.018), 0x6a3c20], [pillow(0.055, 0.04, 0.016, 0.5).translate(0.245, 0.006, 0.018), 0xe01c28]];
  for (const x of [-0.045, -0.01]) L.push([pillow(0.012, 0.044, 0.012, 0.4).translate(x, 0, 0.024), 0x1c1c22]);
  for (let i = 0; i < 6; i++) L.push([pillow(0.003, 0.022, 0.004, 0.4).translate(0.06 + i * 0.028, 0, 0.026), 0xd8dce8]);
  for (const y of [-0.005, 0.005]) L.push([rod([-0.07, y, 0.031], [0.22, y, 0.029], 0.0013, 5), 0xf4f6ff]);
  for (let i = 0; i < 3; i++) L.push([ball(0.007, 0.23 + i * 0.016, 0.031, 0.018), 0xdfe4f0]);
  return still(u, L, 'guitar', { glow: 0.45, roughness: 0.25 });
}

// local: origin where the hand holds it, head upward
export const mic = (u) => still(u, [[G.cyl(0.011, 0.008, 0.09, 0, 0, 0), 0x3a3e50], [ball(0.024, 0, 0.062, 0), 0xc8ced8], [ring(0.024, 0.004, 0, 0.062, 0), 0x50566a]], 'microphone', { glow: 0.45, roughness: 0.3 });
export const micStand = (u, h) => still(u, [[rod([0, 0, 0], [0, h - 0.045, 0], 0.005), 0xb8c0d0], [G.cyl(0.05, 0.055, 0.012, 0, 0.006, 0), 0x6a7088]], 'mic-stand', { glow: 0.3 });
export const stick = (u) => still(u, [[rod([0, -0.02, 0], [0, 0.11, 0], 0.005), 0xf2d8a0], [ball(0.008, 0, 0.11, 0), 0xfff0d0]], 'drum-stick', { glow: 0.5 });

// crowd: a head and shoulders (origin at the top of the shoulders), an arm that rises from the shoulder
const low = (r, x, y, z, sx, sy, sz, u, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z).scale(u, u, u);
export const person = (u) => [[low(0.033, 0, 0.042, 0, 1, 1.12, 0.9, u), 0x07060f], [low(0.062, 0, -0.032, 0, 1.02, 0.66, 0.6, u, 14, 9), 0x07060f], [new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12, 1, true).scale(1, 1, 0.55).translate(0, -0.085, 0).scale(u, u, u), 0x07060f]];
export const rim = (u) => [[new THREE.TorusGeometry(0.0335, 0.0024, 4, 14, Math.PI * 0.9).rotateZ(Math.PI * 0.05).translate(0, 0.046, -0.002).scale(u, u, u), 0x8a74d0]];
export const armUp = (u) => [[new THREE.CylinderGeometry(0.0085, 0.012, 0.14, 7).translate(0, 0.07, 0).scale(u, u, u), 0x332c5c], [low(0.0155, 0, 0.152, 0, 1, 1.15, 1, u, 8, 6), 0x6a4e78]];
export const light = (u) => [[low(0.012, 0, 0, 0, 1, 1, 1, u, 6, 4), 0xffe9a0]];
export const scrap = (u) => [[new THREE.BoxGeometry(0.02 * u, 0.028 * u, 0.003 * u), 0xffcc48]];
