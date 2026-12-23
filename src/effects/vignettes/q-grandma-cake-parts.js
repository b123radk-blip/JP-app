// Props of grandma's farmhouse kitchen (q-grandma-cake): the black iron range, window, copper pans, flowered apron,
// the golden cake, the oven mitts, the sugar sifter and the cat on its chair. Unit space, all lengths x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, solid, rbox, glow } from './scene-kit.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

// the range: front at +z, the opening y 0.23..0.45, the door hinged at its foot
export function range(u) {
  const g = new THREE.Group(); g.name = 'range';
  const iron = std(0x37302f, 0.38, 0.45);
  g.add(solid(u, iron, 'oven-body',
    rbox(0.34, 0.19, 0.24, 0.015).translate(0, 0.135, 0), rbox(0.34, 0.08, 0.24, 0.015).translate(0, 0.49, 0),
    rbox(0.05, 0.24, 0.24, 0.01).translate(-0.145, 0.34, 0), rbox(0.05, 0.24, 0.24, 0.01).translate(0.145, 0.34, 0),
    rbox(0.26, 0.24, 0.02, 0.006).translate(0, 0.34, -0.11), rbox(0.37, 0.025, 0.27, 0.008).translate(0, 0.535, 0),
    G.cyl(0.035, 0.035, 0.4, -0.08, 0.74, -0.07, 0, 0, 0, 20),
    ...[-1, 1].map((s) => G.cyl(0.02, 0.014, 0.05, s * 0.13, 0.025, 0.09, 0, 0, 0, 12))));
  g.add(solid(u, std(0xb8894a, 0.35, 0.55), 'brass', G.capsule(0.007, 0.26, 0, 0.485, 0.135, Math.PI / 2),
    ...[-0.1, 0.1].map((x) => G.sphere(0.014, x, 0.14, 0.125)), G.torus(0.05, 0.006, Math.PI * 2, -0.07, 0.552, 0, 0),
    rbox(0.27, 0.014, 0.014, 0.005).translate(0, 0.466, 0.124), rbox(0.3, 0.014, 0.014, 0.005).translate(0, 0.2, 0.124)));
  const brass = std(0xc0703c, 0.3, 0.55);
  g.add(solid(u, brass, 'kettle', G.lathe([[0, 0], [0.055, 0], [0.066, 0.035], [0.052, 0.075], [0.022, 0.09], [0, 0.092]]).translate(0.07, 0.548, 0.01), G.sphere(0.012, 0.07, 0.648, 0.01),
    tube([[0.12, 0.58, 0.01], [0.16, 0.6, 0.01], [0.175, 0.645, 0.01]], 0.01, 16), G.torus(0.045, 0.007, Math.PI, 0.07, 0.62, 0.01, 0)));
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.245 * u, 0.215 * u), new THREE.MeshBasicMaterial({ color: 0x1a0c08 }));
  fire.name = 'oven-inside'; fire.position.set(0, 0.34 * u, -0.098 * u); g.add(fire);
  const door = new THREE.Group(); door.position.set(0, 0.23 * u, 0.125 * u); g.add(door);
  door.add(solid(u, iron, 'oven-door', rbox(0.27, 0.225, 0.022, 0.01).translate(0, 0.11, 0)),
    solid(u, std(0xb8894a, 0.35, 0.55), 'door-knob', G.capsule(0.007, 0.14, 0, 0.19, 0.03, Math.PI / 2)));
  return { group: g, step(k, warm) { door.rotation.x = 1.65 * k; fire.material.color.setRGB(0.012 + 0.75 * warm, 0.005 + 0.24 * warm, 0.003 + 0.04 * warm); } };
}

export function window_(u) {
  const g = new THREE.Group(); g.name = 'window';
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.24 * u, 0.27 * u), new THREE.MeshBasicMaterial({ color: 0xf3cf8a })); pane.name = 'pane'; g.add(pane);
  g.add(solid(u, mat.wood(u, 0x8a6a48), 'window-frame', rbox(0.29, 0.03, 0.035, 0.008).translate(0, 0.148, 0.01), rbox(0.31, 0.035, 0.06, 0.008).translate(0, -0.15, 0.02),
    rbox(0.03, 0.29, 0.035, 0.008).translate(-0.132, 0, 0.01), rbox(0.03, 0.29, 0.035, 0.008).translate(0.132, 0, 0.01),
    rbox(0.012, 0.27, 0.015, 0.003).translate(0, 0, 0.006), rbox(0.24, 0.012, 0.015, 0.003).translate(0, 0.01, 0.006)));
  const curtain = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => G.capsule(0.016 - i * 0.002, 0.24, s * (0.15 + i * 0.022), -0.005, 0.035, s * 0.06)));
  g.add(solid(u, mat.cloth(u, 0xa8432f), 'curtain', ...curtain));
  const sun = glow(u, { color: 0xffc56a, w: 0.55 }); sun.position.z = 0.04 * u; sun.set(0.35); g.add(sun);
  return g;
}

