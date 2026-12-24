// Props of 試合: an old sports hall (timber wall, high windows, plank floor with the white square), two kendo fighters
// (hakama, lacquered do, men with a face grille, ribbon, shinai, two-handed arms), a referee with flags, kneeling spectators.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe, pillow, reach, live, limb, V3 } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const floorY = (z) => 0.02 - z * 0.18;
const INDIGO = 0x243a72, INDIGO2 = 0x1a2a55, BAMBOO = 0xe8c87a, LEATHER = 0xf1e6cc, SKIN = 0xe4b08a, STEEL = 0xc9d0da;
const lac = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12, emissive: color, emissiveIntensity: 0.18, side: THREE.DoubleSide });
const Y = V3(0, 1, 0);

export function hall(u) {
  const g = new THREE.Group(); g.name = 'hall';
  const floor = new THREE.Group(); floor.name = 'floor'; floor.rotation.x = Math.atan(0.18); floor.position.set(0, 0.02 * u, 0); g.add(floor);
  const planks = [];
  for (let i = 0; i < 18; i++) planks.push([rbox(1.2, 0.03, 0.04, 0.003, 1).translate(0.83, -0.017, -0.45 + i * 0.042), [0xb9783c, 0xc58744, 0xab6b33][i % 3]]);
  floor.add(still(u, planks, 'planks', { glow: 0.22, roughness: 0.3 }));
  const line = (x, z, w, d) => rbox(w, 0.004, d, 0.0015).translate(x, 0.0, z);
  floor.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xf6f1e4, emissive: 0xf6f1e4, emissiveIntensity: 0.35, roughness: 0.4 }), 'square',
    line(0.83, -0.27, 1.06, 0.016), line(0.83, 0.23, 1.06, 0.016), line(0.3, -0.02, 0.016, 0.5), line(1.36, -0.02, 0.016, 0.5), line(0.68, -0.02, 0.014, 0.08), line(0.98, -0.02, 0.014, 0.08)));
  const boards = [], trim = [], wood = mat.wood(u, 0x55301c, { light: 0.14 });
  for (let i = 0; i < 14; i++) boards.push(rbox(0.076, 1.02, 0.02, 0.006, 1).translate(0.395 + i * 0.079, 0.57, -0.47));
  for (const y of [0.1, 0.34, 0.76, 1.08]) trim.push(rbox(1.12, 0.035, 0.03, 0.008, 1).translate(0.91, y, -0.455));
  for (const x of [0.37, 0.91, 1.45]) trim.push(rbox(0.045, 1.04, 0.045, 0.01, 1).translate(x, 0.58, -0.445));
  g.add(solid(u, mat.wood(u, 0x8a552f, { along: 'y', light: 0.16 }), 'wall', ...boards), solid(u, wood, 'trim', ...trim));
  const panes = [], bars = [];
  for (const x of [0.52, 0.76, 1.06, 1.30]) {
    panes.push(rbox(0.19, 0.24, 0.006, 0.004, 1).translate(x, 0.92, -0.455));
    bars.push(rbox(0.012, 0.25, 0.012, 0.003, 1).translate(x, 0.92, -0.448), rbox(0.2, 0.012, 0.012, 0.003, 1).translate(x, 0.92, -0.447));
    for (const s of [-1, 1]) bars.push(rbox(0.016, 0.27, 0.016, 0.004, 1).translate(x + s * 0.099, 0.92, -0.447), rbox(0.215, 0.018, 0.02, 0.004, 1).translate(x, 0.92 + s * 0.127, -0.447));
  }
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xf7c679 }), 'windows', ...panes), solid(u, wood, 'frames', ...bars));
  return g;
}

// both arms of a person as one mesh of soft tubes: put(side index, shoulder, hand) in unit space
function arms(u, name, { sleeve, glove, a = 0.115, b = 0.125, r = 0.037 }) {
  const m = live(u, name, { glow: 0.25 }), bare = glove === SKIN;
  const both = [0, 1].map(() => ({ tube: limb(m, [{ from: 0, to: bare ? 0.94 : 0.7, color: sleeve, r0: r, r1: bare ? 0.025 : 0.033 }, { from: bare ? 0.94 : 0.7, to: 1, color: bare ? SKIN : glove, r0: bare ? 0.02 : 0.036, r1: bare ? 0.02 : 0.029 }], { sides: 12, steps: 9 }), hand: m.piece(ball(bare ? 0.025 : 0.033, 0, 0, 0, 1, 1, 1, 14), glove) }));
  const mesh = m.build(), at = new THREE.Matrix4(), ends = [null, null];
  m.writer(() => ends.forEach((e, i) => { if (!e) return; both[i].tube.put(e[0], e[1], e[2]); both[i].hand.put(at.makeTranslation(e[2].x, e[2].y, e[2].z)); }));
  const put = (i, root, target) => { const q = reach(root, target, a, b, V3(i ? 1 : -1, -0.7, -0.2)); ends[i] = [root.clone(), q.mid, q.end]; m.touch(); };
  return { mesh, put };
}

