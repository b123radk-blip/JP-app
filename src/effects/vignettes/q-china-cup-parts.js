// Props for カップ: one fine china cup with its saucer and silver spoon, the round teapot of the same set, the tea and its
// stream, the linen cloth, the wall and the window. Unit space (u = 1) unless said; table-top things stand on y = 0.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, sheet } from './toy-people-kit.js';
import { mat, rbox, solid, glow } from './scene-kit.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const lat = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg);
const flat = (R, r, y) => new THREE.TorusGeometry(R, r, 8, 72).rotateX(Math.PI / 2).translate(0, y, 0);
// a tube whose thickness goes from r0 to r1, round its ends
function taper(pts, r0, r1, n = 40) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), g = new THREE.TubeGeometry(c, n, 1, 14), p = g.attributes.position;
  for (let i = 0; i <= n; i++) { const at = c.getPointAt(i / n), r = r0 + (r1 - r0) * (i / n);
    for (let j = 0; j <= 14; j++) { const k = i * 15 + j; p.setXYZ(k, at.x + (p.getX(k) - at.x) * r, at.y + (p.getY(k) - at.y) * r, at.z + (p.getZ(k) - at.z) * r); } }
  return g;
}
const along = (prof, y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [a, b] = [prof[i - 1], prof[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] || 1); } return prof.at(-1)[0]; };

// the painted branch, lying on a turned surface: (angle from the front, height) -> the surface
function branch(prof, k, y0, a0 = 0) {
  const at = (a, y, lift = 0.0015) => { const r = along(prof, y) + lift; return [r * Math.sin(a + a0), y, r * Math.cos(a + a0)]; };
  const blue = 0x23529c, pale = 0x5c87c9, out = [];
  const stem = (list, r0, r1) => out.push([taper(list.map(([a, y]) => at(a * k, y0 + y * k)), r0 * k, r1 * k, 24), blue]);
  const leaf = (a, y, turn, c = blue, s = 1) => { const r = along(prof, y0 + y * k) + 0.002; out.push([ball(1, 0, 0, 0, 1, 1, 1, 14).scale(0.025 * k * s, 0.01 * k * s, 0.0025).rotateZ(turn).translate(0, 0, r).rotateY(a * k + a0).translate(0, y0 + y * k, 0), c]); };
  stem([[-0.62, -0.085], [-0.4, -0.055], [-0.2, -0.03], [0.05, 0.005], [0.26, 0.045], [0.48, 0.062]], 0.007, 0.0025);
  stem([[-0.2, -0.03], [-0.22, 0.015], [-0.34, 0.045]], 0.0045, 0.002);
  stem([[0.08, 0.008], [0.28, -0.005], [0.42, -0.03]], 0.004, 0.002);
  [[-0.45, -0.035, 0.9], [-0.33, -0.072, -0.5, pale], [-0.11, 0.015, 1.0, pale], [-0.38, 0.055, 2.4], [0.02, -0.034, -0.6], [0.17, 0.062, 1.2], [0.47, -0.042, -0.6, pale], [0.55, 0.075, 0.5, pale], [0.35, 0.02, -0.2]].forEach(([a, y, t, c]) => leaf(a, y, t, c));
  for (const [a, y] of [[0.27, 0.085], [-0.28, 0.03]]) { for (let i = 0; i < 5; i++) { const q = i * 1.2566; leaf(a + Math.cos(q) * 0.075, y + Math.sin(q) * 0.0155, q, pale, 0.66); } leaf(a, y, 0, 0xc9992e, 0.32); }
  return out;
}

