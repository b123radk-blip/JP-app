// Props for q-shell-tray: eleven sea shells of different kinds, the velvet collector's box, the beach, the hermit crab.
// All lie in a plane: x along the shore, y out of the plane, z down the beach (toward the lower edge).
import * as THREE from 'three';
import { still, ball, tube } from './toy-people-kit.js';
import { rbox, mat, solid } from './scene-kit.js';

const TAU = Math.PI * 2, C = (h) => new THREE.Color(h), lerp = THREE.MathUtils.lerp;
const mixc = (a, b, k) => C(a).lerp(C(b), Math.max(0, Math.min(1, k)));

// a surface from fn(s, t) -> [x, y, z], coloured by col(s, t)
function surf(ns, nt, fn, col) {
  const pos = [], cl = [], idx = [];
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) { pos.push(...fn(i / ns, j / nt)); const c = col(i / ns, j / nt); cl.push(c.r, c.g, c.b); }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a fan (scallop, clam, limpet): spread 'wide' radians from the hinge toward -z
const fan = (wide, R, H, ridges, deep, col) => surf(72, 24, (s, t) => {
  const a = (s - 0.5) * wide, rib = Math.abs(Math.cos(s * ridges * Math.PI)), r = R * t * (1 + 0.05 * rib * t) * (1 - (wide < TAU ? 0.12 * (2 * s - 1) ** 4 : 0));
  return [Math.sin(a) * r, H * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)) * (wide < TAU ? 1 - (2 * s - 1) ** 2 * 0.6 : 1) + deep * rib * t + 0.004, R * 0.5 - Math.cos(a) * r];
}, col);
// a coiled tube: turns, growing from the tip; R(k) distance from the axis, w(k) its thickness, up(k) height
const coil = (turns, R, w, up, col, ns = 140) => surf(ns, 16, (s, t) => {
  const a = s * turns * TAU, p = t * TAU, rr = R(s) + w(s) * Math.cos(p);
  return [Math.cos(a) * rr, up(s) + w(s) * Math.sin(p), Math.sin(a) * rr];
}, col);
// a body turned along x: rad(s) half width, high(s) half height
const spindle = (len, rad, high, col) => surf(64, 36, (s, t) => { const p = t * TAU; return [(s - 0.5) * len, high(s) * (Math.sin(p) > 0 ? Math.sin(p) : Math.sin(p) * 0.25), -rad(s) * Math.cos(p)]; }, col);
const bell = (s, e = 0.5) => Math.max(0, Math.sin(Math.PI * s)) ** e;
const ridge = (s, n) => Math.abs(Math.sin(s * n * Math.PI));

