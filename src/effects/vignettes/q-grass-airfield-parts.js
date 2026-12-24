// Props of 飛行場: the plateau, the runway, hangar, control tower, windsock, the two biplanes, sheep and the dog. Lengths x u.
import * as THREE from 'three';
import { still, ball, sheet, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const gy = (z) => 0.07 + (0.34 - z) * 0.56;          // height of the sloping ground at depth z
export const SLOPE = Math.atan(0.56);
const xLeft = (z) => 0.2 + (0.34 - z) * 0.1;
const band = (z0, z1, x0, x1, lift, n = 12) => sheet(n, 6, (s, t) => { const z = z1 + (z0 - z1) * t, x = x0 + (x1 - x0) * s; return [Math.max(x, xLeft(z)), gy(z) + lift + Math.sin(x * 9) * Math.sin(z * 11) * 0.004, z]; });

export function land(u) {
  const list = [[sheet(36, 16, (s, t) => { const z = -0.4 + 0.74 * t, x = xLeft(z) + (1.45 - xLeft(z)) * s; return [x, gy(z) + Math.sin(x * 9) * Math.sin(z * 11) * 0.004, z]; }), 0x74a83a]];
  list.push([sheet(36, 4, (s, t) => { const x = 0.206 + 1.244 * s, k = t; return [x, gy(0.34) * (1 - k) + Math.sin(x * 37) * 0.004 * Math.sin(k * 3), 0.34 + Math.sin(k * Math.PI) * 0.014 + Math.sin(x * 23 + k * 5) * 0.006 * k * (1 - k) * 4]; }), 0x8a6440]);
  list.push([tube(Array.from({ length: 13 }, (_, i) => [0.21 + i * 0.103, gy(0.34), 0.338]), 0.011, 60), 0x5f9030]);
  for (let i = 0; i < 70; i++) { const x = 0.24 + ((i * 0.7549) % 1) * 1.18, z = -0.38 + ((i * 0.5698) % 1) * 0.7; if (z > -0.02 && z < 0.28) continue; list.push([ball(0.008, x, gy(z) + 0.001, z, 1.6, 0.8, 1, 6), i % 9 ? 0x659a30 : 0xf2eedc]); }
  return still(u, list, 'plateau', { glow: 0.28, roughness: 0.95 });
}

export function runway(u) {
  const list = [];
  for (let i = 0; i < 10; i++) list.push([band(0.02, 0.23, 0.26 + i * 0.115, 0.26 + (i + 1) * 0.115, 0.007, 4), i % 2 ? 0xaacb62 : 0x98bd50]);
  for (const z of [0.012, 0.242]) for (let i = 0; i < 9; i++) list.push([rbox(0.07, 0.008, 0.016, 0.003).rotateX(SLOPE).translate(0.33 + i * 0.128, gy(z) + 0.01, z), 0xf7f5ee]);
  for (const z of [-0.002, 0.262]) for (let i = 0; i < 8; i++) { const x = 0.39 + i * 0.138; list.push([G.cyl(0.003, 0.004, 0.028, x, gy(z) + 0.014, z), 0x55585c], [ball(0.009, x, gy(z) + 0.031, z, 1, 1, 1, 10), 0xffc54a]); }
  return still(u, list, 'runway', { glow: 0.34 });
}

function ridge(pts, z, base, color) {
  const s = new THREE.Shape(); const up = pts.map(([x, y]) => [x, y + 0.1]); s.moveTo(pts[0][0], base); s.lineTo(...up[0]); s.splineThru(up.slice(1).map((p) => new THREE.Vector2(...p))); s.lineTo(pts.at(-1)[0], base);
  return [new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, z), color];
}
export function hills(u) {
  const list = [ridge([[0.4, 0.4], [0.52, 0.55], [0.68, 0.5], [0.86, 0.66], [1.02, 0.56], [1.2, 0.69], [1.36, 0.58], [1.46, 0.6]], -0.46, 0.34, 0x8fb0c4),
    ridge([[0.36, 0.39], [0.47, 0.47], [0.62, 0.43], [0.78, 0.53], [0.95, 0.45], [1.12, 0.52], [1.3, 0.47], [1.46, 0.51]], -0.43, 0.34, 0x6f9a68)];
  for (const [x, z, r] of [[0.53, -0.37, 0.028], [0.57, -0.39, 0.022], [0.93, -0.385, 0.026], [1.41, -0.3, 0.035], [1.39, 0.29, 0.03], [0.27, -0.12, 0.024]]) list.push([G.cyl(0.004, 0.006, 0.03, x, gy(z) + 0.012, z), 0x6a4a30], [ball(r, x, gy(z) + 0.02 + r, z, 1, 1.2, 1, 16), 0x3f7a3c], [ball(r * 0.7, x + r * 0.6, gy(z) + 0.02 + r * 0.6, z, 1, 1, 1, 14), 0x4c8a42]);
  return still(u, list, 'hills', { glow: 0.34, roughness: 1 });
}

