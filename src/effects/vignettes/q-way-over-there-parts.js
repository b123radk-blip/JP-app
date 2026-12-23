// あちら: the museum hall. Two rows of columns running away to one bright doorway with daylight and trees, a polished
// floor, and a long-necked skeleton in the half-dark. Plan units.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { fy } from './q-way-here-parts.js';

export const RISE = 0.45, DEEP = -0.34;
export const DOOR = { x: 1.0, w: 0.15, h: 0.25 };
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r).translate(x, y, z);

// one column: base, fluted shaft, capital; s = how large (near ones are large)
function column(x, z, s) {
  const y = fy(z, RISE), r = 0.045 * s, h = 0.95 * s;
  const shaft = new THREE.CylinderGeometry(r * 0.86, r, h, 48, 1, true), p = shaft.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - 0.09 * Math.abs(Math.sin(a * 8)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  shaft.computeVertexNormals(); shaft.translate(x, y + h / 2 + 0.035 * s, z);
  return [shaft, box(r * 2.7, 0.035 * s, r * 2.7, x, y + 0.017 * s, z), G.torus(r, 0.011 * s, Math.PI * 2, x, 0, 0).rotateX(Math.PI / 2).translate(0, y + 0.045 * s, z),
    G.torus(r * 0.88, 0.011 * s, Math.PI * 2, x, 0, 0).rotateX(Math.PI / 2).translate(0, y + h + 0.03 * s, z), box(r * 2.7, 0.04 * s, r * 2.7, x, y + h + 0.06 * s, z)];
}

export function hall(u) {
  const g = new THREE.Group(); g.name = 'hall';
  const cols = [[0.27, 0.0, 0.95], [0.5, -0.2, 0.72], [0.69, -0.31, 0.52], [0.83, -0.33, 0.38], [1.37, 0.02, 0.95], [1.22, -0.26, 0.68]];
  g.add(solid(u, mat.stone(u, 0x56607a), 'columns', ...cols.flatMap((c) => column(...c))));
  // the far wall with the doorway cut in it
  const y = fy(DEEP, RISE), a = DOOR.x - DOOR.w / 2, b = DOOR.x + DOOR.w / 2, top = y + DOOR.h, z = DEEP - 0.03;
  // (lit by the doorway only: it fades into the dark at the top and the sides, so the hall has no edge)
  const dim = new THREE.Color(0x05060b), near = new THREE.Color(0x3a4666), c = new THREE.Color();
  for (const [l, r, lo, hi] of [[0.34, a, y, y + 0.9], [b, 1.46, y, y + 0.9], [a, b, top, y + 0.9]]) {
    const p = new THREE.PlaneGeometry(r - l, hi - lo, 20, 20).translate((l + r) / 2, (lo + hi) / 2, z), q = p.attributes.position, col = [];
    for (let i = 0; i < q.count; i++) { const k = Math.min(1, Math.hypot((q.getX(i) - DOOR.x) * 1.9, (q.getY(i) - y - 0.1) * 1.35)); c.copy(near).lerp(dim, k * k * (3 - 2 * k)); col.push(c.r, c.g, c.b); }
    p.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); p.scale(u, u, u);
    const wall = new THREE.Mesh(p, new THREE.MeshBasicMaterial({ vertexColors: true })); wall.name = 'far-wall'; g.add(wall);
  }
  // joints in the marble, all running to the door
  const joints = [];
  for (const x of [0.3, 0.55, 0.8, 1.05, 1.3]) { const x1 = DOOR.x + (x - DOOR.x) * 0.22, z1 = DEEP; joints.push([tube([[x, fy(0.4, RISE) + 0.001, 0.4], [x1, fy(z1, RISE) + 0.001, z1]], 0.0028), 0x56648c]); }
  for (const jz of [0.3, 0.12, -0.05, -0.18, -0.27]) joints.push([tube([[0.22, fy(jz, RISE) + 0.001, jz], [1.42, fy(jz, RISE) + 0.001, jz]], 0.0022), 0x46537a]);
  g.add(still(u, joints, 'joints', { glow: 0.15 }));
  const frame = [[box(0.02, DOOR.h + 0.02, 0.035, a - 0.008, y + DOOR.h / 2, DEEP - 0.008), 0xd8cdb6], [box(0.02, DOOR.h + 0.02, 0.035, b + 0.008, y + DOOR.h / 2, DEEP - 0.008), 0xd8cdb6], [box(DOOR.w + 0.06, 0.026, 0.045, DOOR.x, top + 0.012, DEEP - 0.006), 0xd8cdb6]];
  g.add(still(u, frame, 'door-frame', { glow: 0.45 }));
  // outside: sky, lawn, trees
  const sky = new THREE.PlaneGeometry(DOOR.w + 0.06, DOOR.h + 0.04).translate(DOOR.x, y + DOOR.h / 2, DEEP - 0.075).scale(u, u, u);
  const m = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ color: 0xcfeaff })); m.name = 'daylight'; g.add(m);
  const out = [[box(DOOR.w + 0.04, 0.06, 0.02, DOOR.x, y + 0.025, DEEP - 0.065), 0x8fc94e]];
  for (const [dx, h, r] of [[-0.055, 0.09, 0.043], [0.05, 0.12, 0.05], [0.0, 0.075, 0.03]]) out.push([G.capsule(0.007, h, DOOR.x + dx, y + h / 2 + 0.03, DEEP - 0.055, 0), 0x6a4a30], [ball(r, DOOR.x + dx, y + h + 0.045, DEEP - 0.055, 1, 1.15, 0.5), 0x3f9a4a], [ball(r * 0.7, DOOR.x + dx + r * 0.5, y + h + 0.02, DEEP - 0.05, 1, 1, 0.5), 0x57b052]);
  g.add(still(u, out, 'outside', { glow: 0.55 }));
  return g;
}

