// Props of 十分 (q-plank-reaches): two mossy stone walls, the stream between them, a tortoise, a lettuce, planks, gloved hands.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, ball, tube, sheet } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { rand } from './timeline.js';

export const TOP = 0.52, EDGE_L = 0.56, EDGE_R = 0.94;

const puff = (r, x, y, z, sx, sy, sz) => new THREE.SphereGeometry(r, 7, 5).scale(sx, sy, sz).translate(x, y, z);
// two walls of laid stones; x0..x1 each, the inner faces at EDGE_L and EDGE_R
export function walls(u, L) {
  const g = new THREE.Group(); g.name = 'walls';
  const tones = [[0x8d8b80, []], [0x767870, []]];
  let n = 0;
  for (const [x0, x1, s] of [[0.17, EDGE_L, 1], [EDGE_R, 1.4, -1]]) {
    let y = 0;
    [0.14, 0.12, 0.14, 0.12].forEach((h, row) => {
      let x = x0;
      while (x < x1 - 0.01) {
        let w = 0.11 + rand(++n, 1) * 0.1; if (x1 - x - w < 0.08) w = x1 - x;
        const d = 0.3 + rand(n, 2) * 0.03;
        tones[n % 2][1].push(rbox(w - 0.008, h - 0.006, d, 0.028).rotateZ((rand(n, 3) - 0.5) * 0.05).translate(x + w / 2, y + h / 2, -0.05 + (rand(n, 4) - 0.5) * 0.02));
        x += w;
      }
      y += h;
    });
  }
  tones.forEach(([c, list], i) => g.add(solid(u, mat.stone(u, c), 'stones' + i, ...list)));
  // moss: a soft cushion along each top and a few patches and tufts down the faces
  const moss = [], greens = [0x5f7d2a, 0x74932f, 0x4b6a26, 0x8aa63c];
  let m = 0;
  for (const [x0, x1] of [[0.17, EDGE_L], [EDGE_R, 1.4]]) {
    for (let i = 0; i < 130; i++) { ++m; const r = 0.012 + rand(m, 1) * 0.016; moss.push([puff(r, x0 + 0.015 + rand(m, 2) * (x1 - x0 - 0.03), TOP - 0.012 + rand(m, 3) * 0.006, -0.19 + rand(m, 4) * 0.29, 1.3, 0.55, 1.2), greens[m % 4]]); }
    for (let i = 0; i < 9; i++) { const x = x0 + 0.03 + rand(++m, 5) * (x1 - x0 - 0.06), h = 0.02 + rand(m, 6) * 0.07; for (let j = 0; j < 7; j++) moss.push([puff(0.016 - j * 0.0014, x + (rand(m, j + 7) - 0.5) * 0.04, TOP - 0.02 - (j / 7) * h, 0.1 + rand(m, j + 20) * 0.006, 1.2, 1, 0.45), greens[(m + j) % 4]]); }
  }
  // ferns in the joints by the gap
  const fern = [];
  const frond = (x, y, z, ang, len, c) => { for (let j = 0; j < 9; j++) { const t = j / 9, px = x + Math.cos(ang) * len * t, py = y + Math.sin(ang) * len * t - 0.05 * t * t, w = 0.022 * (1 - t) + 0.006; for (const s of [-1, 1]) fern.push([new THREE.SphereGeometry(1, 8, 5).scale(w, w * 0.34, 0.004).translate(w * 0.7, 0, 0).rotateZ(ang + s * 1.05).translate(px, py, z), c]); } };
  [[EDGE_L, 0.3, 0.11, 0.5], [EDGE_L - 0.01, 0.29, 0.11, -0.2], [EDGE_R, 0.19, 0.11, 2.6], [EDGE_R + 0.01, 0.18, 0.11, 3.3], [0.2, 0.02, 0.13, 1.9], [0.22, 0.02, 0.13, 1.1], [1.34, 0.02, 0.13, 1.6], [1.3, 0.02, 0.13, 2.3]].forEach(([x, y, z, a], i) => frond(x, y, z, a, 0.11, i % 2 ? 0x4f8a3a : 0x3f7332));
  g.add(still(u, fern, 'ferns', { glow: 0.25 }));
  // the dark back of the cleft
  moss.push([rbox(EDGE_R - EDGE_L + 0.08, TOP - 0.04, 0.03, 0.01).translate((EDGE_L + EDGE_R) / 2, (TOP - 0.04) / 2, -0.21), 0x1c241d]);
    for (let i = 0; i < 16; i++) { const side = i % 2, x = side ? EDGE_R - 0.015 - rand(i, 31) * 0.05 : EDGE_L + 0.015 + rand(i, 31) * 0.05, r = 0.016 + rand(i, 32) * 0.022; moss.push([ball(r, x, 0.012 + r * 0.2, -0.12 + rand(i, 33) * 0.28, 1.3, 0.75, 1), i % 3 ? 0x666c62 : 0x57664a]); }
  g.add(still(u, moss, 'moss', { glow: 0.2, roughness: 0.95 }));
  g.position.copy(L(0, 0, 0));
  return g;
}

