// Props of q-night-pool: the tiled basin, the water, the stone deck and wall (all lamp-lit in their own shaders), the
// ladder, block, loungers, palms and the swimmer. Pool space: x across, z = LP/2 - (distance from the near end), y up.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const LP = 1.1, W = 0.5, DEPTH = 0.15;
const f = (x) => x.toFixed(4);
const HEAD = `uniform float uPh, uWk, uU, uRing, uRk; uniform vec2 uSw, uRc; varying vec3 p; const float T = 6.2831853;
  float caus(vec2 q, float t){ q *= 17.; for (int i = 1; i < 4; i++) { float k = float(i); q += vec2(sin(q.y * .83 + T * t + k * 2.1), cos(q.x * .91 - T * t * 2. + k)) * (.9 / k); }
    float s = abs(sin(q.x * .62) + sin(q.y * .71)) * .5; return pow(clamp(1. - s, 0., 1.), 5.); }
  // how far the surface is bent here: small swell, the swimmer's V of waves and the ring of her splash
  vec2 bend(vec2 q){ float t = T * uPh;
    vec2 d = .0045 * vec2(sin(q.y * 41. + t * 3. + sin(q.x * 17.)), cos(q.x * 37. - t * 4. + sin(q.y * 13.)));
    float back = q.y - uSw.y, side = abs(q.x - uSw.x);
    float vee = exp(-pow((side - back * .38 - .03) / .035, 2.)) + .5 * exp(-pow((side - back * .17 - .02) / .03, 2.));
    d += vec2(sign(q.x - uSw.x), .5) * .009 * uWk * vee * step(-.02, back) * (1. - smoothstep(.15, .55, back)) * sin(back * 34. - side * 50. - t * 9.);
    vec2 r = q - uRc; float l = length(r); d += r / max(l, .001) * .022 * uRk * exp(-pow((l - uRing) / .04, 2.)) * sin((l - uRing) * 120.);
    return d; }`;
