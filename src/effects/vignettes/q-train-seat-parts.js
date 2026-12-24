// Props of 親切: a commuter train (window with the town sliding past, wall panels, long green bench, floor, rail with
// swinging handles), the punk's mohawk, spikes and chain, two shopping bags with leeks, a stick, a phone, a mandarin.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';

export const floorY = (z) => -z * 0.14;
const CHROME = 0xd5dbe2, CREAM = 0xe9e2cc;

// the town outside: sky, two rows of houses with lit windows, poles. u_k runs 0..1 over the loop and wraps without a seam
function town(u) {
  const m = new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k; varying vec2 q;
      float h(float n){ return fract(sin(n * 91.7) * 43758.5); }
      void main(){
        vec3 c = mix(vec3(1.0,.72,.42), vec3(.55,.72,.92), smoothstep(.3, 1., q.y));
        for (int l = 0; l < 2; l++) {
          float n = l == 0 ? 6. : 5., w = l == 0 ? .23 : .34, x = q.x * 2.4 + k * n * w * (l == 0 ? 1. : 2.), id = mod(floor(x / w), n), f = fract(x / w);
          float top = (l == 0 ? .42 : .14) + .26 * h(id + float(l) * 7.) + (h(id * 3. + float(l)) > .5 ? .09 * (1. - abs(f - .5) * 2.) : 0.);
          if (q.y < top && f > .05 && f < .95) {
            c = l == 0 ? mix(vec3(.66,.47,.45), vec3(.78,.58,.46), h(id + 3.)) : mix(vec3(.42,.3,.32), vec3(.6,.36,.26), h(id + 9.));
            if (fract(f * 4.) > .35 && fract(q.y * 11.) > .45 && q.y < top - .1) c = vec3(1., .87, .55);
          }
        }
        float p = fract(q.x * .9 + k * 4.); if (p < .018) c = vec3(.22,.17,.18);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.14 * u, 0.5 * u), m); mesh.name = 'town';
  return mesh;
}

export function carriage(u) {
  const g = new THREE.Group(); g.name = 'carriage';
  const view = town(u); view.position.set(0.9 * u, 0.68 * u, -0.43 * u); g.add(view);
  const wall = [[rbox(1.18, 0.4, 0.02, 0.006, 1).translate(0.9, 0.24, -0.42), CREAM], [rbox(1.18, 0.19, 0.02, 0.006, 1).translate(0.9, 1.02, -0.42), CREAM]];
  for (const x of [0.33, 0.705, 1.095, 1.47]) wall.push([rbox(0.04, 0.52, 0.03, 0.012).translate(x, 0.68, -0.415), CREAM]);
  for (const y of [0.442, 0.925]) wall.push([rbox(1.16, 0.02, 0.035, 0.008, 1).translate(0.9, y, -0.41), 0x9aa4ae]);
  g.add(still(u, wall, 'wall', { glow: 0.2 }));
  const floor = [];
  for (let i = 0; i < 10; i++) floor.push([rbox(0.122, 0.02, 0.66, 0.004, 1).translate(0.355 + i * 0.122, -0.011, -0.09), i % 2 ? 0x8b8f96 : 0x969aa1]);
  floor.push([rbox(1.2, 0.012, 0.035, 0.004, 1).translate(0.9, -0.004, 0.17), 0xe2b93c]);
  const fl = still(u, floor, 'floor', { glow: 0.14, roughness: 0.4 }); fl.rotation.x = Math.atan(0.14); g.add(fl);
  g.add(solid(u, mat.cloth(u, 0x2f8a55), 'bench', rbox(1.1, 0.075, 0.19, 0.03).translate(0.79, 0.205, -0.3), rbox(1.1, 0.2, 0.07, 0.03).translate(0.79, 0.37, -0.385)));
  const metal = [[rbox(1.08, 0.13, 0.13, 0.01, 1).translate(0.79, 0.105, -0.34), 0x6b7078], [tube([[0.34, 1.045, -0.17], [1.46, 1.045, -0.17]], 0.012, 8), CHROME]];
  for (const x of [0.225, 1.355]) metal.push([tube([[x, 0.02, -0.22], [x, 0.42, -0.21], [x, 0.47, -0.26], [x, 0.47, -0.37]], 0.012, 24), CHROME]);
  g.add(still(u, metal, 'chrome', { glow: 0.22, roughness: 0.3 }));
  // handles: one strap and ring per instance, all swinging from the rail
  const strap = still(u, [[rbox(0.022, 0.1, 0.008, 0.003, 1).translate(0, -0.055, 0), 0x3d4a58], [new THREE.TorusGeometry(0.034, 0.008, 10, 28).translate(0, -0.138, 0), 0xfbfbf6]], 'strap').geometry;
  const handles = many([[strap, 0xffffff]], 6, 0.3); handles.name = 'handles'; g.add(handles);
  const swing = (rz) => { for (let i = 0; i < 6; i++) handles.set(i, (0.43 + i * 0.19) * u, 1.045 * u, -0.17 * u, 1, rz); handles.commit(); };
  return { group: g, view, swing };
}

