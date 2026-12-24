// Props for q-motorbike-coast: a heavy classic motorbike (black, dark red, chrome), the rider's helmet, goggles and scarf,
// the coast that slides past (sea, cliffs, pines, guard rail, road), the tunnel and a gull. Plan units, u = 1.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const R = 0.145, FRONT = 0.44, REAR = 1.03;
const CHROME = 0xe6e4ea, BLACK = 0x17141c, RED = 0x8c1420, LEATHER = 0x5a3020;
const f = (x) => x.toFixed(5);

// painted or chromed bike parts: in the tunnel bright bars of lamp light slide along them
function shiny(U, u, { rough, metal, glow, bar }) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; uniform float off, dark;').replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * ${glow.toFixed(2)};
      { float s = .5 + .5 * sin(((vB.x + vB.y * .45) * ${f(1 / u)} - off) * 12.56637); totalEmissiveRadiance += vec3(1., .62, .2) * pow(s, 14.) * dark * ${bar.toFixed(2)}; }`);
  };
  m.customProgramCacheKey = () => `bike-${rough}-${bar}`; return m;
}
const T = (pts, r, c) => [tube(pts.map(([x, y, z = 0]) => [x, y, z]), r), c];
const both = (z, fn) => [fn(z), fn(-z)];
const arc = (cx, cy, r, a0, a1, z, th, c, wide = 2.6) => {
  const g = new THREE.TorusGeometry(r, th, 12, 40, a1 - a0).rotateZ(a0); g.scale(1, 1, wide); g.translate(cx, cy, z); return [g, c];
};
export function bike(u, U) {
  const g = new THREE.Group(); g.name = 'motorbike';
  const part = (list, name, o) => { const m = still(u, list, name); m.material = shiny(U, u, o); g.add(m); return m; };
  const tank = new THREE.SphereGeometry(1, 40, 28), p = tank.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 0.82 - 0.3 * x; p.setXYZ(i, x * 0.14, p.getY(i) * 0.072 * k - 0.012 * x, p.getZ(i) * 0.062 * k); }
  tank.computeVertexNormals(); tank.rotateZ(-0.08).translate(0.675, 0.305, 0);
  part([[tank, RED],
    arc(FRONT, R, R + 0.028, 0.5, 2.5, 0, 0.017, BLACK), arc(REAR, R, R + 0.03, 0.15, 2.45, 0, 0.022, BLACK),
    arc(FRONT, R, R + 0.042, 0.55, 2.45, 0.02, 0.004, RED, 1), arc(REAR, R, R + 0.048, 0.2, 2.4, 0.03, 0.004, RED, 1),
    [G.sphere(0.055, 0.855, 0.212, 0.018, 1.25, 0.85, 0.75), BLACK], [rbox(0.2, 0.025, 0.06, 0.012).translate(0.9, 0.265, 0), BLACK],
    T([[0.55, 0.36], [0.68, 0.27], [0.83, 0.235], [REAR, R, 0.03]], 0.014, BLACK), T([[0.55, 0.36], [0.61, 0.17], [0.68, 0.085], [0.84, 0.09], [0.9, 0.24]], 0.012, BLACK),
    T([[0.83, 0.11, 0.035], [REAR, R, 0.035]], 0.012, BLACK),
    [G.sphere(0.05, 0.505, 0.372, 0, 0.9, 1, 1), BLACK],
  ], 'bike-paint', { rough: 0.22, metal: 0.35, glow: 0.3, bar: 0.9 });
  const chrome = [
    ...[0.038, -0.038].flatMap((z) => [T([[FRONT, R, z], [0.52, 0.32, z], [0.552, 0.405, z * 0.7]], 0.013, CHROME)]),
    T([[0.552, 0.405, 0.02], [0.565, 0.455, 0.05], [0.595, 0.462, 0.085]], 0.008, CHROME), T([[0.552, 0.405, -0.02], [0.565, 0.455, -0.05], [0.595, 0.462, -0.085]], 0.008, CHROME),
    [lathe([[0, 0.07], [0.022, 0.065], [0.042, 0.045], [0.05, 0.02], [0.05, -0.004], [0.044, -0.008]]).rotateZ(-Math.PI / 2).translate(0.49, 0.372, 0.02), CHROME],
    T([[0.655, 0.2, 0.045], [0.625, 0.15, 0.06], [0.66, 0.095, 0.062], [0.8, 0.085, 0.064], [1.0, 0.09, 0.066]], 0.015, CHROME),
    T([[0.78, 0.2, 0.04], [0.83, 0.145, 0.055], [0.9, 0.13, 0.058], [1.02, 0.135, 0.06]], 0.013, CHROME),
    [G.capsule(0.023, 0.14, 1.085, 0.092, 0.066, Math.PI / 2 - 0.035), CHROME], [G.capsule(0.02, 0.13, 1.1, 0.137, 0.06, Math.PI / 2 - 0.02), CHROME],
    [G.cyl(0.066, 0.066, 0.085, 0.725, 0.142, 0, Math.PI / 2, 0, 0, 36), CHROME], [G.torus(0.04, 0.008, 7, 0.725, 0.142, 0.045), CHROME], [G.sphere(0.022, 0.725, 0.142, 0.042, 1, 1, 0.6), CHROME],
    [G.sphere(0.018, 0.655, 0.378, 0, 1, 0.45, 1), CHROME], [tube([[0.55, 0.305, 0.054], [0.65, 0.3, 0.062], [0.75, 0.29, 0.044]], 0.0045), CHROME],
    arc(REAR, R, R + 0.055, 0.45, 1.4, 0.0, 0.006, CHROME, 1), [G.capsule(0.008, 0.07, 0.69, 0.155, 0.075, Math.PI / 2), CHROME],
  ];
  for (const s of [-1, 1]) {                                     // the V twin's two finned cylinders
    const fins = [];
    for (let i = 0; i < 7; i++) fins.push(G.cyl(0.04 - (i % 2) * 0.004, 0.04 - (i % 2) * 0.004, 0.0075, 0, 0.055 + i * 0.0135, 0, 0, 0, 0, 28));
    fins.push(G.cyl(0.02, 0.02, 0.1, 0, 0.095, 0), G.sphere(0.028, 0, 0.152, 0, 1, 0.6, 1));
    for (const x of fins) chrome.push([x.rotateZ(s * 0.5).translate(0.722, 0.14, 0.012), 0xb4b2bc]);
  }
  part(chrome, 'bike-chrome', { rough: 0.18, metal: 0.55, glow: 0.34, bar: 1.6 });
  part([[G.capsule(0.032, 0.17, 0.855, 0.285, 0, Math.PI / 2), LEATHER], [G.sphere(0.04, 0.95, 0.3, 0, 1.1, 0.8, 1), LEATHER],
    T([[0.59, 0.462, 0.078], [0.61, 0.463, 0.112]], 0.012, BLACK), T([[0.59, 0.462, -0.078], [0.61, 0.463, -0.112]], 0.012, BLACK),
    [G.sphere(0.018, 1.2, 0.255, 0, 0.9, 1.1, 1), 0xff3a20]], 'bike-leather', { rough: 0.6, metal: 0, glow: 0.35, bar: 0.25 });
  const wheels = [FRONT, REAR].map((x) => {
    const list = [[G.torus(R - 0.025, 0.025, Math.PI * 2), 0x121116], [G.torus(R - 0.052, 0.009, Math.PI * 2), CHROME], [G.cyl(0.028, 0.028, 0.08, 0, 0, 0, Math.PI / 2), CHROME], [G.sphere(0.015, 0, 0, 0.045), CHROME]];
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28319; list.push([G.tube([[Math.cos(a + 0.5) * 0.026, Math.sin(a + 0.5) * 0.026, i % 2 ? 0.026 : -0.026], [Math.cos(a) * (R - 0.055), Math.sin(a) * (R - 0.055), 0]], 0.0032), 0xf0eef4]); }
    const w = still(u, list, 'wheel'); w.material = shiny(U, u, { rough: 0.3, metal: 0.4, glow: 0.34, bar: 0 }); w.position.set(x * u, R * u, 0); g.add(w); return w;
  });
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.043 * u, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffdc90, emissiveIntensity: 0.6, roughness: 0.15 }));
  lens.scale.set(0.4, 1, 1); lens.position.set(0.492 * u, 0.372 * u, 0.02 * u); lens.name = 'lens'; g.add(lens);
  return { g, wheels, lens };
}

// ---- the rider's things (on her head: ur is her own u, r the head's radius in group units) ----
export function helmet(ur, dims) {
  const r = dims.headR / ur * 1.2, shell = new THREE.SphereGeometry(r, 36, 18, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.68), top = new THREE.SphereGeometry(r * 1.004, 36, 12, 0, Math.PI * 2, 0, Math.PI * 0.3);
  const m = still(ur, [[shell, 0xf6f2ea], [top, 0xf6f2ea], [G.torus(r * Math.sin(Math.PI * 0.3), 0.007, Math.PI * 2).rotateX(Math.PI / 2).translate(0, r * Math.cos(Math.PI * 0.3), 0), 0x9c1826]], 'helmet', { glow: 0.3, roughness: 0.3 });
  m.material = m.material.clone(); m.material.side = THREE.DoubleSide; m.position.y = dims.headY + 0.008 * ur;
  return m;
}
export function goggles(ur, dims) {
  const r = dims.headR / ur, g = new THREE.Group(), turn = new THREE.Group(); g.name = 'goggles'; g.position.y = dims.headY; g.add(turn);
  const list = [[tube([-1.5, -0.9, -0.3, 0, 0.3, 0.9, 1.5].map((a) => [Math.sin(a) * r * 1.25, 0, Math.cos(a) * r * 1.25]), 0.008), 0x4a2a1c]];
  for (const s of [-1, 1]) list.push([G.torus(0.033, 0.01, Math.PI * 2, s * 0.045, 0, r * 1.22), 0x8a5a2c], [G.sphere(0.031, s * 0.045, 0, r * 1.21, 1, 1, 0.35), 0x5a8a9c]);
  turn.add(still(ur, list, 'goggle-rims', { glow: 0.35, roughness: 0.3 }));
  return { g, turn };
}
// a long scarf streaming behind (+x); `wind` 0 lets it hang
export function scarf(u) {
  const geo = new THREE.PlaneGeometry(0.34 * u, 0.055 * u, 40, 2).translate(0.17 * u, 0, 0), U = { ph: { value: 0 }, wind: { value: 1 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xe8b23c, emissive: 0xc07818, emissiveIntensity: 0.45, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ph, wind;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float q = position.x * ${f(1 / (0.34 * u))}, T = ph * 6.28319; float w = sin(q * 9. - T * 16.) * .6 + sin(q * 15. - T * 25.) * .35;
        transformed.y += w * q * ${f(0.035 * u)} * wind + q * ${f(0.03 * u)} * wind - q * q * ${f(0.2 * u)} * (1. - wind);
        transformed.z += cos(q * 8. - T * 16.) * q * ${f(0.025 * u)} * wind; transformed.x -= q * ${f(0.2 * u)} * (1. - wind); }`);
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'scarf'; mesh.userData.U = U; mesh.userData.flies = true; return mesh;
}
export function gull(u) {
  const g = new THREE.Group(); g.name = 'gull';
  const head = new THREE.Group(); head.position.set(-0.05 * u, 0.022 * u, 0);
  head.add(still(u, [[G.sphere(0.026), 0xfbf8f2], [new THREE.ConeGeometry(0.009, 0.038, 12).rotateZ(Math.PI / 2).translate(-0.04, -0.004, 0), 0xf6a21c], [G.sphere(0.005, -0.012, 0.007, 0.022), 0x14121a]], 'gull-head', { glow: 0.4 }));
  g.add(still(u, [[G.sphere(0.035, 0, 0, 0, 1.9, 0.95, 0.95), 0xfbf8f2], [G.sphere(0.028, 0.065, 0.004, 0, 1.7, 0.35, 0.8), 0xc8ccd6]], 'gull-body', { glow: 0.4 }), head);
  const wing = () => {
    const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.quadraticCurveTo(-0.025, 0.09, 0.04, 0.17); s.quadraticCurveTo(0.045, 0.08, 0.04, 0);
    const w = new THREE.Group(); w.add(still(u, [[G.slab(s, 0.008, 0.3, { curveSegments: 12 }).rotateX(Math.PI / 2), 0xe4e6ee], [G.sphere(0.016, 0.037, 0, 0.16, 0.8, 0.3, 1.8), 0x3a3844]], 'gull-wing', { glow: 0.42 })); g.add(w); return w;
  };
  return { g, head, near: wing(), far: wing() };
}