// the hangar: origin in the middle of its floor, open to +z
export function hangar(u) {
  const R = 0.18, H = 0.055, D = 0.15, arch = (r, h) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h); s.absarc(0, h, r, Math.PI, 0, true); s.lineTo(r, 0); return s; };
  const shell = arch(R, H); shell.lineTo(R - 0.016, 0); shell.lineTo(R - 0.016, H); shell.absarc(0, H, R - 0.016, 0, Math.PI, false); shell.lineTo(-R + 0.016, 0);
  const list = [[new THREE.ExtrudeGeometry(shell, { depth: D, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -D / 2), 0xbcc6cc],
    [new THREE.ShapeGeometry(arch(R - 0.008, H), 40).translate(0, 0, -D / 2 + 0.004), 0x3a4750]];
  for (let i = 0; i < 4; i++) list.push([G.torus(R + 0.001, 0.004, Math.PI, 0, H, -D / 2 + 0.008 + i * (D - 0.012) / 3, 0), 0x8d9aa3]);
  list.push([G.torus(R - 0.006, 0.008, Math.PI, 0, H, D / 2 + 0.004, 0), 0xc4463a]);
  for (const s of [-1, 1]) { list.push([rbox(0.055, 0.15, 0.012, 0.004).translate(s * (R + 0.012), 0.075, D / 2 + 0.012), 0xc4463a]); for (let i = -1; i <= 1; i++) list.push([rbox(0.004, 0.14, 0.004, 0.001).translate(s * (R + 0.012) + i * 0.016, 0.075, D / 2 + 0.019), 0x9e352c]); }
  list.push([rbox(2 * R + 0.04, 0.014, D + 0.05, 0.004).translate(0, -0.004, 0.012), 0xb9b4a8]);
  return still(u, list, 'hangar', { glow: 0.3, roughness: 0.6 });
}

export function tower(u) {
  const g = new THREE.Group(); g.name = 'tower';
  const list = [[lathe([[0.058, 0], [0.056, 0.012], [0.042, 0.03], [0.035, 0.23], [0.044, 0.245]]), 0xf3efe4], [G.cyl(0.078, 0.066, 0.016, 0, 0.253, 0, 0, 0, 0, 40), 0xc4463a],
    [G.cyl(0.066, 0.066, 0.012, 0, 0.267, 0, 0, 0, 0, 40), 0x3a4750], [lathe([[0, 0.362], [0.082, 0.362], [0.08, 0.372], [0.045, 0.39], [0, 0.398]]), 0xc4463a],
    [rbox(0.03, 0.055, 0.012, 0.004).translate(0, 0.03, 0.052), 0x4a3426], [rbox(0.016, 0.03, 0.008, 0.003).translate(0, 0.15, 0.039), 0x52666f], [G.cyl(0.003, 0.003, 0.03, 0, 0.41, 0), 0x55585c],
    [rbox(0.035, 0.022, 0.028, 0.005).translate(0.012, 0.285, -0.01), 0x6a7478], [ball(0.013, -0.018, 0.305, -0.004), 0xe8b592], [ball(0.018, -0.018, 0.281, -0.004, 1, 1.2, 0.8), 0x35507a]];
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; list.push([G.cyl(0.0035, 0.0035, 0.092, Math.sin(a) * 0.067, 0.316, Math.cos(a) * 0.067), 0xf3efe4]); }
  list.push([G.torus(0.076, 0.0025, Math.PI * 2, 0, 0.282, 0, 0).rotateX(0).translate(0, -0.282, 0).rotateX(Math.PI / 2).translate(0, 0.282, 0), 0x55585c]);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.069 * u, 0.064 * u, 0.09 * u, 8, 1, true).rotateY(Math.PI / 8).translate(0, 0.317 * u, 0), new THREE.MeshPhysicalMaterial({ color: 0x9fd4ee, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false }));
  glass.name = 'tower-glass';
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.016 * u, 16, 12).translate(0, 0.43 * u, 0), new THREE.MeshStandardMaterial({ color: 0x4a5a48, emissive: 0x6dff7a, emissiveIntensity: 0 }));
  lamp.name = 'tower-lamp';
  g.add(still(u, list, 'tower-body', { glow: 0.3 }), glass, lamp);
  return { g, lamp };
}

