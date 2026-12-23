// Props of 便利: the red pocket tool with its nine steel parts, the nine single tools they replace, and the workbench.
// Every working end is built once (pivot at 0,0, pointing +y) and used twice: small in the pocket tool, and with a handle
// of its own in the heap.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const STEEL = 0xe6edf6, DARK = 0x6f7885, WOOD = 0xa9672f, BLACK = 0x2b2f38;
export const LEN = 0.37;

// a flat piece from an outline [[x, y], ...], with a small bevel
function flat(pts, t = 0.008, holes = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  holes.forEach(([x, y, r]) => s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true)));
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0022, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -t / 2);
}
const bar = (a, b, r0, r1 = r0, seg = 14) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0)), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] ?? 0) + (b[2] ?? 0)) / 2);
};
const curve = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 10, false);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz).translate(x, y, z);

// ---- the nine working ends ----
export const ENDS = {
  file: () => {
    const out = [[flat([[-0.017, 0], [0.017, 0], [0.02, 0.06], [0.023, 0.28], [0.016, 0.34], [0, 0.37], [-0.016, 0.34], [-0.023, 0.28], [-0.02, 0.06]], 0.009), STEEL]];
    for (let i = 0; i < 17; i++) for (const s of [0.6, -0.6]) out.push([new THREE.BoxGeometry(0.042, 0.0045, 0.004).rotateZ(s).translate(0, 0.09 + i * 0.0135, 0.0065), DARK]);
    return out;
  },
  screwdriver: () => [[bar([0, 0], [0, 0.31], 0.0125), STEEL], [flat([[-0.0125, 0.3], [0.0125, 0.3], [0.024, 0.345], [0.022, 0.37], [-0.022, 0.37], [-0.024, 0.345]], 0.009), STEEL], [bar([0, 0], [0, 0.07], 0.019), DARK]],
  saw: () => {
    const p = [[0.018, 0], [0.022, 0.34], [0.006, 0.37], [-0.026, 0.355]];
    for (let y = 0.34; y > 0.075; y -= 0.027) p.push([-0.044, y - 0.022], [-0.024, y - 0.027]);
    p.push([-0.018, 0.05], [-0.018, 0]);
    return [[flat(p, 0.007), STEEL]];
  },
  scissors: () => [-1, 1].map((s) => [flat([[s * -0.012, 0], [s * 0.012, 0], [s * 0.004, 0.12], [s * 0.03, 0.15], [s * 0.066, 0.36], [s * 0.052, 0.365], [s * 0.004, 0.18], [s * -0.018, 0.13]].map(([x, y]) => [x, y]), 0.006).translate(0, 0, s * 0.005), s > 0 ? STEEL : 0xdfe6ee]).concat([[ball(0, 0.142, 0.012, 0.015, 1, 1, 0.5), 0xe2b85a], [curve([[-0.012, 0.02, 0.008], [0.014, 0.07, 0.008], [-0.01, 0.1, 0.008]], 0.0045), DARK]]),
  magnifier: () => [[bar([0, 0], [0, 0.22], 0.012), STEEL], [new THREE.TorusGeometry(0.068, 0.0135, 14, 48).translate(0, 0.295, 0), STEEL], [new THREE.SphereGeometry(0.063, 32, 16).scale(1, 1, 0.1).translate(0, 0.295, 0), 0x7fc8ee], [curve([[-0.044, 0.3, 0.01], [-0.03, 0.33, 0.01], [-0.004, 0.344, 0.01]], 0.0052), 0xffffff]],
  corkscrew: () => {
    const p = []; for (let i = 0; i <= 140; i++) { const f = i / 140, a = f * Math.PI * 2 * 5, r = 0.03 * Math.min(1, (1 - f) * 6 + 0.12); p.push([Math.cos(a) * r, 0.13 + f * 0.24, Math.sin(a) * r * 0.55]); }
    return [[bar([0, 0], [0, 0.11], 0.0135), STEEL], [curve([[0, 0.1, 0], [0.018, 0.12, 0], p[0]], 0.0085, 10), STEEL], [curve(p, 0.0085, 280), STEEL]];
  },
  opener: () => [[flat([[-0.018, 0], [0.018, 0], [0.018, 0.22], [0.046, 0.26], [0.048, 0.33], [0.028, 0.37], [-0.012, 0.372], [-0.042, 0.345], [-0.04, 0.3], [-0.016, 0.312], [-0.008, 0.336], [0.016, 0.33], [0.014, 0.285], [-0.018, 0.25]], 0.01), STEEL]],
  tinopener: () => [[flat([[-0.019, 0], [0.019, 0], [0.019, 0.27], [0.045, 0.3], [0.04, 0.35], [0.008, 0.372], [-0.052, 0.352], [-0.058, 0.29], [-0.033, 0.313], [-0.018, 0.332], [0.004, 0.33], [-0.019, 0.295]], 0.009), STEEL], [ball(0.006, 0.245, 0.01, 0.015, 1, 1, 0.5), DARK]],
  tweezers: () => [-1, 1].map((s) => [flat([[s * 0.004, 0], [s * 0.02, 0], [s * 0.042, 0.17], [s * 0.015, 0.37], [s * 0.003, 0.37], [s * 0.026, 0.17]], 0.012), STEEL]).concat([[rbox(0.038, 0.05, 0.018, 0.007).translate(0, 0.022, 0), DARK]]),
};

