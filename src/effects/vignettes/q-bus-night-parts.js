// Props of バス: the city bus, the wet street, the shelter, the waiting figures, rain and reflections. All in u (u = 1).
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { pillow, ball, tube, still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

const box = (w, h, d, x, y, z, e = 0.25) => pillow(w, h, d, e).translate(x, y, z);
const rod = (r, a, b) => tube([a, b], r, 4);
const flat = (w, h, x, y, z) => new THREE.PlaneGeometry(w, h).translate(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
const lit = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...o });
const mesh = (list, mat, name) => { const m = new THREE.Mesh(mergeColored(list), mat); m.name = name; return m; };
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; g.add(...kids); return g; };
const glowing = (mat, k) => { mat.emissive = new THREE.Color(0xffffff); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = diffuseColor.rgb * ${k.toFixed(2)};`); }; mat.customProgramCacheKey = () => 'glow' + k; return mat; };

// a soft round glow or a streak, additive
export function halo(color, w, h, name, power = 2) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(color) }, a: { value: 1 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 c; uniform float a; varying vec2 q; void main(){ float d = max(0., 1. - length(q)); gl_FragColor = vec4(c, a * pow(d, ${power.toFixed(1)})); }` });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.name = name; p.renderOrder = 8; return p;
}

const RED = 0x9c1420, CREAM = 0xe6d3a8, DARK = 0x15121a;
export function makeBus() {
  const bus = new THREE.Group(), body = new THREE.Group(); bus.name = 'bus'; body.name = 'bus-body';
  const paint = [], Z = 0.101;
  const panel = (x0, x1, y0, y1, c, z = Z, d = 0.022) => paint.push([box(x1 - x0, y1 - y0, d, (x0 + x1) / 2, (y0 + y1) / 2, z), c]);
  panel(-0.52, 0.325, 0.055, 0.195, RED); panel(0.455, 0.52, 0.055, 0.195, RED);          // skirt, leaving the door
  panel(-0.52, 0.328, 0.188, 0.234, CREAM, Z + 0.002); panel(0.452, 0.522, 0.188, 0.234, CREAM, Z + 0.002);
  panel(-0.52, 0.52, 0.385, 0.43, RED);                                                    // above the windows
  for (const x of [-0.505, -0.365, -0.225, -0.085, 0.055, 0.19, 0.318, 0.462, 0.508]) panel(x - 0.011, x + 0.011, 0.225, 0.39, RED);
  paint.push([box(1.045, 0.055, 0.225, 0, 0.443, 0, 0.6), CREAM], [box(0.6, 0.025, 0.15, -0.1, 0.474, 0, 0.7), CREAM]);
  paint.push([box(1.03, 0.37, 0.02, 0, 0.245, -0.1), RED], [box(0.035, 0.375, 0.222, -0.505, 0.243, 0), RED]);
  paint.push([box(0.035, 0.17, 0.222, 0.507, 0.14, 0), RED], [box(0.036, 0.03, 0.224, 0.508, 0.215, 0), CREAM], [box(0.034, 0.05, 0.222, 0.506, 0.41, 0), RED]);
  for (const z of [-0.1, 0.1]) paint.push([box(0.028, 0.18, 0.02, 0.51, 0.31, z), RED]);
  const paintMat = glowing(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), 0.2);
  body.add(mesh(paint, paintMat, 'paint'));

  const trim = [];
  for (const x of [-0.505, -0.365, -0.225, -0.085, 0.055, 0.19]) trim.push([box(0.006, 0.155, 0.006, x, 0.308, Z + 0.012), DARK]);
  trim.push([box(0.83, 0.008, 0.008, -0.095, 0.236, Z + 0.011), 0x8a8690], [box(0.83, 0.008, 0.008, -0.095, 0.383, Z + 0.011), 0x8a8690]);
  trim.push([box(0.06, 0.035, 0.2, 0.515, 0.07, 0, 0.5), DARK], [box(0.05, 0.035, 0.2, -0.51, 0.07, 0, 0.5), DARK], [box(0.01, 0.008, 0.2, 0.528, 0.232, 0), DARK]);
  for (const x of [-0.31, 0.22]) trim.push([G.torus(0.069, 0.008, Math.PI, x, 0.058, Z + 0.012), DARK], [G.cyl(0.066, 0.066, 0.012, x, 0.06, 0.084, Math.PI / 2, 0, 0, 32), 0x08070a]);
  for (const s of [1, -1]) {                                                                // the big round mirrors on stalks
    trim.push([tube([[0.51, 0.4, s * 0.1], [0.565, 0.405, s * 0.125], [0.575, 0.325, s * 0.135]], 0.005, 12), DARK]);
    trim.push([ball(0.033, 0.575, 0.308, s * 0.135, 0.55, 1, 1), DARK], [G.cyl(0.025, 0.025, 0.004, 0.575, 0.308, s * 0.135 + 0.018, Math.PI / 2, 0, 0, 24), 0x9fb4d0]);
  }
  body.add(mesh(trim, glowing(std({ roughness: 0.4, metalness: 0.4 }), 0.18), 'trim'));

  // the warm inside: far wall, the step behind the door, the windscreen (brighter at the top)
  const warm = (g, top = 0xffd58c, low = 0xb8692c) => {
    const m = mergeColored([[g, 0xffffff]]), p = m.attributes.position, c = m.attributes.color, a = new THREE.Color(low), b = new THREE.Color(top), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { t.copy(a).lerp(b, Math.min(1, Math.max(0, (p.getY(i) - 0.08) / 0.3))); c.setXYZ(i, t.r, t.g, t.b); }
    return m;
  };
  const inside = [warm(flat(0.98, 0.2, -0.005, 0.29, -0.085)), warm(flat(0.16, 0.13, 0.39, 0.135, -0.084)),
    warm(flat(0.19, 0.165, 0, 0.3025, 0).rotateY(Math.PI / 2).translate(0.502, 0, 0), 0xc89458, 0x5a3420)];
  const all = mergeColored(inside.map((g) => [g.clone(), 0xffffff]));
  all.setAttribute('color', new THREE.Float32BufferAttribute(inside.flatMap((g) => [...g.attributes.color.array]), 3));
  const wall = new THREE.Mesh(all, lit({ side: THREE.DoubleSide })); wall.name = 'inside'; body.add(wall);

  const seats = [];
  for (let i = 0; i < 6; i++) { const x = -0.44 + i * 0.14; seats.push([box(0.05, 0.085, 0.05, x - 0.02, 0.235, -0.04, 0.7), 0x3a1a20]); }
  for (const x of [-0.3, -0.015, 0.27]) seats.push([rod(0.004, [x, 0.2, 0.05], [x, 0.39, 0.05]), 0x7a4a18]);
  seats.push([rod(0.004, [-0.48, 0.367, 0.04], [0.3, 0.367, 0.04]), 0x7a4a18]);
  for (let x = -0.45; x < 0.3; x += 0.09) seats.push([rod(0.002, [x, 0.367, 0.04], [x, 0.345, 0.04]), 0x4a2a14], [G.torus(0.008, 0.002, Math.PI * 2, x, 0.338, 0.04), 0x4a2a14]);
  for (const [x, c] of [[-0.43, 0x2a1418], [0.13, 0x241c30]]) seats.push([ball(0.028, x, 0.303, -0.02), c], [ball(0.048, x, 0.235, -0.02, 1, 0.95, 0.7), c]);
  body.add(mesh(seats, std({ roughness: 0.9 }), 'seats'));

  const lamps = [];
  for (const z of [-0.07, 0.07]) lamps.push([ball(0.027, 0.524, 0.13, z, 0.45, 1, 1), 0xfff3cc], [ball(0.016, -0.524, 0.13, z, 0.4, 1, 1), 0xd8221c]);
  const blind = flat(0.15, 0.034, 0, 0, 0).rotateY(Math.PI / 2).translate(0.526, 0.41, 0);
  lamps.push([blind, 0xffa622], [box(0.11, 0.026, 0.006, 0.22, 0.408, Z + 0.013, 0.4), 0xffa622]);
  for (let x = -0.4; x < 0.3; x += 0.2) lamps.push([box(0.1, 0.01, 0.02, x, 0.385, -0.06, 0.6), 0xfff0d0]);
  body.add(mesh(lamps, lit(), 'lamps'));
  const ind = mesh([[box(0.03, 0.022, 0.012, 0.49, 0.165, Z + 0.016, 0.6), 0xffb020], [box(0.03, 0.022, 0.012, -0.485, 0.165, Z + 0.016, 0.6), 0xffb020]], lit(), 'indicator');
  const indGlow = halo(0xff9a10, 0.13, 0.11, 'ind-glow'); indGlow.position.set(-0.485, 0.165, Z + 0.03); body.add(indGlow);
  body.add(ind);

  // folding doors: two glazed leaves hinged at the outer edges
  const doorMat = glowing(std({ roughness: 0.35, metalness: 0.3 }), 0.25);
  const doors = [[0.327, 1], [0.453, -1]].map(([x, s]) => {
    const w = 0.063, cx = s * w / 2, l = [[box(0.012, 0.32, 0.012, s * 0.006, 0.225, 0), 0xb0303a], [box(0.012, 0.32, 0.012, s * (w - 0.006), 0.225, 0), 0xb0303a],
      [box(w, 0.016, 0.012, cx, 0.378, 0), 0xb0303a], [box(w, 0.1, 0.01, cx, 0.115, 0), 0x8c1620], [box(w, 0.012, 0.012, cx, 0.2, 0), CREAM], [rod(0.003, [s * 0.05, 0.2, 0.008], [s * 0.05, 0.3, 0.008]), 0xc8c0b0]];
    const leaf = group('door', mesh(l, doorMat, 'leaf')); leaf.position.set(x, 0, Z); leaf.userData.s = s; body.add(leaf); return leaf;
  });
  const wiper = mesh([-0.045, 0.045].flatMap((z) => [[rod(0.0035, [0, 0, z], [0, 0.11, z]), DARK], [box(0.006, 0.075, 0.009, 0, 0.082, z), DARK]]), std({ roughness: 0.5 }), 'wipers'); wiper.position.set(0.53, 0.228, 0); body.add(wiper);

  const wheels = [];
  for (const x of [-0.31, 0.22]) {
    const list = [[G.torus(0.043, 0.016, Math.PI * 2, 0, 0, 0), 0x141318], [G.cyl(0.033, 0.033, 0.02, 0, 0, 0.002, Math.PI / 2, 0, 0, 28), 0x8b8e98], [ball(0.012, 0, 0, 0.014), 0x4a4c55]];
    for (let i = 0; i < 6; i++) list.push([ball(0.005, 0.022 * Math.cos(i * 1.047), 0.022 * Math.sin(i * 1.047), 0.012), 0x33343c]);
    const w = mesh(list, glowing(std({ roughness: 0.55, metalness: 0.3 }), 0.2), 'wheel'); w.position.set(x, 0.059, Z + 0.012); bus.add(w); wheels.push(w);
  }
  // the two people who get on, seen through the windows
  const riders = [0x3c58a0, 0x7c3c6c].map((c) => {
    const r = mesh([[ball(0.027, 0, 0.062, 0), 0x9a6a58], [ball(0.029, 0.003, 0.072, -0.006, 1, 0.82, 1), 0x14101a], [ball(0.043, 0, 0, 0, 0.95, 1.05, 0.6), c], [new THREE.TorusGeometry(0.017, 0.007, 8, 18).rotateX(Math.PI / 2).translate(0, 0.038, 0), 0xd8a050]], std({ roughness: 0.9 }), 'rider');
    body.add(r); return r;
  });
  bus.add(body);
  const materials = []; bus.traverse((o) => { if (o.material && !materials.includes(o.material)) materials.push(o.material); });
  for (const m of materials) { m.transparent = true; m.userData.base = m.opacity; }
  return { bus, body, doors, wiper, wheels, riders, ind, indGlow, materials };
}

