// Props of 門: the temple gate (steps, pillars, brackets, curved tiled roof), its two doors, the walls, stone lanterns,
// the monk, the cedars, and the painted garden with its pagoda behind the doorway. Plan units: C is the gate's middle.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const C = 0.83, FLOOR = 0.135, DOOR_W = 0.2, DOOR_H = 0.462;
const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const cyl = (rt, rb, h, x, y, z, s = 28) => new THREE.CylinderGeometry(rt, rb, h, s).translate(x, y, z);
const tube = (pts, r, seg = 24, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs, false);
const lathe = (pts, x, y, z, seg = 32) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).translate(x, y, z);
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r).translate(x, y, z);

// ---- the roof: a surface from the eave (v 0) to the ridge (v 1), its corners turned up ----
const HALF = (v) => 0.435 - 0.135 * v;
const roofAt = (s, v) => [C + s * HALF(v), 0.722 + 0.215 * v ** 1.45 + 0.075 * Math.abs(s) ** 4 * (1 - v) ** 2, 0.2 - 0.23 * v];
function sheet(lift, nu = 40, nv = 14) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = roofAt(p.getX(i) * 2, p.getY(i) + 0.5); p.setXYZ(i, x, y + lift, z); }
  g.computeVertexNormals(); return g;
}
export function gate(u) {
  const g = new THREE.Group(); g.name = 'gate';
  const wood = mat.wood(u, 0x6a3f26, { along: 'y', light: 0.16 });
  const beam = mat.wood(u, 0x5a321f, { along: 'x', light: 0.16 });
  const stone = mat.stone(u, 0x77797c);
  const tile = new THREE.MeshStandardMaterial({ color: 0x4b5866, emissive: 0x4b5866, emissiveIntensity: 0.14, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide });
  const posts = [-0.242, 0.242].map((x) => cyl(0.043, 0.047, 0.515, C + x, FLOOR + 0.257, 0));
  g.add(solid(u, wood, 'pillars', ...posts));
  const beams = [box(0.62, 0.05, 0.07, C, 0.622, 0, 0.012), box(0.68, 0.03, 0.09, C, 0.705, 0, 0.008), box(0.4, 0.022, 0.05, C, FLOOR + 0.011, 0.005), box(0.42, 0.03, 0.03, C, 0.66, -0.02)];
  for (const x of [-0.242, -0.121, 0, 0.121, 0.242]) beams.push(box(0.035, 0.024, 0.08, C + x, 0.656, 0.012), box(0.074, 0.018, 0.09, C + x, 0.675, 0.016), box(0.022, 0.02, 0.13, C + x, 0.678, 0.045), box(0.1, 0.015, 0.1, C + x, 0.691, 0.02));
  for (let i = 0; i <= 26; i++) beams.push(box(0.012, 0.016, 0.16, C - 0.4 + i * 0.8 / 26, 0.718 + 0.06 * Math.abs(i / 13 - 1) ** 4, 0.11, 0.002));
  g.add(solid(u, beam, 'beams', ...beams));
  const tiles = [sheet(0)];
  for (let i = 0; i <= 22; i++) {
    const s = i / 11 - 1, pts = [0, 0.2, 0.45, 0.72, 1].map((v) => { const [x, y, z] = roofAt(s, v); return [x, y + 0.01, z]; });
    tiles.push(tube(pts, 0.0105, 20, 10), new THREE.SphereGeometry(0.0135, 14, 10).translate(...pts[0]));
  }
  tiles.push(tube([-1, -0.5, 0, 0.5, 1].map((s) => roofAt(s, 0).map((n, k) => n - (k === 1 ? 0.01 : 0))), 0.011, 40));
  const ridge = [-1.08, -0.8, -0.4, 0, 0.4, 0.8, 1.08].map((s) => [C + s * 0.3, 0.952 + 0.04 * s ** 4, -0.03]);
  tiles.push(tube(ridge, 0.024, 40, 12), tube(ridge.map(([x, y, z]) => [x, y + 0.025, z]), 0.012, 40));
  for (const s of [-1, 1]) {
    tiles.push(tube([0, 0.3, 0.6, 1].map((v) => { const [x, y, z] = roofAt(s, v); return [x, y + 0.018, z]; }), 0.018, 20, 10));
    tiles.push(new THREE.SphereGeometry(0.032, 18, 12).scale(0.8, 1.25, 0.8).translate(C + s * 0.33, 1.005, -0.03), tube([[C + s * 0.33, 1.02, -0.03], [C + s * 0.355, 1.055, -0.03], [C + s * 0.335, 1.08, -0.03]], 0.01));
  }
  g.add(solid(u, tile, 'roof', ...tiles));
  const under = sheet(-0.012, 30, 8);
  const shade = new THREE.MeshStandardMaterial({ color: 0x241610, emissive: 0x241610, emissiveIntensity: 0.2, roughness: 0.9, side: THREE.DoubleSide });
  g.add(solid(u, shade, 'eave-under', under));
  g.add(solid(u, stone, 'steps', box(0.74, 0.045, 0.39, C, 0.0225, 0.13, 0.008), box(0.66, 0.045, 0.32, C, 0.0675, 0.095, 0.008), box(0.6, 0.045, 0.26, C, 0.1125, 0.065, 0.008),
    ...[-0.242, 0.242].map((x) => lathe([[0, 0], [0.074, 0], [0.072, 0.014], [0.054, 0.03], [0.05, 0.038], [0, 0.038]], C + x, FLOOR - 0.002, 0))));
  return g;
}

