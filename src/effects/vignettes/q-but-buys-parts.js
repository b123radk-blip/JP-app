// Props of でも: the red patent boots, the shop front with its window and door, the purse, the moth, the price tag.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

// one boot: sole on y = 0 under the ankle, toe to +z
export function boot(u, red, gold, dark) {
  const g = new THREE.Group(); g.name = 'boot';
  const foot = new THREE.SphereGeometry(0.056, 32, 20).scale(0.98, 0.78, 1.55).translate(0, 0.052, 0.028), p = foot.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), f = Math.max(0, (z - 0.04) / 0.075); p.setX(i, p.getX(i) * (1 - 0.45 * f * f)); if (p.getY(i) < 0.022 + 0.026 * Math.max(0, Math.min(1, -z / 0.04))) p.setY(i, 0.022 + 0.026 * Math.max(0, Math.min(1, -z / 0.04))); else p.setY(i, p.getY(i) - 0.012 * f); }
  foot.computeVertexNormals();
  g.add(solid(u, red, 'patent', foot, lathe([[0.001, 0.05], [0.049, 0.055], [0.04, 0.095], [0.051, 0.155], [0.047, 0.2], [0.056, 0.265], [0.058, 0.278], [0.05, 0.282], [0.046, 0.24]], 1, 32),
    new THREE.CylinderGeometry(0.022, 0.012, 0.052, 16).translate(0, 0.026, -0.04)));
  g.add(solid(u, gold, 'buckle', new THREE.TorusGeometry(0.0425, 0.0055, 8, 32).rotateX(Math.PI / 2).translate(0, 0.092, 0), new THREE.TorusGeometry(0.056, 0.004, 8, 32).rotateX(Math.PI / 2).translate(0, 0.266, 0),
    new THREE.TorusGeometry(0.017, 0.0052, 8, 4).rotateZ(Math.PI / 4).translate(0, 0.093, 0.048)));
  g.add(solid(u, dark, 'sole', new THREE.CylinderGeometry(0.038, 0.038, 0.012, 24).scale(1, 1, 1.45).translate(0, 0.02, 0.048), new THREE.CylinderGeometry(0.015, 0.015, 0.008, 12).translate(0, 0.004, -0.04)));
  return g;
}

export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  const wood = mat.wood(u, 0x1f4a3c, { along: 'y' }), bar = (w, h, x, y, d = 0.07, z = -0.06) => rbox(w, h, d, 0.012).translate(x, y, z);
  g.add(solid(u, wood, 'facade', bar(0.07, 1.1, 0.165, 0.55), bar(0.075, 1.1, 0.745, 0.55), bar(0.075, 1.1, 1.15, 0.55),
    bar(0.6, 0.2, 0.455, 0.1), bar(1.08, 0.12, 0.66, 1.1, 0.1, -0.05), bar(0.34, 0.04, 0.95, 1.025),
    bar(0.45, 0.1, 0.455, 0.1, 0.02, -0.022)));
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8ae52, roughness: 0.3, metalness: 0.5, emissive: 0x6a4a14, emissiveIntensity: 0.6 });
  g.add(solid(u, gold, 'trim', bar(0.54, 0.012, 0.455, 0.208, 0.02, -0.02), bar(0.54, 0.012, 0.455, 1.033, 0.02, -0.02), bar(1.1, 0.014, 0.66, 1.045, 0.02, 0.005)));
  // inside the window and the doorway
  const folds = [[new THREE.PlaneGeometry(0.52, 0.85).translate(0.455, 0.62, -0.27), 0x6a2438]]; for (let i = 0; i < 8; i++) folds.push([new THREE.CylinderGeometry(0.022, 0.03, 0.85, 10).scale(1, 1, 0.5).translate(0.215 + i * 0.069, 0.62, -0.262), 0x7a2a40]);
  g.add(still(u, folds, 'curtain', { glow: 0.38 }));
  g.add(still(u, [[new THREE.PlaneGeometry(0.34, 1.01).translate(0.948, 0.505, -0.27), 0xf0b463]], 'hall', { glow: 0.75 }));
  // pedestal and cushion
  const s = [[lathe([[0.001, 0], [0.19, 0], [0.19, 0.03], [0.14, 0.05], [0.13, 0.2], [0.17, 0.215], [0.001, 0.22]], 0.62, 36).translate(0.43, 0.14, -0.15), 0x2a1c22], [ball(0.19, 0.43, 0.385, -0.15, 1.12, 0.26, 0.62, 36), 0x2b3f9a],
    [new THREE.TorusGeometry(0.19, 0.007, 8, 48).rotateX(Math.PI / 2).scale(1.13, 1, 0.63).translate(0.43, 0.385, -0.15), 0xe3bb55]];
  for (const k of [-1, 1]) s.push([ball(0.02, 0.43 + k * 0.215, 0.382, -0.11, 1, 1, 1), 0xe3bb55], [tube([[0.43 + k * 0.215, 0.375, -0.1], [0.43 + k * 0.226, 0.32, -0.085]], 0.009, 6), 0xe3bb55]);
  g.add(still(u, s, 'cushion', { glow: 0.35 }));
  // the door, hinged at its right
  const door = new THREE.Group(); door.name = 'door'; door.position.set(1.11 * u, 0, -0.07 * u);
  door.add(solid(u, wood, 'leaf', rbox(0.33, 0.09, 0.035, 0.01).translate(-0.165, 0.045, 0), rbox(0.33, 0.07, 0.035, 0.01).translate(-0.165, 0.975, 0), rbox(0.33, 0.3, 0.035, 0.01).translate(-0.165, 0.23, 0),
    rbox(0.055, 1.01, 0.035, 0.01).translate(-0.028, 0.505, 0), rbox(0.055, 1.01, 0.035, 0.01).translate(-0.302, 0.505, 0)),
  solid(u, gold, 'handle', ball(0.017, -0.29, 0.44, 0.04), tube([[-0.29, 0.44, 0.015], [-0.29, 0.44, 0.035]], 0.007, 4)));
  const glassM = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffc070, emissiveIntensity: 0.5, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });
  door.add(solid(u, glassM, 'doorglass', new THREE.PlaneGeometry(0.23, 0.57).translate(-0.165, 0.66, 0)));
  g.add(door);
  // window glass: nearly clear, with two slanting reflections
  const pane = (op, ...geos) => solid(u, new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: op, depthWrite: false }), 'glass', ...geos);
  g.add(pane(0.05, new THREE.PlaneGeometry(0.52, 0.82).translate(0.455, 0.62, -0.02)),
    pane(0.1, new THREE.PlaneGeometry(0.045, 0.66).rotateZ(-0.5).translate(0.34, 0.66, -0.018), new THREE.PlaneGeometry(0.016, 0.6).rotateZ(-0.5).translate(0.41, 0.66, -0.018)));
  return { group: g, door };
}