const SHELLS = [
  // limpet
  () => [fan(TAU, 0.058, 0.042, 18, 0.006, (s, t) => mixc(0x6a4a38, 0xd8b890, t * 0.6 + 0.4 * ridge(s, 18))).translate(0, 0, -0.029)],
  // scallop, pink, with its two ears
  () => [fan(2.3, 0.14, 0.03, 13, 0.011, (s, t) => mixc(0xffd9d2, 0xe8486a, 0.25 + 0.55 * ridge(s, 13) + 0.3 * ridge(t, 4) - 0.2 * t)).translate(0, 0, 0.005),
    surf(10, 2, (s, t) => [(s - 0.5) * 0.075, 0.012 - 0.008 * t, 0.055 + t * 0.022], () => C(0xf08a9a))],
  // turban snail
  () => [coil(3.2, (s) => 0.046 * s * s + 0.003, (s) => 0.006 + 0.028 * s ** 1.6, (s) => 0.062 - 0.035 * s, (s, t) => mixc(0xf6c278, 0x9a4a1c, ridge(s, 26) * 0.55 + (Math.sin(t * TAU) < 0 ? 0.3 : 0) + 0.2 * ridge(t, 5))).rotateY(0.8)],
  // cowrie, spotted
  () => [spindle(0.13, (s) => 0.045 * bell(s, 0.55), (s) => 0.052 * bell(s, 0.55), (s, t) => {
    const n = Math.sin(s * 47 + Math.sin(t * 31) * 2) * Math.sin(t * 58 + Math.sin(s * 23) * 2);
    return n > 0.35 && t > 0.03 && t < 0.47 ? C(0x4a220e) : mixc(0xf4dcae, 0xb8783c, Math.sin(t * TAU) * 0.6);
  }).rotateY(0.5)],
  // cone, white with brown marks
  () => [spindle(0.14, (s) => (s < 0.78 ? 0.006 + 0.04 * (s / 0.78) : 0.046 * Math.sqrt(Math.max(0, 1 - ((s - 0.78) / 0.22) ** 2))), (s) => (s < 0.78 ? 0.006 + 0.036 * (s / 0.78) : 0.042 * Math.sqrt(Math.max(0, 1 - ((s - 0.78) / 0.22) ** 2))),
    (s, t) => (Math.sin(s * 30 + 2.2 * Math.abs(((t * 14) % 2) - 1)) > 0.55 || (s > 0.82 && Math.sin(s * 120) > 0) ? C(0x9a5a2a) : C(0xfbf4e4))).rotateY(-0.6)],
  // mussel, blue
  () => [spindle(0.15, (s) => 0.043 * Math.sin(Math.PI * s ** 1.5) ** 0.65 + 0.001, (s) => 0.032 * bell(s ** 1.3, 0.7), (s, t) => mixc(0x0e1a44, 0x4f7fd0, ridge(s + 0.2 * Math.sin(t * TAU), 9) * 0.5 + (t > 0.18 && t < 0.3 ? 0.45 : 0))).rotateY(2.3)],
  // sand dollar with its five petals
  () => [surf(100, 30, (s, t) => { const a = s * TAU, r = 0.068 * t; return [Math.cos(a) * r, 0.02 * (1 - t ** 4) + 0.003, -Math.sin(a) * r]; }, (s, t) => {
    const a = s * TAU - Math.PI / 2, d = Math.abs(((a / TAU * 5 + 0.5 + 10) % 1) - 0.5) / 5 * TAU * t, w = 0.3 * Math.sin(Math.PI * Math.min(1, t / 0.68));
    return t > 0.08 && t < 0.68 && Math.abs(d - w * 0.55) < 0.045 ? C(0x8a6e58) : t > 0.93 ? C(0xc8ab8c) : C(0xf1e2cc);
  })],
  // auger: a long spire with a spiral groove
  () => [surf(130, 30, (s, t) => { const p = t * TAU, k = (0.002 + 0.033 * s ** 0.85) * (0.78 + 0.22 * Math.abs(Math.sin(s * 9 * Math.PI + p / 2))) * (s > 0.93 ? Math.sqrt(Math.max(0, 1 - ((s - 0.93) / 0.07) ** 2)) : 1); return [k * Math.cos(p), 0.026 + k * 0.8 * Math.sin(p), -0.07 + 0.14 * s]; },
    (s, t) => mixc(0xe4d2f4, 0x62429a, Math.abs(Math.sin(s * 9 * Math.PI + t * Math.PI)) < 0.35 ? 1 : 0.15)).rotateY(0.7)],
  // clam, ringed
  () => [fan(3.3, 0.105, 0.035, 1, 0.0, (s, t) => mixc(0xfff0b8, 0xd07c18, ridge(t + 0.03 * Math.sin(s * 9), 6) ** 4 + 0.25 * t))],
  // abalone: a pearly ear with a row of holes
  () => [surf(70, 40, (s, t) => { const a = s * TAU, r = t; return [0.072 * r * Math.cos(a), 0.035 * (1 - r ** 3) + 0.003, -0.05 * r * Math.sin(a)]; }, (s, t) => mixc(mixc(0x2f9a8a, 0x8fd8b0, Math.sin(s * 9 + t * 7)).getHex(), 0xb878c8, Math.sin(t * 14 + s * 25) * 0.6)).rotateY(-0.3),
    ...[0, 1, 2, 3, 4].map((i) => ball(0.0065, -0.035 + i * 0.018, 0.03 - (i - 2) ** 2 * 0.0015, -0.022 + (i - 2) ** 2 * 0.001, 1, 0.5, 1))],
  // conch with knobs
  () => { const k = [coil(3, (s) => 0.03 * s, (s) => 0.005 + 0.033 * s ** 1.4, (s) => 0.05 - 0.02 * s, (s, t) => mixc(0xffd8b0, 0xd8482c, (Math.sin(t * TAU) < 0.2 ? 0.35 : 0.1) + ridge(s, 20) * 0.65)).rotateY(1.4)];
    for (let i = 0; i < 9; i++) { const s = 0.45 + i * 0.065, a = s * 3 * TAU - 1.4, r = 0.03 * s + 0.03 * s ** 1.4; k.push(new THREE.ConeGeometry(0.009, 0.026, 10).translate(0, 0.012, 0).rotateZ(-0.7).rotateY(-a).translate(Math.cos(a) * r, 0.05 - 0.02 * s + 0.022 * s, Math.sin(a) * r)); }
    return k; },
];

