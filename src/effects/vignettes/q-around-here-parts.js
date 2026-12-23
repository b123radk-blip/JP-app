// Props of q-around-here: the town model (board, streets, houses, trees, church, bank, windows), pale until the warm
// light of "around here" reaches it, and what the man carries. Town geometry is in board units: x across, z to the front.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const BANK = [0.355, -0.035];
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, 1).translate(x, y, z);
const gable = (w, h, d, x, y, z) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d - 0.008, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).translate(x, y, z - d / 2 + 0.004);
};
const cyl = (r0, r1, h, x, y, z, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);

// the material of the town: its colours show only inside the soft warm patch, the rest is pale evening blue
function townMaterial(uni, lamp) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'varying vec3 vTown;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTown = position;');
    sh.fragmentShader = 'uniform float uR; uniform float uA; uniform float uK; varying vec3 vTown;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ang = atan(vTown.z, vTown.x);
        float d = length(vec2(vTown.x / 0.43, vTown.z / 0.34)) * (1.0 + 0.05 * sin(ang * 3.0 + 1.0) + 0.035 * sin(ang * 5.0));
        float near = uK * (1.0 - smoothstep(uR - 0.32, uR + 0.16, d));
        // the light comes round behind her hand: from the right, round the front, the left and the back
        float turn = mod(2.5 - atan(vTown.x, vTown.z), 6.2832);
        near *= max(1.0 - smoothstep(uA - 0.9, uA + 0.1, turn), 1.0 - smoothstep(0.35, 0.6, d));
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        vec3 pale = mix(vec3(lum), diffuseColor.rgb, 0.12) * vec3(0.8, 0.95, 1.3) + vec3(0.1, 0.14, 0.24);
        diffuseColor.rgb = mix(pale, diffuseColor.rgb * vec3(1.12, 1.0, 0.84), near);`)
      .replace('#include <emissivemap_fragment>', lamp
        ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.66, 0.22) * near * 1.1;'
        : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (vec3(1.0, 0.72, 0.4) * near * 0.42 + vec3(0.04, 0.05, 0.09));');
  };
  m.customProgramCacheKey = () => `q-town-${lamp ? 1 : 0}`;
  return m;
}
export function town(u) {
  const land = [], solids = [], windows = [], bank = [];
  const add = (list, g, c) => list.push([g, c]);
  add(land, box(1.19, 0.05, 0.9, 0, -0.027, 0, 0.02), 0x86a066);
  add(land, box(1.215, 0.035, 0.925, 0, -0.065, 0, 0.012), 0x6b4226);
  for (const z of [-0.158, 0.158]) add(land, box(1.17, 0.006, 0.042, 0, 0.0, z, 0.002), 0xb7aa98);
  for (const x of [-0.228, 0.228]) add(land, box(0.04, 0.007, 0.87, x, 0.0, 0, 0.002), 0xb7aa98);
  add(land, box(0.39, 0.008, 0.25, 0, 0.0, 0, 0.003), 0xd9c4a0);                 // the square
  add(land, box(0.3, 0.008, 0.17, 0.425, 0.0, 0.31, 0.003), 0x5fa348);            // the park
  add(land, cyl(0.04, 0.04, 0.006, 0.43, 0.006, 0.31, 28), 0x58a8d0);
  const walls = [0xf2e3c2, 0xe8b98a, 0xf4f0e6, 0xd99a82, 0xc9d5b0, 0xf0d27a], roofs = [0xb4482f, 0x8d3b2b, 0x4f6272, 0xc4622e, 0x6f4a3a];
  const house = (x, z, w, h, d, i, turn) => {
    const wc = walls[Math.floor(rand(i, 2) * walls.length)], rc = roofs[Math.floor(rand(i, 3) * roofs.length)];
    const place = (g) => (turn ? g.rotateY(Math.PI / 2) : g).translate(x, 0, z);
    add(solids, place(box(w, h, d, 0, h / 2, 0)), wc);
    add(solids, place(gable(w * 1.14, 0.034, d * 1.1, 0, h - 0.001, 0)), rc);
    add(solids, place(box(0.012, 0.028, 0.012, w * 0.22, h + 0.022, -d * 0.2, 0.002)), 0x8a5444);
    const front = (turn ? w : d) / 2 + 0.001, span = turn ? d : w;
    for (const k of [-0.27, 0.27]) add(windows, box(0.02, 0.024, 0.004, x + k * span, h * 0.54, z + front, 0.002), 0x3c4458);
  };
  const XS = [-0.53, -0.425, -0.32, -0.135, -0.045, 0.045, 0.135, 0.32, 0.425, 0.53], ZS = [-0.385, -0.268, -0.062, 0.06, 0.262, 0.385];
  let n = 0;
  XS.forEach((x0, i) => ZS.forEach((z0, j) => {
    const k = i * 7 + j, x = x0 + (rand(k, 5) - 0.5) * 0.018, z = z0 + (rand(k, 6) - 0.5) * 0.022;
    if (Math.abs(x0) < 0.2 && Math.abs(z0) < 0.12) return;                        // the square
    if (x0 > 0.3 && z0 > 0.2) return;                                             // the park
    if (x0 < -0.3 && x0 > -0.5 && z0 < -0.2) return;                              // the church
    if (x0 > 0.3 && x0 < 0.5 && Math.abs(z0) < 0.1) return;                       // the bank
    if (rand(k, 1) < 0.12) return;
    house(x, z, 0.062 + 0.016 * rand(k, 7), 0.042 + 0.022 * rand(k, 8), 0.052, k, rand(k, 9) > 0.72); n++;
  }));
  // the church
  const cx = -0.37, cz = -0.3;
  add(solids, box(0.14, 0.072, 0.08, cx + 0.03, 0.036, cz), 0xf1ead8); add(solids, gable(0.155, 0.05, 0.09, cx + 0.03, 0.071, cz), 0x4f6272);
  add(solids, box(0.056, 0.16, 0.06, cx - 0.062, 0.08, cz + 0.008), 0xf1ead8); add(solids, cyl(0.001, 0.045, 0.1, cx - 0.062, 0.208, cz + 0.008, 24), 0x4f6272);
  add(solids, ball(0.008, cx - 0.062, 0.263, cz + 0.008), 0xe0b040);
  for (const [dx, dy] of [[-0.062, 0.115], [0, 0.04], [0.045, 0.04], [0.085, 0.04]]) add(windows, box(0.016, 0.028, 0.004, cx + dx, dy, cz + (dx < -0.03 ? 0.039 : 0.041), 0.007), 0x3c4458);
  // trees: in the park and along the streets
  const spots = [[0.32, 0.27], [0.33, 0.36], [0.52, 0.27], [0.52, 0.37], [0.39, 0.39], [0.47, 0.25], [-0.175, -0.1], [0.175, -0.1], [-0.18, -0.2], [0.18, -0.21], [-0.55, 0.0], [-0.28, 0.01], [-0.29, 0.34], [-0.1, 0.205], [0.08, 0.205], [-0.47, 0.205], [0.55, -0.1], [-0.04, -0.205], [0.28, -0.3], [-0.2, 0.42], [0.2, 0.33], [-0.55, -0.2]];
  spots.forEach(([x, z], i) => {
    const r = 0.022 + 0.008 * rand(i, 11), c = [0x4f8a3c, 0x6da544, 0x3d7a4a, 0x86a83c][i % 4];
    add(solids, cyl(0.004, 0.006, 0.03, x, 0.015, z, 8), 0x6b4226);
    add(solids, ball(r, x, 0.028 + r, z, 1, 1.15, 1), c); add(solids, ball(r * 0.7, x + r * 0.6, 0.022 + r * 0.8, z + r * 0.3), c);
  });
  // the bank: steps, four columns, a pediment
  const [bx, bz] = BANK;
  add(bank, box(0.16, 0.012, 0.115, bx, 0.006, bz + 0.004, 0.003), 0xd8d2c4); add(bank, box(0.148, 0.012, 0.1, bx, 0.017, bz, 0.003), 0xe4ded0);
  add(bank, box(0.13, 0.072, 0.064, bx, 0.059, bz - 0.014), 0xe9dfc6);
  for (const k of [-0.052, -0.0175, 0.0175, 0.052]) { add(bank, cyl(0.0085, 0.01, 0.07, bx + k, 0.058, bz + 0.032), 0xfffaf0); add(bank, box(0.025, 0.007, 0.025, bx + k, 0.095, bz + 0.032, 0.002), 0xfffaf0); }
  add(bank, box(0.148, 0.018, 0.1, bx, 0.107, bz, 0.003), 0xf4eee0); add(bank, gable(0.156, 0.046, 0.102, bx, 0.115, bz), 0xf4eee0);
  add(bank, ball(0.012, bx, 0.133, bz + 0.052, 1, 1, 0.35), 0xe0a828);
  add(windows, box(0.026, 0.045, 0.004, bx, 0.046, bz + 0.019, 0.003), 0x3c4458);

  const uni = { uR: { value: 0 }, uA: { value: 0 }, uK: { value: 0 } }, group = new THREE.Group(); group.name = 'town';
  const lit = townMaterial(uni, false), lamps = townMaterial(uni, true);
  [['town-land', land, lit], ['town-houses', solids, lit], ['town-bank', bank, lit], ['town-windows', windows, lamps]].forEach(([name, list, mat]) => {
    const mesh = new THREE.Mesh(mergeColored(list), mat); mesh.name = name; mesh.scale.setScalar(u); group.add(mesh);
  });
  return { group, uni, houses: n };
}
export function paper(u) {
  return still(u, [[rbox(0.135, 0.095, 0.008, 0.003), 0xf6efd8],
    [rbox(0.125, 0.008, 0.002, 0.001).rotateZ(0.25).translate(0, 0.008, 0.005), 0xd88a3a], [rbox(0.008, 0.082, 0.002, 0.001).rotateZ(-0.2).translate(-0.022, 0, 0.005), 0xd88a3a],
    [rbox(0.03, 0.024, 0.002, 0.001).translate(0.033, -0.02, 0.005), 0x82b060], [tube([[-0.062, -0.026, 0.006], [-0.01, -0.012, 0.006], [0.02, 0.028, 0.006], [0.062, 0.033, 0.006]], 0.003), 0x5a9ac8]], 'map', { glow: 0.45 });
}
export function suitcase(u) {
  return still(u, [[pillow(0.15, 0.105, 0.055, 0.22).translate(0, 0.058, 0), 0x8a4a28], [rbox(0.014, 0.109, 0.059, 0.004).translate(-0.042, 0.058, 0), 0x4a2614], [rbox(0.014, 0.109, 0.059, 0.004).translate(0.042, 0.058, 0), 0x4a2614],
    [tube([[-0.028, 0.108, 0], [-0.022, 0.132, 0], [0.022, 0.132, 0], [0.028, 0.108, 0]], 0.0065), 0x4a2614], [ball(0.007, -0.042, 0.096, 0.029), 0xe8c060], [ball(0.007, 0.042, 0.096, 0.029), 0xe8c060]], 'suitcase');
}
export { lathe };