export function priceTag(u) {
  const g = new THREE.Group(); g.name = 'tag';
  const s = new THREE.Shape(); s.moveTo(-0.045, -0.13); s.lineTo(0.045, -0.13); s.lineTo(0.045, -0.06); s.lineTo(0, -0.028); s.lineTo(-0.045, -0.06); s.closePath();
  g.add(still(u, [[G.slab(s, 0.006, 0.003), 0xfff6e0], [new THREE.TorusGeometry(0.008, 0.0028, 6, 16).translate(0, -0.052, 0.008), 0xc99a3c], [tube([[0, -0.052, 0.008], [0.004, 0, 0]], 0.0025, 6), 0xc99a3c]], 'tagm', { glow: 0.45 }));
  return g;
}
// a leather coin purse with a clasp; its lining pocket hangs out when it is empty
export function purse(u) {
  const g = new THREE.Group(); g.name = 'purse';
  g.add(still(u, [[ball(0.055, 0, -0.012, 0, 1.15, 0.85, 0.62, 28), 0x7a4a24]], 'bag', { glow: 0.35 }));
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.y = 0.025 * u; g.add(lid);
  lid.add(still(u, [[tube([[-0.05, 0, 0.022], [-0.03, 0.028, 0.02], [0.03, 0.028, 0.02], [0.05, 0, 0.022]], 0.008, 20), 0xd8ae52], [ball(0.012, 0, 0.04, 0.02), 0xd8ae52]], 'clasp', { glow: 0.5 }));
  const inside = still(u, [[ball(0.045, 0, 0.022, 0.008, 1.1, 0.25, 0.7), 0x1a0e08]], 'mouth'); g.add(inside);
  const lining = still(u, [[ball(0.046, 0.082, -0.055, 0.02, 0.75, 1.55, 0.3, 20), 0xf4efe4], [tube([[0.03, 0.02, 0.01], [0.068, 0.012, 0.01], [0.074, -0.03, 0.01]], 0.014, 10), 0xf4efe4]], 'lining', { glow: 0.4 }); g.add(lining);
  return { group: g, lid, lining };
}
export function moth(u) {
  const g = new THREE.Group(); g.name = 'moth';
  g.add(still(u, [[ball(0.011, 0, 0, 0, 0.8, 2, 0.8), 0x8a7a66], [tube([[0, 0.02, 0], [0.018, 0.045, 0]], 0.0022, 6), 0x6a5a48], [tube([[0, 0.02, 0], [-0.018, 0.045, 0]], 0.0022, 6), 0x6a5a48]], 'mothbody', { glow: 0.5 }));
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.name = 'wing' + s; w.add(still(u, [[ball(0.033, s * 0.036, 0.008, 0, 1.15, 0.75, 0.12), 0xe2d6bc], [ball(0.022, s * 0.028, -0.022, 0, 1, 0.85, 0.12), 0xcdbf9f], [ball(0.008, s * 0.05, 0.012, 0.005, 1, 1, 0.4), 0x8a7a66]], 'wingm' + s, { glow: 0.55 })); g.add(w); return w; });
  return { group: g, wings };
}
