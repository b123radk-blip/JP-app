// Props of 醤油: the glass soy sauce bottle with its red two-spout cap, the white dish, the sushi, the sticks, and the sauce itself.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const lathe = (u, pts, seg = 48, from = 0, len = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * u, y * u)), seg, from, len);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.12, roughness: 0.4, ...o });
const mesh = (geo, m, name) => { const o = new THREE.Mesh(geo, m); o.name = name; return o; };

// ---- the sauce: red-brown where it is thin (at the edges), black in its depth, with a hard shine ----
export function liquid(u, level = 9) {
  const U = { uLevel: { value: level * u } };
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'varying vec3 vN, vV; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.), c = modelMatrix * vec4(0., 0., 0., 1.); vH = (w.y - c.y) / length(modelMatrix[1].xyz); vN = normalize(normalMatrix * normal); vec4 v = viewMatrix * w; vV = -v.xyz; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float uLevel; varying vec3 vN, vV; varying float vH; void main(){ if (vH > uLevel) discard;
      vec3 n = normalize(vN), e = normalize(vV); float f = abs(dot(n, e));
      vec3 col = mix(vec3(.23, .030, .006), vec3(.010, .0018, .001), smoothstep(.15, .8, f));
      if (!gl_FrontFacing) col = vec3(.05, .008, .003);
      else { col += vec3(1., .82, .62) * pow(max(0., dot(n, normalize(vec3(-.55, .45, .7)))), 60.) * .8; col += vec3(.5, .13, .02) * pow(max(0., dot(n, normalize(vec3(.8, -.15, .55)))), 8.) * .3; }
      gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` });
  m.userData.U = U; return m;
}

// ---- the bottle: origin at its middle (0.2 above the foot) ----
export const MID = 0.2, SPOUT = [0.082, 0.205];
export function bottle(u) {
  const group = new THREE.Group(); group.name = 'bottle';
  const body = new THREE.Group(); body.position.y = -MID * u; group.add(body);
  const shell = [[0, 0.004], [0.08, 0], [0.098, 0.012], [0.112, 0.055], [0.114, 0.095], [0.103, 0.145], [0.078, 0.2], [0.053, 0.25], [0.043, 0.29], [0.043, 0.33]];
  const sauce = liquid(u, 0.065);
  const inside = [[0, 0.016], [0.078, 0.016], [0.092, 0.025], [0.103, 0.06], [0.105, 0.095], [0.095, 0.142], [0.071, 0.196], [0.047, 0.247], [0.036, 0.29], [0.036, 0.325], [0, 0.325]];
  const s = mesh(lathe(u, inside).translate(0, -MID * u, 0), sauce, 'bottle-sauce'); group.add(s);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdcecf0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.17, depthWrite: false });
  const g = mesh(lathe(u, shell), glass, 'bottle-glass'); g.renderOrder = 2; body.add(g);
  const shine = new THREE.MeshBasicMaterial({ color: 0xfff1de, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending });
  const out = shell.slice(2, 9).map(([r, y]) => [r + 0.0015, y]);
  const h = mesh(merge([[-0.75, 0.13], [-0.5, 0.04], [0.95, 0.07]].map(([a, w]) => lathe(u, out, 4, a, w))), shine, 'bottle-shine'); h.renderOrder = 3; body.add(h);
  body.add(solid(u, mat.glass(0xe8f4f4, 0.5), 'bottle-foot', G.torus(0.088, 0.007, Math.PI * 2, 0, 0.01, 0).rotateX(Math.PI / 2).translate(0, 0.01, -0.01), G.torus(0.045, 0.005, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.33, 0)));
  const red = mat.lacquer(0xc4160f); red.emissiveIntensity = 0.22;
  const cap = lathe(u, [[0.046, 0.318], [0.058, 0.322], [0.06, 0.336], [0.052, 0.345], [0.05, 0.385], [0.058, 0.396], [0.056, 0.408], [0.04, 0.418], [0.018, 0.424], [0, 0.425]]);
  const spout = (s) => new THREE.CylinderGeometry(0.008 * u, 0.018 * u, 0.05 * u, 20).rotateZ(-s * Math.PI * 0.4).translate(s * 0.062 * u, 0.4 * u, 0);
  body.add(mesh(merge([cap, spout(1), spout(-1)]), red, 'cap'));
  return { group, sauce: sauce.userData.U };
}

// ---- the dish and the pool in it ----
export const POOL = 0.024;
export function dish(u) {
  const china = mat.china(0xf6f2ea); china.emissiveIntensity = 0.2;
  return mesh(lathe(u, [[0, 0.004], [0.105, 0.004], [0.11, 0], [0.125, 0.002], [0.163, 0.034], [0.166, 0.042], [0.158, 0.045], [0.15, 0.04], [0.125, 0.022], [0.112, 0.018], [0, 0.018]], 64), china, 'dish');
}
export function pool(u) {
  const U = { k: { value: 0 }, rt: { value: -1 }, ra: { value: 0 }, at: { value: new THREE.Vector2() } };
  const m = mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, rt, ra; uniform vec2 at; varying vec2 q; void main(){ float r = length(q);
      vec3 col = mix(vec3(.012, .002, .001), vec3(.4, .085, .01), smoothstep(.55, .99, r));
      float d = length(q - at), wave = sin(d * 30. - rt * 17.) * smoothstep(rt * 1.7 + .05, rt * 1.7 - .25, d) * exp(-d * 1.2) * ra;
      col += vec3(.75, .36, .14) * max(0., wave) * .75; col *= 1. - .45 * max(0., -wave);
      vec2 g = (q - vec2(-.42, .34)) * vec2(1.7, 4.2); col += vec3(1., .86, .68) * exp(-dot(g, g) * 2.) * .75;
      gl_FragColor = vec4(col, k);\n#include <colorspace_fragment>\n}` }), 'pool');
  m.userData.U = U; return m;
}

