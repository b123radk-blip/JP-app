// Props of q-house-party: the living room seen through open glass doors, the lights, the table, drinks and gifts.
import * as THREE from 'three';
import { still, ball, tube, lathe, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { solid, rbox } from './scene-kit.js';

const lit = (u, items, name, glow) => still(u, items, name, { glow });
const at = (g, x, y, z, ry = 0) => { if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };

// Back wall with soft spots of mirror-ball light wandering over it (uniform `phase` 0..1 over the loop), floor, rug.
export function room(u) {
  const gr = new THREE.Group(); gr.name = 'room';
  const uni = { uPh: { value: 0 }, uK: { value: 1 } };
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * u, 1.14 * u), new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: 'varying vec2 vP; void main(){ vP = uv * vec2(1.1, 1.14); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uPh; varying vec2 vP;
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        float d = distance(vP, vec2(.55, .8));
        vec3 c = mix(vec3(.86,.5,.25), vec3(.34,.13,.14), smoothstep(.05, .75, d));
        c *= 1. - .07 * step(.5, fract(vP.x * 11.));
        if (vP.y < .09) c = vec3(.3,.13,.09);
        for (int i = 0; i < 14; i++) {
          float f = float(i), a = uPh * 6.2832 + f * 2.4;
          vec2 p = vec2(mod(f * .083 + uPh * 1.1, 1.16) - .03, .5 + .46 * sin(f * 1.7) + .03 * sin(a));
          vec3 hue = .65 + .35 * cos(6.2832 * (f * .21 + vec3(0., .33, .66)));
          c += hue * (1. - smoothstep(.012, .048, distance(vP, p))) * .3;
        }
        gl_FragColor = vec4(c, 1.);
      }` }));
  wall.position.set(0.85 * u, 0.57 * u, -0.37 * u); wall.name = 'wall';
  gr.add(wall);
  gr.userData.set = (ph) => { uni.uPh.value = ph; };
  return gr;
}
// Everything that never moves and is matte: door frame and swung-out leaves, floor, garden, party table.
const bar = (w, h, d) => rbox(w, h, d, Math.min(w, h, d) * 0.22);
function leaves() {
  const c = 0xf1e6d2, list = [];
  for (const s of [-1, 1]) {
    const w = s < 0 ? 0.22 : 0.2, part = [];
    for (const x of [0.015, w / 2, w - 0.015]) part.push([at(bar(x === w / 2 ? 0.012 : 0.028, 1.08, 0.028), s * -x, 0.55, 0), c]);
    for (const y of [0.04, 0.38, 0.72, 1.07]) part.push([at(bar(w, y > 0.2 && y < 1 ? 0.014 : 0.044, 0.026), s * -w / 2, y, 0), c]);
    part.push([ball(0.016, s * -(w - 0.025), 0.52, 0.028), 0xd8a840]);
    const pane = new THREE.PlaneGeometry(w, 1.04).translate(s * -w / 2, 0.55, 0), turn = s * (s < 0 ? 2.25 : 1.95), x = s < 0 ? 0.3 : 1.4;
    for (const [g] of part) { g.rotateY(turn); g.translate(x, 0, 0.02); }
    pane.rotateY(turn); pane.translate(x, 0, 0.02);
    list.push({ part, pane });
  }
  return list;
}
export function house(u) {
  const c = 0xf1e6d2, gr = new THREE.Group(); gr.name = 'house';
  const items = [[at(bar(0.05, 1.18, 0.07), 0.3, 0.57, 0), c], [at(bar(0.05, 1.18, 0.07), 1.4, 0.57, 0), c], [at(bar(1.18, 0.06, 0.08), 0.85, 1.14, 0), c], [at(bar(1.18, 0.03, 0.1), 0.85, -0.01, 0.29), 0x9a8d80]];
  const floor = bar(1.12, 0.03, 0.66); floor.rotateX(0.07); items.push([at(floor, 0.85, -0.012, -0.045), 0x74401f]);
  for (let i = 1; i < 9; i++) { const g = new THREE.BoxGeometry(0.004, 0.004, 0.64); g.translate(0.29 + i * 0.124, 0.016, 0); g.rotateX(0.07); items.push([at(g, 0, -0.012, -0.045), 0x512a14]); }
  for (const [x, y, r] of [[0.2, 0.05, 0.08], [0.27, 0.02, 0.06], [0.15, 0.02, 0.05], [1.46, 0.06, 0.09], [1.54, 0.03, 0.07], [1.4, 0.01, 0.05]]) items.push([ball(r, x, y, 0.2, 1, 0.85, 0.7, 10), 0x1f5a5c], [ball(r * 0.6, x - 0.02, y + r * 0.55, 0.24, 1, 0.8, 0.7, 10), 0x2c7468]);
  items.push([at(bar(1.5, 0.03, 0.2), 0.86, -0.04, 0.38), 0x1b4650]);
  const L = leaves(); L.forEach((l) => items.push(...l.part));
  gr.add(lit(u, [...items, ...table().map(([g, col]) => { g.translate(0, -0.16, 0); g.rotateX(0.12); return [at(g, 0.82, 0.16, 0.27), col]; })], 'house-matte', 0.18));
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fd4ff, roughness: 0.05, transparent: true, opacity: 0.16, emissive: 0x23486a, depthWrite: false, side: THREE.DoubleSide });
  const panes = solid(u, glass, 'panes', ...L.map((l) => l.pane));
  gr.add(panes); return gr;
}
// Two sagging strings of bulbs and three paper lanterns.
export function lights(u) {
  const items = [], cols = [0xffd24a, 0xff5a6e, 0x52d68a, 0x58b8ff, 0xff9a3c, 0xc88aff];
  for (const [x0, x1, y, sag, z] of [[0.33, 0.85, 1.09, 0.09, 0.03], [0.85, 1.37, 1.09, 0.09, 0.03]]) {
    const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([x0 + (x1 - x0) * k, y - sag * 4 * k * (1 - k), z]); }
    items.push([tube(pts, 0.004), 0x223322]);
    for (let i = 1; i < 8; i++) items.push([ball(0.019, pts[i][0], pts[i][1] - 0.022, z, 1, 1.25, 1), cols[(i + (x0 > 0.5 ? 3 : 0)) % 6]]);
  }
  const lan = items;
  for (const [x, y, r, c] of [[0.45, 0.89, 0.072, 0xff6a4a], [1.24, 0.9, 0.068, 0xffc04a], [1.06, 0.99, 0.045, 0xf06ab0]]) {
    lan.push([ball(r, x, y, -0.2, 1, 0.85, 1, 16), c], [G.cyl(r * 0.4, r * 0.4, 0.022, x, y + r * 0.85, -0.2), 0x4a2a1a], [G.cyl(r * 0.4, r * 0.4, 0.022, x, y - r * 0.85, -0.2), 0x4a2a1a], [tube([[x, y + r, -0.2], [x, 1.14, -0.2]], 0.003, 3), 0x221510]);
    for (const k of [-0.5, 0, 0.5]) lan.push([new THREE.TorusGeometry(r * Math.sqrt(1 - k * k) + 0.001, 0.003, 4, 14).rotateX(Math.PI / 2).translate(x, y + k * r * 0.85, -0.2), 0xfff0c0]);
  }
  lan.push([tube([[0.79, 1.0, -0.1], [0.79, 1.14, -0.1]], 0.004, 4), 0x555560]);
  return lit(u, lan, 'lights', 0.85);
}
export function mirrorBall(u) {
  const uni = { uPh: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.07 * u, 32, 22), new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: 'varying vec3 vO; varying vec3 vN; void main(){ vO = normalize(position); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uPh; varying vec3 vO; varying vec3 vN;
      void main(){
        float la = asin(clamp(vO.y, -1., 1.)) * 5.4, lo = (atan(vO.z, vO.x) / 6.2832 + uPh * .5) * 24.;
        vec2 id = floor(vec2(lo, la)), f = fract(vec2(lo, la));
        float h = fract(sin(dot(vec2(mod(id.x, 24.), id.y), vec2(12.9, 78.2))) * 43758.5);
        float gap = step(.08, f.x) * step(.08, f.y);
        vec3 c = mix(vec3(.16,.18,.28), vec3(.75,.82,.95), h * .7 + .3 * max(0., dot(vN, normalize(vec3(-.4, .6, .7)))));
        c += .3 * smoothstep(.8, 1., sin(h * 40. + uPh * 6.2832 * 3.));
        gl_FragColor = vec4(c * mix(.35, 1., gap), 1.);
      }` }));
  m.name = 'mirrorball';
  m.userData.set = (ph) => { uni.uPh.value = ph; };
  return m;
}
// Low party table: cloth, punch bowl, bottles, snacks, a cake stand with a fruit tart.
function table() {
  const h = 0.15, items = [[at(bar(0.46, 0.022, 0.18), 0, h, 0), 0xc8304a], [at(bar(0.45, 0.042, 0.01), 0, h - 0.024, 0.085), 0xa82440],
    [G.cyl(0.012, 0.014, h, -0.19, h / 2, 0.05), 0x5a3420], [G.cyl(0.012, 0.014, h, 0.19, h / 2, 0.05), 0x5a3420]];
  const top = h + 0.014;
  items.push([lathe([[0, 0], [0.035, 0], [0.04, 0.012], [0.085, 0.05], [0.092, 0.085], [0.084, 0.086], [0.078, 0.07], [0, 0.066]], 1, 16).translate(0, top, 0), 0x9fd8ee], [G.cyl(0.078, 0.078, 0.006, 0, top + 0.074, 0), 0xe0405a]);
  for (const [x, z] of [[-0.03, 0.02], [0.035, -0.01], [0.0, -0.035]]) items.push([ball(0.017, x, top + 0.08, z, 1, 0.55, 1), 0xffa030]);
  for (const [x, c] of [[-0.21, 0x2f8f5a], [-0.16, 0x8a3a22]]) items.push([lathe([[0, 0], [0.026, 0], [0.027, 0.09], [0.01, 0.13], [0.01, 0.165], [0, 0.166]], 1, 16).translate(x, top, x * 0.2), c], [G.cyl(0.028, 0.028, 0.035, x, top + 0.05, x * 0.2), 0xf6e8c8]);
  items.push([lathe([[0, 0], [0.045, 0], [0.012, 0.012], [0.01, 0.06], [0.072, 0.066], [0.072, 0.074], [0, 0.074]], 1, 16).translate(0.175, top, 0), 0xf7f7fa],
    [G.cyl(0.055, 0.052, 0.03, 0.175, top + 0.089, 0), 0xd89a50], [G.cyl(0.048, 0.048, 0.006, 0.175, top + 0.106, 0), 0xffe0a0]);
  for (let i = 0; i < 6; i++) items.push([ball(0.014, 0.175 + Math.cos(i) * 0.03, top + 0.113, Math.sin(i) * 0.03), i % 2 ? 0xe02848 : 0x6a3aa0]);
  items.push([lathe([[0, 0], [0.03, 0], [0.055, 0.03], [0.048, 0.03], [0, 0.015]], 1, 16).translate(-0.1, top, 0.04), 0x3a78c8]);
  for (let i = 0; i < 9; i++) items.push([ball(0.013, -0.1 + Math.cos(i * 2.4) * 0.028, top + 0.03 + (i % 3) * 0.006, 0.04 + Math.sin(i * 2.4) * 0.02, 1.2, 0.8, 1), 0xf0c050]);
  return items;
}
export function glass() {
  return [[lathe([[0, -0.01], [0.022, -0.01], [0.004, 0], [0.004, 0.026], [0.024, 0.045], [0.028, 0.085], [0.025, 0.086], [0, 0.08]], 1, 16), 0xe6f6ff], [G.cyl(0.0285, 0.0255, 0.032, 0, 0.063, 0), 0xe04060], [ball(0.006, 0.014, 0.084, 0.018), 0xffffff]];
}
export function bottle(u) {
  return lit(u, [[lathe([[0, -0.06], [0.032, -0.06], [0.034, 0.045], [0.012, 0.085], [0.012, 0.13], [0, 0.131]]), 0x1f6a44], [G.cyl(0.0355, 0.0355, 0.05, 0, -0.008, 0), 0xf2e6c4], [G.cyl(0.015, 0.015, 0.026, 0, 0.12, 0), 0xe8b440]], 'gift-bottle', 0.3);
}
export function flowers(u) {
  const items = [[G.cyl(0.045, 0.006, 0.12, 0, -0.01, 0), 0xf6d8b0], [ring(0.022, 0.006, 0, -0.015, 0), 0xd83050]];
  [[0, 0.085, 0.01, 0xff4a70], [-0.045, 0.07, 0, 0xffd23c], [0.045, 0.07, 0, 0xffffff], [-0.022, 0.11, 0, 0xff8a3c], [0.026, 0.108, 0, 0xc070f0]].forEach(([x, y, z, c]) => items.push([ball(0.029, x, y, z + 0.01, 1, 0.8, 1), c], [ball(0.01, x, y, z + 0.038), 0xffe070]));
  for (const s of [-1, 1]) items.push([ball(0.03, s * 0.042, 0.04, -0.01, 1.3, 0.5, 0.5), 0x3f9a4a]);
  return lit(u, items, 'flowers', 0.4);
}
export function popper(u) {
  return lit(u, [[lathe([[0, -0.04], [0.008, -0.04], [0.032, 0.035], [0, 0.036]]), 0xf0c030], [ring(0.022, 0.005, 0, 0.012, 0), 0xe03858], [ring(0.014, 0.004, 0, -0.016, 0), 0x3878e0]], 'popper', 0.4);
}
export function hat(u) {
  return lit(u, [[lathe([[0, 0], [0.11, 0], [0.115, 0.01], [0.07, 0.016], [0.062, 0.075], [0.035, 0.09], [0, 0.082]]), 0xd9a84e], [G.cyl(0.068, 0.07, 0.02, 0, 0.027, 0), 0x5a2a30]], 'hat', 0.15);
}
// Curled paper streamers hanging from the top of the door, all in one mesh (origin at the top).
export function streamers(u, list) {
  const items = list.map(([x, color, turns, len, z]) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, a = k * turns * 6.283; pts.push(new THREE.Vector3(x + Math.cos(a) * 0.022 + Math.sin(k * 3) * 0.035, -k * len, z + Math.sin(a) * 0.022)); }
    return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, 0.0065, 5), color];
  });
  return lit(u, items, 'streamers', 0.5);
}