// mossy earth with flat stepping stones up to the steps
export function ground(u) {
  const g = new THREE.Group(); g.name = 'ground';
  g.add(solid(u, mat.stone(u, 0x2c3a2a), 'earth', box(1.2, 0.02, 0.5, C, -0.011, 0.13, 0.008)));
  g.add(solid(u, mat.stone(u, 0x80848a), 'stepping', ...[[0, 0.365, 0.2], [-0.015, 0.43, 0.14]].map(([x, z, w]) => box(w, 0.012, 0.055, C + x, 0.002, z, 0.005))));
  return g;
}

// ---- walls with a tiled top, and the two lanterns ----
export function walls(u) {
  const g = new THREE.Group(); g.name = 'walls';
  const white = mat.plaster(u, 0xcfc6b0); white.emissiveIntensity = 0.14;
  const plaster = [], trim = [], tiles = [];
  for (const s of [-1, 1]) {
    const x = C + s * 0.44, w = 0.31;
    plaster.push(box(w, 0.35, 0.06, x, 0.225, -0.03));
    for (const y of [0.2, 0.26, 0.32]) trim.push(box(w, 0.009, 0.004, x, y, 0.002, 0.0015));
    trim.push(box(w, 0.022, 0.07, x, 0.4, -0.03));
    for (const side of [1, -1]) tiles.push(box(w + 0.012, 0.012, 0.075, 0, 0, 0).rotateX(side * 0.55).translate(x, 0.432, -0.03 + side * 0.032));
    for (let i = 0; i < 10; i++) { const tx = x - w / 2 + 0.016 + i * (w - 0.032) / 9; tiles.push(tube([[tx, 0.46, -0.03], [tx, 0.438, 0.008], [tx, 0.42, 0.036]], 0.0085, 8), new THREE.SphereGeometry(0.0105, 10, 8).translate(tx, 0.42, 0.036)); }
    tiles.push(tube([[x - w / 2, 0.466, -0.03], [x, 0.466, -0.03], [x + w / 2, 0.466, -0.03]], 0.015, 12));
  }
  g.add(solid(u, white, 'plaster', ...plaster));
  g.add(solid(u, mat.wood(u, 0x8a6a48, { light: 0.14 }), 'wall-trim', ...trim));
  const tile = new THREE.MeshStandardMaterial({ color: 0x4b5866, emissive: 0x4b5866, emissiveIntensity: 0.14, roughness: 0.45, metalness: 0.25 });
  g.add(solid(u, tile, 'wall-tiles', ...tiles));
  const stone = [box(0.31, 0.055, 0.08, C - 0.44, 0.028, -0.025), box(0.31, 0.055, 0.08, C + 0.44, 0.028, -0.025)];
  for (const x of [C - 0.47, C + 0.47]) {
    stone.push(lathe([[0, 0], [0.062, 0], [0.058, 0.025], [0.032, 0.04], [0.022, 0.06], [0.019, 0.14], [0.028, 0.155], [0.055, 0.172], [0.055, 0.186], [0, 0.186]], x, 0, 0.22));
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; stone.push(box(0.014, 0.062, 0.014, x + Math.cos(a) * 0.043, 0.216, 0.22 + Math.sin(a) * 0.043, 0.003)); }
    stone.push(lathe([[0, 0.246], [0.052, 0.246], [0.09, 0.254], [0.088, 0.264], [0.05, 0.283], [0.022, 0.3], [0.012, 0.31], [0.022, 0.326], [0.014, 0.342], [0, 0.35]], x, 0, 0.22));
  }
  g.add(solid(u, mat.stone(u, 0x8a8c88), 'lanterns', ...stone));
  const fire = new THREE.MeshBasicMaterial({ color: 0xffb04a });
  g.add(solid(u, fire, 'flames', ...[C - 0.47, C + 0.47].map((x) => new THREE.SphereGeometry(0.027, 16, 12).scale(1, 1.15, 1).translate(x, 0.215, 0.22))));
  return g;
}

