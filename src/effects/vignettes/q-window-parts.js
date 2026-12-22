// Props of the q-window scene: a house wall with a big square window, two glazed casements, curtains and a flower box.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball } from './toy-people-kit.js';

// the opening, in plan units: x left..right, y sill..top, mid = height of the cross bar
export const WIN = { x0: 0.44, x1: 1.16, y0: 0.32, y1: 1.05, mid: 0.74, z: 0.035 };
const HALF = (WIN.x1 - WIN.x0) / 2, H = WIN.y1 - WIN.y0, CX = (WIN.x0 + WIN.x1) / 2, CY = (WIN.y0 + WIN.y1) / 2;
const box = (w, h, d, x, y, z, e = 0.15) => pillow(w, h, d, e).translate(x, y, z);

// wall with a hole, white surround, sill, roof eave, flower box and the dim room behind. x measured from the word
export function house(u) {
  const shape = new THREE.Shape();
  shape.moveTo(0.27, 0); shape.lineTo(1.33, 0); shape.lineTo(1.33, 1.13); shape.lineTo(0.27, 1.13); shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(WIN.x0, WIN.y0); hole.lineTo(WIN.x0, WIN.y1); hole.lineTo(WIN.x1, WIN.y1); hole.lineTo(WIN.x1, WIN.y0); hole.closePath();
  shape.holes.push(hole);
  const wall = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3 }).translate(0, 0, -0.07);
  const list = [[wall, 0xf6b24e]];
  const F = 0.04, white = 0xfffaf0;
  list.push([box(F, H + F * 2, 0.07, WIN.x0 - F / 2, CY, 0.005), white], [box(F, H + F * 2, 0.07, WIN.x1 + F / 2, CY, 0.005), white],
    [box(HALF * 2 + F * 2, F, 0.07, CX, WIN.y1 + F / 2, 0.005), white], [box(HALF * 2 + 0.14, 0.045, 0.13, CX, WIN.y0 - 0.02, 0.02, 0.3), white]);
  // roof eave: rounded tiles along the top, and a stone footing
  list.push([box(1.14, 0.05, 0.16, CX, 1.14, 0, 0.3), 0xb8402f]);
  for (let i = 0; i < 9; i++) list.push([ball(0.068, CX - 0.5 + i * 0.125, 1.14, 0.035, 1, 0.55, 1), 0xd9533b]);
  list.push([box(1.1, 0.07, 0.12, CX, 0.035, 0, 0.3), 0xa9a0a8]);
  // flower box under the sill
  list.push([box(0.66, 0.085, 0.09, CX, 0.2, 0.065, 0.3), 0x9a5a34], [box(0.69, 0.022, 0.1, CX, 0.245, 0.065, 0.4), 0x7c4428]);
  const petals = [0xff5d73, 0xffffff, 0xff8fc0, 0xe8384f];
  for (let i = 0; i < 9; i++) {
    const x = CX - 0.28 + i * 0.07, y = 0.272 + (i % 2) * 0.012;
    list.push([ball(0.028, x + 0.035, 0.252, 0.08, 1.2, 0.8, 1), 0x3f9b45]);
    for (let k = 0; k < 5; k++) list.push([ball(0.0145, x + Math.cos(k * 1.2566 + i) * 0.018, y + Math.sin(k * 1.2566 + i) * 0.018, 0.108), petals[i % 4]]);
    list.push([ball(0.01, x, y, 0.122), 0xffd23a]);
  }
  return still(u, list, 'window-house', { glow: 0.3 });
}

export function room(u) {
  return still(u, [[box(HALF * 2 + 0.16, H + 0.16, 0.03, CX, CY, -0.3), 0x6d5a8c], [box(0.14, 0.17, 0.02, CX + 0.17, 0.84, -0.28, 0.2), 0xe9c27a],
    [box(0.1, 0.13, 0.02, CX + 0.17, 0.84, -0.272, 0.2), 0x8fc7a0]], 'window-room', { glow: 0.25 });
}

