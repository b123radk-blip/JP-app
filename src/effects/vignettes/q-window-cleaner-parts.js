// The props of q-window-cleaner: the glass tower, its panes (mirrored sky, foam, the clean stripe), three offices,
// the cradle and squeegee, the city far below.
import * as THREE from 'three';
import { still, ball, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
export const FLOOR = 0.215, rowY = (k) => 0.07 + FLOOR * k;
export const COLS = [0.43, 0.68, 0.93, 1.18], PX = 0.805, PW = 0.234, PH = 0.19;
const box = (w, h, d, x, y, z, r = 0.004) => rbox(w, h, d, r, 2).translate(x, y, z);
const cyl = (r0, r1, h, x, y, z, s = 14) => new THREE.CylinderGeometry(r0, r1, h, s).translate(x, y, z);

export function tower(u) {
  const list = [], metal = 0xe4ecf2, band = 0x55708c;
  for (const x of COLS) list.push([box(0.018, 1.62, 0.045, x, 0.81, -0.045), metal]);
  for (let k = 0; k <= 7; k++) list.push([box(0.766, 0.028, 0.035, 0.805, rowY(k) + 0.003, -0.048), band], [box(0.766, 0.006, 0.04, 0.805, rowY(k) + 0.018, -0.046), metal]);
  list.push([box(0.06, 1.62, 0.11, 1.215, 0.81, -0.09), 0x3a5578], [box(0.79, 0.07, 0.13, 0.805, 0.035, -0.07), 0x6b7480], [box(0.13, 0.055, 0.02, 0.805, 0.035, 0.0), 0x1c2c3c], [box(0.19, 0.012, 0.07, 0.805, 0.07, 0.005), metal]);
  return still(u, list, 'tower', { glow: 0.3, roughness: 0.45 });
}
// one shader for all panes: sky and cloud mirrored; foam; above the rubber's line the glass is clear
export function paneMaterial(u) {
  const U = { foam: { value: 0 }, wipe: { value: 0 }, dirty: { value: 0 }, uU: { value: 1 / u } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; varying vec3 at; uniform float uU; void main(){ q = uv; at = (modelMatrix * vec4(position, 1.)).xyz * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float foam, wipe, dirty; varying vec2 q; varying vec3 at;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 p = at.xy; float c = n(p * vec2(4.5, 8.)) * .65 + n(p * vec2(11., 17.)) * .35;
        vec3 col = mix(vec3(.13, .30, .50), vec3(.36, .60, .80), q.y * .7 + .15);
        col = mix(col, vec3(.88, .93, .98), smoothstep(.55, .78, c));
        col += .10 * smoothstep(.06, .0, abs(fract((q.x + q.y * .6) * .8) - .35));
        col = mix(col, vec3(.45, .48, .46), .2 * n(p * 40.));
        float line = 1. - wipe, clean = step(line, q.y) * step(.001, wipe) * (1. - dirty);
        float blob = n(q * vec2(11., 9.)) * .6 + n(q * 27.) * .4;
        float fo = smoothstep(0., .08, foam * 1.5 - (1. - q.y) - blob * .5) * step(.001, foam) * (1. - clean) * (1. - dirty);
        col = mix(col, vec3(.97, .98, 1.) - .12 * smoothstep(.55, .7, n(q * 40.)), fo);
        float glint = smoothstep(.05, .0, abs(q.x + q.y * .55 - .95)) * .5 + smoothstep(.02, .0, abs(q.x + q.y * .55 - .8)) * .35;
        float edge = step(.001, wipe) * step(wipe, .999) * smoothstep(.025, .0, abs(q.y - line));
        col = mix(col, vec3(1.), clean * glint + edge);
        float a = mix(.97, .03 + glint * .5 + edge, clean);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }` });
  return m;
}
export function otherPanes(u, skip) {
  const geos = [];
  for (let k = 0; k <= 6; k++) for (let c = 0; c < 3; c++) if (!(c === 1 && skip.includes(k))) geos.push(new THREE.PlaneGeometry(0.234 * u, 0.19 * u).translate((COLS[c] + 0.125) * u, (rowY(k) + 0.11) * u, -0.043 * u));
  const g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
  geos.forEach((q, i) => { pos.push(...q.attributes.position.array); uv.push(...q.attributes.uv.array); idx.push(...[...q.index.array].map((x) => x + i * 4)); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, paneMaterial(u)); m.name = 'panes'; return m;
}

// ---- the offices; origin: middle of the pane's lower edge, on the glass plane ----
const room = (wall) => [[box(0.25, 0.21, 0.008, 0, 0.1, -0.085), wall], [box(0.25, 0.03, 0.08, 0, 0.012, -0.045), 0x8a6a52], [box(0.07, 0.008, 0.01, -0.05, 0.188, -0.07), 0xfffbe0], [box(0.07, 0.008, 0.01, 0.06, 0.188, -0.07), 0xfffbe0]];
const headList = (hair, skin) => [[ball(0.027, 0, 0, 0), skin], [ball(0.0285, 0, 0.007, -0.006, 1, 0.95, 0.95), hair], [ball(0.0042, -0.009, 0.0, 0.026), 0x1c1414], [ball(0.0042, 0.009, 0.0, 0.026), 0x1c1414], [ball(0.005, 0, -0.008, 0.027), 0xd9967c]];
export function meeting(u) {
  const g = new THREE.Group(), list = room(0xf6e4bc), heads = []; g.name = 'meeting';
  const who = [[-0.075, 0x30508a, 0x2a1a10, 0xf0c4a0], [0.0, 0xb8434a, 0x8a4a20, 0xd99c74], [0.075, 0x3a7a5a, 0xc9c4c0, 0xf2caa8]];
  for (const [x, coat] of who) list.push([ball(0.031, x, 0.062, -0.05, 1, 1.15, 0.7), coat], [ball(0.009, x - 0.017, 0.06, -0.022), 0xf0c4a0], [ball(0.009, x + 0.017, 0.06, -0.022), 0xf0c4a0]);
  list.push([box(0.21, 0.016, 0.035, 0, 0.05, -0.02), 0x6a3a22], [box(0.19, 0.03, 0.01, 0, 0.028, -0.012), 0x5a3020], [box(0.022, 0.003, 0.018, -0.035, 0.06, -0.015), 0xffffff], [box(0.022, 0.003, 0.018, 0.045, 0.06, -0.015), 0xffffff]);
  g.add(still(u, list, 'meeting-room', { glow: 0.4 }));
  for (const [x, , hair, skin] of who) { const h = new THREE.Group(); h.name = 'head'; h.add(still(u, headList(hair, skin), 'head', { glow: 0.35 })); h.position.set(x * u, 0.117 * u, -0.045 * u); g.add(h); heads.push(h); }
  g.userData.heads = heads; return g;
}
export function dancer(u) {
  const g = new THREE.Group(), man = new THREE.Group(); g.name = 'dancing'; man.name = 'dancer';
  g.add(still(u, [...room(0xcfe8d4), [box(0.05, 0.05, 0.03, 0.085, 0.052, -0.06), 0x8a5a3a], [ball(0.022, 0.085, 0.1, -0.06), 0x3a8a44]], 'dance-room', { glow: 0.4 }));
  const list = [[tube([[-0.016, 0.0, 0], [-0.012, 0.035, 0], [-0.008, 0.062, 0]], 0.01), 0x30384a], [tube([[0.04, 0.035, 0], [0.028, 0.038, 0], [0.008, 0.062, 0]], 0.01), 0x30384a], [ball(0.028, 0, 0.09, 0, 0.9, 1.3, 0.7), 0xf2f4f8],
    [ball(0.008, 0, 0.098, 0.02, 0.6, 2.2, 0.4), 0xc8303a], [tube([[-0.02, 0.108, 0], [-0.052, 0.095, 0.01], [-0.05, 0.135, 0.015]], 0.0075), 0xf2f4f8], [tube([[0.02, 0.108, 0], [0.045, 0.1, 0.012], [0.05, 0.07, 0.02]], 0.0075), 0xf2f4f8],
    [tube([[-0.066, 0.165, 0.016], [0.066, 0.052, 0.022]], 0.0045), 0xb8823a], [new THREE.ConeGeometry(0.022, 0.04, 14).rotateZ(0.87).translate(0.078, 0.042, 0.022), 0xe8c24a]];
  man.add(still(u, list.concat(headList(0x40281a, 0xf0c4a0).map(([q, c]) => [q.translate(0, 0.148, 0), c])), 'dancer', { glow: 0.38 }));
  man.position.set(-0.008 * u, 0.028 * u, -0.045 * u); g.add(man); g.userData.man = man; return g;
}
export function catRoom(u) {
  const g = new THREE.Group(); g.name = 'cat-office';
  const O = 0xf09030, D = 0xc06418, W = 0xfff4e4, cat = [[ball(0.04, 0.02, 0.085, -0.035, 1, 1.1, 0.75), O], [ball(0.024, 0.01, 0.075, -0.01, 0.8, 1.2, 0.5), W], [ball(0.033, -0.012, 0.14, -0.022), O], [ball(0.015, -0.016, 0.129, 0.006, 1.2, 0.8, 0.8), W], [ball(0.0038, -0.017, 0.134, 0.019), 0xd8607a],
    [tube([[0.045, 0.06, -0.03], [0.08, 0.065, -0.025], [0.09, 0.105, -0.025], [0.075, 0.13, -0.025]], 0.009), D], [ball(0.012, 0.005, 0.052, -0.012, 1, 0.7, 1), W]];
  for (const s of [-1, 1]) cat.push([new THREE.ConeGeometry(0.013, 0.028, 12).rotateZ(-s * 0.35).translate(-0.012 + s * 0.02, 0.172, -0.022), O], [ball(0.0058, -0.014 + s * 0.012, 0.147, 0.007), 0x1a1a10]);
  g.add(still(u, [...room(0xd6dcf2), [box(0.21, 0.018, 0.07, 0.005, 0.038, -0.035), 0x7a4a2c], [box(0.05, 0.04, 0.008, 0.075, 0.068, -0.065), 0x2a2e38], [cyl(0.012, 0.01, 0.026, -0.08, 0.06, -0.035), 0xd83a3a], ...cat], 'cat-room', { glow: 0.4 }));
  const paw = new THREE.Group(); paw.name = 'paw'; paw.add(still(u, [[tube([[0, 0, 0], [-0.03, 0.012, 0.012], [-0.06, 0.028, 0.02]], 0.01), O], [ball(0.015, -0.064, 0.031, 0.022, 1, 1.1, 0.6), W]], 'paw', { glow: 0.4 }));
  paw.position.set(-0.008 * u, 0.09 * u, -0.022 * u); g.add(paw); g.userData.paw = paw; return g;
}

// ---- the cradle; origin: middle of the deck's top ----
export function cradle(u) {
  const list = [[box(0.25, 0.022, 0.11, 0, -0.011, 0), 0xf2b21c], [box(0.25, 0.012, 0.012, 0, 0.066, 0.052), 0xf2b21c]];
  for (const x of [-0.12, 0.12]) { list.push([box(0.012, 0.11, 0.012, x, 0.045, 0.052), 0xd89a10], [box(0.012, 0.11, 0.012, x, 0.045, -0.04), 0xd89a10], [box(0.012, 0.012, 0.1, x, 0.098, 0.005), 0xf2b21c]); list.push([cyl(0.0032, 0.0032, 1.7, x, 0.95, 0.005, 6), 0x26282e]); }
  list.push([cyl(0.03, 0.024, 0.045, -0.07, 0.023, 0.012, 24), 0xd8343a], [new THREE.TorusGeometry(0.029, 0.0025, 6, 24, Math.PI).translate(-0.07, 0.045, 0.012), 0xc8ced4]);
  for (const [x, y, r] of [[-0.082, 0.048, 0.012], [-0.066, 0.052, 0.015], [-0.052, 0.047, 0.01]]) list.push([ball(r, x, y, 0.012), 0xffffff]);
  return still(u, list, 'cradle', { glow: 0.3, roughness: 0.5 });
}
export function squeegee(u) {
  const g = new THREE.Group(); g.name = 'squeegee';
  const pole = still(u, [[cyl(0.0048, 0.0048, 1, 0, 0.5, 0, 8), 0xd8dee6]], 'pole', { glow: 0.35 });
  const blade = still(u, [[box(0.2, 0.012, 0.012, 0, 0.004, 0), 0xf2b21c], [box(0.21, 0.007, 0.007, 0, -0.005, -0.004), 0x14161a]], 'blade', { glow: 0.3 });
  const soap = []; for (let i = 0; i < 9; i++) soap.push([ball(0.017 + 0.004 * (i % 2), (i - 4) * 0.014, (i % 3) * 0.005 - 0.004, 0), 0xffffff]);
  const brush = still(u, soap, 'soap-brush', { glow: 0.45 });
  g.add(pole, blade, brush); g.userData = { pole, blade, brush }; return g;
}

// ---- the city, far below ----
export function city(u) {
  const list = [];
  for (const [x, w, h, z, c] of [[0.23, 0.13, 0.42, -0.27, 0x8fb0d0], [0.36, 0.14, 0.27, -0.2, 0x7598bc], [0.155, 0.07, 0.24, -0.18, 0x6d8cb0], [1.3, 0.13, 0.5, -0.26, 0x86a8ca], [1.42, 0.11, 0.3, -0.18, 0x6f90b4], [1.2, 0.1, 0.2, -0.14, 0x7c9cc0]]) {
    list.push([box(w, h, 0.05, x, h / 2, z, 0.008), c], [box(w * 0.5, 0.02, 0.04, x, h + 0.01, z), c]);
    for (let y = 0.05; y < h - 0.02; y += 0.04) for (let i = -1; i <= 1; i++) list.push([box(w * 0.2, 0.018, 0.004, x + i * w * 0.29, y, z + 0.027, 0.001), 0xc8dcee]);
  }
  list.push([box(1.34, 0.02, 0.33, 0.8, -0.01, -0.02), 0x8b929c], [box(1.34, 0.006, 0.075, 0.8, 0.002, 0.1), 0x3c424c]);
  for (let i = 0; i < 9; i++) list.push([box(0.06, 0.002, 0.006, 0.2 + i * 0.15, 0.006, 0.1, 0.001), 0xf4f4ee]);
  for (const [x, z] of [[0.2, 0.02], [0.29, -0.01], [0.38, 0.03], [0.52, 0.03], [1.09, 0.03], [1.23, 0.02], [1.33, -0.01], [1.42, 0.03]]) list.push([cyl(0.005, 0.006, 0.035, x, 0.018, z, 8), 0x6a4a30], [ball(0.028, x, 0.05, z, 1, 0.9, 1), 0x3f8a46], [ball(0.018, x + 0.016, 0.042, z + 0.01), 0x56a454]);
  return still(u, list, 'city', { glow: 0.3 });
}
export const car = (u, color) => still(u, [[box(0.07, 0.022, 0.032, 0, 0.018, 0, 0.009), color], [box(0.038, 0.018, 0.028, -0.004, 0.036, 0, 0.008), color], [box(0.03, 0.01, 0.03, -0.004, 0.036, 0, 0.003), 0xcfe6f4],
  ...[-0.022, 0.022].map((x) => [cyl(0.01, 0.01, 0.036, 0, 0, 0, 14).rotateX(Math.PI / 2).translate(x, 0.01, 0), 0x17181c])], 'car', { glow: 0.3 });