// both headlights' glow in one mesh, riding on the bus and turned back to face the viewer
export function headGlow(yaw) {
  const h = halo(0xfff0c8, 0.2, 0.15, 'headlights', 2.2), q = [-0.07, 0.07].map((z) => new THREE.PlaneGeometry(0.2, 0.15).rotateY(yaw).translate(0.57, 0.13, z));
  const g = new THREE.BufferGeometry(), join = (k) => q.flatMap((p) => [...p.attributes[k].array]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(join('position'), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(join('uv'), 2));
  g.setIndex([...q[0].index.array, ...[...q[1].index.array].map((i) => i + 4)]); h.geometry = g; return h;
}

// a waiting passenger, 0.29 tall, facing +z; legs swing from the hips
export function figure(coat, umbrella) {
  const mat = glowing(std({ roughness: 0.7 }), 0.22), g = new THREE.Group(); g.name = 'figure';
  const top = [[G.lathe([[0.001, 0.09], [0.044, 0.095], [0.036, 0.14], [0.031, 0.175], [0.036, 0.205], [0.024, 0.222], [0.001, 0.228]], 0, 0, 0), coat],
    [ball(0.028, 0, 0.253, 0.002), 0x7a5a50], [ball(0.03, 0, 0.262, -0.005, 1, 0.85, 1), 0x14101a], [new THREE.TorusGeometry(0.018, 0.008, 8, 20).rotateX(Math.PI / 2).translate(0, 0.226, 0), 0x8a5a30]];
  for (const s of [-1, 1]) top.push([tube([[s * 0.03, 0.205, 0], [s * 0.046, 0.16, 0.004], [s * 0.048, 0.117, 0.012]], 0.011, 10), coat], [ball(0.01, s * 0.048, 0.112, 0.013), 0x7a5a50]);
  if (umbrella) top.push([G.lathe([[0.001, 0.012], [0.006, 0.03], [0.017, 0.085], [0.006, 0.107], [0.001, 0.108]], -0.056, 0, 0.022), 0x3a4d78],
    [tube([[-0.056, 0.105, 0.022], [-0.056, 0.135, 0.022], [-0.044, 0.142, 0.022], [-0.04, 0.13, 0.022]], 0.0035, 12), 0xc89050]);
  g.add(mesh(top, mat, 'figure-top'));
  const legs = [-1, 1].map((s) => {
    const l = mesh([[rod(0.013, [0, 0, 0], [0, -0.096, 0]), 0x171a28], [ball(0.016, 0, -0.098, 0.008, 1, 0.7, 1.5), 0x0c0b10]], mat, 'leg');
    l.position.set(s * 0.017, 0.11, 0); g.add(l); return l;
  });
  mat.transparent = true;
  g.traverse((o) => { o.renderOrder = 3; });
  return { g, legs, mat };
}

export function street() {
  const g = new THREE.Group(); g.name = 'street';
  const road = [[box(1.31, 0.03, 0.6, 0.785, -0.017, -0.17, 0.15), 0x0c111f], [box(1.31, 0.034, 0.21, 0.785, -0.016, 0.24, 0.2), 0x222a3c], [box(1.31, 0.036, 0.018, 0.785, -0.015, 0.132, 0.5), 0x4a5268]];
  for (let x = 0.25; x < 1.4; x += 0.2) road.push([box(0.09, 0.004, 0.012, x, -0.001, -0.27), 0x6a7088]);
  g.add(mesh(road, std({ roughness: 0.28, metalness: 0.35 }), 'ground'));
  // houses with a few lamps still on
  const walls = [], panes = [];
  const houses = [[0.25, 0.21, 0.55], [0.46, 0.2, 0.66], [0.66, 0.19, 0.53], [0.87, 0.22, 0.7], [1.09, 0.21, 0.58], [1.31, 0.21, 0.68]];
  houses.forEach(([x, w, h], i) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - 0.07);
    if (i % 2) { s.lineTo(0, h); s.lineTo(-w / 2, h - 0.07); } else { s.lineTo(w / 2, h - 0.02); s.lineTo(-w / 2, h - 0.02); s.lineTo(-w / 2, h - 0.07); }
    s.closePath();
    walls.push([G.slab(s, 0.04, 0.008).translate(x, 0, -0.5 - (i % 2) * 0.02), i % 2 ? 0x141c34 : 0x1b2440]);
    for (let r = 0; r < 3; r++) for (const dx of [-0.045, 0.045]) {
      const y = h - 0.13 - r * 0.09; if (y < 0.1) continue;
      panes.push([flat(0.032, 0.042, x + dx, y, -0.468), rand(i * 9 + r, dx > 0 ? 1 : 2) > 0.7 ? 0xffb050 : 0x0a0f20]);
    }
  });
  g.add(mesh([...walls, ...panes], glowing(std({ roughness: 0.9 }), 0.55), 'houses'));
  // the shelter and its lamp
  const P = 0x3a4660, sh = [[box(0.27, 0.022, 0.19, 1.3, 0.375, 0.2, 0.5), 0x4a5874], [box(0.19, 0.016, 0.055, 1.31, 0.095, 0.15, 0.4), 0x6a4a34], [box(0.19, 0.03, 0.01, 1.31, 0.14, 0.128, 0.4), 0x6a4a34]];
  for (const x of [1.195, 1.405]) sh.push([rod(0.007, [x, 0, 0.125], [x, 0.37, 0.125]), P]);
  sh.push([rod(0.005, [1.24, 0, 0.15], [1.24, 0.095, 0.15]), P], [rod(0.005, [1.38, 0, 0.15], [1.38, 0.095, 0.15]), P]);
  sh.push([rod(0.009, [1.43, 0, 0.1], [1.43, 0.66, 0.1]), P], [tube([[1.43, 0.65, 0.1], [1.41, 0.71, 0.12], [1.34, 0.715, 0.16], [1.29, 0.69, 0.18]], 0.008, 16), P], [ball(0.034, 1.285, 0.678, 0.18, 1.2, 0.6, 1), P]);
  g.add(mesh(sh, glowing(std({ roughness: 0.4, metalness: 0.4 }), 0.35), 'shelter'));
  const bulb = halo(0xffd8a0, 0.2, 0.15, 'lamp-glow', 1.6); bulb.position.set(1.285, 0.665, 0.215);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.19, 0.66, 32, 1, true).translate(1.285, 0.33, 0.18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float y; varying vec3 n; void main(){ y = position.y / 0.66; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float y; varying vec3 n; void main(){ gl_FragColor = vec4(1., .8, .52, .15 * pow(abs(n.z), 2.) * (.25 + .75 * y)); }' })); cone.name = 'lamp-beam';
  const behind = halo(0xc89060, 0.34, 0.4, 'shelter-glow', 1.3); behind.position.set(1.3, 0.21, 0.126); behind.renderOrder = 2;
  g.add(bulb, cone, behind);
  return g;
}

// thin rain falling in a loop, moved in the shader
export function rain(n = 240) {
  const pos = [], idx = [];
  for (let i = 0; i < n; i++) {
    const x = 0.15 + rand(i, 1) * 1.29, y = rand(i, 2) * 1.1, z = -0.4 + rand(i, 3) * 0.72, len = 0.035 + rand(i, 4) * 0.03, w = 0.0012;
    pos.push(x - w, y, z, x + w, y, z, x + w - len * 0.14, y + len, z, x - w - len * 0.14, y + len, z);
    idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { p: { value: 0 } },
    vertexShader: 'uniform float p; varying float a; void main(){ vec3 q = position; q.y = mod(q.y - p * 13.2, 1.1); a = smoothstep(0.0, 0.1, q.y) * (1.0 - smoothstep(0.85, 1.08, q.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q,1.); }',
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.6, .72, .95, .42 * a); }' });
  const r = new THREE.Mesh(geo, m); r.name = 'rain'; r.frustumCulled = false; r.renderOrder = 12; return r;
}