export const CUP_OUT = [[0.001, 0], [0.108, 0], [0.112, 0.022], [0.1, 0.03], [0.15, 0.065], [0.188, 0.14], [0.2, 0.23], [0.205, 0.3], [0.22, 0.348]];
const CUP_IN = [[0.001, 0.05], [0.135, 0.07], [0.174, 0.14], [0.188, 0.23], [0.194, 0.3], [0.209, 0.346]];
export const inner = (y) => along(CUP_IN, y);
// the china: thin at the top, so the morning behind shines through it, and the tea shows as a warm shade from inside
function thinChina(u, U) {
  const m = mat.china(0xf6f2ea); m.transparent = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uLevel, uGlow;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float r = length(vAt.xz); float wall = step(r, .23) * step(.04, vAt.y);
        float wet = wall * (1. - smoothstep(uLevel - .006, uLevel + .006, vAt.y)) * step(.055, uLevel);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.88, .56, .28), wet * .85);
        diffuseColor.a = 1. - .1 * wall * smoothstep(.25, .34, vAt.y);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float thin = wall * smoothstep(.17, .345, vAt.y);
        totalEmissiveRadiance += vec3(1., .62, .28) * uGlow * (thin * (1. - wet) * .28 + wet * .2 * smoothstep(.06, uLevel, vAt.y));`);
  };
  m.customProgramCacheKey = () => 'thin-china'; return m;
}

export function makeCup(u) {
  const g = new THREE.Group(); g.name = 'cup';
  const U = { uLevel: { value: 0 }, uGlow: { value: 0.4 } };
  const body = solid(u, thinChina(u, U), 'china', lat([...CUP_OUT, [0.215, 0.354], ...[...CUP_IN].reverse()], 72)); body.renderOrder = 2; g.add(body);
  const handle = [[0.195, 0.285, 0], [0.265, 0.312, 0], [0.33, 0.275, 0], [0.335, 0.2, 0], [0.285, 0.125, 0], [0.205, 0.098, 0], [0.165, 0.09, 0]];
  g.add(solid(u, mat.china(0xf6f2ea), 'handle', taper(handle, 0.02, 0.017, 48), ball(0.018, 0.262, 0.327, 0, 1.2, 0.8, 1)));
  const gold = mat.metal(0xd9a93e);
  g.add(solid(u, gold, 'gold', flat(0.2145, 0.0062, 0.351), flat(0.11, 0.0045, 0.012), taper(handle.slice(0, 6).map(([x, y]) => [x + (x - 0.23) * 0.16, y + (y - 0.2) * 0.17, 0]), 0.0045, 0.003, 40)));
  g.add(still(u, branch(CUP_OUT, 1, 0.19), 'branch', { glow: 0.3, roughness: 0.3 }));
  return { group: g, U };
}

export function makeSaucer(u) {
  const g = new THREE.Group(); g.name = 'saucer';
  g.add(solid(u, mat.china(0xf4f0e8), 'saucer', lat([[0.001, 0], [0.17, 0], [0.18, 0.012], [0.25, 0.022], [0.335, 0.055], [0.338, 0.062], [0.32, 0.06], [0.24, 0.038], [0.16, 0.028], [0.12, 0.03], [0.001, 0.028]], 72)));
  g.add(solid(u, mat.metal(0xd9a93e), 'saucer-gold', flat(0.335, 0.0052, 0.062), flat(0.158, 0.003, 0.029)));
  g.add(still(u, [[flat(0.29, 0.0032, 0.052), 0x23529c]], 'saucer-line'));
  return g;
}
// the spoon: its bowl at the origin, the handle along +x
export function makeSpoon(u) {
  const bowl = new THREE.SphereGeometry(1, 28, 18).scale(0.048, 0.014, 0.031);
  const m = solid(u, mat.metal(0xd4d8e2), 'spoon', bowl, taper([[0.038, 0.002, 0], [0.09, 0.02, 0], [0.19, 0.016, 0], [0.3, 0.008, 0]], 0.008, 0.012, 30), ball(1, 0.308, 0.008, 0, 0.03, 0.009, 0.019));
  m.userData.flies = true; return m;
}

const POT = [[0.001, 0], [0.11, 0], [0.118, 0.022], [0.165, 0.055], [0.2, 0.125], [0.192, 0.19], [0.14, 0.25], [0.088, 0.272], [0.001, 0.275]];
export const SPOUT = [0.338, 0.285];
export function makePot(u) {
  const g = new THREE.Group(); g.name = 'teapot'; g.userData.flies = true;
  const china = mat.china(0xf4f0e8);
  g.add(solid(u, china, 'pot', lat(POT), lat([[0.092, 0.268], [0.086, 0.29], [0.05, 0.31], [0.018, 0.314], [0.014, 0.328], [0.028, 0.345], [0.02, 0.362], [0.001, 0.366]], 48),
    taper([[0.16, 0.085, 0], [0.245, 0.12, 0], [0.275, 0.21, 0], [0.31, 0.27, 0], [SPOUT[0], SPOUT[1], 0]], 0.042, 0.016),
    taper([[-0.175, 0.205, 0], [-0.25, 0.235, 0], [-0.305, 0.17, 0], [-0.27, 0.08, 0], [-0.16, 0.065, 0]], 0.021, 0.021)));
  g.add(solid(u, mat.metal(0xd9a93e), 'pot-gold', flat(0.09, 0.0055, 0.272), flat(0.113, 0.0045, 0.014), ball(0.014, 0.001, 0.367, 0), flat(0.017, 0.004, 0.0).rotateZ(-0.87).translate(SPOUT[0], SPOUT[1], 0)));
  g.add(still(u, branch(POT, 1.05, 0.135, 0.1), 'pot-branch', { glow: 0.3, roughness: 0.3 }));
  return g;
}

// the surface of the tea, with the bright crescent that trembles on it
export function makeTea(u) {
  const U = { ph: { value: 0 }, k: { value: 0 }, run: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(u, 56).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph, k, run; varying vec2 q; void main(){
      vec2 p = q; float T = 6.2831853 * ph;
      float d = length(p) / ${u.toFixed(5)}, a = atan(p.y, p.x);
      vec3 c = mix(vec3(.52, .17, .02), vec3(.86, .42, .07), smoothstep(.25, 1., d));
      float w = .012 * sin(a * 5. + T * 17.) + .009 * sin(a * 9. - T * 23.);
      c += vec3(1., .78, .36) * k * exp(-pow((d - .8 - w) / .05, 2.)) * (.35 + .65 * smoothstep(-.2, 1., sin(a + 2.3)));
      c += vec3(.5, .3, .1) * run * max(0., sin(d * 26. - T * 40.)) * (1. - d);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` }));
  m.name = 'tea'; m.userData.flies = true;
  return { mesh: m, U };
}
// the falling stream: a tube bent in the vertex shader from the spout (a) to the tea (b); from..to is the part that exists
export function makeStream(u) {
  const U = { a: { value: V(0, 0) }, b: { value: V(0, 0) }, from: { value: 0 }, to: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 40, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `uniform vec3 a, b; uniform float from, to, ph; varying vec3 n;
      void main(){ float t = mix(from, to, position.y); vec3 c = vec3(mix(a.x, b.x, t * (1.5 - .5 * t)), mix(a.y, b.y, t * (.25 + .75 * t)), mix(a.z, b.z, t));
        float r = ${(0.019 * u).toFixed(6)} * (1. - .42 * t) * (1. + .14 * sin(t * 34. - ph * 251.3)); n = normalize(normalMatrix * vec3(position.x, 0., position.z));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(c + vec3(position.x, 0., position.z) * r, 1.); }`,
    fragmentShader: `varying vec3 n; void main(){ float e = 1. - abs(n.z); vec3 c = mix(vec3(.72, .3, .03), vec3(1., .72, .25), e); c += vec3(.6) * pow(max(0., 1. - abs(n.x + .45) * 2.2), 3.); gl_FragColor = vec4(c, .93);
      #include <colorspace_fragment>
    }` }));
  m.name = 'stream'; m.renderOrder = 3; m.frustumCulled = false; m.userData.flies = true;
  return { mesh: m, U };
}