export function pans(u) {
  const g = new THREE.Group(); g.name = 'pans';
  const copper = [];
  for (const [x, r, len] of [[-0.13, 0.06, 0.09], [0.02, 0.075, 0.1], [0.16, 0.05, 0.08]]) {
    const y = -len - r;
    copper.push(G.cyl(r, r * 0.94, 0.035, x, y, 0, Math.PI / 2, 0, 0, 32), G.torus(r, 0.007, Math.PI * 2, x, y, 0.018, 0), G.torus(r * 0.62, 0.003, Math.PI * 2, x, y, 0.019, 0),
      G.capsule(0.01, len, x, -len / 2, 0, 0), G.torus(0.014, 0.004, Math.PI * 2, x, -0.006, 0, 0));
  }
  g.add(solid(u, std(0xc0703c, 0.32, 0.55), 'copper', ...copper), solid(u, std(0x2a2422, 0.5, 0.4), 'rail', G.capsule(0.008, 0.42, 0, 0, -0.012, Math.PI / 2)));
  return g;
}

// a flowered apron lying over the dress (elder's measures)
export function apron(u) {
  const prof = [[0.152, 0.11], [0.137, 0.17], [0.12, 0.23], [0.107, 0.28], [0.103, 0.34], [0.109, 0.39], [0.104, 0.43]];
  const half = (y) => (y > 0.3 ? 0.55 : 0.85);
  const list = [];
  const at = (r, phi, y, lift) => [(r + lift) * Math.sin(phi), y, (r + lift) * Math.cos(phi) * 0.9];
  const geo = new THREE.PlaneGeometry(1, 1, 20, prof.length - 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const col = i % 21, row = prof.length - 1 - Math.floor(i / 21), [r, y] = prof[row];
    p.setXYZ(i, ...at(r, (col / 20 - 0.5) * 2 * half(y), y, 0.01));
  }
  geo.computeVertexNormals(); list.push([geo, 0xf1e6d0]);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) {
    const y = 0.135 + j * 0.043, r = prof.reduce((a, q) => (Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a))[0], phi = ((i + (j % 2) * 0.5) / 3.5 - 0.5) * 1.7 * half(y);
    const c = at(r, phi, y, 0.014); list.push([ball(0.011, ...c, 1, 1, 0.45, 8), (i + j) % 2 ? 0xc0453a : 0xd8772f], [ball(0.004, c[0], c[1], c[2] + 0.005, 1, 1, 1, 6), 0xf6d860]);
  }
  list.push([tube([at(0.107, -1.6, 0.285, 0.008), at(0.107, 0, 0.285, 0.014), at(0.107, 1.6, 0.285, 0.008)], 0.009, 30), 0xc0453a]);
  const a = still(u, list, 'apron', { glow: 0.25 }); a.material.side = THREE.DoubleSide; return a;
}