// ---- steel with a band of light that can run along it ----
export function steel(u, { rough = 0.32, metal = 0.5 } = {}) {
  const U = { uS: { value: -9 }, uGrey: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position * ${(1 / u).toFixed(5)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uS, uGrey;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))) * .3 + .035, uGrey);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat b = (vAt.y + vAt.x * .6 - uS) * 24.; totalEmissiveRadiance = diffuseColor.rgb * (.3 * (1. - uGrey * .7)) + vec3(.55, .6, .65) * exp(-b * b);');
  };
  m.customProgramCacheKey = () => `handy-${u}`; m.userData.U = U; return m;
}
const piece = (u, list, name, m) => { const o = still(u, list, name); o.material = m; return o; };

// ---- the pocket tool: origin in the middle of the handle's foot ----
export const H = 0.43, PIVOT = 0.385;
export function pocket(u) {
  const group = new THREE.Group(); group.name = 'pocket-tool';
  const outline = [[-0.055, 0], [0.055, 0], [0.078, 0.022], [0.082, 0.09], [0.074, 0.215], [0.083, 0.36], [0.077, 0.405], [0.045, H], [-0.045, H], [-0.077, 0.405], [-0.083, 0.36], [-0.074, 0.215], [-0.082, 0.09], [-0.078, 0.022]];
  const red = mat.lacquer(0xc80f14); red.emissiveIntensity = 0.24;
  const scale = (z) => new THREE.ExtrudeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(...p))), { depth: 0.01, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 4 }).translate(0, 0, z - 0.005);
  group.add(solid(u, red, 'scales', scale(0.047), scale(-0.047)));
  const m = steel(u);
  const liner = (z) => new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x * 0.97, y * 0.985 + 0.002))), { depth: 0.004, bevelEnabled: false }).translate(0, 0, z - 0.002);
  const trim = [[liner(0.035), STEEL], [liner(-0.035), STEEL]];
  for (const y of [0.05, PIVOT]) trim.push([ball(0, y, 0.061, 0.014, 1, 1, 0.45), STEEL]);
  trim.push([rbox(0.05, 0.05, 0.07, 0.008).translate(0, 0.028, 0), STEEL], [new THREE.TorusGeometry(0.036, 0.0075, 12, 36).translate(0.108, 0.02 + 0.018, 0), STEEL], [bar([0.06, 0.03], [0.085, 0.036], 0.008), STEEL]);
  group.add(piece(u, trim, 'trim', m));
  return { group, steel: m };
}
export function blade(u, kind, i) {
  const g = new THREE.Group(); g.name = `part-${kind}`; g.position.set(0, PIVOT * u, (-0.03 + i * 0.0075) * u);
  const m = steel(u); g.add(piece(u, ENDS[kind]().concat([[ball(0, 0, 0, 0.019, 1, 1, 0.5), STEEL]]), `steel-${kind}`, m));
  return { group: g, U: m.userData.U };
}