// the punk's extras: a tall red crest for his head (middle headY up, radius R), spikes and a chain for his torso
export function mohawk(u, headY, R) {
  const list = [];
  for (let i = 0; i < 11; i++) {
    const a = 0.85 - i * 0.23, h = 0.075 + 0.045 * Math.sin(Math.PI * (i + 1) / 12);
    const cone = new THREE.ConeGeometry(0.028, h, 12).scale(0.75, 1, 1).translate(0, h / 2 + R * 0.95, 0).rotateX(a).translate(0, headY, 0);
    list.push([cone, i % 2 ? 0xe8202a : 0xff3b30]);
  }
  list.push([tube([...Array(9)].map((_, i) => { const a = 0.9 - i * 0.29; return [0, headY + Math.cos(a) * R, Math.sin(a) * R]; }), 0.017), 0xc4161e]);
  list.push([new THREE.TorusGeometry(0.018, 0.0045, 8, 20).rotateY(Math.PI / 2).translate(R * 1.04, headY - 0.04, 0.0), CHROME]);
  return still(u, list, 'mohawk', { glow: 0.45 });
}
export function leather(u) {
  const list = [];
  for (const s of [-1, 1]) {
    list.push([ball(0.048, s * 0.094, 0.215, 0, 1.15, 0.6, 1), 0x0e0d12]);
    for (const [x, y, a] of [[0.075, 0.245, 0.1], [0.108, 0.238, 0.55], [0.134, 0.215, 1.0]]) list.push([new THREE.ConeGeometry(0.014, 0.05, 12).translate(0, 0.022, 0).rotateZ(-s * a).translate(s * x, y, 0), 0xdfe4ea]);
    list.push([tube([[s * 0.012, 0.09, 0.087], [s * 0.035, 0.18, 0.089], [s * 0.052, 0.245, 0.06]], 0.011), 0x34323c]);
    for (let i = 0; i < 3; i++) list.push([ball(0.008, s * (0.026 + i * 0.01), 0.125 + i * 0.038, 0.096 - i * 0.004), 0xdfe4ea]);
  }
  for (let i = 0; i <= 12; i++) { const a = -1.25 + i * 0.208; list.push([new THREE.TorusGeometry(0.0115, 0.0038, 6, 14).rotateY(i % 2 ? 1.1 : 0).translate(Math.sin(a) * 0.058, 0.215 - Math.cos(a) * 0.085, 0.094), 0xf0f2f6]); }
  list.push([rbox(0.17, 0.03, 0.15, 0.014, 2).translate(0, 0.005, 0), 0x1a1418], [rbox(0.04, 0.03, 0.012, 0.004, 1).translate(0, 0.005, 0.08), CHROME]);
  return still(u, list, 'leather', { glow: 0.35, roughness: 0.35 });
}

