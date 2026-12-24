// Props of the funny-mirror scene: two distorting mirrors in curly golden frames, the warp that bends what stands in them,
// a boardwalk, strings of fairground lamps, a bowler hat, a rolled umbrella, a moustache and ears.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const MIRRORS = [{ x: 0.41, hw: 0.2, wave: 0.013, bulge: 0 }, { x: 1.04, hw: 0.235, wave: 0, bulge: 0.035 }];
export const TOP = 0.98, GLASS_Y = 0.05;
export const floorY = (z) => (0.3 - z) * 0.13;

// the wavy or bulging outline of one side, s = +1 right, -1 left
const side = (m, s, y) => s * (m.hw + m.wave * Math.sin(y * 21) + m.bulge * Math.sin(Math.PI * (y - GLASS_Y) / (TOP - GLASS_Y)) - m.bulge * 0.6);

export function mirror(u, m, name) {
  const g = new THREE.Group(); g.name = name;
  const shape = new THREE.Shape(), N = 30, H = TOP - GLASS_Y;
  const outline = [];
  for (let i = 0; i <= N; i++) { const y = GLASS_Y + (i / N) * (H - 0.07); outline.push([side(m, 1, y), y]); }
  const w = side(m, 1, TOP - 0.07);
  for (let i = 1; i < 16; i++) { const a = (i / 16) * Math.PI; outline.push([w * Math.cos(a), TOP - 0.07 + 0.07 * Math.sin(a)]); }
  for (let i = N; i >= 0; i--) { const y = GLASS_Y + (i / N) * (H - 0.07); outline.push([side(m, -1, y), y]); }
  outline.forEach(([x, y], i) => (i ? shape.lineTo(x * u, y * u) : shape.moveTo(x * u, y * u)));
  const geo = new THREE.ShapeGeometry(shape);
  const glass = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { u: { value: u } },
    vertexShader: 'varying vec2 q; uniform float u; void main(){ q = position.xy / u; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; void main(){ vec3 c = mix(vec3(.33,.43,.56), vec3(.66,.77,.86), smoothstep(0., 1., q.y));
      float s = fract((q.x * 1.3 + q.y * .55 + sin(q.y * 14.) * .02) * 1.9); c += .13 * smoothstep(.0,.04,s) * smoothstep(.17,.11,s) + .08 * smoothstep(.3,.31,s) * smoothstep(.36,.34,s);
      gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  glass.name = name + '-glass'; g.add(glass);
  const G = 0xd9a63a, D = 0xb07e24, L = 0xf2cb66, list = [];
  const loop = outline.map(([x, y]) => [x, y, 0.012]);
  list.push([tube(loop, 0.021, 104, true), G], [tube(loop.map(([x, y]) => [x * 1.075, (y - 0.5) * 1.025 + 0.5, 0.005]), 0.009, 104, true), L]);
  // curls: little spirals at the crown and the corners, beads between
  const curl = (cx, cy, r, turn, flip) => { const p = []; for (let i = 0; i <= 24; i++) { const a = turn + flip * (i / 24) * Math.PI * 3.2, k = r * (1 - 0.75 * i / 24); p.push([cx + k * Math.cos(a), cy + k * Math.sin(a), 0.03]); } list.push([tube(p, 0.0085, 40), L], [ball(0.012, cx, cy, 0.034), D]); };
  for (const s of [-1, 1]) {
    curl(s * 0.055, TOP + 0.03, 0.045, s > 0 ? Math.PI : 0, -s);
    curl(side(m, s, TOP - 0.12) + s * 0.005, TOP - 0.07, 0.038, s > 0 ? -1.6 : 4.7, s);
    curl(side(m, s, 0.1) + s * 0.005, 0.085, 0.034, s > 0 ? 1.6 : 1.5, -s);
    for (let i = 1; i < 8; i++) { const y = 0.1 + i * 0.095; list.push([ball(0.012, side(m, s, y), y, 0.033), L]); }
    list.push([rbox(0.04, 0.03, 0.1, 0.012).translate(s * m.hw * 0.75, 0.016, 0.01), D], [rbox(0.024, 0.05, 0.03, 0.008).translate(s * m.hw * 0.75, 0.035, 0.006), D]);
  }
  list.push([ball(0.028, 0, TOP + 0.045, 0.02, 1, 1.25, 0.7), G], [ball(0.014, 0, TOP + 0.088, 0.02), L]);
  g.add(still(u, list, name + '-frame', { glow: 0.35, roughness: 0.35 }));
  return g;
}