export function windsock(u) {
  const g = new THREE.Group(); g.name = 'windsock';
  g.add(still(u, [[G.cyl(0.004, 0.006, 0.3, 0, 0.15, 0), 0xf3efe4], [G.cyl(0.0045, 0.0055, 0.05, 0, 0.09, 0), 0xc4463a], [G.torus(0.034, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateY(Math.PI / 2).translate(0.008, 0.3, 0), 0x55585c], [ball(0.008, 0, 0.308, 0), 0xc4463a]], 'mast'));
  const segs = [], N = 5;
  let at = g;
  for (let i = 0; i < N; i++) {
    const j = new THREE.Group(), r0 = 0.034 - i * 0.0045; j.name = 'sock-' + i; j.position.set((i ? 0.034 : 0.01) * u, (i ? 0 : 0.3) * u, 0);
    j.add(still(u, [[new THREE.CylinderGeometry(r0 - 0.0045, r0, 0.036, 20, 1, true).rotateZ(-Math.PI / 2).translate(0.017, 0, 0), i % 2 ? 0xfaf6ee : 0xe0352a]], 'sock-cloth-' + i, { glow: 0.4 }));
    j.children[0].material = j.children[0].material.clone(); j.children[0].material.side = THREE.DoubleSide;
    at.add(j); segs.push(j); at = j;
  }
  return { g, segs };
}

// a small biplane, nose to +x, wheels touching y = 0
export function biplane(u, body, wing, name) {
  const g = new THREE.Group(); g.name = name;
  const fus = lathe([[0, -0.13], [0.008, -0.125], [0.02, -0.075], [0.036, 0.0], [0.038, 0.06], [0.034, 0.082]], 1, 28).rotateZ(-Math.PI / 2).translate(0, 0.075, 0);
  const list = [[fus, body], [G.cyl(0.035, 0.035, 0.02, 0.092, 0.075, 0, 0, 0, -Math.PI / 2, 32), 0xd9d4c8], [ball(0.012, 0.103, 0.075, 0), 0x55585c],
    [rbox(0.075, 0.009, 0.33, 0.0045).translate(0.035, 0.147, 0), wing], [rbox(0.064, 0.009, 0.29, 0.0045).translate(0.025, 0.05, 0), wing],
    [rbox(0.076, 0.0095, 0.03, 0.004).translate(0.035, 0.1475, 0), 0xfaf6ee], [rbox(0.042, 0.007, 0.13, 0.0035).translate(-0.108, 0.082, 0), wing],
    [G.slab(new THREE.Shape().moveTo(-0.135, 0.078).lineTo(-0.085, 0.082).quadraticCurveTo(-0.108, 0.135, -0.128, 0.137).quadraticCurveTo(-0.142, 0.135, -0.135, 0.078), 0.006, 0.002), body],
    [ball(0.017, -0.012, 0.113, 0), 0xe8b592], [ball(0.0185, -0.014, 0.119, 0, 1, 0.8, 1), 0x5a3a26], [ball(0.006, 0.004, 0.115, 0.008), 0x2b3a44], [rbox(0.005, 0.022, 0.035, 0.002).translate(0.022, 0.116, 0), 0xbfe0ee]];
  for (const z of [-0.11, 0.11]) for (const x of [0.012, 0.055]) list.push([G.cyl(0.0035, 0.0035, 0.097, x, 0.098, z), 0x6a4a30]);
  for (const z of [-0.046, 0.046]) list.push([tube([[0.05, 0.05, z * 0.5], [0.045, 0.02, z]], 0.004, 4), 0x55585c], [G.torus(0.014, 0.008, Math.PI * 2, 0.045, 0.022, z, 0), 0x26262a], [ball(0.008, 0.045, 0.022, z), 0xd9d4c8]);
  list.push([G.cyl(0.003, 0.003, 0.045, -0.112, 0.045, 0, 0, 0, 0.5), 0x55585c]);
  g.add(still(u, list, name + '-frame', { glow: 0.36, roughness: 0.45 }));
  const prop = still(u, [[rbox(0.006, 0.125, 0.017, 0.003), 0x6a4a30], [ball(0.01, 0.003, 0, 0, 1.4, 1, 1), body]], name + '-prop'); prop.position.set(0.11 * u, 0.075 * u, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.065 * u, 32).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf4efe2, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
  disc.name = name + '-disc'; disc.position.copy(prop.position);
  g.add(prop, disc);
  return { g, prop, disc };
}

// eight sheep as instanced parts (body, head, two pairs of legs), nose to +x
export function flock(u, n) {
  const wool = [[ball(0.032, 0, 0.046, 0, 1.3, 1, 1), 0xf4efe2], [ball(0.01, -0.044, 0.052, 0), 0xf4efe2]];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, x = -0.03 + ((i * 0.7549) % 1) * 0.06; wool.push([ball(0.015, x, 0.046 + Math.sin(a) * 0.022, Math.cos(a) * 0.022, 1, 1, 1, 9), 0xf4efe2]); }
  const head = [[ball(0.017, 0.012, 0, 0, 1.25, 1, 0.95, 12), 0x3a3230], [ball(0.012, 0.004, 0.012, 0, 1, 0.8, 1.1, 9), 0xf4efe2], [ball(0.006, 0.004, 0.004, 0.018, 0.8, 0.6, 1.7, 8), 0x3a3230], [ball(0.006, 0.004, 0.004, -0.018, 0.8, 0.6, 1.7, 8), 0x3a3230]];
  const legs = (dx) => [[G.cyl(0.0055, 0.0045, 0.032, dx, -0.016, 0.014), 0x3a3230], [G.cyl(0.0055, 0.0045, 0.032, -dx, -0.016, -0.014), 0x3a3230]];
  return [wool, head, legs(0.022), legs(-0.022)].map((list, k) => { const s = still(u, list, 'sheep-' + k, { glow: 0.3, roughness: 1 }), m = new THREE.InstancedMesh(s.geometry, s.material, n); m.name = s.name; m.frustumCulled = false; return m; });
}