function shinai(u) {
  const g = new THREE.Group(); g.name = 'shinai';
  const c = (r0, r1, y0, y1) => G.cyl(r1, r0, y1 - y0, 0, (y0 + y1) / 2, 0, 0, 0, 0, 10);
  g.add(still(u, [[c(0.0125, 0.0125, -0.02, 0.14), LEATHER], [G.cyl(0.03, 0.03, 0.01, 0, 0.142, 0, 0, 0, 0, 24), 0x6a3b22], [c(0.0115, 0.009, 0.147, 0.43), BAMBOO],
    [c(0.011, 0.01, 0.43, 0.475), LEATHER], [ball(0.01, 0, 0.475, 0), LEATHER], [c(0.0122, 0.0122, 0.33, 0.342), 0x7a3a2a], [G.tube([[0, 0.147, -0.013], [0, 0.45, -0.012]], 0.0018), 0xfff6e0]], 'shinaiwood', { glow: 0.45 }));
  return g;
}

export function fighter(u, { plate, ribbon, name }) {
  const g = new THREE.Group(); g.name = name;
  const pleat = lathe([[0.001, 0.025], [0.13, 0.028], [0.112, 0.12], [0.088, 0.22], [0.068, 0.33], [0.001, 0.335]], 1, 96), p = pleat.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + 0.11 * Math.cos(Math.atan2(x, z) * 14) * Math.max(0, 1 - p.getY(i) / 0.36); p.setXYZ(i, x * k, p.getY(i), z * k * 0.78); }
  pleat.computeVertexNormals();
  const feet = [-1, 1].flatMap((f) => [[pillow(0.045, 0.026, 0.085, 0.7).translate(f * 0.058, 0.013, 0.095 - f * 0.028), SKIN], [G.cyl(0.018, 0.022, 0.05, f * 0.055, 0.04, 0.07 - f * 0.02, 0, 0, 0, 12), SKIN]]);
  g.add(still(u, [[pleat, INDIGO], ...feet], name + 'hakama', { glow: 0.28 }));
  const upper = new THREE.Group(); upper.name = name + 'upper'; upper.position.y = 0.31 * u; g.add(upper);
  const body = new THREE.Group(); body.name = name + 'body'; body.position.y = -0.31 * u; upper.add(body);
  const tare = [];
  for (const [x, a] of [[-0.052, -0.5], [0, 0], [0.052, 0.5]]) tare.push([pillow(0.048, 0.11, 0.016, 0.25).rotateY(a).translate(x, 0.27, 0.066 - Math.abs(x) * 0.3), INDIGO2],
    [pillow(0.038, 0.007, 0.019, 0.4).rotateY(a).translate(x, 0.243, 0.067 - Math.abs(x) * 0.3), 0x8a93b8]);
  const cloth = [[lathe([[0.001, 0.31], [0.066, 0.315], [0.074, 0.42], [0.092, 0.49], [0.04, 0.525], [0.001, 0.53]], 0.75), INDIGO], [G.torus(0.069, 0.012, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).scale(1, 1, 0.78).translate(0, 0.325, 0), INDIGO2], ...tare];
  const doGeo = new THREE.CylinderGeometry(0.093, 0.076, 0.125, 40, 1, true, -1.9, 3.8).scale(1, 1, 0.84).translate(0, 0.4, 0);
  body.add(solid(u, lac(plate), name + 'do', doGeo));
  const rim = (r, y) => tube([...Array(15)].map((_, i) => { const t = -1.9 + i * 3.8 / 14; return [Math.sin(t) * r, y, Math.cos(t) * r * 0.84]; }), 0.006, 40);
  cloth.push([rim(0.094, 0.463), LEATHER], [rim(0.078, 0.338), LEATHER], [pillow(0.12, 0.05, 0.03, 0.35).translate(0, 0.482, 0.062), INDIGO2],
    [tube([[-0.06, 0.465, 0.072], [-0.055, 0.51, 0.05], [-0.045, 0.52, -0.03]], 0.005), LEATHER], [tube([[0.06, 0.465, 0.072], [0.055, 0.51, 0.05], [0.045, 0.52, -0.03]], 0.005), LEATHER]);
  // the men: padded dome, face grille, shoulder flaps, throat guard
  const men = [[ball(0.08, 0, 0.6, 0, 1, 1.06, 1.02), INDIGO2], [lathe([[0.062, 0.575], [0.09, 0.53], [0.118, 0.497], [0.11, 0.49], [0.07, 0.522]], 0.8), INDIGO],
    [ball(0.056, 0, 0.595, 0.043, 0.92, 1.12, 0.8), 0x07070c], [pillow(0.06, 0.035, 0.022, 0.5).translate(0, 0.525, 0.077), plate === 0x14141a ? 0x2a2a34 : plate]];
  for (let i = -2; i <= 2; i++) men.push([tube([[i * 0.011, 0.678, -0.05], [i * 0.017, 0.685, 0], [i * 0.012, 0.664, 0.052]], 0.0028), 0x8a93b8]);
  for (let i = 0; i < 6; i++) { const y = 0.548 + i * 0.019, w = 0.052 - Math.abs(i - 2.5) * 0.004; men.push([tube([[-w - 0.008, y, 0.052], [-w * 0.6, y, 0.09], [0, y, 0.101], [w * 0.6, y, 0.09], [w + 0.008, y, 0.052]], i === 3 ? 0.0052 : 0.0033), STEEL]); }
  men.push([tube([[0, 0.667, 0.058], [0, 0.63, 0.101], [0, 0.57, 0.106], [0, 0.535, 0.088]], 0.0055), STEEL]);
  for (const s of [-1, 1]) men.push([tube([[0, 0.67, 0.056], [s * 0.046, 0.648, 0.06], [s * 0.06, 0.59, 0.058], [s * 0.04, 0.537, 0.066], [0, 0.53, 0.082]], 0.008), LEATHER]);
  body.add(still(u, [...cloth, ...men], name + 'torso', { glow: 0.3, roughness: 0.6 }));
  const tails = new THREE.Group(); tails.name = name + 'tails'; tails.position.set(0, 0.15 * u, -0.078 * u); upper.add(tails);
  tails.add(still(u, [-1, 1].flatMap((s) => [[tube([[s * 0.012, 0, 0], [s * 0.032, -0.04, -0.035], [s * 0.047, -0.12, -0.055], [s * 0.052, -0.2, -0.06]], 0.011), ribbon], [pillow(0.032, 0.09, 0.012, 0.4).translate(s * 0.052, -0.205, -0.06), ribbon], [ball(0.022, s * 0.006, 0, -0.008), ribbon]]), name + 'ribbon', { glow: 0.7 }));
  const sword = shinai(u); upper.add(sword);
  const hands = arms(u, name + 'arms', { sleeve: INDIGO, glove: INDIGO2 }); upper.add(hands.mesh);
  // base: the end of the grip; dir: where the blade points; both in the fighter's own unit space
  const hold = (base, dir) => {
    const d = dir.clone().normalize(), o = V3(0, -0.31, 0), b = base.clone().add(o);
    sword.position.copy(b).multiplyScalar(u); sword.quaternion.setFromUnitVectors(Y, d);
    hands.put(0, V3(-0.08, 0.485, 0).add(o), b.clone().addScaledVector(d, 0.11));                  // right hand by the guard
    hands.put(1, V3(0.08, 0.485, 0).add(o), b.clone().addScaledVector(d, 0.01));
  };
  return { group: g, upper, tails, hold };
}