// bends every mesh under `root` as the mirror `frame` would: mode 1 pear head, long neck, short legs; 2 barrel; 3 sausage.
// Returns { set(k, belly, t) } to call every frame
export function warp(root, frame, u, mode, m) {
  const U = { uIn: { value: new THREE.Matrix4() }, uOut: { value: new THREE.Matrix4() }, uBelly: { value: 0.38 }, uT: { value: 0 }, uSize: { value: u } };
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const old = o.material, a = old.clone(), base = old.onBeforeCompile;
    a.onBeforeCompile = (s, r) => {
      base.call(a, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uIn, uOut; uniform float uBelly, uT, uSize; varying vec3 vM;')
        .replace('#include <project_vertex>', `vec4 mm = uIn * modelMatrix * vec4(transformed, 1.0); vec3 q = mm.xyz / uSize; float y = q.y;
          ${mode === 1 ? `q.y = y < .32 ? .068 + y * .46 : y < .55 ? .215 + (y - .32) * .65 : y < .59 ? .365 + (y - .55) * 5.4 : .58 + (y - .59) * .98;
          float wx = mix(1.0, 1.1, smoothstep(.2, .32, q.y)); wx = mix(wx, .34, smoothstep(.37, .43, q.y) * (1. - smoothstep(.53, .61, q.y)));
          wx *= mix(1., mix(1.45, .62, smoothstep(.62, .84, q.y)) , smoothstep(.54, .6, q.y) * (1. - smoothstep(.88, .9, q.y)));
          q.x = q.x * wx + .011 * sin(q.y * 21. + uT);`
      : mode === 2 ? `float wx = 1. + 1.45 * exp(-pow((y - uBelly) / .13, 2.)) + .62 * exp(-pow((y - .66) / .075, 2.)) + .1;
          q.x *= wx; q.y = y < .32 ? .066 + y * .6 : .258 + (y - .32) * .99;`
      : `q.x *= 1.85; q.y = y * .84;`}
          q.z = q.z * .12 + .03; mm.xyz = q * uSize; vM = q; vec4 mvPosition = viewMatrix * uOut * mm; gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (abs(vM.x) > ${(m.hw - 0.012).toFixed(3)} || vM.y < ${GLASS_Y.toFixed(3)} || vM.y > ${(TOP - 0.03).toFixed(3)}) discard;`);
    };
    const key = old.customProgramCacheKey.call(old);
    a.customProgramCacheKey = () => `${key}-warp${mode}`;
    o.material = a;
  });
  return { set(belly = 0.38, t = 0) {
    frame.updateWorldMatrix(true, false);
    U.uOut.value.copy(frame.matrixWorld); U.uIn.value.copy(frame.matrixWorld).invert(); U.uBelly.value = belly; U.uT.value = t;
  } };
}

export function boardwalk(u, L) {
  const lean = Math.atan(0.13), list = [];
  for (let i = 0; i < 13; i++) {
    const g = rbox(0.098, 0.022, 0.5, 0.005).translate(0, -0.011, 0).rotateX(lean).translate(0.2 + i * 0.1, floorY(0.05), 0.05);
    list.push(g);
  }
  const m = solid(u, mat.wood(u, 0x8a5830, { along: 'z' }), 'boardwalk', ...list); m.position.copy(L(0, 0, 0)); return m;
}

// two sagging strings of coloured bulbs, high up behind everything
export function lamps(u, L) {
  const g = new THREE.Group(); g.name = 'lamps';
  const cols = [0xff6a50, 0xffd050, 0x60d8a0, 0x6ab8ff, 0xf890d0], wire = [], bulbs = [];
  for (let s = 0; s < 2; s++) {
    const y0 = s ? 1.135 : 1.2, z = s ? -0.2 : -0.28, p = [];
    for (let i = 0; i <= 24; i++) { const k = i / 24, x = 0.2 + k * 1.3, y = y0 - 0.07 * Math.sin(Math.PI * ((k * 2 + s * 0.5) % 1)); p.push([x, y, z]); }
    wire.push([tube(p, 0.004, 80), 0x30282c]);
    for (let i = 1; i < 24; i += 2) {
      const [x, y] = p[i], c = cols[(i + s * 3) % 5];
      wire.push([ball(0.008, x, y - 0.01, z), 0x30282c]);
      bulbs.push([ball(0.019, x, y - 0.033, z, 1, 1.25, 1), c]);
    }
  }
  const a = still(u, wire, 'wire', { glow: 0.3 }), b = still(u, bulbs, 'bulbs', { glow: 0.95 });
  a.position.copy(L(0, 0, 0)); b.position.copy(L(0, 0, 0)); g.add(a, b);
  g.userData.step = (p) => { b.material.userData.glow.value = 0.92 + 0.08 * Math.sin(2 * Math.PI * p * 3); };
  return g;
}

export function bowler(u) {
  const C = 0x17151a;
  return still(u, [[lathe([[0, 0.098], [0.05, 0.09], [0.082, 0.064], [0.095, 0.03], [0.097, 0]], 1, 36), C], [lathe([[0.096, 0], [0.15, -0.004], [0.163, 0.014], [0.152, 0.008], [0.096, 0.012]], 1, 36), C],
    [ring(0.097, 0.009, 0, 0.018, 0), 0x6a4a58]], 'bowler', { glow: 0.15, roughness: 0.45 });
}
export function umbrella(u) {
  // origin at the tip, on the floor; the handle's crook at the top (y 0.4)
  return still(u, [[lathe([[0, 0.02], [0.012, 0.05], [0.03, 0.27], [0.024, 0.31], [0.006, 0.34], [0, 0.34]], 1, 14), 0x24242c], [tube([[0, 0, 0], [0, 0.03, 0]], 0.005, 4), 0xc8c8d0],
    [tube([[0, 0.33, 0], [0, 0.405, 0], [0.022, 0.43, 0], [0.047, 0.412, 0], [0.047, 0.385, 0]], 0.0095, 24), 0x8a4a20], [ring(0.026, 0.006, 0, 0.19, 0), 0x50505c]], 'umbrella', { glow: 0.25, roughness: 0.4 });
}
export function moustache(u, R) {
  const C = 0x4a2c18, list = [];
  for (const s of [-1, 1]) list.push([tube([[s * 0.004, 0, 0], [s * 0.026, -0.008, -0.003], [s * 0.048, -0.004, -0.011], [s * 0.06, 0.012, -0.018]], 0.0095, 16), C], [ball(0.0095, s * 0.06, 0.012, -0.018), C], [ball(0.013, s * 0.012, -0.002, -0.001), C]);
  return still(u, list, 'moustache', { glow: 0.2 });
}
export function ear(u, name) {
  return still(u, [[ball(0.034, 0, 0, 0, 0.8, 1.2, 0.45), 0xf2bd98], [ball(0.018, 0, -0.002, 0.012, 0.8, 1.2, 0.4), 0xd8907a]], name, { glow: 0.3 });
}
