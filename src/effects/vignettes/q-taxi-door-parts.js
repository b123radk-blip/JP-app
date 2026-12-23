// Props of タクシー: a rounded Tokyo cab (yellow, green stripe) with its swinging rear door, lace seats and roof lamp;
// a suitcase; the wet-free asphalt, kerb and the far lights of an avenue at blue hour.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { rbox, solid, mat, glow, beam } from './scene-kit.js';
import { rand, lerp } from './timeline.js';

export const DOOR = { x0: -0.035, x1: 0.195, sill: 0.098, z: 0.178 };
const NOSE = -0.47, TAIL = 0.47, WX = 0.305, WY = 0.092;
const prof = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return pts.at(-1)[1]; };
const TOP = [[NOSE, 0.232], [-0.42, 0.26], [-0.3, 0.274], [-0.19, 0.288], [0.34, 0.29], [0.43, 0.282], [TAIL, 0.262]];
const sp = (c, e) => Math.sign(c) * Math.abs(c) ** e;

// the lower body: a loft of rounded cross sections, with wheel arches, the door's opening and the open cabin floor
function shell() {
  const xs = [DOOR.x0, DOOR.x1, -0.175, 0.355];
  for (let i = 0; i <= 90; i++) xs.push(NOSE + (TAIL - NOSE) * i / 90);
  for (const w of [-WX, WX]) xs.push(w - 0.11, w + 0.11);
  xs.sort((a, b) => a - b);
  const N = 72, pos = [], idx = [], info = [];
  for (const x of xs) {
    const d = Math.min(x - NOSE, TAIL - x), k = d < 0.075 ? Math.sqrt(Math.max(0, 1 - (1 - d / 0.075) ** 2)) : 1;
    let lo = 0.072; for (const w of [-WX, WX]) { const dx = x - w; if (Math.abs(dx) < 0.11) lo = Math.max(lo, WY + Math.sqrt(0.0121 - dx * dx)); }
    const hi = prof(TOP, x), cy = (hi + lo) / 2, hh = (hi - lo) / 2 * (0.62 + 0.38 * k), w = prof([[NOSE, 0.165], [-0.28, 0.18], [0.3, 0.18], [TAIL, 0.17]], x) * (0.72 + 0.28 * k);
    for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2; pos.push(x, cy + hh * sp(Math.sin(a), 0.36), w * sp(Math.cos(a), 0.3)); }
    info.push({ x, hi });
  }
  const at = (i, j) => i * N + (j % N);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < N; j++) {
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], m = (n) => q.reduce((s, v) => s + pos[v * 3 + n], 0) / 4, x = m(0), y = m(1), z = m(2);
    if (x > DOOR.x0 && x < DOOR.x1 && z > 0.05 && y > DOOR.sill) continue;
    if (x > -0.175 && x < 0.355 && Math.abs(z) < 0.155 && y > 0.25) continue;
    idx.push(q[0], q[1], q[2], q[1], q[3], q[2]);
  }
  for (const [i, flip] of [[0, true], [xs.length - 1, false]]) {
    const c = pos.length / 3; let cy = 0; for (let j = 0; j < N; j++) cy += pos[at(i, j) * 3 + 1] / N;
    pos.push(xs[i], cy, 0);
    for (let j = 0; j < N; j++) idx.push(...(flip ? [c, at(i, j + 1), at(i, j)] : [c, at(i, j), at(i, j + 1)]));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// deep yellow lacquer: a green stripe by height, a thin bright reflection along the shoulder, orange sky light on top
function paint(u) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xf2a400, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vN; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU; vN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vN;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat st = step(.158, vAt.y) * step(vAt.y, .196); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.008, .17, .075), st);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (.1 + .12 * smoothstep(.07, .25, vAt.y));
        totalEmissiveRadiance += vec3(1., .82, .55) * (.42 * exp(-pow((vAt.y - .238) / .008, 2.)) + .08 * exp(-pow((vAt.y - .135) / .012, 2.))) + vec3(.45, .2, .12) * .35 * smoothstep(.6, 1., normalize(vN).y);`);
  };
  m.customProgramCacheKey = () => 'taxi-paint'; return m;
}
function quads(u, list, material, name) {
  const pos = [], idx = [];
  for (const q of list) { const o = pos.length / 3; for (const p of q) pos.push(p[0] * u, p[1] * u, p[2] * u); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.name = name; return m;
}
const tube = (pts, r, seg = 24, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.08), seg, r, 10, closed);
const basic = (color) => new THREE.MeshBasicMaterial({ color });

export function taxi(u) {
  const car = new THREE.Group(); car.name = 'taxi';
  const body = new THREE.Group(); body.name = 'body'; car.add(body);
  const yellow = paint(u), chrome = mat.metal(0xd8dde4), dark = new THREE.MeshStandardMaterial({ color: 0x17141a, roughness: 0.8, side: THREE.DoubleSide });
  chrome.emissiveIntensity = 0.22;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9cc4e8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: 0x3a5478, emissiveIntensity: 0.5 });
  body.add(solid(u, yellow, 'shell', shell()));
  const pillars = [];
  for (const s of [1, -1]) {
    const z = 0.162 * s;
    pillars.push(tube([[-0.205, 0.275, z], [-0.125, 0.495, z * 0.95]], 0.015), tube([[-0.046, 0.275, z], [-0.042, 0.5, z * 0.95]], 0.012), tube([[0.208, 0.275, z], [0.205, 0.5, z * 0.95]], 0.014),
      rbox(0.075, 0.23, 0.028, 0.012).rotateZ(0.12).translate(0.35, 0.388, z * 0.97));
  }
  body.add(solid(u, yellow, 'greenhouse', rbox(0.535, 0.06, 0.345, 0.029).translate(0.118, 0.522, 0), ...pillars));
  const side = (s) => { const z = 0.16 * s; return [[[-0.198, 0.285, z], [-0.05, 0.285, z], [-0.048, 0.495, z], [-0.125, 0.495, z]], [[0.212, 0.285, z], [0.325, 0.285, z], [0.31, 0.495, z], [0.21, 0.495, z]]]; };
  body.add(quads(u, [...side(1), ...side(-1), [[-0.042, 0.285, -0.16], [0.204, 0.285, -0.16], [0.202, 0.495, -0.156], [-0.04, 0.495, -0.156]],
    [[-0.205, 0.285, 0.155], [-0.205, 0.285, -0.155], [-0.125, 0.495, -0.148], [-0.125, 0.495, 0.148]], [[0.37, 0.285, -0.155], [0.37, 0.285, 0.155], [0.35, 0.495, 0.148], [0.35, 0.495, -0.148]]], glass, 'windows'));
  // the inside: dark lining, then seats with white lace covers
  const inM = new THREE.MeshStandardMaterial({ color: 0x8a6448, roughness: 0.85, side: THREE.DoubleSide, emissive: 0xc88a50, emissiveIntensity: 0.1 });
  body.add(solid(u, inM, 'lining', rbox(0.54, 0.014, 0.33, 0.004).translate(0.09, 0.09, 0), rbox(0.54, 0.19, 0.008, 0.003).translate(0.09, 0.19, -0.158),
    rbox(0.012, 0.19, 0.32, 0.003).translate(-0.178, 0.19, 0), rbox(0.012, 0.19, 0.32, 0.003).translate(0.36, 0.19, 0),
    tube([[DOOR.x0, 0.285, 0.172], [DOOR.x0, DOOR.sill, 0.17], [DOOR.x1, DOOR.sill, 0.17], [DOOR.x1, 0.285, 0.172]], 0.008, 48)));
  const seatM = new THREE.MeshStandardMaterial({ color: 0x8d8a92, roughness: 0.9, emissive: 0xffd9a0, emissiveIntensity: 0.05 });
  const laceM = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.95, emissive: 0xffeed4, emissiveIntensity: 0.2 });
  body.add(solid(u, seatM, 'seats', rbox(0.17, 0.05, 0.28, 0.022).translate(0.12, 0.12, -0.01), rbox(0.055, 0.25, 0.28, 0.026).rotateZ(-0.14).translate(0.185, 0.24, -0.01),
    rbox(0.055, 0.24, 0.26, 0.026).rotateZ(-0.1).translate(-0.085, 0.24, -0.02)));
  const lace = [rbox(0.064, 0.13, 0.284, 0.028).rotateZ(-0.14).translate(0.194, 0.318, -0.01), rbox(0.17, 0.018, 0.284, 0.008).translate(0.095, 0.146, -0.01), rbox(0.062, 0.12, 0.264, 0.027).rotateZ(-0.1).translate(-0.077, 0.31, -0.02)];
  for (let i = 0; i < 9; i++) for (const [x, y, z0] of [[0.185, 0.25, -0.01], [-0.083, 0.249, -0.02], [0.012, 0.133, -0.01]]) lace.push(G.sphere(0.017, x, y, z0 + (i - 4) * 0.031, 1.9, 0.8, 1));
  body.add(solid(u, laceM, 'lace', ...lace));
  const trim = [tube([[-0.43, 0.108, 0.176], [-0.492, 0.108, 0.11], [-0.492, 0.108, -0.11], [-0.43, 0.108, -0.176]], 0.019), tube([[0.43, 0.108, 0.176], [0.488, 0.108, 0.11], [0.488, 0.108, -0.11], [0.43, 0.108, -0.176]], 0.019),
    tube([[-0.19, 0.29, 0.179], [-0.045, 0.29, 0.182]], 0.006), tube([[0.2, 0.29, 0.182], [0.37, 0.29, 0.178]], 0.006), G.capsule(0.008, 0.035, -0.09, 0.235, 0.183, Math.PI / 2),
    rbox(0.014, 0.012, 0.185, 0.004).translate(-0.473, 0.19, 0), rbox(0.014, 0.012, 0.19, 0.004).translate(-0.474, 0.165, 0), rbox(0.014, 0.012, 0.185, 0.004).translate(-0.473, 0.14, 0)];
  for (const s of [1, -1]) trim.push(tube([[-0.33, 0.26, 0.13 * s], [-0.34, 0.31, 0.155 * s]], 0.006, 8), G.sphere(0.022, -0.34, 0.322, 0.16 * s, 0.9, 0.8, 1.15), G.torus(0.033, 0.006, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(-0.466, 0.185, 0.123 * s));
  body.add(solid(u, chrome, 'chrome', ...trim));
  body.add(solid(u, dark, 'grille', rbox(0.014, 0.08, 0.18, 0.006).translate(-0.467, 0.165, 0)));
  body.add(solid(u, basic(0xfff3cc), 'headlamps', ...[1, -1].map((s) => G.sphere(0.031, -0.466, 0.185, 0.123 * s, 0.45, 1, 1))));
  body.add(solid(u, basic(0xff3a28), 'tail-lamps', ...[1, -1].map((s) => G.sphere(0.028, 0.466, 0.19, 0.13 * s, 0.45, 1.2, 0.8))));
  // the rear door, hinged at its front edge
  const door = new THREE.Group(); door.name = 'door'; door.position.set(DOOR.x0 * u, 0, DOOR.z * u); body.add(door);
  const W = DOOR.x1 - DOOR.x0;
  door.add(solid(u, yellow, 'door-panel', rbox(W - 0.006, 0.188, 0.022, 0.01).translate(W / 2, 0.19, 0),
    tube([[0.008, 0.28, -0.002], [0.01, 0.486, -0.02], [W - 0.012, 0.486, -0.02], [W - 0.008, 0.28, -0.002]], 0.011, 40)));
  door.add(solid(u, chrome, 'door-handle', G.capsule(0.008, 0.038, W - 0.05, 0.235, 0.016, Math.PI / 2), tube([[0.006, 0.29, 0.006], [W - 0.006, 0.29, 0.006]], 0.006)));
  const trimM = new THREE.MeshStandardMaterial({ color: 0x5a3526, roughness: 0.8, emissive: 0x7a4a30, emissiveIntensity: 0.35 });
  door.add(solid(u, trimM, 'door-inner', rbox(W - 0.03, 0.15, 0.008, 0.004).translate(W / 2, 0.19, -0.013), G.capsule(0.01, 0.08, W / 2, 0.2, -0.018, Math.PI / 2)));
  door.add(quads(u, [[[0.014, 0.29, -0.006], [W - 0.014, 0.29, -0.006], [W - 0.016, 0.48, -0.02], [0.016, 0.48, -0.02]]], glass, 'door-glass'));
  // the roof lamp: a plain lantern on a chrome foot
  const lampM = basic(0xfff0b8);
  body.add(solid(u, chrome, 'lamp-foot', rbox(0.15, 0.022, 0.1, 0.01).translate(0.05, 0.558, 0.02)));
  body.add(solid(u, lampM, 'lamp', rbox(0.135, 0.085, 0.082, 0.038).translate(0.05, 0.607, 0.02)));
  const halo = glow(u, { color: 0xffc860, w: 0.46, h: 0.34, power: 2.2 }); halo.position.set(0.05 * u, 0.61 * u, 0.075 * u); body.add(halo);
  const core = glow(u, { color: 0xfff2c8, w: 0.22, h: 0.15, power: 1.6 }); core.position.set(0.05 * u, 0.607 * u, 0.08 * u); body.add(core);
  const cabin = glow(u, { color: 0xffc478, w: 0.44, h: 0.32, power: 1.4 }); cabin.position.set(0.08 * u, 0.31 * u, -0.145 * u); body.add(cabin);
  // wheels
  const rubber = new THREE.MeshStandardMaterial({ color: 0x121116, roughness: 0.9, emissive: 0x08080c });
  const wheels = [];
  for (const x of [-WX, WX]) {   // one group an axle: both wheels turn together (2 draw calls)
    const w = new THREE.Group(); w.name = 'axle'; w.position.set(x * u, WY * u, 0); car.add(w); wheels.push(w);
    w.add(solid(u, rubber, 'tyres', ...[1, -1].flatMap((s) => [G.torus(0.064, 0.028, Math.PI * 2, 0, 0, 0).translate(0, 0, 0.15 * s), G.cyl(0.062, 0.062, 0.03, 0, 0, 0.15 * s, Math.PI / 2, 0, 0, 28)])));
    w.add(solid(u, chrome, 'hubs', ...[1, -1].flatMap((s) => [G.sphere(0.047, 0, 0, 0.168 * s, 1, 1, 0.4), G.sphere(0.014, 0, 0, 0.187 * s), ...[0, 1, 2, 3, 4].map((i) => G.sphere(0.006, 0.028 * Math.cos(i * 1.2566), 0.028 * Math.sin(i * 1.2566), 0.183 * s))])));
  }
  // headlights on the road and in the air
  const beams = [1, -1].map((s) => { const b = beam(u, { len: 0.34, r0: 0.02, r1: 0.085, color: 0xffe2a8 }); b.rotation.set(0, Math.PI, -0.16); b.position.set(-0.475 * u, 0.185 * u, 0.12 * s * u); car.add(b); return b; });
  const pool = (color, w, d, x, z) => { const g = glow(u, { color, w, h: d, power: 1.5 }); g.rotation.x = -Math.PI / 2; g.position.set(x * u, 0.006 * u, z * u); car.add(g); return g; };
  return { car, body, door, wheels, lampM, inM, halo, core, cabin, seatM, laceM, beams, road: pool(0xffd595, 0.46, 0.34, -0.62, 0.05), spill: pool(0xffbc6a, 0.42, 0.32, 0.08, 0.27), under: pool(0xff9a30, 0.55, 0.36, 0, 0.05) };
}

export function suitcase(u) {
  const g = new THREE.Group(); g.name = 'suitcase';
  g.add(solid(u, mat.lacquer(0x6a3418), 'case', rbox(0.15, 0.125, 0.065, 0.022).translate(0, 0.064, 0)));
  g.add(solid(u, mat.metal(0xc8a860), 'case-trim', tube([[-0.035, 0.124, 0], [-0.03, 0.156, 0], [0.03, 0.156, 0], [0.035, 0.124, 0]], 0.0085), rbox(0.012, 0.127, 0.069, 0.003).translate(-0.045, 0.064, 0), rbox(0.012, 0.127, 0.069, 0.003).translate(0.045, 0.064, 0)));
  return g;
}

// asphalt with soft edges, a lane line, and the far lights of the avenue (discs out of focus), all two or three draw calls
export function street(u, L) {
  const g = new THREE.Group(); g.name = 'street';
  const U = { ph: { value: 0 } };
  const sheet = (w, h, frag, name, add) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ ${frag}\n#include <colorspace_fragment>\n}` })); m.name = name; m.userData.flies = true; g.add(m); return m; };
  const road = sheet(1.34, 1.2, `float n = fract(sin(dot(floor(q * 260.), vec2(12.9, 78.2))) * 43758.5);
    float a = smoothstep(0., .14, q.x) * smoothstep(1., .86, q.x) * smoothstep(0., .1, q.y) * smoothstep(1., .5, q.y);
    vec3 c = mix(vec3(.018, .024, .048), vec3(.05, .055, .085), 1. - q.y) + (n - .5) * .012;
    c += vec3(.5, .16, .04) * .55 * exp(-pow((q.x - .3) / .12, 2.)) * smoothstep(.2, .95, q.y);
    float line = smoothstep(.006, .002, abs(q.y - .52)) * step(.45, fract(q.x * 7.)); c = mix(c, vec3(.28, .3, .36), line * .7);
    gl_FragColor = vec4(c, a * .96);`, 'road', false);
  road.rotation.x = -Math.PI / 2; road.position.copy(L(0.8, -0.002, -0.2)); road.renderOrder = -3;
  const sky = sheet(1.3, 0.62, `vec2 d = (q - vec2(.3, .2)) / vec2(.36, .34); float a = exp(-dot(d, d) * 1.3); vec2 e = (q - vec2(.3, .17)) / vec2(.6, .07); a += .75 * exp(-dot(e, e));
    a *= smoothstep(0., .12, q.x) * smoothstep(1., .85, q.x) * smoothstep(0., .1, q.y); gl_FragColor = vec4(vec3(1., .33, .05), clamp(a * .6, 0., 1.));`, 'afterglow', true);
  sky.position.copy(L(0.82, 0.3, -0.82)); sky.renderOrder = -2;
  const blue = sheet(1.9, 1.7, `vec2 d = (q - .5) * 2.; float a = smoothstep(1., .25, length(d)) * smoothstep(.0, .2, q.x);
    vec3 c = mix(vec3(.075, .115, .27), vec3(.012, .03, .12), smoothstep(.25, .8, q.y)); gl_FragColor = vec4(c, a * .95);`, 'blue-hour', false);
  blue.position.copy(L(0.85, 0.42, -0.95)); blue.renderOrder = -5;
  const pos = [], uv = [], col = [], tw = [], idx = [], c = new THREE.Color();
  const COLS = [0xffb860, 0xffd9a0, 0xffe8c8, 0xff8a3a, 0x9fd0ff, 0xffc070];
  const disc = (x, y, z, r, color, k, i) => { const o = pos.length / 3, p = L(x, y, z); c.set(color).multiplyScalar(k);
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(p.x + (a * 2 - 1) * r * u, p.y + (b * 2 - 1) * r * u, p.z); uv.push(a, b); col.push(c.r, c.g, c.b); tw.push(i); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  // two walls of windows that shrink toward the end of the avenue
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1, f = rand(i, 1), x = 0.6 + s * (0.1 + 0.68 * f) + (rand(i, 2) - 0.5) * 0.05, y = 0.2 + rand(i, 3) * (0.14 + 0.7 * f);
    if (x < 0.19 || x > 1.45) continue;
    disc(x, y, -0.8 + 0.1 * f, 0.011 + 0.028 * f * (0.5 + rand(i, 4)), COLS[i % COLS.length], 0.22 + 0.4 * rand(i, 5), rand(i, 6));
  }
  [[0.52, 0.27, 0xff3020], [0.66, 0.26, 0xff3020], [0.57, 0.36, 0x30ffb0], [1.27, 0.5, 0x30ffb0], [0.3, 0.46, 0xff4030]].forEach(([x, y, k], i) => disc(x, y, -0.72, 0.024, k, 0.8, i * 0.2));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('col', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('tw', new THREE.Float32BufferAttribute(tw, 1)); geo.setIndex(idx);
  const bokeh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'attribute vec3 col; attribute float tw; uniform float ph; varying vec2 q; varying vec3 k; void main(){ q = uv; k = col * (.85 + .15 * sin(6.2831853 * (ph + tw))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; varying vec3 k; void main(){ float r = length(q - .5) * 2.; float a = smoothstep(1., .72, r) * (.75 + .25 * smoothstep(.4, .85, r)); gl_FragColor = vec4(k, a);\n#include <colorspace_fragment>\n}' }));
  bokeh.name = 'bokeh'; bokeh.userData.flies = true; bokeh.renderOrder = -1; g.add(bokeh);
  const kerb = solid(u, mat.stone(u, 0x6a6a78), 'kerb', rbox(0.34, 0.022, 0.15, 0.007)); kerb.position.copy(L(1.22, 0.009, 0.28)); kerb.rotation.y = 0.2; g.add(kerb);
  return { group: g, step: (ph) => { U.ph.value = ph; } };
}