// the referee: dark jacket, grey trousers, a red flag in his right hand and a white one in his left
export function referee(u) {
  const g = new THREE.Group(); g.name = 'referee';
  const legs = [-1, 1].flatMap((s) => [[G.cyl(0.042, 0.034, 0.32, s * 0.044, 0.18, 0, 0, 0, 0, 20), 0x8d9096], [pillow(0.05, 0.028, 0.09, 0.6).translate(s * 0.047, 0.014, 0.02), 0xf2eee4]]);
  g.add(still(u, [...legs, [lathe([[0.001, 0.31], [0.075, 0.32], [0.07, 0.4], [0.095, 0.53], [0.045, 0.565], [0.001, 0.57]], 0.68), 0x2a2c3a],
    [G.tube([[-0.035, 0.56, 0.055], [0, 0.47, 0.066], [0.035, 0.56, 0.055]], 0.012), 0xf4f2ea], [pillow(0.022, 0.085, 0.01, 0.4).translate(0, 0.45, 0.07), 0x6a2430],
    [G.cyl(0.027, 0.029, 0.05, 0, 0.58, 0, 0, 0, 0, 16), SKIN], [ball(0.072, 0, 0.655, 0, 0.94, 1.05, 0.95), SKIN],
    [G.dome(0.076, 0.07, 0, 0.668, -0.008), 0x231a16], [ball(0.066, 0, 0.66, -0.022), 0x231a16],
    [ball(0.008, -0.026, 0.658, 0.067), 0x1c1410], [ball(0.008, 0.026, 0.658, 0.067), 0x1c1410], [ball(0.012, -0.07, 0.65, 0), SKIN], [ball(0.012, 0.07, 0.65, 0), SKIN], [ball(0.011, 0, 0.638, 0.07), 0xd89a76],
    [tube([[-0.018, 0.614, 0.064], [0, 0.611, 0.068], [0.018, 0.614, 0.064]], 0.0035), 0x8a4a3a]], 'refbody', { glow: 0.3 }));
  const hands = arms(u, 'refarms', { sleeve: 0x2a2c3a, glove: SKIN, a: 0.13, b: 0.13 }); g.add(hands.mesh);
  const flags = [[0xe8262c, -1], [0xfbfaf4, 1]].map(([c, s]) => {
    const f = new THREE.Group(); f.name = 'flag' + s;
    const cloth = new THREE.PlaneGeometry(0.17, 0.125, 16, 6), p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.085; p.setXYZ(i, s * x, p.getY(i) + 0.235, Math.sin(x * 38) * 0.012 * x / 0.17); }
    cloth.computeVertexNormals();
    const sheet = solid(u, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.85, side: THREE.DoubleSide }), 'flagcloth' + s, cloth);
    f.add(sheet, still(u, [[G.cyl(0.007, 0.007, 0.34, 0, 0.13, 0, 0, 0, 0, 10), 0xd9b47a], [ball(0.012, 0, 0.302, 0), 0xd9b47a]], 'flagstick' + s));
    g.add(f); return f;
  });
  // put(k, hand, dir): side k (0 red, 1 white), the hand's place and the stick's direction
  const put = (k, hand, dir) => { const s = k ? 1 : -1; hands.put(k, V3(s * 0.085, 0.53, 0), hand); flags[k].position.copy(hand).multiplyScalar(u); flags[k].quaternion.setFromUnitVectors(Y, dir.clone().normalize()); };
  return { group: g, put };
}

