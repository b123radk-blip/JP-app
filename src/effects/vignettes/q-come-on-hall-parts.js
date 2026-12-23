// さあ: the hallway wall with coat hooks and umbrella stand, the step he sits on, the front door and the spring outside.
import * as THREE from 'three';
import { still, lathe } from './toy-people-kit.js';
import { floorY, box, stick, orb, prop, floor, jitter } from './q-come-on-parts.js';

export const DOOR = { x0: 0.8, x1: 1.24, z: -0.34, h: 1.0 };

export function hallway(u, L) {
  const g = new THREE.Group(); g.name = 'hallway';
  const { x0, x1, z, h } = DOOR, b = floorY(z), wall = 0xd9b98a, wood = 0x7a4a2a, dark = 0x52301c, W = z - 0.025;
  const list = [...floor(0.18, 1.45, -0.37, 0x9a6438, 0x6b4224, 9),
    box(x0 - 0.2, 1.1, 0.04, (0.2 + x0) / 2, b + 0.55, W, wall), box(1.43 - x1, 1.1, 0.04, (x1 + 1.43) / 2, b + 0.55, W, wall),
    box(x1 - x0 + 0.02, 0.1, 0.04, (x0 + x1) / 2, b + h + 0.05, W, wall),
    box(x0 - 0.2, 0.3, 0.02, (0.2 + x0) / 2, b + 0.15, W + 0.025, wood), box(x0 - 0.2, 0.025, 0.035, (0.2 + x0) / 2, b + 0.31, W + 0.028, dark),
    box(0.035, h + 0.02, 0.05, x0 - 0.012, b + h / 2, z - 0.005, dark), box(0.035, h + 0.02, 0.05, x1 + 0.012, b + h / 2, z - 0.005, dark),
    box(x1 - x0 + 0.06, 0.035, 0.05, (x0 + x1) / 2, b + h + 0.012, z - 0.005, dark),
    box(0.38, 0.035, 0.03, 0.46, b + 0.83, W + 0.035, dark)];
  for (const x of [0.32, 0.46, 0.6]) list.push(stick([[x, b + 0.83, W + 0.05], [x, b + 0.81, W + 0.085], [x, b + 0.84, W + 0.095]], 0.009, 0xc9a24a), orb(0.014, x, b + 0.845, W + 0.095, 0xc9a24a));
  // a coat and a hat on the hooks
  list.push([lathe([[0.001, 0], [0.085, 0.006], [0.07, 0.18], [0.058, 0.3], [0.03, 0.345], [0.001, 0.36]], 0.45).translate(0.33, b + 0.46, W + 0.085), 0x8c3b34],
    stick([[0.3, b + 0.73, W + 0.11], [0.26, b + 0.6, W + 0.12], [0.265, b + 0.5, W + 0.12]], 0.024, 0x7a302b), orb(0.052, 0.6, b + 0.84, W + 0.09, 0x40566b, 1, 0.75, 0.6), orb(0.075, 0.6, b + 0.815, W + 0.09, 0x40566b, 1, 0.14, 0.6));
  g.add(prop(u, L, list, 'hall', { glow: 0.3 }));
  // the umbrella stand
  const sx = 0.29, sz = -0.2, sy = floorY(sz);
  g.add(prop(u, L, [[lathe([[0.001, 0], [0.058, 0], [0.05, 0.03], [0.062, 0.2], [0.072, 0.21], [0.058, 0.215]]).translate(sx, sy, sz), 0x2f6f8c],
    stick([[sx - 0.02, sy + 0.05, sz], [sx - 0.035, sy + 0.4, sz], [sx - 0.037, sy + 0.44, sz], [sx - 0.01, sy + 0.45, sz], [sx - 0.005, sy + 0.42, sz]], 0.009, dark),
    [lathe([[0.003, 0], [0.03, 0.19], [0.006, 0.22]]).rotateZ(0.06).translate(sx - 0.02, sy + 0.14, sz), 0xc23b30],
    stick([[sx + 0.02, sy + 0.05, sz], [sx + 0.045, sy + 0.37, sz], [sx + 0.07, sy + 0.385, sz]], 0.008, 0x222a3a),
    [lathe([[0.003, 0], [0.024, 0.16], [0.005, 0.19]]).rotateZ(-0.08).translate(sx + 0.022, sy + 0.12, sz), 0x2c3a55]], 'umbrellas'));
  // the step (a low bench by the door)
  const bx = 0.47, bz = -0.1, top = floorY(-0.08) + 0.205;
  g.add(prop(u, L, [box(0.26, 0.04, 0.17, bx, top - 0.028, bz, wood, 0.2), box(0.035, top - floorY(bz) - 0.04, 0.13, bx - 0.1, (top + floorY(bz)) / 2 - 0.025, bz, dark),
    box(0.035, top - floorY(bz) - 0.04, 0.13, bx + 0.1, (top + floorY(bz)) / 2 - 0.025, bz, dark), box(0.25, 0.012, 0.17, 1.02, floorY(-0.29) + 0.003, -0.29, 0x8a7a5a)], 'step'));
  return g;
}