// the stream: a ribbon that runs toward the viewer, its glints moving in the shader
export function water(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry((EDGE_R - EDGE_L) * u, 0.34 * u, 1, 1), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; const float T = 6.2831853; void main(){ float a = sin(q.y * 34. + ph * T * 7. + sin(q.x * 13.) * 2.2), b = sin(q.x * 27. - q.y * 12. + ph * T * 5.);
      vec3 c = mix(vec3(.07, .24, .27), vec3(.2, .52, .55), q.x * (1. - q.x) * 3.); c += vec3(.55, .8, .78) * smoothstep(.75, 1., a * .6 + b * .4) * .8; c += vec3(.5) * smoothstep(.9, 1., 1. - min(q.x, 1. - q.x) * 8.) * (.5 + .5 * a);
      float e = smoothstep(0., .3, q.y) * smoothstep(0., .06 + .05 * sin(q.y * 17.), min(q.x, 1. - q.x)); gl_FragColor = vec4(c, e);\n#include <colorspace_fragment>\n}` }));
  m.rotation.x = -Math.PI / 2 + 0.55; m.name = 'stream'; m.userData.set = (ph) => { U.ph.value = ph; };
  return m;
}

// a tortoise facing +x, its feet on y = 0; neck: a group that reaches and dips, legs: four joints
export function tortoise(u) {
  const g = new THREE.Group(); g.name = 'tortoise';
  const shell = [[new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.105, 0.098, 0.085).translate(0, 0.043, 0), 0x6a4a22]];
  const scute = (a, b, r) => { const n = new THREE.Vector3(Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)); const p = new THREE.Vector3(n.x * 0.105, n.y * 0.098 + 0.043, n.z * 0.085);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n.x / 0.105, n.y / 0.098, n.z / 0.085).normalize());
    shell.push([new THREE.SphereGeometry(1, 6, 8).scale(r, 0.007, r).applyQuaternion(turn).translate(p.x, p.y, p.z), 0xa9802f]);
    shell.push([new THREE.SphereGeometry(1, 6, 6).scale(r * 0.55, 0.0085, r * 0.55).applyQuaternion(turn).translate(p.x, p.y, p.z), 0xd3ab55]); };
  scute(0, Math.PI / 2, 0.033); for (let i = 0; i < 6; i++) scute(i / 6 * Math.PI * 2 + 0.5, 0.85, 0.028); for (let i = 0; i < 11; i++) scute(i / 11 * Math.PI * 2, 0.33, 0.021);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; shell.push([ball(0.017, Math.sin(a) * 0.104, 0.044, Math.cos(a) * 0.084, 1, 0.62, 1), i % 2 ? 0x8a6a30 : 0x76581f]); }
  shell.push([ball(0.09, 0, 0.042, 0, 1.08, 0.24, 0.86), 0xc9b06a]);
  shell.push([new THREE.ConeGeometry(0.014, 0.035, 12).rotateZ(Math.PI / 2).translate(-0.108, 0.045, 0), 0x8f9a55]);
  g.add(still(u, shell, 'shell', { glow: 0.2, roughness: 0.5 }));
  const skin = 0x8f9a55, legs = [];
  for (const [x, z] of [[0.068, 0.062], [-0.068, 0.062], [0.068, -0.055], [-0.068, -0.055]]) {
    const j = new THREE.Group(); j.position.set(x * u, 0.05 * u, z * u); j.name = 'leg';
    const list = [[new THREE.CapsuleGeometry(0.022, 0.026, 4, 14).translate(0, -0.018, 0), skin]];
    for (const dx of [-0.012, 0.003, 0.018]) list.push([ball(0.006, dx, -0.047, 0.014), 0xe3d7a4]);
    j.add(still(u, list, 'leg-skin', { glow: 0.2 })); g.add(j); legs.push(j);
  }
  const neck = new THREE.Group(); neck.name = 'neck'; neck.position.set(0.08 * u, 0.06 * u, 0);
  neck.add(still(u, [[tube([[-0.01, -0.005, 0], [0.038, 0.004, 0], [0.066, 0.038, 0]], 0.022, 16), skin], [ball(0.036, 0.082, 0.052, 0, 1.14, 0.94, 0.94), skin],
    [ball(0.022, 0.105, 0.04, 0, 1, 0.66, 0.95), 0xb9bb72], [tube([[0.122, 0.045, -0.014], [0.127, 0.043, 0], [0.122, 0.045, 0.014]], 0.0022, 10), 0x4a4a24]], 'head', { glow: 0.22 }));
  const eyes = new THREE.Group(); eyes.name = 'eyes'; eyes.position.set(0.094 * u, 0.064 * u, 0);
  eyes.add(still(u, [-1, 1].flatMap((s) => [[ball(0.0095, 0, 0, s * 0.029), 0x17120c], [ball(0.003, 0.004, 0.004, s * 0.037), 0xffffff]]), 'eye', { glow: 0.3, roughness: 0.3 }));
  neck.add(eyes); g.add(neck);
  g.userData = { legs, neck, eyes };
  return g;
}

