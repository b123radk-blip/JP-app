// Props for ピアノ: a black grand piano (case, lid, gold frame, keys, legs, pedals), a stool, the mice, and the night room
// (floor boards, soft light patches, the tall window with its moon, a curtain).
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { solid, mat, rbox } from './scene-kit.js';

const at = (g, x, y, z) => g.translate(x, y, z), BRASS = 0xd6a94c;
export const WHITES = 29, KW = 0.6 / WHITES, KEYTOP = 0.34;
export const BLACKS = Array.from({ length: WHITES - 1 }, (_, i) => i).filter(i => ![2, 6].includes(i % 7));
export const keyX = i => -0.3 + (i + 0.5) * KW;
// how far back the case reaches at x (the grand's curve)
export const back = x => x < -0.1 ? 0.66 : x < 0.06 ? 0.66 - 0.06 * ((x + 0.1) / 0.16) ** 2 : 0.6 - 0.38 * Math.min(1, (x - 0.06) / 0.27) ** 0.75;

// outline in (x, distance back); `d` pulls it inward
function outline(d = 0, hole = false) {
  const s = hole ? new THREE.Path() : new THREE.Shape(), l = -0.33 + d, r = 0.33 - d;
  s.moveTo(l, d); s.lineTo(r, d); s.lineTo(r, 0.2);
  s.bezierCurveTo(r, 0.34, 0.2 - d, 0.34, 0.13 - d, 0.46);
  s.bezierCurveTo(0.08 - d, 0.56, 0.08 - d, 0.67 - d, -0.09, 0.68 - d);
  s.bezierCurveTo(-0.24, 0.69 - d, l, 0.66 - d, l, 0.52); s.lineTo(l, d);
  return s;
}
const flat = (shape, depth, y, bevel = 0.006) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, y, 0);

