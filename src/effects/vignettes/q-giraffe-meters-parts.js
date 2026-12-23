// Props of the savanna: a smooth giraffe with real patches, the five metre rods, a stepladder, the hat, ground, grass, tree.
import * as THREE from 'three';
import { still, ball, tube, V3 } from './toy-people-kit.js';
import { rand } from './timeline.js';

// a smooth tube through pts [[x, y, z]] with radius rs[i] at each, rounded off at both ends
export function taper(pts, rs, sides = 18, seg = 6) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), n = (pts.length - 1) * seg, rad = (t) => { const x = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(x)), f = x - i; return rs[i] + (rs[i + 1] - rs[i]) * f; };
  const rings = [];
  for (let i = 0; i <= n; i++) rings.push({ p: c.getPoint(i / n), t: c.getTangent(i / n), r: rad(i / n) });
  for (const [end, s] of [[0, -1], [n, 1]]) { const e = rings[end === 0 ? 0 : rings.length - 1], cap = [1, 2, 3].map((k) => { const a = k / 3 * Math.PI / 2; return { p: e.p.clone().addScaledVector(e.t, s * Math.sin(a) * e.r * 0.8), t: e.t, r: Math.max(1e-4, e.r * Math.cos(a)) }; }); if (s < 0) rings.unshift(...cap.reverse()); else rings.push(...cap); }
  const pos = [], idx = [], side = V3(), up = V3(), Z = V3(0, 0, 1);
  rings.forEach(({ p, t, r }) => { side.crossVectors(Z, t).normalize(); up.crossVectors(t, side); for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2; pos.push(p.x + (side.x * Math.cos(a) + up.x * Math.sin(a)) * r, p.y + (side.y * Math.cos(a) + up.y * Math.sin(a)) * r, p.z + (side.z * Math.cos(a) + up.z * Math.sin(a)) * r); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// giraffe hide: cells of brown with cream seams (Voronoi), fading to plain cream below `low`
function hide(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.16 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU; attribute float low; varying float vLow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU; vLow = low;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; varying float vLow; vec3 coat;
      vec3 h33(vec3 p){ p = vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6))); return fract(sin(p) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vAt * 19., i = floor(p), f = fract(p); float a = 9., b = 9.; vec3 id = vec3(0.);
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(x, y, z), h = h33(i + o), d = o + .15 + .7 * h - f; float l = length(d); if (l < a) { b = a; a = l; id = h; } else if (l < b) b = l; }
        vec3 cream = vec3(.82, .55, .22), spot = mix(vec3(.23, .07, .015), vec3(.36, .13, .025), id.x);
        coat = mix(cream, spot, smoothstep(.07, .13, b - a) * (1. - vLow)); }
      diffuseColor.rgb = coat;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= coat;');
  };
  m.customProgramCacheKey = () => 'giraffe-hide'; return m;
}
function skin(u, m, name, list, low = () => 0) {
  let base = 0; const pos = [], nor = [], lo = [], idx = [];
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); lo.push(low(p.getX(i), p.getY(i))); } const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (const i of ix) idx.push(i + base); base += p.count; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('low', new THREE.Float32BufferAttribute(lo, 1)); geo.setIndex(idx);
  geo.scale(u, u, u); const x = new THREE.Mesh(geo, m); x.name = name; return x;
}
const DARK = 0x3a2010, MANE = 0x8a4a1a, CREAM = 0xe8c27a;
export const NECK = 0.44;
// origin on the ground under the body; faces -x. neck: pivot at its base, +y along it; head: at the neck's end, faces -x
export function giraffe(u) {
  const g = new THREE.Group(); g.name = 'giraffe';
  const m = hide(u);
  const legs = [[-0.1, 0.05, -1], [-0.075, -0.05, -1], [0.14, 0.05, 1], [0.165, -0.05, 1]];
  g.add(skin(u, m, 'giraffe-body', [
    taper([[-0.14, 0.49, 0], [-0.08, 0.485, 0], [0.02, 0.455, 0], [0.11, 0.435, 0], [0.17, 0.43, 0]], [0.06, 0.112, 0.098, 0.085, 0.045], 26),
    ...legs.map(([x, z, s]) => taper([[x, 0.46, z * 0.7], [x + s * 0.008, 0.33, z], [x - s * 0.006, 0.2, z], [x, 0.11, z], [x - 0.004, 0.035, z]], [0.046, 0.026, 0.022, 0.016, 0.017], 12)),
  ], (x, y) => Math.min(1, Math.max(0, (0.2 - y) / 0.1))));
  g.add(still(u, [
    ...legs.map(([x, z]) => [taper([[x - 0.006, 0.036, z], [x - 0.01, 0.012, z]], [0.021, 0.025], 12, 3), DARK]),
    [tube([[0.17, 0.47, 0], [0.215, 0.4, 0], [0.222, 0.28, 0]], 0.0075), CREAM], [taper([[0.222, 0.29, 0], [0.226, 0.24, 0], [0.222, 0.19, 0]], [0.008, 0.022, 0.003], 10), DARK],
  ], 'giraffe-feet', { glow: 0.2 }));
  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(-0.11 * u, 0.5 * u, 0); g.add(neck);
  neck.add(skin(u, m, 'giraffe-neck', [taper([[0.02, -0.04, 0], [0, 0.07, 0], [-0.004, 0.22, 0], [0, NECK, 0]], [0.09, 0.052, 0.036, 0.032], 20, 10)]));
  neck.add(still(u, [[taper([[0.082, 0.01, 0], [0.051, 0.1, 0], [0.035, 0.22, 0], [0.032, 0.34, 0], [0.028, NECK + 0.02, 0]], [0.006, 0.016, 0.015, 0.014, 0.01], 8), MANE]], 'mane', { glow: 0.2 }));
  const head = new THREE.Group(); head.name = 'g-head'; head.position.y = NECK * u; neck.add(head);
  head.add(skin(u, m, 'giraffe-face', [taper([[0.02, -0.005, 0], [-0.02, 0.018, 0], [-0.07, 0.004, 0], [-0.125, -0.018, 0]], [0.036, 0.048, 0.03, 0.022], 18)], (x) => Math.min(1, Math.max(0, (-0.075 - x) / 0.04))));
  head.add(still(u, [
    ...[-1, 1].flatMap((s) => [
      [taper([[0.004 + s * 0.008, 0.045, s * 0.022], [0.012 + s * 0.012, 0.095, s * 0.03]], [0.009, 0.0075], 10), CREAM], [ball(0.013, 0.012 + s * 0.012, 0.1, s * 0.03), DARK],
      [taper([[0.028, 0.025, s * 0.032], [0.055, 0.042, s * 0.055], [0.09, 0.048, s * 0.064]], [0.011, 0.018, 0.002], 10), 0xd9a355],
      [ball(0.0135, -0.022, 0.026, s * 0.043, 1.1, 1, 0.6), 0x140a06], [ball(0.0035, -0.027, 0.031, s * 0.052), 0xffffff],
      [tube([[-0.04, 0.036, s * 0.044], [-0.022, 0.045, s * 0.048], [-0.003, 0.036, s * 0.045]], 0.0045), DARK],
      [ball(0.005, -0.135, -0.008, s * 0.014, 1.3, 0.8, 1), DARK],
    ]),
  ], 'giraffe-features', { glow: 0.2 }));
  const jaw = new THREE.Group(); jaw.name = 'jaw'; jaw.position.set(-0.04 * u, -0.022 * u, 0); head.add(jaw);
  jaw.add(still(u, [[taper([[0.02, 0, 0], [-0.03, -0.012, 0], [-0.08, -0.016, 0]], [0.018, 0.015, 0.013], 14), 0xd3a060], [tube([[-0.094, -0.008, 0.006], [-0.075, -0.006, 0.014], [-0.05, -0.008, 0.016]], 0.003), DARK]], 'jaw-skin', { glow: 0.2 }));
  const tongue = new THREE.Group(); tongue.name = 'tongue'; tongue.position.set(-0.12 * u, -0.028 * u, 0.008 * u); head.add(tongue);
  tongue.add(still(u, [[taper([[0, 0, 0], [-0.04, -0.004, 0], [-0.075, 0.008, 0], [-0.095, 0.028, 0]], [0.012, 0.014, 0.013, 0.008], 12), 0x6b3a70]], 'tongue-skin', { glow: 0.35, roughness: 0.4 }));
  return { group: g, neck, head, jaw, tongue };
}
// one metre: a round stave with black iron ends; origin in its middle
export const rod = (u, len, color) => still(u, [
  [new THREE.CylinderGeometry(0.02, 0.02, len - 0.026, 24).translate(0, 0, 0), color],
  ...[-1, 1].flatMap((s) => [[new THREE.CylinderGeometry(0.025, 0.025, 0.014, 24).translate(0, s * (len / 2 - 0.008), 0), 0x17120e], [new THREE.TorusGeometry(0.022, 0.003, 8, 24).rotateX(Math.PI / 2).translate(0, s * (len / 2 - 0.02), 0), 0xd9a441]]),
], 'metre-rod', { glow: 0.28, roughness: 0.35 });
export function ladder(u, rungs) {
  const W = 0x9a6a38, top = 0.66, at = (s, y) => s * (0.09 - 0.03 * y / top);
  return still(u, [
    ...[-1, 1].flatMap((s) => [[tube([[at(s, 0), 0, 0.01], [at(s, top), top, -0.02]], 0.01, 4), W], [tube([[s * 0.1, 0, -0.14], [at(s, top), top, -0.025]], 0.008, 4), 0x7a5028], [ball(0.012, at(s, top), top, -0.02), W]]),
    ...rungs.map((y) => [new THREE.BoxGeometry(at(1, y) * 2, 0.014, 0.036).translate(0, y - 0.007, 0.01 - 0.03 * y / top), 0xb5844c]),
  ], 'ladder', { glow: 0.2, roughness: 0.7 });
}
export const hat = (u) => still(u, [
  [new THREE.LatheGeometry([[0.001, 0.085], [0.05, 0.078], [0.082, 0.052], [0.092, 0.012], [0.135, -0.004], [0.133, -0.012], [0.088, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 32), 0xd9c38a],
  [new THREE.TorusGeometry(0.092, 0.009, 8, 32).rotateX(Math.PI / 2).translate(0, 0.016, 0), 0x6a3a22],
], 'hat', { glow: 0.3 });
export const ground = (u) => still(u, [
  [new THREE.SphereGeometry(1, 64, 20).scale(0.66, 0.035, 0.3).translate(0, -0.035, 0), 0xd59a3e],
], 'savanna', { glow: 0.18, roughness: 1 });
export function tufts(u) {
  const list = [];
  for (let i = 0; i < 46; i++) {
    const x = (rand(i, 1) - 0.5) * 1.18, z = (rand(i, 2) - 0.5) * 0.4, h = 0.02 + 0.035 * rand(i, 3);
    if (Math.abs(x + 0.15) < 0.14 && z > -0.02) continue;
    for (let k = -2; k <= 2; k++) list.push([taper([[x + k * 0.004, -0.012, z], [x + k * 0.012, h * 0.55, z], [x + k * 0.022, h * (1 - Math.abs(k) * 0.18), z]], [0.0035, 0.0025, 0.0006], 4, 2), i % 2 ? 0xf0c25a : 0xb98630]);
  }
  return still(u, list, 'grass', { glow: 0.25, roughness: 1 });
}
export const acacia = (u) => still(u, [
  [taper([[0, 0, 0], [0.012, 0.12, 0], [-0.008, 0.22, 0]], [0.022, 0.014, 0.01], 10), 0x4a2e18],
  [taper([[0.008, 0.13, 0], [0.07, 0.22, 0], [0.11, 0.3, 0]], [0.01, 0.007, 0.005], 8), 0x4a2e18], [taper([[-0.008, 0.2, 0], [-0.08, 0.3, 0]], [0.009, 0.005], 8), 0x4a2e18],
  ...[[-0.09, 0.31, 0.13, 0], [0.05, 0.34, 0.17, -0.02], [0.14, 0.31, 0.1, 0.01], [-0.02, 0.33, 0.11, 0.03]].map(([x, y, r, z]) => [ball(r, 0, 0, 0, 1, 0.24, 0.6).translate(x, y, z), 0x5d6b2a]),
], 'acacia', { glow: 0.22, roughness: 1 });