// ---- smooth rounded shape: a ball pushed toward a box (e < 1), then bent and coloured ----
function blob(u, w, h, d, e, bend, col, seg = 48) {
  const g = new THREE.SphereGeometry(1, seg, 28), p = g.attributes.position, c = new Float32Array(p.count * 3), C = new THREE.Color();
  const pw = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  for (let i = 0; i < p.count; i++) {
    let x = pw(p.getX(i), e) * w / 2, y = pw(p.getY(i), e) * h / 2, z = pw(p.getZ(i), e) * d / 2;
    if (bend) y += bend(x / (w / 2), z / (d / 2), y);
    p.setXYZ(i, x * u, y * u, z * u); C.set(col(x / (w / 2), y, z / (d / 2))); c.set([C.r, C.g, C.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---- sushi: origin in the middle of the rice bottom; long side along x. Returns the fish's soy uniforms. ----
export function nigiri(u, kind) {
  const group = new THREE.Group(); group.name = `sushi-${kind}`;
  const rice = [[blob(u, 0.17, 0.062, 0.088, 0.75, null, () => 0xe9e4d6, 32).translate(0, 0.031 * u, 0), 0xe9e4d6]];
  for (let i = 0; i < 130; i++) {
    const a = hash(i, 1) * Math.PI * 2, t = Math.acos(2 * hash(i, 2) - 1), v = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)].map((n) => Math.sign(n) * Math.abs(n) ** 0.75);
    const gr = new THREE.SphereGeometry(1, 8, 6).scale(0.0095 * u, 0.0052 * u, 0.0058 * u).rotateY(hash(i, 3) * 3).rotateZ((hash(i, 4) - 0.5) * 1.4).translate(v[0] * 0.083 * u, (0.031 + v[1] * 0.03) * u, v[2] * 0.043 * u);
    rice.push([gr, i % 3 ? 0xf7f3e8 : 0xfffdf6]);
  }
  const merged = still(1, rice, `rice-${kind}`, { glow: 0.14 }); group.add(merged);
  const colour = {
    tuna: (x, y, z) => (Math.sin(x * 9 + z * 3 + Math.sin(z * 4)) > 0.93 ? 0xc2453c : 0xa3141a),
    salmon: (x, y, z) => (Math.sin(x * 13 + z * 4.5) > 0.72 ? 0xffc9a0 : 0xf2661f),
    shrimp: (x, y, z) => (Math.abs(z) < 0.09 ? 0xfff0e2 : Math.sin(x * 15 - Math.abs(z) * 3) > 0.35 ? 0xee5a28 : 0xffd9c4),
  }[kind];
  const U = { uEdge: { value: -0.2 * u }, uWet: { value: 0 } };
  const fm = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.18, emissive: 0xffffff, emissiveIntensity: 1 });
  fm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uEdge, uWet; float soy = 0.;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nsoy = uWet * (1. - smoothstep(uEdge - ${(0.014 * u).toFixed(5)}, uEdge + ${(0.014 * u).toFixed(5)}, vAt.x + sin(vAt.z * ${(150 / u).toFixed(3)}) * ${(0.006 * u).toFixed(5)})); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .008, .002), soy * .92);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .08, soy);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .14;');
  };
  fm.customProgramCacheKey = () => 'soy-fish';
  const fish = mesh(blob(u, 0.215, 0.034, 0.1, 0.62, (x, z) => -0.034 * Math.abs(x) ** 2.6 - 0.016 * z * z, colour), fm, `fish-${kind}`);
  fish.position.y = 0.074 * u; group.add(fish);
  if (kind === 'shrimp') group.add(still(u, [[G.sphere(0.03, 0.12, 0.058, 0.014, 1, 0.3, 0.55).rotateZ(-0.1), 0xe8501f], [G.sphere(0.028, 0.12, 0.045, -0.016, 1, 0.3, 0.55).rotateZ(-0.25), 0xf06a30]], 'tail', { glow: 0.14 }));
  return { group, U };
}