// black lacquer: the moon lies along every edge that turns away
export function lacquer(rim = 0x6f93d6, k = 0.55) {
  const m = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: 0.16, metalness: 0.35 });
  m.onBeforeCompile = s => {
    s.uniforms.uRim = { value: new THREE.Color(rim) };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
vec3 wn = inverseTransformDirection(normal, viewMatrix);
float fr = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.0);
totalEmissiveRadiance += uRim * (${k.toFixed(2)} * fr + .2 * pow(max(dot(wn, normalize(vec3(-.45, .8, .4))), 0.), 6.) + .035 * max(wn.y, 0.));`);
  };
  return m;
}

export function caseBody(u, black) {
  const g = new THREE.Group(); g.name = 'case';
  const wall = outline(); wall.holes.push(outline(0.024, true));
  const parts = [flat(wall, 0.13, 0.275), flat(outline(0.006), 0.025, 0.275)];
  for (const s of [-1, 1]) parts.push(at(rbox(0.036, 0.085, 0.11, 0.012), s * 0.318, 0.33, 0.045));
  parts.push(at(rbox(0.66, 0.04, 0.11, 0.008), 0, 0.29, 0.045), at(rbox(0.6, 0.06, 0.018, 0.007), 0, 0.375, -0.006));
  g.add(solid(u, black, 'rim', ...parts));
  // gold iron frame and soundboard
  const gold = [[flat(outline(0.028), 0.004, 0.335, 0.001), 0x7a4d24]];
  for (const [x, z, len, a] of [[-0.19, -0.3, 0.56, 0.1], [0.01, -0.26, 0.5, -0.28], [-0.28, -0.3, 0.58, 0]]) gold.push([rbox(0.018, 0.012, len, 0.005).rotateY(a).translate(x, 0.348, z), BRASS]);
  gold.push([at(rbox(0.6, 0.016, 0.03, 0.006), 0, 0.352, -0.035), BRASS]);
  for (const [x, z] of [[-0.21, -0.47], [-0.07, -0.42], [0.1, -0.24]]) gold.push([new THREE.TorusGeometry(0.035, 0.009, 8, 28).rotateX(Math.PI / 2).translate(x, 0.348, z), BRASS]);
  g.add(still(u, gold, 'frame', { glow: 0.28, roughness: 0.35 }));
  return g;
}

// lid hinged on the straight side (its origin), and the stick that props it
export function lid(u, black, angle) {
  const g = new THREE.Group(); g.name = 'lid';
  const panel = new THREE.Group(); panel.position.set(-0.33 * u, 0.42 * u, 0); panel.rotation.z = angle;
  panel.add(solid(u, black, 'lidwood', flat(outline(0.002), 0.012, 0).translate(0.33, 0, -0.004))); g.add(panel);
  const d = 0.44, tip = [-0.33 + d * Math.cos(angle), 0.42 + d * Math.sin(angle), -0.16];
  g.add(still(u, [[tube([[0.28, 0.4, -0.16], tip], 0.007), BRASS]], 'prop', { glow: 0.3 }));
  return g;
}

export function legs(u, black) {
  const g = new THREE.Group(); g.name = 'legs';
  const wood = [], brass = [];
  for (const [x, z] of [[-0.28, -0.05], [0.28, -0.05], [-0.15, -0.58]]) {
    wood.push(at(lathe([[0.001, 0.03], [0.018, 0.03], [0.022, 0.06], [0.017, 0.08], [0.028, 0.19], [0.042, 0.24], [0.036, 0.255], [0.046, 0.285], [0.001, 0.285]]), x, 0, z));
    brass.push([ball(0.02, x, 0.02, z), BRASS], [at(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 16), x, 0.043, z), BRASS]);
  }
  for (const s of [-1, 1]) wood.push(tube([[s * 0.035, 0.28, -0.07], [s * 0.045, 0.16, -0.07], [s * 0.035, 0.05, -0.07]], 0.01));
  wood.push(at(rbox(0.13, 0.045, 0.05, 0.014), 0, 0.045, -0.07));
  for (const x of [-0.035, 0, 0.035]) brass.push([at(rbox(0.018, 0.012, 0.075, 0.006), x, 0.035, -0.02), BRASS]);
  g.add(solid(u, black, 'legwood', ...wood), still(u, brass, 'brass', { glow: 0.3, roughness: 0.3 }));
  return g;
}

export function stool(u, black) {
  const g = new THREE.Group(); g.name = 'stool';
  const w = [at(rbox(0.21, 0.028, 0.12, 0.008), 0, 0.15, 0)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) w.push(tube([[sx * 0.095, 0.005, sz * 0.055], [sx * 0.08, 0.07, sz * 0.042], [sx * 0.082, 0.14, sz * 0.042]], 0.011));
  g.add(solid(u, black, 'stoolwood', ...w), still(u, [[at(rbox(0.19, 0.035, 0.105, 0.017), 0, 0.177, 0), 0x8a1f33]], 'velvet', { glow: 0.25 }));
  return g;
}

// a mouse facing +z, feet at y 0, about 0.09 long
export function mouse(u) {
  const fur = 0xa98d78, pale = 0xe8d8c4, pink = 0xee9a9c, list = [
    [ball(0.028, 0, 0.03, -0.012, 0.95, 0.95, 1.25), fur], [ball(0.02, 0, 0.024, 0.006, 0.85, 0.85, 1), pale], [ball(0.025, 0, 0.056, 0.024, 1, 0.95, 1.05), fur],
    [ball(0.011, 0, 0.049, 0.047, 1, 0.8, 1.2), pale], [ball(0.0055, 0, 0.052, 0.061), pink],
    [tube([[0, 0.02, -0.042], [0.012, 0.01, -0.07], [0.038, 0.022, -0.082], [0.04, 0.052, -0.076]], 0.0038), pink]];
  for (const s of [-1, 1]) list.push([ball(0.021, s * 0.025, 0.082, 0.012, 1, 1, 0.28), fur], [ball(0.0145, s * 0.025, 0.082, 0.017, 1, 1, 0.22), pink],
    [ball(0.0055, s * 0.012, 0.064, 0.044), 0x110c0c], [ball(0.0018, s * 0.012 + 0.002, 0.067, 0.049), 0xffffff],
    [ball(0.008, s * 0.017, 0.007, 0.012, 1, 0.8, 1.5), pink], [ball(0.007, s * 0.016, 0.028, 0.026), pink]);
  return still(u, list, 'mouse', { glow: 0.32 });
}

// a flat soft-edged sheet of colour (moonlight on the boards, the dim wall)
export function soft(u, w, h, color, alpha, edge, blend = THREE.NormalBlending) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: blend, uniforms: { c: { value: new THREE.Color(color) }, a: { value: alpha }, e: { value: new THREE.Vector2(...edge) } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 c; uniform float a; uniform vec2 e; varying vec2 q; void main(){ float k = smoothstep(0., e.x, min(q.x, 1. - q.x)) * smoothstep(0., e.y, min(q.y, 1. - q.y)); gl_FragColor = vec4(c, a * k);\n#include <colorspace_fragment>\n}' });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), m); s.name = 'soft'; return s;
}

export function boards(u) {
  const list = [];
  for (let i = 0; i < 9; i++) list.push([at(rbox(1.3, 0.024, 0.086, 0.005), 0.82, -0.012, -0.36 + i * 0.09), [0x34241e, 0x3d2b23, 0x2f201c][i % 3]]);
  return still(u, list, 'floor', { glow: 0.2, roughness: 0.5 });
}

// the tall window: night glass, moon, frame; origin at its bottom middle
export function tallWindow(u) {
  const g = new THREE.Group(); g.name = 'window'; const W = 0.3, H = 0.62, list = [];
  const glass = soft(u, W, H, 0x2c4a86, 1, [0.01, 0.01]); glass.position.y = H / 2 * u; g.add(glass);
  for (const x of [-W / 2, 0, W / 2]) list.push([at(rbox(x ? 0.024 : 0.012, H, 0.02, 0.004), x, H / 2, 0.008), 0x9fb0d4]);
  for (const y of [0, H * 0.34, H * 0.67, H]) list.push([at(rbox(W + 0.024, y && y < H ? 0.012 : 0.024, 0.022, 0.004), 0, y, 0.01), 0x9fb0d4]);
  list.push([at(rbox(W + 0.09, 0.022, 0.06, 0.008), 0, -0.016, 0.02), 0x9fb0d4]);
  g.add(still(u, list, 'winframe', { glow: 0.22 }));
  const moon = solid(u, new THREE.MeshBasicMaterial({ color: 0xf2f4ff }), 'moon', at(new THREE.CircleGeometry(0.047, 32), 0.07, H * 0.83, 0.004)); g.add(moon);
  return g;
}

export function curtain(u) {
  const geo = new THREE.PlaneGeometry(0.15 * u, 0.68 * u, 24, 24), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / u * 130) * 0.014 * u);
  geo.computeVertexNormals();
  const phase = { value: 0 }, m = new THREE.MeshStandardMaterial({ color: 0xdfe6f6, emissive: 0x39466b, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
  m.onBeforeCompile = s => {
    s.uniforms.uPhase = phase; s.uniforms.uU = { value: u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPhase; uniform float uU;').replace('#include <begin_vertex>', `#include <begin_vertex>
float hang = clamp(.5 - position.y / (.68 * uU), 0., 1.);
transformed.x += hang * hang * uU * (.07 + .045 * sin(uPhase * 6.2831853 + position.y / uU * 5.) );
transformed.z += hang * uU * .035 * sin(uPhase * 12.566 + position.y / uU * 9.);`);
  };
  const c = new THREE.Mesh(geo, m); c.name = 'curtain'; return { mesh: c, phase };
}
