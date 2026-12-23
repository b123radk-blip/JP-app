// Props of 留学生: the arrivals hall (window, plane, sliding door, baggage belt, rope) and the traveller's luggage.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const ground = (z) => Math.max(0, 0.34 - z) * 0.12;                 // the floor leans toward the viewer
const box = (w, h, d, x, y, z, r = 0.006, n = 1) => rbox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), n).translate(x, y, z);
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 14) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);
const disc = (r, d, x, y, z, seg = 20) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2).translate(x, y, z);

export function hall(u) {
  const list = [], Z = -0.38, wall = 0xd9d3c6, frame = 0x55616e;
  const floor = new THREE.PlaneGeometry(1.28, 0.82, 8, 8).rotateX(-Math.PI / 2).translate(0.82, 0, 0.01), p = floor.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getZ(i)) - 0.008);
  floor.computeVertexNormals(); list.push([floor, 0xb9b2a6]);
  for (let i = 0; i < 6; i++) list.push([tube([[0.24 + i * 0.23, ground(-0.38) - 0.006, -0.38], [0.24 + i * 0.23, ground(0.4) - 0.006, 0.4]], 0.0022, 1), 0x968f84]);
  // the big window: a painted sky, the field and the runway, then its frame
  const sky = new THREE.PlaneGeometry(0.72, 0.68, 1, 12).translate(0.66, 0.8, Z), c = sky.attributes.position;
  const skyColor = [];
  for (let i = 0; i < c.count; i++) { const k = (c.getY(i) - 0.82) / 0.32, col = new THREE.Color(0xd4ecf7).lerp(new THREE.Color(0x5b9fdc), Math.max(0, k)); skyColor.push(col.r, col.g, col.b); }
  list.push([box(0.72, 0.35, 0.008, 0.66, 0.635, Z + 0.006), 0x8fae6a], [box(0.72, 0.05, 0.008, 0.66, 0.83, Z + 0.01), 0x6b7078]);
  for (let i = 0; i < 6; i++) list.push([box(0.06, 0.007, 0.006, 0.36 + i * 0.12, 0.83, Z + 0.017), 0xf2e9c8]);
  for (const [x, y, r] of [[0.4, 1.07, 0.028], [0.44, 1.082, 0.036], [0.485, 1.07, 0.024], [0.92, 0.95, 0.022], [0.95, 0.96, 0.017]]) list.push([orb(r, x, y, Z + 0.004, 1.4, 0.75, 0.12), 0xffffff]);
  for (const x of [0.3, 0.66, 1.02]) list.push([box(x === 0.66 ? 0.012 : 0.028, 0.71, 0.035, x, 0.8, Z + 0.025), frame]);
  for (const y of [1.14, 0.45]) list.push([box(0.75, 0.028, 0.035, 0.66, y, Z + 0.026), frame]);
  list.push([box(0.74, 0.4, 0.04, 0.66, 0.245, Z + 0.004), wall], [box(0.75, 0.025, 0.07, 0.66, 0.445, Z + 0.035, 0.008), 0xeeeae0]);
  // the wall round the door
  list.push([box(0.04, 1.15, 0.05, 1.04, 0.575, Z + 0.01), wall], [box(0.05, 1.15, 0.05, 1.43, 0.575, Z + 0.01), wall], [box(0.39, 0.25, 0.05, 1.23, 1.02, Z + 0.01), wall],
    [box(0.36, 0.9, 0.01, 1.23, 0.45, Z - 0.012), 0x3b4756], [box(0.39, 0.055, 0.07, 1.23, 0.875, Z + 0.035, 0.012), frame], [orb(0.012, 1.23, 0.875, Z + 0.075), 0x5be08a]);
  const g = still(u, list, 'hall', { glow: 0.32 });
  const s = sky.scale(u, u, u); s.setAttribute('color', new THREE.Float32BufferAttribute(skyColor, 3));
  const m = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ vertexColors: true })); m.name = 'sky';
  const out = new THREE.Group(); out.add(g, m); return out;
}

export function leaf(u, s) {                                                  // one sliding door leaf, 0.17 wide, its foot at y = 0
  const g = new THREE.Group(); g.name = 'leaf';
  const metal = 0xaeb9c4;
  g.add(still(u, [[box(0.018, 0.84, 0.022, -0.076, 0.42, 0), metal], [box(0.018, 0.84, 0.022, 0.076, 0.42, 0), metal], [box(0.17, 0.035, 0.022, 0, 0.025, 0), metal], [box(0.17, 0.025, 0.022, 0, 0.83, 0), metal],
    [box(0.01, 0.13, 0.016, -s * 0.058, 0.4, 0.018), 0x55616e]], 'leaf-frame'));
  const glass = new THREE.Mesh(rbox(0.14 * u, 0.79 * u, 0.006 * u, 0.002 * u, 1), new THREE.MeshStandardMaterial({ color: 0xbfe2f0, transparent: true, opacity: 0.45, roughness: 0.15 }));
  glass.name = 'leaf-glass'; glass.position.y = 0.42 * u; g.add(glass);
  return g;
}