// one casement, hinged at its own x = 0 and reaching toward dir (+1 right, -1 left); y from the sill
export function pane(u, dir, name) {
  const g = new THREE.Group(); g.name = name;
  const w = HALF, cx = (x) => dir * x, t = 0.032, white = 0xfffaf0;
  const list = [[box(t, H, 0.035, cx(t / 2), H / 2, 0), white], [box(t, H, 0.035, cx(w - t / 2), H / 2, 0), white],
    [box(w, t, 0.035, cx(w / 2), t / 2, 0), white], [box(w, t, 0.035, cx(w / 2), H - t / 2, 0), white],
    [box(w, 0.028, 0.032, cx(w / 2), WIN.mid - WIN.y0, 0), white], [ball(0.017, cx(w - 0.022), 0.33, 0.026), 0xd9a030]];
  g.add(still(u, list, `${name}-frame`, { glow: 0.4 }));
  const clear = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry((w - t) * u, (H - t) * u), clear(0x9fdcff, 0.18));
  glass.position.set(cx(w / 2) * u, H / 2 * u, 0); glass.name = `${name}-glass`; glass.renderOrder = 2; g.add(glass);
  // light sheen: slanted white streaks, cut to stay inside each light of glass
  const quads = [];
  const streak = (y0, y1, x, wid, lean) => quads.push([x, y0], [x + wid, y0], [x + wid + lean, y1], [x, y0], [x + wid + lean, y1], [x + lean, y1]);
  const low = WIN.mid - WIN.y0, hi = H - low;                                       // the lower light's stay above the child's face
  streak(low + hi * 0.22, low + hi * 0.9, 0.055, 0.045, 0.14); streak(low + hi * 0.14, low + hi * 0.65, 0.14, 0.018, 0.105);
  streak(low * 0.68, low * 0.93, 0.175, 0.04, 0.07); streak(low * 0.62, low * 0.84, 0.245, 0.016, 0.06);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(quads.flatMap(([x, y]) => [(dir > 0 ? x : x - w) * u, y * u, 0.003 * u]), 3));
  const shine = new THREE.Mesh(geo, clear(0xffffff, 0.5)); shine.name = `${name}-sheen`; shine.renderOrder = 3; g.add(shine);
  return g;
}

// a gathered curtain at one side of the opening (side -1 left, +1 right); blow(open, t) swings its free hem in the breeze
export function curtain(u, side, loop) {
  const geo = new THREE.PlaneGeometry(1, 1, 16, 20), base = geo.attributes.position.array.slice();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0455a, emissive: 0xf0455a, emissiveIntensity: 0.22, roughness: 0.8, side: THREE.DoubleSide }));
  m.name = side < 0 ? 'curtain-left' : 'curtain-right'; m.frustumCulled = false;
  const edge = side < 0 ? WIN.x0 : WIN.x1;
  m.blow = (open, t) => {
    const p = geo.attributes.position, w = (Math.PI * 2 * t) / loop;
    for (let i = 0; i < p.count; i++) {
      const s = base[3 * i] + 0.5, d = 0.5 - base[3 * i + 1];                       // s across from the wall side, d down
      const wave = Math.sin(w * 8 - d * 4 + side), fly = open * d * d;
      const wid = 0.098 - 0.038 * Math.sin(Math.PI * Math.min(1, d * 1.25)) + 0.03 * d * d;
      const x = edge - side * (s * wid) + fly * side * (0.05 + 0.04 * wave);
      const y = WIN.y1 - d * (H - 0.04) + fly * (0.07 + 0.035 * wave) * s;
      const z = -0.035 + 0.013 * Math.sin(s * 19) + fly * (0.17 + 0.06 * Math.sin(w * 11 - d * 5 + s * 3));
      p.setXYZ(i, x * u, y * u, z * u);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  m.blow(0, 0);
  return m;
}

export function rod(u) {
  return still(u, [[G.cyl(0.012, 0.012, HALF * 2, CX, WIN.y1 - 0.012, -0.035, 0, 0, Math.PI / 2), 0x8a5a34]], 'curtain-rod', { glow: 0.2 });
}
