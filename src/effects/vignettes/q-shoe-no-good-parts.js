// Props for だめ: the cobbler's bench things, the old boot in its loose parts, the tools and the apron. Unit space (u = 1).
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

const LEATHER = 0x74401e, DARK = 0x3e2210, WORN = 0xa26c3e, SOLE = 0x3a261a, BRASS = 0xd8a94a, STEEL = 0xaab2ba;
const bx = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, 2).translate(x, y, z);
const cyl = (r1, r2, h, x, y, z, seg = 20) => new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y, z);
const sx = (r, h, x, y, z, seg) => cyl(r, r, h, 0, 0, 0, seg).rotateZ(Math.PI / 2).translate(x, y, z);      // lying along x
function shape(pts) { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p))); return s; }
const leather = (s, depth, bevel) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.6, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, -depth / 2);
// a flat sole piece: outline seen from above from x0 to x1, thickness from y0 to y1
function plate(x0, x1, y0, y1, w) {
  const s = new THREE.Shape(), r = Math.min(w, (x1 - x0) / 2);
  s.moveTo(x0 + r, -w); s.lineTo(x1 - r * 0.6, -w); s.quadraticCurveTo(x1, -w, x1, 0); s.quadraticCurveTo(x1, w, x1 - r * 0.6, w); s.lineTo(x0 + r, w);
  s.quadraticCurveTo(x0, w, x0, 0); s.quadraticCurveTo(x0, -w, x0 + r, -w);
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, y0 + 0.003, 0);
}