// ---- one door: origin at its hinge, running toward the middle (s = +1 the left door, -1 the right) ----
export function door(u, s) {
  const g = new THREE.Group(); g.name = s > 0 ? 'door-l' : 'door-r';
  const wood = mat.wood(u, 0x53301d, { along: 'y', light: 0.17 });
  const planks = [0, 1, 2, 3].map((i) => box(0.049, DOOR_H, 0.028, s * (0.025 + i * 0.05), DOOR_H / 2, 0, 0.004));
  for (const y of [0.025, DOOR_H - 0.025, DOOR_H * 0.5]) planks.push(box(DOOR_W - 0.004, 0.03, 0.012, s * 0.1, y, 0.018, 0.003));
  g.add(solid(u, wood, 'planks', ...planks));
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, emissive: 0x141416, roughness: 0.35, metalness: 0.55 });
  const studs = [];
  for (const y of [0.09, 0.15, 0.315, 0.375]) for (let i = 0; i < 4; i++) studs.push(new THREE.SphereGeometry(0.0115, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(s * (0.027 + i * 0.049), y, 0.014));
  for (const y of [0.025, DOOR_H - 0.025]) studs.push(box(0.07, 0.022, 0.006, s * 0.035, y, 0.026, 0.002));
  studs.push(new THREE.SphereGeometry(0.018, 16, 10).scale(1, 1, 0.6).translate(s * 0.163, 0.25, 0.026), new THREE.TorusGeometry(0.026, 0.005, 10, 32).translate(s * 0.163, 0.222, 0.034));
  g.add(solid(u, iron, 'iron', ...studs));
  return g;
}

