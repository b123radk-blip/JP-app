// Props of 送る: a model world on a long table (cottage, sea, town house, red van, boat, toy crane, hand cart) and the parcel.
// Everything is built in unit space with the table top at y = 0.
import * as THREE from 'three';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r).translate(x, y, z);
const cyl = (r, h, x, y, z, seg = 20) => new THREE.CylinderGeometry(r, r, h, seg).translate(x, y, z);
const wheel = (r, x, y, z) => new THREE.CylinderGeometry(r, r, 0.016, 24).rotateX(Math.PI / 2).translate(x, y, z);
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; g.add(...kids); return g; };

export const PW = 0.17, PH = 0.125, PD = 0.12;
// the parcel: brown paper, red string both ways, a bow on top. Origin: middle of its underside.
export function parcel(u) {
  const paper = solid(u, mat.cloth(u, 0xb98a55, { light: 0.22 }), 'paper', box(PW, PH, PD, 0, PH / 2, 0, 0.014));
  const red = 0xd8261e, a = PW / 2 + 0.002, b = PD / 2 + 0.002, t = PH + 0.002, s = 0.0042;
  const loop = (pts) => tube(pts, s, 64, true);
  const string = still(u, [
    [loop([[0, t, b], [0, PH / 2, b], [0, 0, b], [0, -0.002, 0], [0, 0, -b], [0, PH / 2, -b], [0, t, -b], [0, t + 0.001, 0]]), red],
    [loop([[a, t, 0], [a, PH / 2, 0], [a, 0, 0], [0, -0.002, 0], [-a, 0, 0], [-a, PH / 2, 0], [-a, t, 0], [0, t + 0.002, 0]]), red],
  ], 'string', { glow: 0.35 });
  const petal = (d) => tube([[0, 0, 0], [d * 0.025, 0.028, 0.004], [d * 0.055, 0.022, 0], [d * 0.04, 0.003, -0.004], [0, 0, 0]], s, 40);
  const bow = still(u, [[petal(1), red], [petal(-1), red], [ball(0.009, 0, 0.002, 0), red]], 'bow', { glow: 0.35 });
  bow.position.y = t * u; bow.rotation.x = 0.35;
  const tails = still(u, [[tube([[0, 0.004, 0], [0.025, 0.004, 0.03], [0.04, 0.002, 0.058], [0.046, -0.03, 0.064]], s), red], [tube([[0, 0.004, 0], [-0.02, 0.004, 0.035], [-0.035, 0.002, 0.058], [-0.036, -0.022, 0.064]], s), red]], 'tails', { glow: 0.35 });
  tails.position.y = t * u;
  const g = group('parcel', paper, string, bow, tails);
  return { group: g, bow, tails };
}

export const SEA = [-0.13, 0.27];
export function land(u) {
  const g = group('land');
  g.add(solid(u, mat.wood(u, 0x6e4224, { along: 'x', gloss: 0.6 }), 'table', box(1.38, 0.07, 0.6, 0, -0.047, -0.02, 0.012), box(0.07, 0.4, 0.07, -0.6, -0.27, -0.2), box(0.07, 0.4, 0.07, 0.6, -0.27, -0.2)));
  const L0 = SEA[0] + 0.66, R0 = 0.66 - SEA[1];
  g.add(solid(u, mat.cloth(u, 0x6f8a3e, { light: 0.2 }), 'grass', box(L0, 0.036, 0.54, -0.66 + L0 / 2, 0, -0.02, 0.008), box(R0, 0.036, 0.54, 0.66 - R0 / 2, 0, -0.02, 0.008)));
  // road and quays
  g.add(solid(u, mat.stone(u, 0xa89c8a, { light: 0.2 }), 'road', box(0.46, 0.008, 0.14, -0.32, 0.019, 0.09, 0.003), box(0.34, 0.008, 0.15, 0.43, 0.019, 0.085, 0.003),
    box(0.035, 0.044, 0.54, SEA[0] - 0.012, 0.002, -0.02), box(0.035, 0.044, 0.54, SEA[1] + 0.012, 0.002, -0.02)));
  // the sea: glossy resin that swells a little
  const U = { ph: { value: 0 } }, sw = SEA[1] - SEA[0] - 0.012;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(sw * u, 0.54 * u, 24, 36).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x1579a0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, emissive: 0x0a4a66, emissiveIntensity: 0.55 }));
  sea.material.onBeforeCompile = (s) => {
    s.uniforms.ph = U.ph; s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ph, uU; varying float vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec2 p = position.xz * uU; float w = sin(p.x * 70. + p.y * 30. + ph * 6.2832 * 3.) + sin(p.y * 90. - p.x * 25. - ph * 6.2832 * 4.); vW = w; transformed.y += w * .0022 / uU; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vW;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb += smoothstep(1.2, 2., vW) * .3;');
  };
  sea.name = 'sea'; sea.position.set((SEA[0] + SEA[1]) / 2 * u, 0.006 * u, -0.02 * u); g.add(sea);
  // trees and bushes
  const bits = [];
  [[-0.24, -0.2, 1], [-0.15, -0.12, 0.7], [0.62, -0.2, 0.9]].forEach(([x, z, k]) => bits.push([cyl(0.008, 0.06 * k, x, 0.045 * k, z, 10), 0x6a4226], [ball(0.042 * k, x, 0.11 * k, z), 0x3f7a38], [ball(0.03 * k, x + 0.022 * k, 0.085 * k, z + 0.012), 0x4d8c40]));
  [-0.63, -0.6, -0.37].forEach((x, i) => bits.push([ball(0.022, x, 0.03, -0.04 - (i % 2) * 0.03, 1.2, 0.9, 1), 0x4d8c40]));
  g.add(still(u, bits, 'trees', { glow: 0.22 }));
  return { group: g, sea: U };
}