// ---- the world ----
// scrolling layers: copies every `per` u, slid right by off * rate, faded out at the picture's edges, never left of the word
function sliding(u, list, name, U, { per, rate = 1, glow = 0.4, lo = 0.15, hi = 1.5 }) {
  const copies = [];
  for (let k = -1; lo - 0.1 + k * per < hi; k++) for (const [geo, c] of list) copies.push([geo.clone().translate(k * per + lo, 0, 0), c]);
  const m = still(u, copies, name);
  const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, transparent: true });
  mt.onBeforeCompile = (s) => {
    s.uniforms.off = U.off;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float off; varying float vX;').replace('#include <begin_vertex>',
      `#include <begin_vertex>\n${rate ? `transformed.x += mod(off * ${rate.toFixed(3)}, ${per.toFixed(3)}) * ${f(u)};` : ''} vX = transformed.x * ${f(1 / u)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * ${glow.toFixed(2)};`).replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.a *= smoothstep(.15, .34, vX) * (1. - smoothstep(1.36, 1.52, vX));');
  };
  mt.customProgramCacheKey = () => `slide-${name}`; m.material = mt; return m;
}
export function coast(u, U) {
  const g = new THREE.Group(); g.name = 'coast';
  // the sea: a tall burning sheet with the sun's path glittering on it
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * u, 0.57 * u).translate(0.92 * u, 0.285 * u, -0.46 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ph: U.ph },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){ float d = 1. - q.y; vec3 c = mix(vec3(.8, .24, .07), vec3(.012, .06, .17), smoothstep(0., .5, d)); c *= .85 + .3 * h(floor(vec2(q.x * 14. + floor(q.y * 34.) * 3.7, q.y * 34.)));
        float path = exp(-pow((q.x - .63) / (.05 + .24 * d), 2.));
        vec2 cell = vec2(q.x * 80. + sin(floor(q.y * 46.) * 7.) * 3., q.y * 46.), id = floor(cell), l = fract(cell) - .5;
        float tw = pow(.5 + .5 * sin(ph * 6.28319 * (3. + floor(h(id) * 4.)) + h(id + 7.) * 6.28), 3.), sp = step(.62, h(id)) * tw * (1. - smoothstep(.15, .5, length(l * vec2(.8, 2.2))));
        c += vec3(1., .55, .12) * path * (.25 + sp * 1.8) + vec3(.9, .4, .15) * sp * .35; c += vec3(1., .7, .35) * smoothstep(.975, .995, q.y); float wv = smoothstep(.75, 1., sin(d * d * 190. + d * 40. + sin(q.x * 37. + ph * 6.28319) * 2. - ph * 25.13274)); c += vec3(.16, .14, .3) * wv * smoothstep(.1, .4, d);
        gl_FragColor = vec4(c, smoothstep(0., .22, q.x) * (1. - smoothstep(.85, 1., q.x)) * smoothstep(0., .08, q.y));\n#include <colorspace_fragment>\n } ` }));
  sea.name = 'sea'; sea.renderOrder = -2; g.add(sea);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.12 * u, 48, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd27a })); sun.position.set(1.08 * u, 0.567 * u, -0.47 * u); sun.name = 'sun'; g.add(sun);
  const cliff = (x, w, h, z, grass, rock, shade) => {          // a headland standing in the sea: a humped grassy top over rough golden rock
    const at = (a, b) => [x + a * w, 0.47 + b * h];
    const slab = (start, curves, dz) => { const s = new THREE.Shape(); s.moveTo(...at(...start)); for (const c of curves) c.length === 4 ? s.quadraticCurveTo(...at(c[0], c[1]), ...at(c[2], c[3])) : s.lineTo(...at(...c)); return G.slab(s, 0.012, 0.3, { curveSegments: 10 }).translate(0, 0, z + dz); };
    return [[slab([0, 0], [[0.08, 0.2], [0.07, 0.5], [0.16, 0.62], [0.14, 0.82], [0.3, 1.04, 0.5, 0.98], [0.66, 0.93, 0.74, 0.66], [0.84, 0.5, 0.86, 0.36], [1.0, 0.3, 1.1, 0]], 0), rock],
      [slab([0.14, 0.82], [[0.3, 1.04, 0.5, 0.98], [0.66, 0.93, 0.74, 0.66], [0.62, 0.74], [0.54, 0.68], [0.44, 0.8], [0.34, 0.72], [0.24, 0.84]], 0.008), grass],
      [slab([0.42, 0], [[0.46, 0.3], [0.4, 0.5], [0.52, 0.66], [0.6, 0.46], [0.72, 0.4], [0.74, 0.2], [0.94, 0.14], [1.1, 0]], 0.009), shade],
      [slab([0.1, 0], [[0.2, 0.34], [0.18, 0.56], [0.26, 0.44], [0.3, 0.16], [0.36, 0]], 0.01), shade]];
  };
  const far = sliding(u, [...cliff(0.66, 0.46, 0.27, -0.43, 0xc89430, 0xb8622a, 0x6c2c20), ...cliff(1.06, 0.24, 0.12, -0.42, 0xa87c28, 0x8c4424, 0x50201c)], 'cliffs', U, { per: 1.5, rate: 0.25, glow: 0.55 });
  far.renderOrder = -1.6; g.add(far);
  const pine = (x, h, z) => [[G.cyl(0.008, 0.012, h * 0.4, x, h * 0.2, z), 0x2a1416], ...[0, 1, 2, 3].map((i) => [new THREE.ConeGeometry(h * (0.21 - i * 0.037), h * 0.3, 20, 1, true).translate(x, h * (0.38 + i * 0.19), z), i % 2 ? 0x1c3a30 : 0x24463a])];
  const trees = sliding(u, [...pine(0.1, 0.56, -0.3), ...pine(0.26, 0.4, -0.27), ...pine(1.25, 0.32, -0.32)], 'pines', U, { per: 2, glow: 0.3 }); trees.renderOrder = -1.5; g.add(trees);
  g.add(sliding(u, [[rbox(0.026, 0.11, 0.022, 0.007).translate(0.05, 0.05, -0.19), 0xd8c8c0], [rbox(0.03, 0.016, 0.024, 0.006).translate(0.05, 0.096, -0.19), 0xff5a30], [rbox(0.4, 0.022, 0.012, 0.006).translate(0.2, 0.075, -0.175), 0xc8b4bc]], 'rail', U, { per: 0.4, glow: 0.3 }));
  const road = new THREE.Group(); road.rotation.x = 0.17;
  road.add(sliding(u, [[rbox(0.3, 0.03, 0.42, 0.004).translate(0.15, -0.017, -0.01), 0x40323e], [rbox(0.3, 0.012, 0.025, 0.004).translate(0.15, -0.002, -0.2), 0xf0d8b0]], 'road', U, { per: 0.3, rate: 0, glow: 0.3 }),
    sliding(u, [[rbox(0.15, 0.004, 0.022, 0.0015).translate(0.05, 0, 0.13), 0xf6c454], [G.sphere(0.006, 0.22, -0.001, -0.1, 1.6, 0.4, 1), 0x8a6a70], [G.sphere(0.005, 0.12, -0.001, 0.07, 1.6, 0.4, 1), 0x8a6a70]], 'dashes', U, { per: 0.3, glow: 0.45 }));
  g.add(road);
  return g;
}
// the tunnel: a dark stone wall with sodium lamps sliding by; shown between x = from and x = to (u)
export function tunnel(u, U) {
  const V = { from: { value: 0 }, to: { value: 2 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4 * u, 1.12 * u).translate(0.84 * u, 0.56 * u, -0.22 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...V, off: U.off },
    vertexShader: `varying vec2 q; void main(){ q = position.xy * ${f(1 / u)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float off, from, to; varying vec2 q; void main(){
      float x = q.x - off, row = floor(q.y / .085), bx = fract(x / .25 + mod(row, 2.) * .5), by = fract(q.y / .085);
      float joint = max(1. - smoothstep(.02, .06, min(bx, 1. - bx)), 1. - smoothstep(.05, .13, min(by, 1. - by)));
      vec3 c = mix(vec3(.075, .05, .07), vec3(.035, .025, .04), joint);
      vec2 l = vec2((fract(x / .5) - .5) * .5, q.y - .9); float lamp = 1. - smoothstep(.8, 1., length(l / vec2(.075, .022)));
      c += vec3(1., .5, .12) * (.55 * exp(-dot(l / vec2(.13, .2), l / vec2(.13, .2)))); c = mix(c, vec3(1., .78, .38), lamp);
      float a = smoothstep(.16, .36, q.x) * (1. - smoothstep(1.38, 1.54, q.x)) * (1. - smoothstep(.96, 1.02, q.y + .55 * pow((q.x - .84) / .66, 4.))) * smoothstep(from - .05, from + .05, q.x) * (1. - smoothstep(to - .05, to + .05, q.x));
      float mouth = exp(-pow((q.x - from) / .05, 2.)) + exp(-pow((q.x - to) / .05, 2.)); c += vec3(.5, .2, .08) * mouth;
      gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n } ` }));
  m.name = 'tunnel'; m.renderOrder = -1; m.userData.flies = true; m.userData.U = V; return m;
}