// ---- the monk, seen from behind: feet at the origin, facing -z ----
export function monk(u) {
  const g = new THREE.Group(); g.name = 'monk';
  const body = new THREE.Group(); g.add(body);
  const list = [
    [lathe([[0, 0.035], [0.064, 0.035], [0.058, 0.07], [0.044, 0.13], [0.043, 0.17], [0.047, 0.19], [0.026, 0.212], [0, 0.214]], 0, 0, 0), 0x2c2a35],
    [tube([[-0.038, 0.2, 0.012], [-0.005, 0.165, 0.046], [0.036, 0.11, 0.05]], 0.011), 0xb98a3c],
    [new THREE.SphereGeometry(0.03, 18, 12).translate(0, 0.232, 0), 0xb98a70],
    [lathe([[0, 0.3], [0.02, 0.292], [0.05, 0.268], [0.088, 0.24], [0.09, 0.234], [0.05, 0.248], [0, 0.262]], 0, 0, 0, 40), 0xc9a45c],
    ...[0.03, 0.052, 0.072].map((r) => [new THREE.TorusGeometry(r, 0.0022, 6, 40).rotateX(Math.PI / 2).translate(0, 0.302 - r * 0.73, 0), 0x8a6c34]),
    ...[-1, 1].map((s) => [tube([[s * 0.035, 0.19, 0], [s * 0.066, 0.145, 0], [s * 0.074, 0.115, -0.01]], 0.019, 12, 10), 0x2c2a35]),
    [cyl(0.006, 0.006, 0.34, 0.087, 0.17, -0.012, 10), 0x6b4626],
    [new THREE.TorusGeometry(0.022, 0.0045, 8, 24).translate(0.087, 0.355, -0.012), 0xd8ac4a],
    ...[-1, 1].map((s) => [new THREE.TorusGeometry(0.009, 0.0028, 6, 16).translate(0.087 + s * 0.022, 0.34, -0.012), 0xd8ac4a]),
  ];
  body.add(still(u, list, 'monk-body', { glow: 0.14 }));
  const feet = [-1, 1].map((s) => { const f = still(u, [[box(0.028, 0.045, 0.028, s * 0.024, 0.033, 0), 0xd9d2c2], [box(0.032, 0.015, 0.052, s * 0.024, 0.008, -0.006), 0x4a3220]], `foot${s}`, { glow: 0.14 }); g.add(f); return f; });
  return { group: g, body, feet };
}

// ---- cedars: a ragged spire per tree, one flat sheet per layer ----
export function cedars(u, trees, color, name) {
  const geos = trees.map(([x, h, w], j) => {
    const s = new THREE.Shape(), n = 17, side = [];
    for (const d of [1, -1]) { const p = []; for (let i = 0; i < n; i++) { const f = i / n, r = w * (1 - f) ** 0.7 * (0.8 + 0.4 * rnd(i + j * 20, d)), y = h * (0.14 + 0.84 * f); p.push([d * r, y - h * 0.012], [d * r * 0.4, y + h * 0.042]); } side.push(p); }
    s.moveTo(-w * 0.12, 0); s.lineTo(w * 0.12, 0); side[0].forEach(([a, b]) => s.lineTo(a, b)); s.lineTo(0, h * 1.04); side[1].reverse().forEach(([a, b]) => s.lineTo(a, b));
    return new THREE.ShapeGeometry(s).translate(x, 0, 0);
  });
  const m = new THREE.Mesh(merge(geos).scale(u, u, u), new THREE.MeshBasicMaterial({ color })); m.name = name; return m;
}