// ---- chopsticks: tip at the origin, running along +x ----
export function stick(u) {
  const g = new THREE.Group(); g.name = 'stick';
  const wood = mat.lacquer(0x2b140c), band = mat.lacquer(0xb8862c);
  g.add(solid(u, wood, 'stick-wood', new THREE.CylinderGeometry(0.0105, 0.0042, 0.44, 12).rotateZ(-Math.PI / 2).translate(0.22, 0, 0), new THREE.SphereGeometry(0.0042, 10, 8), new THREE.SphereGeometry(0.0105, 10, 8).scale(0.6, 1, 1).translate(0.44, 0, 0)));
  g.add(solid(u, band, 'stick-band', new THREE.CylinderGeometry(0.0102, 0.0101, 0.012, 12).rotateZ(-Math.PI / 2).translate(0.385, 0, 0), new THREE.CylinderGeometry(0.0105, 0.0103, 0.006, 12).rotateZ(-Math.PI / 2).translate(0.41, 0, 0)));
  return g;
}

// ---- the counter, board and ginger ----
export function counter(u) {
  const g = new THREE.Group(); g.name = 'counter';
  const slate = mat.stone(u, 0x2b3036); slate.roughness = 0.55; slate.emissiveIntensity = 0.1;
  g.add(solid(u, slate, 'slate', rbox(1.1, 0.06, 0.62, 0.012).translate(0, -0.03, 0)));
  return g;
}
export function board(u) {
  const g = new THREE.Group(); g.name = 'board';
  const wood = mat.wood(u, 0xb98248, { along: 'x' });
  g.add(solid(u, wood, 'board-top', rbox(0.43, 0.034, 0.34, 0.01).translate(0, 0.045, 0), rbox(0.05, 0.03, 0.3, 0.006).translate(-0.16, 0.015, 0), rbox(0.05, 0.03, 0.3, 0.006).translate(0.16, 0.015, 0)));
  const ginger = [];
  for (let i = 0; i < 11; i++) ginger.push([new THREE.SphereGeometry(1, 20, 12).scale(0.032 * u, 0.006 * u, 0.022 * u).rotateZ((hash(i, 7) - 0.5) * 1.3).rotateX((hash(i, 8) - 0.3) * 0.9).rotateY(hash(i, 9) * 6).translate((0.16 + (hash(i, 5) - 0.5) * 0.04) * u, (0.07 + i * 0.0035) * u, (-0.1 + (hash(i, 6) - 0.5) * 0.035) * u), i % 2 ? 0xf3b7a8 : 0xf8cdbb]);
  g.add(still(1, ginger, 'ginger', { glow: 0.14 }));
  return g;
}
export const rest = (u) => solid(u, mat.china(0x39516b), 'hashioki', rbox(0.035, 0.024, 0.1, 0.01).translate(0, 0.012, 0));
export function drop(u, material) {
  const pts = [[0, 0], [0.011, 0.004], [0.017, 0.016], [0.015, 0.027], [0.008, 0.038], [0.0035, 0.048], [0, 0.056]].map(([r, y]) => [r, y - 0.056]);
  return mesh(lathe(u, pts, 24), material, 'drop');
}
export function stream(u, material) {
  const U = { uPh: { value: 0 } }, m = material.clone(); m.uniforms = { ...THREE.UniformsUtils.clone(material.uniforms), ...U };
  m.vertexShader = m.vertexShader.replace('void main(){', 'uniform float uPh; void main(){ vec3 P = position; float s = -P.y; P.xz *= 1. + .22 * sin(s * 26. - uPh * 40.) * s; P.x += ' + (0.016 * u).toFixed(5) + ' * (1. - (1. - s) * (1. - s));').replace('vec4(position, 1.), c', 'vec4(P, 1.), c');
  const o = mesh(new THREE.CylinderGeometry(0.0095 * u, 0.0068 * u, 1, 14, 24, false).translate(0, -0.5, 0), m, 'stream'); o.userData.U = m.uniforms; o.frustumCulled = false; return o;
}