export function shells(u) {
  const gloss = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide, emissive: 0x141010, transparent: true });
  const tint = [null, null, null, null, null, null, null, null, null, 0x6a5a58, 0xf08a5a];
  return SHELLS.map((make, i) => {
    const g = new THREE.Group(); g.name = 'shell';
    const parts = make().map((geo) => {
      if (!geo.attributes.color) { const c = C(tint[i] ?? 0x888888), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let j = 0; j < n; j++) a.set([c.r, c.g, c.b], j * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
      return geo.index ? geo.toNonIndexed() : geo;
    });
    const one = new THREE.BufferGeometry();                      // one mesh a shell
    for (const n of ['position', 'normal', 'color']) { const all = parts.flatMap((p) => Array.from(p.attributes[n].array)); one.setAttribute(n, new THREE.Float32BufferAttribute(all, 3)); }
    const m = new THREE.Mesh(one.scale(u, u, u), gloss); m.name = 'shell-mesh'; g.add(m);
    return g;
  });
}

export const BOX = { x: 0.70, z: -0.01, w: 0.80, d: 0.60 };
export const slot = (i) => [BOX.x - 0.285 + (i % 4) * 0.19, BOX.z - 0.19 + Math.floor(i / 4) * 0.19];
export function box(u) {
  const g = new THREE.Group(); g.name = 'box';
  const { x, z, w, d } = BOX, b = (W, H, D, X, Y, Z, r = 0.009) => rbox(W, H, D, r, 3).translate(X, Y, Z);
  g.add(solid(u, mat.wood(u, 0xb57a42, { along: 'x' }), 'box-wood',
    b(w + 0.06, 0.07, 0.036, x, 0.035, z - d / 2 - 0.012), b(w + 0.06, 0.07, 0.036, x, 0.035, z + d / 2 + 0.012),
    b(0.036, 0.07, d, x - w / 2 - 0.012, 0.035, z), b(0.036, 0.07, d, x + w / 2 + 0.012, 0.035, z),
    ...[-0.19, 0, 0.19].map((o) => b(0.014, 0.046, d, x + o, 0.023, z, 0.004)),
    ...[-0.095, 0.095].map((o) => b(w, 0.044, 0.014, x, 0.022, z + o, 0.004))));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x1c2f78, roughness: 1, emissive: 0x070c24 }), 'velvet', b(w, 0.014, d, x, 0.006, z, 0.005)));
  g.add(still(u, [-1, 1].flatMap((s) => [-1, 1].map((t) => [ball(0.012, x + s * (w / 2 + 0.012), 0.071, z + t * (d / 2 + 0.012), 1, 0.4, 1), 0xe8c060])), 'brass', { glow: 0.3, roughness: 0.3 }));
  return g;
}