// ---- behind the doors: sun, hills, a far pagoda, maples and a straight stone path, painted on one sheet ----
export function garden(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52 * u, 0.52 * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float aa(float d){ return 1. - smoothstep(-.0015, .0015, d); }
    void main(){ float x = (q.x - .5) * .52, y = q.y * .52, H = .2; vec2 p = vec2(x, y);
      vec3 c = mix(vec3(1., .66, .25), vec3(.62, .42, .36), smoothstep(H, .5, y));
      c += vec3(.35, .28, .1) * exp(-dot(p - vec2(.02, .31), p - vec2(.02, .31)) * 90.) * (1. + .05 * sin(ph * 6.2831));
      c = mix(c, vec3(.55, .29, .2), aa(y - (H + .04 + .025 * sin(x * 17. + 1.) + .008 * n(p * 90.))));
      // pagoda: five roofs and a spire
      float pg = aa(max(abs(x) - .0025, abs(y - .395) - .035));
      for (int i = 0; i < 5; i++) { float k = float(i), b = H + .022 + k * .03, w = .058 - k * .007, ax = abs(x);
        pg = max(pg, aa(max(ax - w * .42, abs(y - b - .01) - .016)));
        float top = b + .03 - .016 * min(ax / w, 1.) + .006 * pow(ax / w, 3.); pg = max(pg, aa(max(ax - w, max(y - top, b + .014 + .005 * pow(ax / w, 3.) - y)))); }
      c = mix(c, vec3(.17, .055, .05), pg);
      if (y < H) { float d = H - y, z = 1. / (d + .025);
        c = mix(vec3(.62, .38, .12), vec3(.11, .12, .035), smoothstep(0., .14, d)) * (.85 + .3 * n(vec2(x * z * 14., z * 9.)));
        float half_ = .016 + d * .5, path = aa(abs(x) - half_);
        float joint = step(.9, fract(z * 1.15)) + step(.93, fract(x / half_ * 1.5 + floor(z * 1.15) * .5 + .25));
        c = mix(c, mix(vec3(.95, .7, .4), vec3(.4, .31, .26), smoothstep(0., .17, d)) * (1. - .35 * min(joint, 1.)) * (.9 + .2 * n(p * 220.)), path); }
      // maples: far pair, then near pair
      for (int i = 0; i < 6; i++) { float s = mod(float(i), 2.) * 2. - 1.; int r = i / 2;
        vec2 o = r == 0 ? vec2(s * .07, .232) : r == 1 ? vec2(s * .105, .266) : vec2(s * .158, .335);
        float R = r == 0 ? .032 : r == 1 ? .055 : .085, base = r == 0 ? .185 : r == 1 ? .14 : .05;
        c = mix(c, vec3(.1, .035, .025), aa(max(abs(x - o.x + s * (y - o.y) * .12) - R * .09, max(y - o.y, base - y))));
        vec2 e = (p - o) * vec2(1., 1.25); float d = length(e) - R * (.75 + .6 * n((p + float(i)) * 62.) + .25 * n(p * 190.) - .15);
        vec3 leaf = mix(vec3(.42, .035, .012), vec3(.95, .24, .03), n(p * 120. + float(i) * 3.)); leaf = mix(leaf, vec3(1., .55, .1), smoothstep(.3, 1., dot(normalize(e + 1e-5), vec2(-s * .7, .7))) * .6);
        c = mix(c, leaf, aa(d)); }
      gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'garden'; m.userData.U = U; return m;
}

// ---- the light that comes out: down the doorway, then fanning over the steps and into the mist ----
export function spill(u) {
  const U = { k: { value: 0 }, gap: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.96 * u, 0.62 * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, gap, ph; varying vec2 q; void main(){ float x = (q.x - .5) * .96, y = q.y * .62, F = ${FLOOR.toFixed(3)};
      float down = max(0., F - y) / F, w = gap * .5 + down * (.05 + gap * .45), edge = 1. - smoothstep(w - .02 - down * .05, w + .025 + down * .05, abs(x));
      float low = step(y, F) * edge * (.55 - .25 * down) * smoothstep(0., .035, y);
      float halo = exp(-(x * x / (.012 + gap * gap * .5) + pow((y - .27) / .2, 2.))) * .16;
      float a = atan(x, .5 - y), rays = (.5 + .5 * sin(a * 31. + sin(ph * 6.2831) * 1.5)) * (.5 + .5 * sin(a * 17. - ph * 6.2831)) * exp(-pow((y - .12) / .17, 2.)) * exp(-x * x * 14.) * .3;
      gl_FragColor = vec4(vec3(1., .62, .22), clamp((low * .85 + halo + rays) * k, 0., .62));\n#include <colorspace_fragment>\n}` }));
  m.name = 'spill'; m.renderOrder = 3; m.userData.U = U; m.userData.flies = true; return m;
}