const VERT = 'uniform float uU; varying vec3 p; void main(){ p = position / uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const shader = (U, name, body, o = {}, geo) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: `${HEAD}\nvoid main(){ ${body}\n#include <colorspace_fragment>\n}`, ...o })); m.name = name; return m; };
const quad = (u, list) => { // list of quads, each 4 corners going round
  const pos = [], idx = []; list.forEach((q, i) => { q.forEach((c) => pos.push(c[0] * u, c[1] * u, c[2] * u)); const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; };

export function basin(u, U) {
  const x = W / 2, z = LP / 2, y = -DEPTH;
  const geo = quad(u, [[[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], [[-x, 0, -z], [-x, y, -z], [x, y, -z], [x, 0, -z]], [[-x, 0, z], [-x, y, z], [-x, y, -z], [-x, 0, -z]], [[x, 0, -z], [x, y, -z], [x, y, z], [x, 0, z]]]);
  return shader(U, 'basin', `
    bool floorP = p.y < ${f(-DEPTH + 0.002)};
    vec2 q = floorP ? p.xz : (abs(abs(p.x) - ${f(x)}) < .002 ? p.zy : p.xy);
    q += bend(p.xz) * (floorP ? 1. : .5);
    vec2 g = abs(fract(q / .042) - .5); float joint = smoothstep(.43, .49, max(g.x, g.y));
    vec3 col = mix(vec3(.006, .24, .38), vec3(.002, .08, .2), floorP ? smoothstep(-.3, .5, -p.z) * .7 : .25);
    col *= 1. - joint * .32;
    if (floorP) { float lane = 0.;
      for (int i = -1; i <= 1; i++) { float c = float(i) * .15;
        lane = max(lane, (1. - smoothstep(.014, .018, abs(q.x - c))) * step(abs(q.y), ${f(z - 0.11)}));
        lane = max(lane, (1. - smoothstep(.014, .018, abs(abs(q.y) - ${f(z - 0.11)}))) * step(abs(q.x - c), .052)); }
      col = mix(col, vec3(.001, .01, .045), lane * .96); }
    // the lamps in the walls
    float lamp = 0.;
    for (int i = 0; i < 3; i++) { vec3 a = vec3(${f(x)}, -.065, -.34 + float(i) * .34), b = vec3(-${f(x)}, -.065, -.17 + float(i) * .34);
      float da = length((p - a) * vec3(1., 1.5, 1.)), db = length((p - b) * vec3(1., 1.5, 1.)); lamp += exp(-da * 9.) + exp(-db * 9.) + 1.6 * (exp(-da * da * 2600.) + exp(-db * db * 2600.)); }
    col += vec3(.08, .55, .62) * lamp * .5;
    col += vec3(.45, .95, .95) * (caus(q, uPh) * .5 + caus(q * 1.7 + 3., uPh) * .22) * (floorP ? .48 : .28);
    gl_FragColor = vec4(col, 1.);`, { side: THREE.DoubleSide }, geo);
}
export function water(u, U) {
  const geo = new THREE.PlaneGeometry(W * u, LP * u).rotateX(-Math.PI / 2).translate(0, -0.018 * u, 0);
  const m = shader(U, 'water', `
    vec2 d = bend(p.xz); vec2 q = p.xz + d * 3.;
    float gl = pow(max(0., sin(q.x * 52. + T * uPh * 2. + sin(q.y * 23.)) * sin(q.y * 61. - T * uPh * 3. + sin(q.x * 31.))), 9.);
    float wave = clamp((length(d) - .007) * 55., 0., 1.);
    float far = smoothstep(.2, -.55, p.z);
    vec3 col = mix(vec3(.03, .42, .56), vec3(.02, .08, .24), far);
    float bk = p.z - uSw.y, sd = abs(p.x - uSw.x) + .006 * sin(bk * 60. - T * uPh * 14.);
    float arm = uWk * (exp(-pow((sd - bk * .5 - .045) / .011, 2.)) + .55 * exp(-pow((sd - bk * .24 - .03) / .01, 2.))) * step(0., bk) * (1. - smoothstep(.12, .5, bk));
    wave = max(wave, arm);
    col = mix(col, vec3(.8, 1., 1.), clamp(wave * .9 + gl * .8, 0., 1.));
    float a = .1 + far * .14 + wave * .55 + gl * .45;
    vec2 r = p.xz - uRc; a += uRk * .7 * exp(-pow((length(r) - uRing) / .012, 2.)); col = mix(col, vec3(.92, 1., 1.), uRk * exp(-pow((length(r) - uRing) / .016, 2.)));
    gl_FragColor = vec4(col, clamp(a, 0., .9));`, { transparent: true, depthWrite: false }, geo);
  m.renderOrder = 2; return m;
}
const STONE = `vec2 g = abs(fract(q / vec2(.11, .11)) - .5); float joint = smoothstep(.465, .495, max(g.x, g.y));
  float grain = fract(sin(dot(floor(q * 170.), vec2(12.9, 78.2))) * 43758.5);
  vec2 o = max(abs(p.xz) - vec2(${f(W / 2)}, ${f(LP / 2)}), 0.); float near = exp(-length(o) * 13.);`;
export function deck(u, U) {
  const x0 = -W / 2 - 0.08, x1 = W / 2 + 0.23, z0 = -LP / 2 - 0.11, z1 = LP / 2 + 0.11, x = W / 2, z = LP / 2, H = -DEPTH - 0.04;
  const geo = quad(u, [[[x0, 0, z1], [-x, 0, z], [-x, 0, -z], [x0, 0, z0]], [[x, 0, z], [x1, 0, z1], [x1, 0, z0], [x, 0, -z]], [[x0, 0, z0], [-x, 0, -z], [x, 0, -z], [x1, 0, z0]], [[x0, 0, z1], [x1, 0, z1], [x, 0, z], [-x, 0, z]],
    [[x0, 0, z1], [x0, H, z1], [x1, H, z1], [x1, 0, z1]], [[x1, 0, z1], [x1, H, z1], [x1, H, z0], [x1, 0, z0]], [[x0, 0, z0], [x0, H, z0], [x0, H, z1], [x0, 0, z1]]]);
  return shader(U, 'deck', `vec2 q = p.y > -.001 ? p.xz : vec2(p.x + p.z, p.y * 1.4);
    ${STONE}
    vec3 col = vec3(.2, .19, .21) * (.86 + .24 * grain) * (1. - .35 * joint);
    if (p.y > -.001) col += vec3(.02, .3, .34) * near * (.8 + .9 * caus(p.xz * .8, uPh));
    else col *= .26;
    gl_FragColor = vec4(col, 1.);`, { side: THREE.DoubleSide }, geo);
}
// a rendered wall along the far end, the light from the water wandering over it
export function farWall(u, U) {
  const geo = rbox((W + 0.31) * u, 0.2 * u, 0.03 * u, 0.006 * u).translate(0.075 * u, 0.1 * u, (-LP / 2 - 0.11) * u);
  return shader(U, 'wall', `
    vec3 col = vec3(.085, .09, .15);
    float up = exp(-p.y * 9.);
    col += vec3(.06, .45, .5) * up * (.3 + 1.5 * caus(vec2(p.x, p.y * 1.8) * .9, uPh)) * (1. - smoothstep(.2, .42, abs(p.x)));
    col += vec3(.3, .32, .4) * smoothstep(.188, .198, p.y);
    gl_FragColor = vec4(col, 1.);`, {}, geo);
}
export function coping(u) {
  const x = W / 2 + 0.014, z = LP / 2 + 0.014;
  return solid(u, new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: 0.55, emissive: 0x2c4a50, emissiveIntensity: 0.55 }), 'coping',
    rbox(0.034, 0.018, LP + 0.062, 0.007).translate(-x, 0.004, 0), rbox(0.034, 0.018, LP + 0.062, 0.007).translate(x, 0.004, 0), rbox(W, 0.018, 0.034, 0.007).translate(0, 0.004, z), rbox(W, 0.018, 0.034, 0.007).translate(0, 0.004, -z));
}
const curve = (pts, r, seg = 32, sides = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, sides);
export function ladder(u, at) {
  const x = W / 2, z = LP / 2 - at, m = new THREE.MeshPhysicalMaterial({ color: 0xd8e4ec, roughness: 0.18, metalness: 0.55, clearcoat: 1, emissive: 0x4a6470, emissiveIntensity: 0.7 });
  const rail = (dz) => curve([[x - 0.045, -0.12, z + dz], [x - 0.04, 0.02, z + dz], [x - 0.02, 0.095, z + dz], [x + 0.025, 0.105, z + dz], [x + 0.058, 0.07, z + dz], [x + 0.062, 0, z + dz]], 0.0085);
  return solid(u, m, 'ladder', rail(-0.038), rail(0.038), ...[-0.03, -0.075].map((y) => rbox(0.028, 0.008, 0.076, 0.003).translate(x - 0.042, y, z)));
}
export function block(u) {
  const g = new THREE.Group(); g.name = 'block'; const z = LP / 2 + 0.035;
  g.add(solid(u, mat.china(0xb9c4cc), 'block-body', rbox(0.075, 0.042, 0.062, 0.01).translate(0, 0.02, z)), solid(u, mat.lacquer(0x14385a), 'block-top', rbox(0.1, 0.015, 0.092, 0.006).translate(0, 0.048, z - 0.008)));
  return g;
}
export function loungers(u) {
  const g = new THREE.Group(); g.name = 'loungers';
  const white = new THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.6, emissive: 0x303a48, emissiveIntensity: 0.7 }), legs = [], seats = [], towels = [];
  for (const at of [0.34, 0.6]) { const x = W / 2 + 0.135, z = LP / 2 - at;
    seats.push(rbox(0.15, 0.022, 0.085, 0.009).translate(x - 0.02, 0.05, z), rbox(0.09, 0.02, 0.085, 0.009).rotateZ(0.75).translate(x + 0.082, 0.083, z));
    for (const a of [-0.08, 0.05]) for (const b of [-0.032, 0.032]) legs.push(G.cyl(0.006, 0.006, 0.042, x + a, 0.021, z + b));
    if (at < 0.5) towels.push(rbox(0.05, 0.017, 0.07, 0.008).translate(x - 0.06, 0.069, z), rbox(0.047, 0.012, 0.067, 0.006).translate(x - 0.06, 0.083, z)); }
  g.add(solid(u, white, 'lounger-seats', ...seats), solid(u, white, 'lounger-legs', ...legs), solid(u, mat.cloth(u, 0xc9604a), 'towel', ...towels));
  return g;
}
// a palm against the night: a curved ringed trunk and drooping feathered fronds
export function palm(u, h, lean, seed) {
  const g = new THREE.Group(); g.name = 'palm';
  const top = [lean, h, 0], trunk = curve([[0, 0, 0], [lean * 0.25, h * 0.4, 0], [lean * 0.65, h * 0.75, 0], top], 0.014, 24, 8), leaves = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + seed, L = 0.17 + 0.04 * Math.sin(i * 7 + seed), dx = Math.cos(a), dz = Math.sin(a) * 0.55, lift = 0.07 + 0.05 * Math.sin(i * 4 + seed);
    const at = (s) => [top[0] + dx * L * s, top[1] + lift * 2.6 * s * (1 - s) - 0.085 * s * s, dz * L * s];
    const pos = [], idx = [], n = 30;
    for (let k = 0; k <= n; k++) { const s = k / n, c = at(s), w = 0.042 * Math.sin(Math.PI * Math.min(1, s * 0.93 + 0.06)) * (k % 2 ? 1 : 0.35);
      pos.push(c[0] - dz * w * 0.4, c[1] - w, c[2] + w * 0.6, c[0], c[1] + 0.003, c[2], c[0] + dz * w * 0.4, c[1] - w, c[2] - w * 0.6);
      if (k) { const b = (k - 1) * 3; idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals(); leaves.push(geo);
  }
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a2420, roughness: 0.7, emissive: 0x0c3438, emissiveIntensity: 0.75, side: THREE.DoubleSide });
  g.add(solid(u, dark, 'palm-leaves', ...leaves), solid(u, dark, 'palm-trunk', trunk));
  return g;
}