export function plane(u) {                                                    // side on, nose to -x, wheels' underside at y = 0
  const white = 0xf6f7f9, blue = 0x1f7f9c, fin = new THREE.Shape();
  fin.moveTo(0, 0); fin.lineTo(0.055, 0.092); fin.lineTo(0.095, 0.092); fin.lineTo(0.078, 0); fin.closePath();
  const list = [[new THREE.CapsuleGeometry(0.036, 0.27, 8, 20).rotateZ(Math.PI / 2).translate(0, 0.068, 0), white],
    [new THREE.ExtrudeGeometry(fin, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }).translate(0.08, 0.088, -0.004), blue],
    [box(0.075, 0.009, 0.09, 0.135, 0.082, 0, 0.004), white], [box(0.085, 0.012, 0.11, 0.035, 0.047, 0.05, 0.005).rotateY(-0.2), 0xc6ced8],
    [new THREE.CapsuleGeometry(0.02, 0.042, 6, 14).rotateZ(Math.PI / 2).translate(-0.005, 0.032, 0.075), blue], [box(0.3, 0.008, 0.002, 0.01, 0.058, 0.036), blue], [orb(0.016, -0.148, 0.081, 0.022, 1.2, 0.6, 0.8), 0x24425c]];
  for (let i = 0; i < 9; i++) list.push([orb(0.0065, -0.105 + i * 0.026, 0.078, 0.0355, 1, 1.2, 0.4, 8), 0x2c4a66]);
  for (const x of [-0.105, 0.04]) list.push([tube([[x, 0.045, 0.015], [x, 0.015, 0.02]], 0.0045, 1), 0x555a62], [disc(0.015, 0.016, x, 0.015, 0.025, 16), 0x23252b]);
  return still(u, list, 'plane', { glow: 0.35 });
}

export function belt(u) {                                                     // the baggage belt, behind, between family and door
  const list = [[box(0.36, 0.1, 0.13, 0, 0.07, 0, 0.05, 4), 0x8b929b], [box(0.37, 0.02, 0.14, 0, 0.125, 0, 0.01, 2), 0x2d3036]];
  return still(u, list, 'belt');
}
export function beltCase(color) { return [[box(0.08, 0.06, 0.06, 0, 0.165, 0, 0.018, 3).scale(1, 1, 1), color], [tube([[-0.018, 0.195, 0], [-0.012, 0.212, 0], [0.012, 0.212, 0], [0.018, 0.195, 0]], 0.005, 8), 0x2a2c33]]; }

export function rope(u) {                                                     // three brass posts and a red rope along x = 0.2..0.76
  const list = [], xs = [0.2, 0.47, 0.74], z = 0.33;
  for (const x of xs) list.push([lathe([[0, 0], [0.03, 0], [0.028, 0.012], [0.008, 0.022], [0.008, 0.19], [0.016, 0.198], [0.012, 0.215], [0, 0.22]], 1, 16).translate(x, ground(z) - 0.004, z), 0xd2a84c]);
  for (let i = 0; i < 2; i++) { const a = xs[i], b = xs[i + 1], y = ground(z) + 0.19; list.push([tube([[a, y, z], [a + (b - a) * 0.25, y - 0.035, z], [(a + b) / 2, y - 0.048, z], [b - (b - a) * 0.25, y - 0.035, z], [b, y, z]], 0.0095, 24), 0xc22f3c]); }
  return still(u, list, 'rope');
}

export function flag(u, paper, mark, kind) {                                  // held at the stick's foot: origin in the hand
  const list = [[tube([[0, -0.03, 0], [0, 0.17, 0]], 0.0055, 2), 0xc9a06a], [orb(0.009, 0, 0.174, 0, 1, 1, 1, 8), 0xf0c24a], [box(0.115, 0.078, 0.006, 0.062, 0.128, 0, 0.002), paper]];
  if (kind === 'dot') list.push([disc(0.023, 0.009, 0.062, 0.128, 0.001), mark]);
  else if (kind === 'bars') for (const y of [0.108, 0.148]) list.push([box(0.116, 0.018, 0.008, 0.062, y, 0.001, 0.002), mark]);
  else for (let i = 0; i < 3; i++) list.push([disc(0.012, 0.009, 0.03 + i * 0.032, 0.11 + i * 0.018, 0.001, 12), mark]);
  return still(u, list, 'flag', { glow: 0.35 });
}