export function soleParts(u) {
  const list = [[plate(-0.27, 0.255, 0.032, 0.06, 0.1), SOLE], [plate(-0.255, -0.01, 0, 0.032, 0.092), 0x2a1a10]];
  for (let i = 0; i < 16; i++) list.push([ball(0.0055, -0.225 + i * 0.03, 0.047, 0.105, 1.4, 0.7, 0.6), 0xd8b880]);
  for (let i = 0; i < 6; i++) list.push([cyl(0.001, 0.007, 0.03, -0.245 + i * 0.027, 0.072, 0.05 - (i % 2) * 0.008, 8), STEEL]);   // the old nails: teeth in the mouth
  list.push([ball(0.05, -0.17, 0.058, 0.02, 1.5, 0.12, 1.2), 0xa83c34]);                                                          // the tongue of the mouth
  return still(u, list, 'sole', { glow: 0.25, roughness: 0.7 });
}
export const heel = (u) => still(u, [[plate(0.09, 0.25, 0, 0.032, 0.095), 0x2a1a10], [bx(0.155, 0.008, 0.19, 0.17, 0.016, 0, 0.003), 0x6a4a30], ...[0, 1, 2].map((i) => [ball(0.006, 0.12 + i * 0.045, 0.017, 0.097), STEEL])], 'heel', { glow: 0.25 });
// the foot of the boot, in the boot's own frame (y 0 = bench)
export function vamp(u) {
  const s = shape([[-0.245, 0.062], [0.215, 0.062], [0.25, 0.12], [0.235, 0.23], [0.19, 0.265], [0.05, 0.265], [-0.01, 0.215], [-0.09, 0.19], [-0.18, 0.19], [-0.245, 0.155], [-0.265, 0.1], [-0.245, 0.062]]);
  const list = [[leather(s, 0.09, 0.048), LEATHER], [ball(0.075, -0.19, 0.125, 0.045, 1.1, 0.75, 0.8), WORN], [ball(0.06, 0.18, 0.13, 0.052, 0.9, 1.15, 0.8), DARK]];
  // the hole in the toe, with its torn rim
  list.push([ball(0.033, -0.18, 0.13, 0.102, 1.2, 0.9, 0.3), 0x140a06], [new THREE.TorusGeometry(0.035, 0.006, 8, 24).scale(1.2, 0.9, 1).translate(-0.18, 0.13, 0.108), 0xc8955c]);
  for (let i = 0; i < 3; i++) list.push([tube([[-0.07 + i * 0.033, 0.19, 0.082], [-0.04 + i * 0.028, 0.15, 0.1], [-0.05 + i * 0.033, 0.11, 0.092]], 0.0042, 12), DARK]);
  list.push([tube([[0.1, 0.07, 0.092], [0.11, 0.17, 0.098], [0.19, 0.22, 0.088]], 0.0035, 16), 0xd8b880], [tube([[-0.24, 0.085, 0.08], [-0.1, 0.082, 0.098], [0.09, 0.082, 0.096], [0.23, 0.09, 0.075]], 0.004, 32), 0xd8b880]);
  return still(u, list, 'vamp', { glow: 0.24, roughness: 0.6 });
}
// the shaft: origin at its hinge (the ankle)
export function shaft(u) {
  const s = shape([[-0.095, -0.015], [0.1, -0.015], [0.108, 0.08], [0.12, 0.22], [0.08, 0.235], [-0.02, 0.222], [-0.1, 0.245], [-0.09, 0.15], [-0.082, 0.06], [-0.095, -0.015]]);
  const list = [[leather(s, 0.08, 0.045), LEATHER], [tube([[-0.11, 0.245, 0], [-0.05, 0.245, 0.075], [0.05, 0.24, 0.078], [0.128, 0.23, 0], [0.05, 0.242, -0.07], [-0.05, 0.242, -0.07], [-0.11, 0.245, 0]], 0.018, 48), DARK],
    [ball(0.09, 0.008, 0.238, 0, 1.15, 0.12, 0.65), 0x1c0f08]];
  for (let i = 0; i < 4; i++) { const y = 0.035 + i * 0.05; list.push([ball(0.008, -0.07, y, 0.087), BRASS], [ball(0.008, -0.03, y + 0.01, 0.087), BRASS], [tube([[-0.07, y, 0.092], [-0.05, y + 0.03, 0.098], [-0.03, y + 0.01, 0.092]], 0.0045, 10), 0xe0c898], [tube([[-0.07, y + 0.04, 0.092], [-0.05, y + 0.012, 0.1], [-0.03, y + 0.01, 0.092]], 0.0045, 10), 0xe0c898]); }
  list.push([tube([[-0.04, 0.245, 0.085], [-0.09, 0.17, 0.11], [-0.075, 0.09, 0.11]], 0.0045, 16), 0xe0c898], [tube([[0.04, 0.02, 0.087], [0.06, 0.05, 0.09], [0.09, 0.045, 0.086]], 0.004, 10), DARK], [tube([[0.02, 0.055, 0.088], [0.05, 0.085, 0.09], [0.09, 0.09, 0.086]], 0.004, 10), DARK]);
  return still(u, list, 'shaft', { glow: 0.24, roughness: 0.6 });
}
// thread round the toe (four turns) and two broad bands of grey tape
export function thread(u) {
  const turn = (x, a) => [new THREE.TorusGeometry(1, 0.07, 8, 48).scale(0.11, 0.108, 0.11).rotateY(Math.PI / 2 + a).translate(x, 0, 0), 0xf0e2c0];
  return [0, 1].map((i) => still(u, [turn(-0.017, -0.12), turn(0.017, 0.12)], `thread-${i}`, { glow: 0.4 }));
}
export function tape(u) {
  const band = (w) => { const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pts.push([Math.sign(c) * Math.abs(c) ** 0.6, Math.sign(s) * Math.abs(s) ** 0.6]); }
    const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const j = i % 41; p.setXYZ(i, p.getY(i) * w, pts[j][1], pts[j][0]); } g.computeVertexNormals(); return g; };
  return [[0.075, 0.118, 0.113], [0.07, 0.15, 0.117], [0.065, 0.128, 0.098]].map(([w, ry, rz], i) => {
    const m = still(u, [[band(1), 0xa8aeb4]], `tape-${i}`, { glow: 0.3, roughness: 0.35 }); m.material.side = THREE.DoubleSide;
    const g = new THREE.Group(); g.name = `band-${i}`; g.add(m); m.scale.set(w, ry, rz); return g;
  });
}
// held things, origin where the fingers take them
export function hammer(u) {
  return still(u, [[sx(0.016, 0.24, -0.085, 0, 0, 14), 0xc89458], [bx(0.058, 0.11, 0.065, -0.21, -0.008, 0, 0.012), 0x8a929c], [cyl(0.028, 0.028, 0.016, -0.21, -0.07, 0), STEEL], [ball(0.018, 0.035, 0, 0), 0x8a5c30]], 'hammer', { glow: 0.25, roughness: 0.4 });
}
export const nail = (u) => still(u, [[cyl(0.0065, 0.0065, 0.06, 0, -0.012, 0, 8), 0xd0d6dc], [cyl(0.016, 0.016, 0.008, 0, 0.02, 0, 16), 0xe8ecf0]], 'nail', { glow: 0.45, roughness: 0.3 });
export const brush = (u) => still(u, [[cyl(0.012, 0.015, 0.17, 0, 0.02, 0, 12), 0xd8a860], [cyl(0.018, 0.018, 0.03, 0, -0.075, 0), STEEL], [lathe([[0.001, -0.14], [0.016, -0.125], [0.022, -0.09], [0.001, -0.088]], 1, 16), 0xe8b840]], 'brush', { glow: 0.3 });
export const tapeRoll = (u) => still(u, [[new THREE.TorusGeometry(0.052, 0.024, 14, 36), 0xb4bac0], [new THREE.TorusGeometry(0.03, 0.006, 8, 30), 0x9a7448]], 'tape-roll', { glow: 0.3, roughness: 0.35 });
export const spool = (u) => still(u, [[cyl(0.03, 0.03, 0.055, 0, 0, 0), 0xf0e2c0], [cyl(0.042, 0.042, 0.012, 0, 0.033, 0), 0xb07c48], [cyl(0.042, 0.042, 0.012, 0, -0.033, 0), 0xb07c48]], 'spool', { glow: 0.3 });
export const button = (u) => still(u, [[cyl(0.028, 0.028, 0.012, 0, 0, 0, 28).rotateX(Math.PI / 2), BRASS], [new THREE.TorusGeometry(0.022, 0.005, 8, 28).translate(0, 0, 0.007), 0xf4d478], [ball(0.005, -0.007, 0, 0.008), DARK], [ball(0.005, 0.007, 0, 0.008), DARK]], 'button', { glow: 0.45, roughness: 0.3 });

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  g.add(solid(u, mat.wood(u, 0x8a5a32), 'bench-top', bx(1.1, 0.06, 0.42, 0, -0.03, 0, 0.012), bx(1.0, 0.13, 0.03, 0, -0.12, 0.12)));
  return g;
}
// glue pot, loose nails and curls of shaving: one mesh, origin on the bench top under the boot
export function clutter(u, front) {
  const list = [[lathe([[0.001, 0], [0.055, 0], [0.062, 0.02], [0.058, 0.085], [0.064, 0.095], [0.05, 0.095], [0.048, 0.08], [0.001, 0.08]]).translate(-0.4, 0, -0.04), 0x8a3a2a], [ball(0.047, -0.4, 0.082, -0.04, 1, 0.18, 1), 0xe8b840],
    [ball(0.012, -0.342, 0.082, -0.015, 0.8, 2, 0.8), 0xe8b840]];
  for (let i = 0; i < 7; i++) { const x = 0.28 + (i % 4) * 0.035, z = 0.1 + (i % 3) * 0.035, a = i * 1.3; list.push([tube([[x, 0.006, z], [x + 0.05 * Math.cos(a), 0.006, z + 0.03 * Math.sin(a)]], 0.0045, 4), STEEL], [ball(0.009, x, 0.007, z, 1, 0.6, 1), STEEL]); }
  for (const [x, z, a] of [[-0.3, 0.15, 0], [-0.17, 0.17, 2], [0.02, 0.16, 4], [-0.45, 0.11, 1], [0.44, -0.08, 3]]) { const pts = []; for (let i = 0; i <= 28; i++) { const q = i / 28 * Math.PI * 3.6, r = 0.024 * (1 - i / 60); pts.push([x + i * 0.0022 * Math.cos(a) + r * Math.cos(q) * Math.sin(a), 0.024 + r * Math.sin(q), z + r * Math.cos(q) * Math.cos(a)]); } list.push([tube(pts, 0.0055, 40), 0xe8c088]); }
  return still(u, [...list, ...apron().map(([g, c]) => [g.translate(...front), c])], 'clutter-and-apron', { glow: 0.24, roughness: 0.65 });
}
function apron() {
  const c = 0x6a3c22, s = shape([[-0.36, -0.12], [0.36, -0.12], [0.34, 0.06], [0.3, 0.12], [0, 0.135], [-0.3, 0.12], [-0.34, 0.06], [-0.36, -0.12]]);
  const list = [[leather(s, 0.012, 0.01), c], [tube([[-0.32, 0.075, 0.02], [-0.25, 0.103, 0.02], [0, 0.116, 0.02], [0.25, 0.103, 0.02], [0.32, 0.075, 0.02]], 0.0035, 40), 0xd8b880],
    [tube([[-0.16, 0.06, 0.02], [-0.15, -0.09, 0.02], [0.15, -0.09, 0.02], [0.16, 0.06, 0.02]], 0.004, 40), 0xd8b880], [tube([[-0.16, 0.062, 0.02], [0.16, 0.062, 0.02]], 0.006, 4), 0x4a2814]];
  for (const x of [-0.29, 0.29]) list.push([ball(0.017, x, 0.085, 0.022, 1, 1, 0.5), BRASS]);
  return list;
}
export const workLamp = (u) => { const g = still(u, [[lathe([[0.02, 0.1], [0.055, 0.088], [0.14, 0], [0.148, -0.008], [0.128, -0.004]]), 0x7a3a24], [cyl(0.006, 0.006, 0.08, 0, 0.13, 0, 10), 0x222020], [ball(0.038, 0, 0.012, 0), 0xfff0c0]], 'work-lamp', { glow: 0.5, roughness: 0.4 }); g.material.side = THREE.DoubleSide; return g; };
// rolled checked sleeves on a realHand whose cuff is the bare forearm
export function rolledSleeve(h, side, color) {
  const bare = h.group.getObjectByName(`sleeve-${side}`).parent, [sleeve, fore] = bare.children;
  fore.scale.y = 2.4; sleeve.position.y = -0.45;
  sleeve.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>',
      '#include <color_fragment>\nfloat ca = step(.6, fract(atan(vP.z, vP.x) * 1.43)), cy = step(.6, fract(vP.y * 6.)), cl = step(.93, fract(vP.y * 6. + .3));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .04, .08), .38 * (ca + cy)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .75, .4), .55 * cl);');
  };
  sleeve.material.customProgramCacheKey = () => 'checked-sleeve';
  const roll = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.062, 12, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 0.85, emissive: color, emissiveIntensity: 0.15 }));
  roll.name = `roll-${side}`; roll.position.y = -0.55; bare.add(roll);
}
