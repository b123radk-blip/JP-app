// Built-from-shapes pieces of the door scene (q-door-to.js): a big wooden door (frame, leaf with panels, knob, hinges),
// the warm light behind it, the light it spills on the ground and the doorstep. Sizes are in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

export const W = 0.62, H = 1.02, SILL = 0.045;                    // the leaf, and the top of the doorstep it stands on
export const KNOB = [0.52, 0.41];                                // the knob from the leaf's hinge foot: along, up
const FRAME = 0xfff0d6, WOOD = 0xc9702c, GROOVE = 0x8a4418, RAISED = 0xe08a3c, BRASS = 0xffd24a, STONE = 0xb9a8b8;

const scaled = (u, list) => list.map(([g, c]) => [g.scale(u, u, u), c]);
const prop = (u, list, glow, name, extra) => { const m = solidProp(scaled(u, list), glow, { roughness: 0.6, ...extra }); m.name = name; return m; };

// a rounded rectangle w x h with corner radius r, its middle at (x, y), pushed out d
function rect(w, h, r, d, x, y, z = 0, bevel = 0.3) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  return G.slab(s, d, bevel, { curveSegments: 8, bevelSegments: 3 }).translate(x, y, z);
}

// the frame: two posts and a lintel with a little cornice, around an opening W x H that starts at x = 0
export function frame(u) {
  const P = 0.085;
  return prop(u, [
    [rect(P, H + 0.05, 0.02, 0.12, -P / 2, SILL + (H + 0.05) / 2, -0.01), FRAME],
    [rect(P, H + 0.05, 0.02, 0.12, W + P / 2, SILL + (H + 0.05) / 2, -0.01), FRAME],
    [rect(W + 2 * P, 0.1, 0.025, 0.125, W / 2, SILL + H + 0.055, -0.008), FRAME],
    [rect(W + 2 * P + 0.07, 0.045, 0.018, 0.16, W / 2, SILL + H + 0.122, 0), FRAME],
  ], 0.3, 'door-frame');
}

export function step(u) {
  return prop(u, [
    [rect(W + 0.3, SILL, 0.018, 0.24, W / 2, SILL / 2, 0.0), STONE],
  ], 0.22, 'doorstep');
}

// the leaf, hinged at x = 0 and reaching to +x; both faces carry four panels and a brass knob
export function leaf(u) {
  const list = [[rect(W - 0.008, H - 0.006, 0.014, 0.05, W / 2, H / 2, 0, 0.18), WOOD]];
  for (const s of [1, -1]) {
    for (const [x, w] of [[0.175, 0.19], [0.415, 0.19]]) for (const [y, h] of [[0.755, 0.37], [0.225, 0.26]]) {
      list.push([rect(w, h, 0.035, 0.014, x, y, s * 0.025), GROOVE]);
      list.push([rect(w - 0.045, h - 0.045, 0.025, 0.018, x, y, s * 0.031, 0.4), RAISED]);
    }
    const [kx, ky] = KNOB;
    list.push([G.cyl(0.043, 0.043, 0.012, kx, ky, s * 0.03, Math.PI / 2), BRASS]);
    list.push([G.cyl(0.016, 0.016, 0.04, kx, ky, s * 0.052, Math.PI / 2), BRASS]);
    list.push([G.sphere(0.042, kx, ky, s * 0.088, 1, 1, 0.82), BRASS]);
    list.push([G.sphere(0.014, kx, ky - 0.085, s * 0.028, 1, 1, 0.4), 0x3a1c08]);
    list.push([rect(0.012, 0.035, 0.004, 0.008, kx, ky - 0.103, s * 0.028), 0x3a1c08]);
  }
  for (const y of [0.16, 0.51, 0.86]) list.push([G.capsule(0.016, 0.06, 0.004, y, 0.028), BRASS]);
  return prop(u, list, 0.24, 'door-leaf');
}

// the warm room light in the doorway: brighter toward the floor
export function inside(u) {
  const g = new THREE.PlaneGeometry(W * u, H * u, 8, 12).translate((W / 2) * u, (H / 2) * u, 0);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), hi = new THREE.Color(0xff9a3c), lo = new THREE.Color(0xfff2b8);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (W * u) - 0.5, y = p.getY(i) / (H * u);
    c.copy(lo).lerp(hi, Math.min(1, Math.hypot(x * 1.3, (y - 0.3) * 1.1))); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true })); m.name = 'door-light';
  return m;
}

// light falling out through the doorway onto the step and the ground
export function spill(u) {
  const g = new THREE.BufferGeometry(), y = SILL + 0.004;
  const pts = [[0.01, y, 0.02], [W - 0.01, y, 0.02], [W + 0.01, y, 0.121], [-0.01, y, 0.121], [W + 0.1, 0.003, 0.42], [-0.1, 0.003, 0.42]];       // over the step, then down to the ground
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat().map((v) => v * u), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([0.8, 0.62, 0.3, 0.8, 0.62, 0.3, 0.55, 0.42, 0.2, 0.55, 0.42, 0.2, 0, 0, 0, 0, 0, 0], 3));
  g.setIndex([0, 2, 1, 0, 3, 2, 3, 4, 2, 3, 5, 4]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.name = 'door-spill'; m.userData.flies = true;
  return m;
}