// a head of lettuce, its foot on y = 0: frilled cupped leaves round a tight heart
export function lettuce(u) {
  const g = new THREE.Group(); g.name = 'lettuce';
  const leaf = (ang, lean, len, wide, c, k) => {
    const geo = sheet(10, 12, (s, t) => { const a = (t - 0.5) * 2, w = wide * Math.sin(Math.PI * Math.min(0.96, s * 0.82 + 0.06)), frill = 0.012 * s * s * Math.sin(a * 9 + k), y = len * s;
      return [a * w, y * Math.cos(lean * s) + frill * 0.6, y * Math.sin(lean * s) - 0.04 * a * a * Math.sin(Math.PI * s) + frill]; });
    return [geo.rotateY(ang).translate(0, 0.012, 0), c];
  };
  const list = [];
  for (let i = 0; i < 7; i++) list.push(leaf(i / 7 * 6.283 + 0.2, 1.25, 0.14, 0.072, i % 2 ? 0x6fae2e : 0x7cbc36, i));
  for (let i = 0; i < 6; i++) list.push(leaf(i / 6 * 6.283 + 0.7, 0.62, 0.135, 0.066, i % 2 ? 0x95cc48 : 0x86c23e, i + 3));
  for (let i = 0; i < 5; i++) list.push(leaf(i / 5 * 6.283, 0.15, 0.11, 0.05, 0xc3e27a, i + 9));
  list.push([ball(0.042, 0, 0.07, 0, 1, 1.1, 1), 0xd5ea92]);
  const head = still(u, list, 'leaves', { glow: 0.28, roughness: 0.7 }); head.material.side = THREE.DoubleSide; g.add(head);
  const bite = new THREE.Group(); bite.name = 'bite'; const b = still(u, [leaf(0, 0.5, 0.075, 0.035, 0x9ad04a, 2)], 'bite-leaf', { glow: 0.3 }); b.material.side = THREE.DoubleSide; bite.add(b); g.add(bite);
  g.userData.bite = bite;
  return g;
}

// a board `len` long lying along x, its middle at the origin
export function plank(u, len, color, name) {
  const g = new THREE.Group(); g.name = name;
  g.add(solid(u, mat.wood(u, color, { along: 'x', gloss: 0.3, light: 0.2 }), name + '-wood', rbox(len, 0.054, 0.13, 0.01)));
  const marks = [];
  for (const s of [-1, 1]) { for (const r of [0.008, 0.016]) marks.push([G.torus(r, 0.0022).rotateY(Math.PI / 2).translate(s * (len / 2 + 0.001), -0.008, 0.01), 0x6b4220]); marks.push([ball(0.007, s * (len / 2 - 0.035), 0.027, 0.035, 1, 0.35, 1), 0x3a2a1c]); }
  marks.push([ball(0.014, len * 0.14, 0.004, 0.065, 1.5, 0.7, 0.2), 0x6b3f1c], [G.tube([[-len * 0.4, 0.008, 0.066], [-len * 0.1, 0.003, 0.066], [len * 0.22, 0.012, 0.066], [len * 0.4, 0.008, 0.066]], 0.0016), 0x7a4a22]);
  g.add(still(u, marks, name + '-marks', { glow: 0.2 }));
  return g;
}

// a hand in a leather work glove, bare forearm, a rolled flannel sleeve further up
export function gloved(u, side) {
  const h = realHand(u, { side, size: 0.23, skin: 'light', sleeve: 0xd9a07c, cuff: 0x8a5a2a, arm: 0.5 });
  const skin = h.group.getObjectByName('skin-' + side);
  if (skin) skin.material = new THREE.MeshStandardMaterial({ color: 0xc78f43, emissive: 0xc78f43, emissiveIntensity: 0.12, roughness: 0.82 });
  const fore = h.group.getObjectByName('sleeve-' + side)?.parent;
  if (fore) {
    const roll = new THREE.MeshStandardMaterial({ color: 0x9a3f2c, emissive: 0x9a3f2c, emissiveIntensity: 0.16, roughness: 0.9 });
    const add = (geo, name) => { const m = new THREE.Mesh(geo, roll); m.name = name + side; fore.add(m); };
    add(merge([new THREE.TorusGeometry(0.245, 0.062, 10, 28).rotateX(Math.PI / 2).translate(0, -1.05, 0), new THREE.CylinderGeometry(0.25, 0.31, 1.2, 24).translate(0, -1.68, 0)]), 'roll');
  }
  return h;
}