// a shopping bag full of leeks; its origin is where a hand holds the handles
export function bag(u, color, name) {
  const list = [[pillow(0.125, 0.13, 0.085, 0.3).translate(0, -0.115, 0), color], [rbox(0.128, 0.018, 0.088, 0.007, 1).translate(0, -0.058, 0), 0x8a5a36],
    [tube([[-0.035, -0.05, 0.02], [-0.02, -0.005, 0.005], [0, 0.004, 0], [0.02, -0.005, 0.005], [0.035, -0.05, 0.02]], 0.006), 0x8a5a36]];
  for (const [x, z, a] of [[-0.035, 0, 0.32], [0.035, -0.015, -0.4], [0.015, 0.02, -0.12]]) {
    const leek = (geo, c) => list.push([geo.rotateZ(a).translate(x, -0.075, z), c]);
    leek(G.cyl(0.011, 0.012, 0.11, 0, 0.055, 0, 0, 0, 0, 12), 0xf6f4e4);
    for (const s of [-1, 0, 1]) leek(tube([[0, 0.1, 0], [s * 0.012, 0.15, 0], [s * 0.035, 0.19 - Math.abs(s) * 0.012, 0]], 0.0085, 10), s ? 0x3f8f3a : 0x6cb04a);
  }
  return still(u, list, name, { glow: 0.3 });
}
export function stick(u) {
  const g = new THREE.Group(); g.name = 'stick';
  const rod = still(u, [[G.cyl(0.0095, 0.0085, 1, 0, -0.5, 0, 0, 0, 0, 10), 0x7a4a28]], 'stickrod'), grip = still(u, [[tube([[0, -0.01, 0], [0, 0.022, 0], [0.018, 0.038, 0], [0.042, 0.022, 0]], 0.0105), 0x7a4a28]], 'stickhook');
  g.add(rod, grip);
  return { group: g, set: (len) => { rod.scale.y = len; } };
}
export const phone = (u) => still(u, [[rbox(0.06, 0.105, 0.014, 0.006, 2), 0x17181e], [rbox(0.048, 0.085, 0.004, 0.002, 1).translate(0, 0, -0.008), 0x9fd8ff]], 'phone', { glow: 0.55 });
export const mandarin = (u) => still(u, [[ball(0.044, 0, 0, 0, 1, 0.84, 1, 24), 0xff9412], [ball(0.008, 0, 0.038, 0), 0x5a7a2a], [ball(0.022, 0.014, 0.043, 0.004, 1, 0.22, 0.55), 0x4f9a35]], 'mandarin', { glow: 0.55 });
export function blush(u, R, headY) {
  const m = new THREE.MeshBasicMaterial({ color: 0xff3b42, transparent: true, opacity: 0, depthWrite: false });
  const geos = [-1, 1].map((s) => new THREE.SphereGeometry(0.031, 16, 10).scale(1, 0.62, 0.25).rotateY(s * 0.62).translate(s * R * 0.62, headY - R * 0.25, R * 0.81));
  const mesh = solid(u, m, 'blush', ...geos);
  return { mesh, set: (k) => { m.opacity = 0.75 * k; mesh.visible = k > 0.01; } };
}
// his fierce brows: two heavy slanted strokes over the eyes, gone when he softens
export function fierce(u, R, headY) {
  const list = [-1, 1].map((s) => [tube([[s * R * 0.14, headY + R * 0.2, R * 0.99], [s * R * 0.34, headY + R * 0.31, R * 0.95], [s * R * 0.58, headY + R * 0.38, R * 0.84]], 0.0105, 12), 0x141014]);
  const mesh = still(u, list, 'fierce', { glow: 0.1 });
  return { mesh, set: (k) => { mesh.visible = k > 0.02; mesh.position.y = (1 - k) * 0.02 * u; mesh.scale.z = 0.9 + 0.1 * k; } };
}