export function rucksack(u) {                                                 // on an adult's torso (hips at y = 0), behind the back
  const c = 0xd9621f, dark = 0x9c4214, z = -0.17;
  return still(u, [[box(0.19, 0.3, 0.15, 0, 0.17, z, 0.065, 5), c], [box(0.17, 0.09, 0.158, 0, 0.29, z - 0.002, 0.04, 4), dark], [box(0.13, 0.12, 0.05, 0, 0.1, z - 0.08, 0.022, 3), dark],
    [box(0.04, 0.13, 0.11, 0.105, 0.11, z, 0.018, 3), dark], [new THREE.CapsuleGeometry(0.048, 0.17, 6, 18).rotateZ(Math.PI / 2).translate(0, 0.36, z), 0x3f7f4a],
    [new THREE.TorusGeometry(0.05, 0.006, 6, 20).rotateY(Math.PI / 2).translate(-0.055, 0.36, z), 0x22303a], [new THREE.TorusGeometry(0.05, 0.006, 6, 20).rotateY(Math.PI / 2).translate(0.055, 0.36, z), 0x22303a],
    [ball(0.011, 0.1, 0.19, z + 0.04), 0xf0c24a],
    ...[1, -1].map((s) => [tube([[s * 0.055, 0.27, -0.1], [s * 0.066, 0.262, -0.01], [s * 0.058, 0.2, 0.084], [s * 0.066, 0.08, 0.09], [s * 0.09, 0.05, -0.02], [s * 0.07, 0.04, -0.1]], 0.0095, 24), dark])], 'rucksack');
}
export function guitar(u) {                                                   // a black case, its middle at the origin, neck end up
  const s = new THREE.Shape();
  s.moveTo(0, -0.2); s.bezierCurveTo(0.1, -0.2, 0.11, -0.08, 0.065, -0.04); s.bezierCurveTo(0.045, -0.015, 0.085, 0.01, 0.075, 0.055); s.bezierCurveTo(0.065, 0.1, 0.028, 0.08, 0.025, 0.11);
  s.lineTo(0.022, 0.29); s.quadraticCurveTo(0, 0.325, -0.022, 0.29); s.lineTo(-0.025, 0.11); s.bezierCurveTo(-0.028, 0.08, -0.065, 0.1, -0.075, 0.055); s.bezierCurveTo(-0.085, 0.01, -0.045, -0.015, -0.065, -0.04); s.bezierCurveTo(-0.11, -0.08, -0.1, -0.2, 0, -0.2);
  return still(u, [[new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -0.022), 0x25252d],
    [box(0.036, 0.022, 0.08, 0, 0.19, 0, 0.005), 0xb8bec6], [box(0.14, 0.014, 0.08, 0, -0.06, 0, 0.005).scale(0.85, 1, 1), 0xb8bec6]], 'guitar', { glow: 0.3 });
}
export function suitcase(u) {                                                 // foot at y = 0; the handle's grip at y = 0.36
  const list = [[box(0.17, 0.22, 0.095, 0, 0.14, 0, 0.035, 5), 0x2b8c9e], [box(0.175, 0.012, 0.1, 0, 0.14, 0, 0.005), 0x1c5f6c]];
  for (const s of [-1, 1]) list.push([disc(0.017, 0.022, s * 0.058, 0.017, 0.03, 12), 0x23252b], [tube([[s * 0.035, 0.24, -0.02], [s * 0.035, 0.355, -0.02]], 0.0065, 1), 0xc8cfd6]);
  list.push([tube([[-0.045, 0.36, -0.02], [0.045, 0.36, -0.02]], 0.012, 2), 0x2a2c33]);
  const F = 0.05;                                                             // stickers
  [[-0.04, 0.2, 0.03, 0xffd23f], [0.042, 0.185, 0.026, 0xef476f], [0.0, 0.1, 0.033, 0xffffff], [-0.052, 0.085, 0.022, 0x8ac926], [0.052, 0.085, 0.024, 0xff8c2a], [0.008, 0.214, 0.016, 0x9b5de5]].forEach(([x, y, r, c], i) =>
    list.push([i % 2 ? box(r * 2, r * 1.5, 0.006, x, y, F, 0.004) : disc(r, 0.006, x, y, F), c], [orb(r * 0.42, x, y, F + 0.003, 1, 1, 0.25, 10), i === 2 ? 0x2a6fdb : 0xfff6e0]));
  return still(u, list, 'suitcase', { glow: 0.3 });
}
export function phrasebook(u) {
  return still(u, [[box(0.072, 0.092, 0.02, 0, 0, 0, 0.004), 0xc3243a], [box(0.064, 0.084, 0.022, 0.006, 0, 0, 0.002), 0xfbf4e0], [box(0.072, 0.092, 0.005, 0, 0, 0.012, 0.002), 0xc3243a],
    [disc(0.017, 0.004, 0, 0.008, 0.016), 0xffd23f]], 'phrasebook', { glow: 0.35 });
}