export function collie(u) {
  const g = new THREE.Group(); g.name = 'dog';
  g.add(still(u, [[ball(0.028, 0, 0.06, 0, 1.5, 0.95, 0.9), 0x24222a], [ball(0.024, 0.03, 0.06, 0, 1, 1, 1), 0xf4efe2], [ball(0.022, 0.052, 0.092, 0), 0x24222a], [ball(0.012, 0.072, 0.086, 0, 1.4, 0.8, 0.9), 0xf4efe2], [ball(0.004, 0.089, 0.088, 0), 0x111114],
    [ball(0.008, 0.044, 0.115, 0.013, 0.7, 1.6, 0.8), 0x24222a], [ball(0.008, 0.044, 0.115, -0.013, 0.7, 1.6, 0.8), 0x24222a], [tube([[-0.038, 0.066, 0], [-0.062, 0.08, 0], [-0.075, 0.105, 0]], 0.008, 12), 0x24222a], [ball(0.008, -0.076, 0.108, 0), 0xf4efe2]], 'dog-body'));
  const legs = [0.03, -0.028].map((x, k) => { const j = new THREE.Group(); j.name = 'dog-legs-' + k; j.position.set(x * u, 0.05 * u, 0); j.add(still(u, [[G.cyl(0.007, 0.0055, 0.05, 0, -0.025, 0.015), 0xf4efe2], [G.cyl(0.007, 0.0055, 0.05, 0, -0.025, -0.015), 0xf4efe2]], 'dog-leg-' + k)); g.add(j); return j; });
  return { g, legs };
}