// the table: a linen cloth; its top lies in the leaning frame, its front edge hangs in folds
export function makeCloth(u, frontY, frontZ) {
  const linen = mat.cloth(u, 0xc9b896);
  const top = solid(u, linen, 'cloth-top', rbox(1.34, 0.04, 0.66, 0.016).translate(0.81, -0.02, -0.03));
  const drop = solid(u, linen, 'cloth-front', sheet(90, 10, (s, t) => [0.14 + s * 1.34, frontY - 0.012 - t * (frontY - 0.02) + 0.008 * t * Math.sin(s * 37), frontZ + 0.004 + t * 0.022 * (0.6 + Math.sin(s * 44)) ]));
  drop.material = linen.clone(); drop.material.onBeforeCompile = linen.onBeforeCompile; drop.material.customProgramCacheKey = linen.customProgramCacheKey; drop.material.side = THREE.DoubleSide;
  return { top, drop };
}
export function makeRoom(u) {
  const g = new THREE.Group(); g.name = 'room';
  g.add(solid(u, mat.plaster(u, 0x4f6b70), 'wall', rbox(1.24, 0.96, 0.02, 0.008).translate(0.99, 0.76, -0.47)));
  const x = 1.29, y = 0.82, frame = 0xf1e9d8;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * u, 0.58 * u), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; void main(){ vec3 c = mix(vec3(1., .82, .55), vec3(.62, .8, .93), smoothstep(.05, .85, q.y)); float h = .2 + .05 * sin(q.x * 9.) + .025 * sin(q.x * 23.); c = mix(c, vec3(.5, .63, .45), 1. - smoothstep(h - .015, h + .015, q.y)); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    }` }));
  sky.name = 'pane'; sky.position.set(x * u, y * u, -0.455 * u); g.add(sky);
  g.add(still(u, [...[[0, 0.3, 0.45, 0.036], [0, -0.31, 0.5, 0.045], [-0.208, 0, 0.034, 0.62], [0.208, 0, 0.034, 0.62], [0, 0, 0.016, 0.58], [0, 0.06, 0.4, 0.016]].map(([a, b, w, h]) => [rbox(w, h, 0.045, 0.008).translate(x + a, y + b, -0.44), frame])], 'window-frame', { glow: 0.34 }));
  // a sheer curtain gathered at the window's left
  const c = solid(u, mat.cloth(u, 0xf0e2c4), 'curtain', sheet(36, 16, (s, t) => { const tie = 1 - 0.55 * Math.exp(-(((t - 0.68) / 0.18) ** 2)); return [x - 0.3 + s * 0.17 * tie, 1.17 - t * 0.9, -0.405 + 0.022 * Math.sin(s * 25)]; }));
  c.material.side = THREE.DoubleSide; g.add(c);
  g.add(solid(u, mat.wood(u, 0x7a5232), 'rail', G.capsule(0.01, 0.52, x - 0.04, 1.17, -0.4, Math.PI / 2)));
  const light = glow(u, { color: 0xffd9a0, w: 0.9, h: 1.0 }); light.position.set(1.25 * u, 0.8 * u, -0.4 * u); g.add(light);
  return { group: g, light };
}