// the door: its pivot on the hinge (right edge), the panel reaching to -x
export function frontDoor(u) {
  const { x0, x1, h } = DOOR, w = x1 - x0, teal = 0x2e5b63, hi = 0x3b7178, brass = 0xe2b84e;
  const list = [box(w, h, 0.035, -w / 2, h / 2, 0, teal, 0.05)];
  for (const [y, ph] of [[0.22, 0.28], [0.57, 0.3]]) list.push(box(w * 0.7, ph, 0.012, -w / 2, y, 0.018, hi, 0.15));
  list.push(box(w * 0.5, 0.15, 0.014, -w / 2, 0.85, 0.018, 0xffdf9a, 0.35), box(0.012, 0.15, 0.01, -w / 2, 0.85, 0.027, teal),
    orb(0.028, -w + 0.055, 0.45, 0.045, brass), orb(0.016, -w + 0.055, 0.45, 0.025, brass), orb(0.013, -w + 0.055, 0.36, 0.02, brass));
  const m = still(u, list, 'front-door', { glow: 0.3, roughness: 0.55 });
  m.userData.knob = new THREE.Vector3(-w + 0.055, 0.45, 0.06);
  return m;
}

// behind the doorway: sky, hills, a path and a blossoming tree (flat layers, self-lit so it reads as daylight)
export function outside(u, L) {
  const z = -0.54, list = [];
  const sky = new THREE.PlaneGeometry(0.7, 1.12, 1, 8).translate(1.02, 0.66, z - 0.03);
  list.push([sky, 0x8fd0f2]);
  const disc = (r, x, y, dz, c, sx = 1, sy = 1) => list.push([new THREE.CircleGeometry(r, 40, 0, Math.PI).scale(sx, sy, 1).translate(x, y, z + dz), c]);
  disc(0.2, 0.87, 0.22, -0.015, 0x8cc58a, 0.85, 1.3); disc(0.21, 1.16, 0.2, -0.008, 0x6fae5c, 1, 1.05);
  list.push(box(0.7, 0.2, 0.012, 1.02, 0.2, z, 0x78b83f));
  const path = new THREE.BufferGeometry().setFromPoints([[0.86, 0.1], [1.14, 0.1], [1.035, 0.39], [1.005, 0.39]].map(([x, y]) => new THREE.Vector3(x, y, z + 0.012)));
  path.setIndex([0, 1, 2, 0, 2, 3]); path.computeVertexNormals(); path.setAttribute('uv', new THREE.Float32BufferAttribute(8, 2));
  list.push([path, 0xf0d9a4]);
  list.push(stick([[1.17, 0.25, z + 0.03], [1.16, 0.45, z + 0.03], [1.19, 0.58, z + 0.03]], 0.018, 0x6b4332), stick([[1.165, 0.43, z + 0.03], [1.1, 0.56, z + 0.03]], 0.01, 0x6b4332));
  for (let i = 0; i < 26; i++) list.push(orb(0.035 + 0.02 * ((i * 7) % 3) / 2, 1.14 + jitter(i, 1, 0.13), 0.65 + jitter(i, 2, 0.11), z + 0.035 + jitter(i, 3, 0.012), [0xf7a8c0, 0xffc4d4, 0xee8cac][i % 3], 1, 1, 0.5));
  for (let i = 0; i < 16; i++) list.push(orb(0.01, 0.75 + jitter(i, 4, 0.05) + (i % 2) * 0.5, 0.2 + jitter(i, 5, 0.07), z + 0.02, i % 3 ? 0xffe05a : 0xffffff));
  return prop(u, L, list, 'outside', { glow: 0.55, roughness: 1 });
}