// the wet road: the windows, headlights and lamp mirrored as soft broken streaks
export function reflections() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { bx: { value: 0.68 }, bz: { value: -0.1 }, s: { value: 1 }, yaw: { value: 0.32 }, a: { value: 1 }, p: { value: 0 }, door: { value: 0 } },
    vertexShader: 'varying vec3 q; void main(){ q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float bx, bz, s, yaw, a, p, door; varying vec3 q;
      float band(float x, float c, float w){ return 1.0 - smoothstep(w * .5, w, abs(x - c)); }
      void main(){
        float wob = sin(q.z * 190.0 + p * 62.83) * .006 + sin(q.z * 77.0 - p * 31.42 + q.x * 30.0) * .006;
        float lx = (q.x + wob - bx) / (s * cos(yaw));
        float d = q.z - (bz + (lx * sin(yaw) + .11 * cos(yaw)) * s);
        float ripple = .65 + .35 * sin(q.z * 240.0 + sin(q.x * 40.0) * 2.0 + p * 62.83);
        float fade = smoothstep(-.02, .03, d) * exp(-max(d, 0.0) * 6.0);
        float win = band(lx, -.09, .46) * (.55 + .45 * smoothstep(.0, .5, abs(sin((lx + .505) * 22.44))));
        vec3 c = vec3(1.0, .62, .26) * win * .8 * fade;
        c += vec3(1.0, .72, .4) * door * band(lx, .39, .08) * fade * .9;
        c += vec3(.5, .05, .06) * band(lx, 0.0, .55) * fade * .5;
        c += vec3(1.0, .93, .7) * (band(lx, .53, .03) + band(lx, .45, .02) * .5) * smoothstep(-.03, .02, d) * exp(-max(d, 0.0) * 4.0);
        c *= a * ripple;
        float lamp = exp(-pow((q.x + wob - 1.28) / .1, 2.0) - pow((q.z - .24) / .11, 2.0));
        c += vec3(1.0, .72, .42) * lamp * .34 * ripple;
        float edge = smoothstep(.13, .2, q.x) * (1.0 - smoothstep(1.37, 1.44, q.x));
        gl_FragColor = vec4(c * edge, 1.0);
      }` });
  const geo = new THREE.PlaneGeometry(1.31, 0.56).rotateX(-Math.PI / 2).translate(0.785, 0.0035, 0.065);
  const r = new THREE.Mesh(geo, m); r.name = 'reflections'; r.renderOrder = 1; return r;
}