// a long-necked skeleton on a plinth, head to the right, standing side on
export function skeleton(u) {
  const bone = 0x9c9480, list = [], at = (pts, r) => list.push([tube(pts.map(([x, y, z = 0]) => [x, y, z]), r), bone]);
  at([[-0.2, 0.2], [-0.13, 0.27], [-0.05, 0.33], [0.04, 0.36], [0.11, 0.36], [0.16, 0.44], [0.19, 0.55], [0.23, 0.6]], 0.012);
  for (let i = 0; i < 14; i++) { const f = i / 13, x = -0.16 + 0.34 * f; const y = x < 0.04 ? 0.25 + (x + 0.16) * 0.55 : x < 0.11 ? 0.36 : 0.36 + (x - 0.11) * 2.6; list.push([ball(0.017, x, y + 0.008, 0, 0.8, 1.2, 1), bone]); }
  for (let i = 0; i < 6; i++) { const x = -0.05 + i * 0.032, y = 0.33 + Math.min(0.03, i * 0.012), d = 0.12 - Math.abs(i - 2.5) * 0.014; for (const s of [-1, 1]) at([[x, y, 0], [x + 0.012, y - d * 0.35, s * 0.05], [x + 0.006, y - d, s * 0.025]], 0.0065); }
  list.push([ball(0.038, 0.26, 0.605, 0, 1.3, 0.85, 0.8), bone], [ball(0.022, 0.305, 0.59, 0, 1.3, 0.7, 0.8), bone], [ball(0.009, 0.262, 0.612, 0.03), 0x14121a]);
  at([[0.235, 0.58], [0.27, 0.562], [0.32, 0.57]], 0.007);
  for (const [x, knee, hip] of [[-0.09, -0.06, 0.29], [0.085, 0.1, 0.34]]) for (const s of [-1, 1]) { at([[x, hip, s * 0.035], [knee + s * 0.012, 0.17, s * 0.055], [x + s * 0.02, 0.035, s * 0.055]], 0.012); list.push([ball(0.021, knee + s * 0.012, 0.17, s * 0.055), bone], [ball(0.024, x + s * 0.02 + 0.012, 0.03, s * 0.055, 1.4, 0.6, 1), bone]); }
  const g = new THREE.Group(); g.name = 'skeleton';
  g.add(still(u, list, 'bones', { glow: 0.12 }));
  g.add(still(u, [[pillow(0.5, 0.05, 0.17, 0.2).translate(0.02, -0.008, 0), 0x2b3044], [pillow(0.46, 0.012, 0.15, 0.2).translate(0.02, 0.02, 0), 0x454c66], [G.capsule(0.005, 0.3, 0.02, 0.17, 0, 0), 0x22222a]], 'plinth', { glow: 0.15 }));
  return g;
}

export const rucksack = (u) => still(u, [[pillow(0.13, 0.17, 0.085, 0.6), 0x2e7d5b], [pillow(0.1, 0.07, 0.035, 0.6).translate(0, -0.035, -0.05), 0x25684a], [pillow(0.14, 0.05, 0.095, 0.6).translate(0, 0.075, 0), 0x25684a], [ball(0.012, 0, 0.052, -0.052), 0xe3b23c], [ring(0.022, 0.006, 0, 0.11, 0), 0x25684a]], 'rucksack', { glow: 0.3 });
// a folded plan of the house: three panels in a shallow zig-zag, coloured rooms, no writing
export function plan(u) {
  const list = [];
  for (let i = -1; i <= 1; i++) {
    const turn = i === 0 ? 0.35 : -0.35, x = i * 0.044, z = i === 0 ? 0 : 0.008;
    const on = (geo) => geo.rotateY(turn).translate(x, 0, z);
    list.push([on(box(0.047, 0.085, 0.004, 0, 0, 0, 0.0015)), 0xf3ecd8], [on(box(0.028, 0.022, 0.002, 0, 0.018 - i * 0.01, 0.003, 0.0008)), [0xd97757, 0x6fa3c7, 0x9bbd6a][i + 1]], [on(box(0.03, 0.014, 0.002, 0, -0.018 + i * 0.008, 0.003, 0.0008)), 0xcbbf9e]);
  }
  return still(u, list, 'plan', { glow: 0.45 });
}
// the guard's peaked cap, to sit on a toy's head
export const guardCap = (u) => still(u, [[lathe([[0.001, 0.066], [0.07, 0.066], [0.112, 0.056], [0.116, 0.042], [0.096, 0.02], [0.098, 0]]), 0x1c2a52], [ring(0.097, 0.009, 0, 0.012, 0), 0x0e1226], [pillow(0.12, 0.014, 0.075, 0.5).rotateX(0.25).translate(0, -0.004, 0.11), 0x0a0c16], [ball(0.016, 0, 0.038, 0.105, 1, 1.15, 0.5), 0xe7bf55]], 'cap', { glow: 0.25 });