// a tall golden sponge on its plate; its own origin is the foot of the plate
export function cake(u) {
  const g = new THREE.Group(); g.name = 'cake';
  g.add(still(u, [[lathe([[0, 0], [0.1, 0], [0.145, 0.012], [0.148, 0.02], [0.13, 0.017], [0, 0.014]]), 0xf2eee4],
    [lathe([[0, 0.015], [0.104, 0.015], [0.11, 0.03], [0.106, 0.064], [0, 0.064]]), 0xdc9a46],
    [lathe([[0, 0.062], [0.111, 0.064], [0.113, 0.074], [0.108, 0.081], [0, 0.081]]), 0xfff0d0],
    [lathe([[0, 0.079], [0.106, 0.081], [0.115, 0.1], [0.108, 0.128], [0.08, 0.148], [0.04, 0.158], [0, 0.16]]), 0xd58a32],
    ...Array.from({ length: 7 }, (_, i) => [ball(0.017, 0.11 * Math.sin(i * 0.9), 0.07, 0.11 * Math.cos(i * 0.9), 1, 0.7, 0.7, 10), 0xc03a30])], 'sponge', { glow: 0.3 }));
  const icing = G.lathe([[0.116, 0.108], [0.117, 0.117], [0.113, 0.127], [0.109, 0.133], [0.083, 0.152], [0.042, 0.163], [0.001, 0.166]]).scale(u, u, u);
  const sugar = new THREE.Mesh(icing, new THREE.MeshStandardMaterial({ color: 0xfffdf8, emissive: 0x8a8070, roughness: 1, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  sugar.name = 'icing-sugar'; g.add(sugar);
  return { group: g, dust(k) { sugar.material.opacity = k; sugar.visible = k > 0.01; } };
}

export function mitt(u) {
  return still(u, [[pillow(0.085, 0.1, 0.07, 0.8), 0xb03a2c], [ball(0.024, 0.04, 0.0, 0.01, 1, 1.4, 1), 0xb03a2c], [pillow(0.09, 0.03, 0.075, 0.6).translate(0, -0.055, 0), 0xe8d6b0]], 'mitt');
}
export function sifter(u) {
  return still(u, [[lathe([[0, -0.035], [0.036, -0.035], [0.042, 0.03], [0.046, 0.034], [0.036, 0.036], [0.033, 0.012], [0, 0.012]]), 0xc8743c],
    [G.torus(0.022, 0.007, Math.PI * 1.3, -0.042, 0, 0, -2.0 + Math.PI), 0x7a4a2c]], 'sifter', { glow: 0.3, roughness: 0.35 });
}

export function chair(u) {
  const legs = [];
  for (const x of [-0.08, 0.08]) for (const z of [-0.075, 0.075]) legs.push(G.cyl(0.012, 0.014, 0.22, x, 0.11, z, 0, 0, 0, 12));
  for (const x of [-0.08, 0.08]) legs.push(G.cyl(0.012, 0.012, 0.24, x, 0.34, -0.08, 0, 0, 0, 12));
  return solid(u, mat.wood(u, 0x7a4e2c, { along: 'y' }), 'chair', ...legs, rbox(0.21, 0.03, 0.2, 0.012).translate(0, 0.23, 0), rbox(0.2, 0.05, 0.022, 0.01).translate(0, 0.43, -0.08), rbox(0.17, 0.025, 0.018, 0.007).translate(0, 0.35, -0.08));
}

// a sitting tabby; .head turns
export function cat(u) {
  const g = new THREE.Group(), c = 0x8a857f, dk = 0x55504c, w = 0xe8e2d8; g.name = 'cat';
  g.add(still(u, [[ball(0.068, 0, 0.07, -0.01, 0.92, 1.12, 0.95), c], [ball(0.042, 0, 0.082, 0.038, 0.9, 1.25, 0.7), w],
    ...[-1, 1].flatMap((s) => [[G.capsule(0.016, 0.07, s * 0.027, 0.05, 0.05), c], [ball(0.018, s * 0.027, 0.012, 0.062, 1, 0.7, 1.2), w], [ball(0.04, s * 0.048, 0.038, -0.01, 0.8, 0.95, 1.1), c]]),
    [tube([[0.02, 0.03, -0.07], [0.09, 0.015, -0.04], [0.085, 0.012, 0.045], [0.04, 0.012, 0.08]], 0.014, 24), dk]], 'cat-body'));
  const head = new THREE.Group(); head.position.set(0, 0.17 * u, 0.012 * u); head.rotation.order = 'YXZ'; g.add(head);
  const list = [[ball(0.058, 0, 0, 0, 1.08, 0.95, 0.95, 24), c], [ball(0.022, -0.012, -0.018, 0.046, 1, 0.8, 0.8), w], [ball(0.022, 0.012, -0.018, 0.046, 1, 0.8, 0.8), w], [ball(0.006, 0, -0.008, 0.066), 0xd07a78]];
  for (const s of [-1, 1]) {
    list.push([G.lathe([[0.024, 0], [0.016, 0.022], [0.006, 0.037], [0.001, 0.04]]).rotateZ(-s * 0.35).translate(s * 0.035, 0.038, 0), c], [ball(0.012, s * 0.023, 0.006, 0.051, 1, 1.1, 0.6), 0xd8b23a], [ball(0.006, s * 0.023, 0.006, 0.059, 0.55, 1.3, 0.5), 0x17130f]);
    for (const k of [-1, 1]) list.push([tube([[s * 0.022, -0.018 + k * 0.004, 0.058], [s * 0.08, -0.016 + k * 0.014, 0.045]], 0.0012, 4), w]);
  }
  for (const x of [-0.018, 0, 0.018]) list.push([ball(0.007, x, 0.043, 0.036, 0.7, 1.6, 0.8, 8), dk]);
  head.add(still(u, list, 'cat-head'));
  return { group: g, head };
}