// ---- the single tools: the working end at 0.72, with a handle of its own; middle of the tool at the origin ----
const grip = (a, b, r, c) => [[new THREE.CapsuleGeometry(r, b - a - 2 * r, 6, 20).translate(0, (a + b) / 2, 0), c], [new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.014, 20).translate(0, b, 0), STEEL]];
const loop = (x, y, c) => [new THREE.TorusGeometry(0.038, 0.014, 12, 32).scale(1, 1.25, 1).translate(x, y, 0), c];
const HANDLES = {
  scissors: () => [loop(-0.048, -0.075, 0xd83c2c), loop(0.048, -0.075, 0xd83c2c), [curve([[-0.035, -0.035, 0], [-0.008, 0, 0], [0, 0.03, 0]], 0.011), STEEL], [curve([[0.035, -0.035, 0], [0.008, 0, 0], [0, 0.03, 0]], 0.011), STEEL]],
  screwdriver: () => grip(-0.15, 0.015, 0.033, 0xf0a21c).concat([-1, 0, 1].map((i) => [rbox(0.008, 0.09, 0.01, 0.003).translate(i * 0.015, -0.07, 0.031 - Math.abs(i) * 0.004), BLACK])),
  corkscrew: () => [[new THREE.CapsuleGeometry(0.026, 0.14, 6, 18).rotateZ(Math.PI / 2).translate(0, -0.02, 0), WOOD]],
  opener: () => grip(-0.14, 0.015, 0.027, WOOD),
  saw: () => [[flat([[-0.04, -0.15], [0.05, -0.15], [0.06, -0.05], [0.035, 0.02], [-0.03, 0.02], [-0.05, -0.04]], 0.026, [[0.006, -0.085, 0.027]]), WOOD]],
  tweezers: () => [],
  tinopener: () => [-1, 1].map((s) => [curve([[s * 0.008, 0.015, 0], [s * 0.026, -0.05, 0], [s * 0.045, -0.16, 0]], 0.019), BLACK]).concat([[new THREE.TorusGeometry(0.022, 0.008, 10, 24).translate(0.045, 0.05, 0.014), DARK]]),
  magnifier: () => grip(-0.15, 0.015, 0.025, BLACK),
  file: () => grip(-0.13, 0.015, 0.028, 0xc4813c),
};
export function tool(u, kind) {
  const k = kind === 'tweezers' ? 1 : 0.74, lift = kind === 'tweezers' ? -0.13 : 0;
  const list = ENDS[kind]().map(([g, c]) => [g.scale(k, k, k).translate(0, lift, 0), c]).concat(HANDLES[kind]());
  const box = new THREE.Box3(); list.forEach(([g]) => { g.computeBoundingBox(); box.union(g.boundingBox); });
  const mid = box.getCenter(new THREE.Vector3()); list.forEach(([g]) => g.translate(-mid.x, -mid.y, -mid.z));
  const m = steel(u, { rough: 0.4, metal: 0.35 }), o = piece(u, list, `tool-${kind}`, m);
  return { mesh: o, U: m.userData.U };
}

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  const planks = [0, 1, 2].map((i) => rbox(1.32, 0.056, 0.186, 0.008).translate(0, -0.028, -0.19 + i * 0.19));
  g.add(solid(u, mat.wood(u, 0x8a5426, { light: 0.1 }), 'planks', ...planks));
  return g;
}
export function legs(u) {
  return solid(u, mat.wood(u, 0x4a2a12, { along: 'y', light: 0.08 }), 'legs', ...[-0.56, 0.56].flatMap((x) => [rbox(0.07, 0.11, 0.07, 0.012).translate(x, 0.055, 0.16), rbox(0.07, 0.17, 0.07, 0.012).translate(x, 0.085, -0.16)]), rbox(1.12, 0.05, 0.03, 0.008).translate(0, 0.075, 0.02));
}