// the beach: pale sand, wet toward the top, a lace of foam that comes and goes, the sea beyond
export function beach(u) {
  const uni = { uF: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: uni,
    vertexShader: 'varying vec2 p; void main(){ p = position.xz / ' + u.toFixed(6) + '; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float uF;
float hs(vec2 q){return fract(sin(dot(q,vec2(12.99,78.23)))*43758.55);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){
  float edge = -0.40 + uF + 0.022*sin(p.x*13.+1.) + 0.012*sin(p.x*31.) + 0.02*ns(p*14.);
  vec3 c = vec3(0.90,0.79,0.60) * (0.9 + 0.1*ns(p*9.) + 0.14*(ns(p*170.)-0.5));
  c = mix(c, c*vec3(0.72,0.70,0.68), smoothstep(edge+0.13, edge+0.05, p.y));
  c = mix(c, vec3(0.16,0.55,0.62) + 0.06*sin(p.x*20.+p.y*60.), smoothstep(edge-0.01, edge-0.09, p.y)*0.95);
  float foam = smoothstep(0.035,0.0,abs(p.y-edge)) * (0.45 + 0.55*smoothstep(0.3,0.7,ns(p*55.)));
  c = mix(c, vec3(0.97,0.98,0.96), foam);
  float a = smoothstep(0.19,0.27,p.x) * smoothstep(1.50,1.40,p.x) * smoothstep(-0.56,-0.48,p.y) * smoothstep(0.55,0.42,p.y);
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(1.35 * u, 1.14 * u).rotateX(-Math.PI / 2).translate(0.845 * u, -0.004 * u, -0.005 * u);
  const mesh = new THREE.Mesh(g, m); mesh.name = 'sand'; mesh.renderOrder = -1;
  return { mesh, uni };
}

// a hermit crab facing -x, in a golden shell
export function crab(u) {
  const g = new THREE.Group(); g.name = 'crab';
  const gold = surf(150, 20, (s, t) => { const a = s * 3 * TAU, p = t * TAU, R = 0.038 * s, w = (0.006 + 0.047 * s ** 1.5) * (1 + 0.05 * Math.sin(s * 140)); return [Math.cos(a) * (R + w * Math.cos(p)), lerp(0.14, 0.06, s) + w * Math.sin(p), Math.sin(a) * (R + w * Math.cos(p))]; }, (s) => mixc(0xffd04a, 0xc8861a, ridge(s, 22) ** 3));
  const shell = new THREE.Mesh(gold.rotateY(-0.5).scale(u, u, u).translate(0.025 * u, 0, 0), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.22, emissive: 0x5a3a05, side: THREE.DoubleSide }));
  shell.name = 'gold-shell'; g.add(shell);
  const body = new THREE.Group(); body.name = 'crab-body'; g.add(body);
  const red = 0xd8532c, list = [[ball(0.036, -0.045, 0.045, 0, 1.2, 0.85, 1), red]];
  for (const s of [-1, 1]) {
    list.push([tube([[-0.055, 0.06, s * 0.016], [-0.075, 0.1, s * 0.022], [-0.085, 0.125, s * 0.026]], 0.006, 10), red], [ball(0.012, -0.087, 0.133, s * 0.027), 0x141010], [ball(0.0035, -0.096, 0.138, s * 0.029), 0xffffff]);
    list.push([tube([[-0.05, 0.04, s * 0.03], [-0.085, 0.05, s * 0.06], [-0.11, 0.035, s * 0.05]], 0.011, 14), red], [ball(0.022, -0.125, 0.034, s * 0.047, 1.3, 0.8, 0.85), 0xe8693a]);
    for (const k of [0, 1]) list.push([tube([[-0.035 + k * 0.035, 0.04, s * 0.03], [-0.035 + k * 0.05, 0.055, s * (0.075 + k * 0.008)], [-0.045 + k * 0.07, 0.006, s * (0.098 + k * 0.006)]], 0.007, 14), k ? 0xc04624 : red]);
  }
  body.add(still(u, list, 'crab-legs', { glow: 0.3, roughness: 0.5 }));
  return { g, body };
}