// ---- the swimmer: a jointed, smooth figure (one-piece and cap). Origin at the hips, +y to the head, +z her front ----
export function swimmer(u, uInv) {
  const make = (color, glow) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.45, emissive: color, emissiveIntensity: glow, transparent: true });
    m.onBeforeCompile = (s) => {   // under the water she is seen dark, blue and wavering
      s.uniforms.uInv = uInv.m; s.uniforms.uPh = uInv.ph; s.uniforms.uU = { value: 1 / u };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; uniform float uU, uPh; varying float vDeep;')
        .replace('#include <project_vertex>', `vec4 at = uInv * modelMatrix * vec4(transformed, 1.); vDeep = -at.y * uU - .018;
          vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
          if (vDeep > 0.) mvPosition.x += sin(at.z * uU * 90. + uPh * 25.) * .006 / uU + sin(at.x * uU * 70. - uPh * 31.) * .003 / uU;
          gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (vDeep > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb * .75, vec3(.0, .1, .18), clamp(.15 + vDeep * 4., 0., .65));');
    };
    m.customProgramCacheKey = () => 'swimmer'; return m;
  };
  const skin = make(0xe0a47e, 0.22), suit = make(0x4a0c22, 0.2), cap = make(0xf05a3c, 0.22), mats = [skin, suit, cap];
  // a limb from the origin down: radius r0 at the top, r1 at the end, round at both
  const limb = (r0, r1, len) => [new THREE.CylinderGeometry(r0, r1, len, 12, 1, true).translate(0, -len / 2, 0), new THREE.SphereGeometry(r0, 12, 8), new THREE.SphereGeometry(r1, 12, 8).translate(0, -len, 0)];
  const mesh = (m, geos, name) => { const x = new THREE.Mesh(merge(geos).scale(u, u, u), m); x.name = name; x.frustumCulled = false; return x; };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x * u, y * u, z * u); parent.add(g); return g; };
  const root = new THREE.Group(); root.name = 'swimmer';
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 18).scale(1, 1, 0.68);
  root.add(mesh(suit, [lathe([[0.001, -0.022], [0.022, -0.016], [0.033, 0], [0.031, 0.015], [0.022, 0.045]])], 'hips'));
  const chest = joint(root, 0, 0.04, 0);
  chest.add(mesh(suit, [lathe([[0.022, 0], [0.025, 0.02], [0.034, 0.055], [0.036, 0.072], [0.03, 0.085]])], 'torso'),
    mesh(skin, [lathe([[0.03, 0.085], [0.022, 0.093], [0.01, 0.1], [0.009, 0.115]])], 'neck'));
  const head = joint(chest, 0, 0.14, 0);
  head.add(mesh(skin, [new THREE.SphereGeometry(0.027, 20, 14).scale(0.9, 1.06, 0.95)], 'face'),
    mesh(cap, [new THREE.SphereGeometry(0.0298, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.93, 1.08, 1).rotateX(-0.45)], 'cap'));
  const arms = [-1, 1].map((s) => { const sh = joint(chest, s * 0.04, 0.074, 0); sh.add(mesh(skin, limb(0.012, 0.009, 0.075), 'arm-up')); const el = joint(sh, 0, -0.075, 0); el.add(mesh(skin, [...limb(0.009, 0.0065, 0.066), G.sphere(0.011, 0, -0.077, 0, 0.7, 1.5, 0.45)], 'arm-low')); return { sh, el, s }; });
  const legs = [-1, 1].map((s) => { const hip = joint(root, s * 0.017, -0.008, 0); hip.add(mesh(skin, limb(0.018, 0.012, 0.095), 'thigh')); const knee = joint(hip, 0, -0.095, 0); knee.add(mesh(skin, [...limb(0.012, 0.007, 0.092), G.sphere(0.009, 0, -0.1, 0.012, 0.9, 0.7, 1.9)], 'shin')); return { hip, knee, s }; });
  return { group: root, chest, head, arms, legs, fade(k) { root.visible = k > 0.01; for (const m of mats) m.opacity = k; } };
}