// a row kneeling in seiza along the back wall: one mesh
export function watchers(u, xs, z) {
  const tops = [0x6a7f9e, 0xd9cdb4, 0x9a5a52, 0x5f7a5c, 0xc9a25a, 0x7a6a94], hair = [0x1f1714, 0x4a2c1c, 0x1f1714, 0x8a8a8a, 0x231a16, 0x1f1714];
  const list = [];
  xs.forEach((x, i) => {
    const y = floorY(z), part = (geo, c) => list.push([geo.translate(x, y, z), c]);
    part(rbox(0.13, 0.06, 0.13, 0.028, 2).translate(0, 0.03, 0.02), 0x33354a);
    part(lathe([[0.001, 0.04], [0.058, 0.05], [0.052, 0.12], [0.064, 0.18], [0.025, 0.215], [0.001, 0.218]], 0.7, 16), tops[i % 6]);
    part(ball(0.05, 0, 0.262, 0, 0.95, 1.04, 0.95, 14), SKIN);
    part(new THREE.SphereGeometry(0.055, 16, 6, 0, Math.PI * 2, 0, 1.45).translate(0, 0.268, -0.004), hair[i % 6]); part(ball(0.047, 0, 0.268, -0.017, 1, 1, 1, 10), hair[i % 6]);
    if (i % 2) part(ball(0.024, 0, 0.318, -0.02, 1, 1, 1, 8), hair[i % 6]);
    for (const s of [-1, 1]) { part(ball(0.0055, s * 0.018, 0.263, 0.047, 1, 1, 1, 6), 0x1c1410); part(tube([[s * 0.056, 0.185, 0], [s * 0.065, 0.11, 0.03], [s * 0.028, 0.12, 0.072]], 0.017, 10), tops[i % 6]); }
  });
  return still(u, list, 'watchers', { glow: 0.28 });
}