function windowBits(list, x, y, z, w, h, frame = 0xf2ece0) {
  list.push([box(w + 0.014, h + 0.014, 0.008, x, y, z), frame], [box(w, h, 0.008, x, y, z + 0.003, 0.002), 0xffd27a], [box(0.005, h, 0.006, x, y, z + 0.008, 0.002), frame], [box(w, 0.005, 0.006, x, y, z + 0.008, 0.002), frame], [box(w + 0.024, 0.008, 0.016, x, y - h / 2 - 0.01, z + 0.004, 0.002), frame]);
}
// a small cottage with a green door; origin on the ground at the middle of its front
export function cottage(u) {
  const roof = new THREE.Shape(); roof.moveTo(-0.15, 0); roof.lineTo(0, 0.1); roof.lineTo(0.15, 0); roof.closePath();
  const list = [[box(0.24, 0.17, 0.14, 0, 0.1, -0.07), 0xeee3c8], [new THREE.ExtrudeGeometry(roof, { depth: 0.16, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }).translate(0, 0.182, -0.15), 0x8a3a2a],
    [box(0.035, 0.09, 0.035, 0.065, 0.25, -0.09), 0x9a5240], [box(0.045, 0.014, 0.045, 0.065, 0.298, -0.09), 0x6a3a30],
    [box(0.07, 0.11, 0.008, -0.045, 0.072, 0.001), 0x2f8a52], [box(0.086, 0.012, 0.012, -0.045, 0.132, 0.001), 0xf2ece0], [ball(0.006, -0.02, 0.07, 0.008), 0xe8c060], [box(0.09, 0.012, 0.035, -0.045, 0.022, 0.012), 0x9a9086]];
  windowBits(list, 0.062, 0.1, 0.001, 0.052, 0.052);
  const g = still(u, list, 'cottage', { glow: 0.3 }); return g;
}
export const DOOR = { w: 0.14, h: 0.185, y: 0.022 };
// a tall town house with a yellow door (hinged on its right edge)
export function townHouse(u) {
  const list = [[box(0.25, 0.46, 0.18, 0, 0.245, -0.092), 0x5d6f8e], [box(0.28, 0.022, 0.2, 0, 0.486, -0.09), 0xe8e0d0], [box(0.23, 0.05, 0.17, 0, 0.518, -0.095), 0x3a3a48], [box(0.035, 0.07, 0.035, -0.07, 0.56, -0.11), 0x8a4a3a],
    [box(0.265, 0.012, 0.19, 0, 0.245, -0.09), 0xe8e0d0], [box(0.019, DOOR.h + 0.02, 0.016, -DOOR.w / 2 - 0.009, DOOR.y + DOOR.h / 2, 0), 0xf2ece0], [box(0.019, DOOR.h + 0.02, 0.016, DOOR.w / 2 + 0.009, DOOR.y + DOOR.h / 2, 0), 0xf2ece0], [box(DOOR.w + 0.05, 0.022, 0.028, 0, DOOR.y + DOOR.h + 0.011, 0.003), 0xf2ece0],
    [box(DOOR.w, DOOR.h, 0.004, 0, DOOR.y + DOOR.h / 2, -0.001, 0.001), 0x1a120e]];
  for (const y of [0.315, 0.425]) for (const x of [-0.062, 0.062]) windowBits(list, x, y, 0, 0.05, 0.064);
  const house = still(u, list, 'house', { glow: 0.3 });
  const door = still(u, [[box(DOOR.w, DOOR.h, 0.012, -DOOR.w / 2, DOOR.h / 2, 0), 0xf5c018], [box(DOOR.w * 0.7, 0.06, 0.006, -DOOR.w / 2, 0.047, 0.007), 0xe0a80c], [box(DOOR.w * 0.7, 0.06, 0.006, -DOOR.w / 2, 0.132, 0.007), 0xe0a80c], [ball(0.008, -DOOR.w + 0.022, 0.09, 0.013), 0x6a5030]], 'door', { glow: 0.45 });
  door.position.set(DOOR.w / 2 * u, DOOR.y * u, 0.008 * u);
  return { group: group('townhouse', house, door), door };
}
// a tiny red van with a flat bed behind the cab, facing +x. Bed top at y = BED.
export const BED = 0.06;
export function van(u) {
  const red = 0xc8231c, list = [[box(0.15, 0.022, 0.085, -0.01, 0.038, 0), red], [box(0.1, 0.012, 0.09, -0.035, BED - 0.006, 0), 0x9a1a16], [box(0.06, 0.08, 0.085, 0.07, 0.072, 0, 0.022), red], [box(0.028, 0.03, 0.09, 0.081, 0.085, 0, 0.008), 0xbfe0ee],
    [box(0.01, 0.012, 0.02, 0.1, 0.05, 0.026), 0xfff0b0], [box(0.014, 0.014, 0.09, 0.098, 0.033, 0), 0xd8d8d8]];
  for (const x of [-0.055, 0.06]) for (const z of [-0.043, 0.043]) list.push([wheel(0.024, x, 0.026, z), 0x1c1c20], [wheel(0.01, x, 0.026, z * 1.08), 0xd8d8d8]);
  return still(u, list, 'van', { glow: 0.32, roughness: 0.35 });
}
// a small boat; origin at the waterline, deck top at y = DECK
export const DECK = 0.03;
export function boat(u) {
  const hull = new THREE.Shape(); hull.moveTo(-0.085, -0.052); hull.lineTo(0.045, -0.052); hull.quadraticCurveTo(0.12, -0.03, 0.13, 0); hull.quadraticCurveTo(0.12, 0.03, 0.045, 0.052); hull.lineTo(-0.085, 0.052); hull.quadraticCurveTo(-0.1, 0, -0.085, -0.052);
  const flat = (d, y, k = 1) => new THREE.ExtrudeGeometry(hull, { depth: d, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3, curveSegments: 20 }).rotateX(-Math.PI / 2).scale(k, 1, k).translate(0, y, 0);
  const g = still(u, [[flat(0.044, -0.022), 0xf4efe4], [flat(0.006, 0.02, 1.05), 0xd8261e], [box(0.14, 0.006, 0.08, -0.015, DECK - 0.003, 0, 0.002), 0xc89858], [cyl(0.004, 0.1, -0.082, 0.06, -0.02, 10), 0x6a4226], [box(0.035, 0.022, 0.003, -0.064, 0.098, -0.02, 0.001), 0xe8b820]], 'boat', { glow: 0.3, roughness: 0.4 });
  g.scale.set(1.25, 1, 1.2); return g;
}
// a toy crane: tower fixed, jib turns about the tower (its end at x = REACH), cable hangs from the end
export const REACH = 0.21, JIB = 0.43;
export function crane(u) {
  const y = 0xe8a818, list = [[box(0.09, 0.03, 0.09, 0, 0.033, 0), 0x4a4a52]];
  for (const x of [-0.022, 0.022]) for (const z of [-0.022, 0.022]) list.push([cyl(0.0055, JIB - 0.04, x, JIB / 2 + 0.02, z, 10), y]);
  for (let i = 0; i < 7; i++) { const a = 0.06 + i * 0.052; list.push([tube([[-0.022, a, 0.022], [0.022, a + 0.052, 0.022]], 0.0035, 4), y], [tube([[0.022, a, -0.022], [0.022, a + 0.052, 0.022]], 0.0035, 4), y]); }
  const tower = still(u, list, 'tower', { glow: 0.3, roughness: 0.4 });
  const jib = group('jib', still(u, [[box(REACH + 0.11, 0.024, 0.026, REACH / 2 - 0.045, 0, 0), y], [box(0.055, 0.045, 0.045, -0.09, -0.015, 0), 0x4a4a52], [box(0.06, 0.06, 0.055, 0, 0.038, 0, 0.014), 0xc8231c], [wheel(0.018, REACH, -0.006, 0.016), 0x3a3a40], [tube([[-0.09, 0.012, 0], [0, 0.085, 0], [REACH, 0.012, 0]], 0.0028, 24), 0x3a3a40]], 'arm', { glow: 0.3 }));
  jib.position.y = JIB * u;
  const cable = still(u, [[cyl(0.0028, 1, 0, -0.5, 0, 8), 0x2a2a30]], 'cable'); cable.position.x = REACH * u; jib.add(cable);
  const hook = still(u, [[new THREE.TorusGeometry(0.014, 0.0045, 10, 20, Math.PI * 1.5), 0x3a3a40], [ball(0.012, 0, 0.018, 0), 0xe8a818]], 'hook'); jib.add(hook);
  return { group: group('crane', tower, jib), jib, cable, hook };
}
// a flat hand cart; bed top at y = BED
export function cart(u) {
  const list = [[box(0.16, 0.014, 0.1, 0, BED - 0.007, 0), 0x9a6a38], [tube([[-0.075, BED - 0.005, 0.035], [-0.14, BED + 0.035, 0.035], [-0.14, BED + 0.035, -0.035], [-0.075, BED - 0.005, -0.035]], 0.006, 30), 0x6a4226]];
  for (const z of [-0.058, 0.058]) list.push([wheel(0.033, 0.01, 0.035, z), 0x3a2a20], [wheel(0.012, 0.01, 0.035, z * 1.08), 0xc89858]);
  return still(u, list, 'cart', { glow: 0.3 });
}
