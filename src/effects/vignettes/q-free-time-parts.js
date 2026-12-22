// Props for 暇 q-free-time: the desk, the coins, the closed laptop, the empty in-tray, the coffee, the clock, the hands'
// shirt sleeves and the window light. All built in u = 1 (the desk group is scaled by u); y is up out of the desk top.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { kitMaterial, mergeColored } from '../pieces/kit-rig.js';
import { still, pillow, ball, lathe } from './toy-people-kit.js';
import { createHand } from '../pieces/kit-hand.js';

export const COIN_R = 0.056, COIN_H = 0.027;
const cyl = (rt, rb, h, x, y, z, seg = 40) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const plate = (w, h, d, x, y, z, e = 0.2) => pillow(w, h, d, e).translate(x, y, z);

export function desk(u) {
  const list = [[plate(1.3, 0.06, 0.74, 0, -0.032, 0, 0.12), 0x8a5230], [plate(1.34, 0.035, 0.05, 0, -0.04, 0.365, 0.4), 0x6e3f24]];
  for (let i = 0; i < 16; i++) {                                              // long, gentle grain
    const z = -0.33 + i * 0.044, pts = [];
    for (let k = 0; k <= 8; k++) pts.push([-0.61 + k * 0.1525, -0.0022, z + 0.007 * Math.sin(k * 1.3 + i * 2.1)]);
    list.push([G.tube(pts, 0.0032), i % 3 ? 0x7a4628 : 0x9c6038]);
  }
  return still(u, list, 'desk', { glow: 0.2, roughness: 0.6 });
}
export function laptop(u) {
  return still(u, [[plate(0.36, 0.022, 0.25, 0, 0.012, 0, 0.18), 0x5a6068], [plate(0.355, 0.004, 0.245, 0, 0.025, 0, 0.2), 0x20242a],
    [plate(0.36, 0.022, 0.25, 0, 0.038, 0, 0.18), 0xaab2bc], [cyl(0.032, 0.032, 0.004, 0, 0.049, 0), 0xe4e9f0],
    [plate(0.07, 0.008, 0.012, 0, 0.026, 0.123), 0x20242a]], 'laptop', { glow: 0.22, roughness: 0.4 });
}
export function tray(u) {
  const C = 0x3d6a70, L = 0x5d8e94, list = [[plate(0.34, 0.016, 0.24, 0, 0.01, 0), C], [plate(0.29, 0.004, 0.19, 0, 0.019, 0), 0x2b4c52]];
  for (const s of [-1, 1]) list.push([plate(0.022, 0.075, 0.24, s * 0.165, 0.042, 0, 0.3), L]);
  list.push([plate(0.34, 0.075, 0.022, 0, 0.042, -0.112, 0.3), L], [plate(0.34, 0.034, 0.022, 0, 0.022, 0.112, 0.4), L]);
  return still(u, list, 'in-tray', { glow: 0.25, roughness: 0.45 });
}
export function coffee(u) {
  const W = 0xf2efe6, B = 0x2f6fa8;
  return still(u, [
    [lathe([[0, 0], [0.085, 0], [0.11, 0.018], [0.103, 0.024], [0.075, 0.012], [0, 0.012]]), W],
    [lathe([[0, 0.012], [0.052, 0.012], [0.066, 0.03], [0.072, 0.125], [0.069, 0.132], [0.062, 0.126], [0.06, 0.11], [0, 0.11]]), W],
    [lathe([[0.0695, 0.068], [0.0725, 0.07], [0.0738, 0.094], [0.071, 0.096]]), B],
    [cyl(0.0615, 0.0615, 0.004, 0, 0.114, 0), 0x4a2a14],
    [new THREE.TorusGeometry(0.033, 0.012, 14, 28).translate(0.095, 0.075, 0), W],
  ], 'coffee-cup', { glow: 0.28, roughness: 0.3 });
}
// a thread of steam: a ribbon that sways, its wisps rising once per third of the loop
export function steam(u) {
  const uni = { uP: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uP; varying vec2 vU; void main(){ vU = uv; vec3 p = position;
      p.x += sin(uv.y * 8.0 - uP * 6.2832 * 3.0) * 0.028 * ${u.toFixed(5)} * uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uP; varying vec2 vU; void main(){ float e = smoothstep(0.0, 0.5, vU.x) * smoothstep(1.0, 0.5, vU.x);
      float a = e * smoothstep(0.0, 0.15, vU.y) * (1.0 - vU.y) * (0.6 + 0.4 * sin((vU.y * 3.0 - uP * 8.0) * 6.2832));
      gl_FragColor = vec4(vec3(1.0, 0.97, 0.92), a * 0.85); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.05 * u, 0.24 * u, 1, 30).translate(0, 0.12 * u, 0), m);
  mesh.name = 'steam'; mesh.userData.flies = true;
  return { mesh, set: (p) => { uni.uP.value = p; } };
}
export function clock(u) {
  const R = 0.172, list = [[cyl(R, R, 0.075, 0, 0, 0, 56).rotateX(Math.PI / 2), 0x1f5a60], [new THREE.TorusGeometry(R - 0.008, 0.018, 20, 64).translate(0, 0, 0.038), 0xd9a63c],
    [new THREE.CircleGeometry(R - 0.02, 56).translate(0, 0, 0.04), 0xfdf8ea]];
  for (let i = 0; i < 12; i++) {
    const big = i % 3 === 0;
    list.push([plate(big ? 0.017 : 0.008, big ? 0.036 : 0.022, 0.006, 0, big ? 0.118 : 0.125, 0.043, 0.5).rotateZ(-i * Math.PI / 6), 0x2a2a30]);
  }
  for (const s of [-1, 1]) list.push([G.capsule(0.022, 0.05, s * 0.11, -0.155, 0, s * 0.7), 0xd9a63c]);
  list.push([ball(0.028, 0, R + 0.012, 0, 1, 0.8, 1), 0xd9a63c]);
  const group = new THREE.Group(); group.name = 'clock'; group.add(still(u, list, 'clock-body', { glow: 0.3, roughness: 0.4 }));
  const hand = (w, len, z, color, name, tail = 0.015) => {
    const g = new THREE.Group(); g.name = name; g.position.z = z * u;
    g.add(still(u, [[plate(w, len + tail, 0.006, 0, (len - tail) / 2, 0, 0.6), color], [cyl(0.014, 0.014, 0.008, 0, 0, 0, 20).rotateX(Math.PI / 2), color]], name + '-m', { glow: 0.3 }));
    group.add(g); return g;
  };
  const hour = hand(0.018, 0.075, 0.049, 0x2a2a30, 'hour'), min = hand(0.013, 0.112, 0.055, 0x2a2a30, 'minute'), sec = hand(0.007, 0.125, 0.062, 0xd8342c, 'second', 0.04);
  hour.rotation.z = -Math.PI * 2 * (3.1 / 12); min.rotation.z = -Math.PI * 2 * (8 / 60);
  return { group, sec };
}
// coins: one instanced mesh, gold with a raised rim and a stamped middle
export function coins(u, n) {
  const R = COIN_R, h = COIN_H / 2;
  const geo = mergeColored([
    [lathe([[0, -h], [R - 0.006, -h], [R, -h + 0.005]]), 0xd8961c], [lathe([[R, -h + 0.005], [R, h - 0.005]]), 0xb87a10],
    [lathe([[R, h - 0.005], [R - 0.005, h], [R - 0.012, h]]), 0xffe27a], [lathe([[R - 0.012, h], [R - 0.016, h - 0.004], [0, h - 0.004]]), 0xf0b428],
    [new THREE.TorusGeometry(R * 0.45, 0.0035, 8, 32).rotateX(Math.PI / 2).translate(0, h - 0.003, 0), 0xffe27a],
  ]).scale(u, u, u);
  const mesh = new THREE.InstancedMesh(geo, kitMaterial(0.28, { roughness: 0.32, metalness: 0.45 }), n);
  mesh.name = 'coins'; mesh.frustumCulled = false;
  return mesh;
}
// a kit hand with a plain shirt sleeve and buttoned cuff over its forearm
export function shirtHand(u, side) {
  const s = 0.62, hand = createHand({ u: s * u, side, sleeve: 0xb4cdea, skin: 0xe9ae8a, arm: 0.9, glow: 0.22 });
  const len = 0.9 * s;
  const sleeve = still(u, [
    [lathe([[0, -len - 0.02], [0.05, -len - 0.01], [0.066, -len + 0.04], [0.062, -len * 0.6], [0.05, -0.085], [0.047, -0.07]]), 0xa9c4e6],
    [lathe([[0.047, -0.08], [0.055, -0.076], [0.055, -0.006], [0.05, 0], [0.038, 0]]), 0xf4f7fc],
    [ball(0.009, 0, -0.04, -0.055), 0x6f86a8],
  ], 'sleeve', { glow: 0.22 });
  // the shirt fades out towards the elbow: the rest of the man is out of the picture
  const m = sleeve.material, was = m.onBeforeCompile;
  m.transparent = true;
  m.onBeforeCompile = (sh) => {
    was(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vArm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvArm = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vArm;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(${(-len * u).toFixed(5)}, ${(-len * 0.55 * u).toFixed(5)}, vArm);`);
  };
  m.customProgramCacheKey = () => 'q-free-time-sleeve';
  hand.rig.attach('arm', sleeve, 1);
  hand.rig.hide('arm'); hand.update();
  backOfHand(u, hand, s);
  return hand;
}
// knuckles and fingernails on the back, so a hand lying on the desk plainly shows its back (palm down)
function backOfHand(u, hand, s) {
  const k = s, knuckles = [-0.105, -0.035, 0.035, 0.105].map((x) => [ball(0.026 * k, x * k, -0.004, -0.045 * k, 1, 1.25, 0.6), 0xd8937a]);
  hand.rig.attach('palm', still(u, knuckles, 'knuckles', { glow: 0.2 }), 0.98);
  for (const bone of ['f0b', 'f1b', 'f2b', 'f3b', 'tb']) {
    const nail = still(u, [[ball(0.022 * k, 0, 0, 0, 0.9, 1.5, 0.4), 0xffd9d2]], 'nail', { glow: 0.3, roughness: 0.25 });
    nail.position.set(0, -0.012 * u, -(bone === 'tb' ? 0.033 : 0.028) * k * u);
    hand.rig.attach(bone, nail, 1);
  }
}
// a window's patch of light lying on the desk: two by two soft panes
export function windowLight(u) {
  const uni = { uA: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA; varying vec2 vU; float pane(float x){ return smoothstep(0.02, 0.09, x) * smoothstep(0.48, 0.41, x); }
      void main(){ float x = vU.x * 1.25 - vU.y * 0.25, y = vU.y;
      float a = (pane(x) + pane(x - 0.5)) * (pane(y) + pane(y - 0.5));
      gl_FragColor = vec4(1.0, 0.72, 0.34, a * uA); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56 * u, 0.6 * u).rotateX(-Math.PI / 2), m);
  mesh.name = 'window-light'; mesh.renderOrder = 2; mesh.userData.flies = true;   // it goes back while unlit
  return { mesh, set: (a) => { uni.uA.value = a; } };
}
