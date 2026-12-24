// Props of 楽しみ q-gamer-grandma: the room (wallpaper, floor, rug), wing chair with crochet, grandfather clock, side
// table, cup, knitting, game pad, cat-ear headset, the game screen and the sleeping cat.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const gy = (z) => 0.03 - z * 0.17;
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);

export function room(u) {
  const list = [];
  const floorAt = (g, z, lift) => g.rotateX(0.168).translate(0, gy(z) + lift, z);
  list.push([floorAt(rbox(1.14, 0.04, 0.74, 0.012).translate(0.86, -0.02, 0), -0.03, 0), 0x5a3826]);
  for (let i = 1; i < 7; i++) list.push([floorAt(new THREE.BoxGeometry(1.1, 0.002, 0.004).translate(0.86, 0.001, -0.37 + i * 0.105), -0.03, 0), 0x3a2216]);
  list.push([floorAt(new THREE.CylinderGeometry(0.36, 0.36, 0.008, 48).scale(1.2, 1, 0.62).translate(0.84, 0.004, 0), 0.03, 0), 0x7a2e3a], [floorAt(new THREE.CylinderGeometry(0.3, 0.3, 0.009, 48).scale(1.2, 1, 0.62).translate(0.84, 0.005, 0), 0.03, 0), 0xa04a48]);
  const wz = -0.38;
  list.push([rbox(1.1, 1.08, 0.03, 0.008).translate(0.88, 0.56, wz), 0x4e6462]);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
    const x = 0.37 + i * 0.125 + (j % 2) * 0.062, y = 0.3 + j * 0.108;
    if (x > 1.41) continue;
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; list.push([orb(0.009, x + Math.cos(a) * 0.012, y + Math.sin(a) * 0.012, wz + 0.016, 1, 1, 0.25, 7, 5), 0xc98f92]); }
    list.push([orb(0.006, x, y, wz + 0.019, 1, 1, 0.4, 6, 4), 0xe8c878], [orb(0.009, x + 0.062, y - 0.04, wz + 0.015, 0.5, 1.2, 0.2, 6, 4), 0x80a080]);
  }
  list.push([rbox(1.1, 0.2, 0.025, 0.006).translate(0.88, 0.12, wz + 0.014), 0x4a2c1e], [rbox(1.11, 0.022, 0.04, 0.007).translate(0.88, 0.228, wz + 0.02), 0x6a4430]);
  return still(u, list, 'room', { glow: 0.16 });
}

// the wing chair, origin on the floor under the sitter's hips, facing +z
export function chair(u) {
  const cloth = 0x2f6a4c, dark = 0x255640, wood = 0x3a2216, lace = 0xf2ead8, list = [
    [pillow(0.42, 0.11, 0.3, 0.45).translate(0, 0.205, 0.01), cloth],
    [rbox(0.44, 0.09, 0.3, 0.02).translate(0, 0.12, -0.01), dark],
    [pillow(0.4, 0.6, 0.11, 0.5).rotateX(-0.08).translate(0, 0.52, -0.17), cloth],
  ];
  for (const s of [-1, 1]) {
    list.push([pillow(0.085, 0.36, 0.14, 0.7).rotateY(-s * 0.3).translate(s * 0.215, 0.63, -0.12), dark]);
    list.push([pillow(0.09, 0.22, 0.29, 0.45).translate(s * 0.235, 0.24, -0.01), dark], [new THREE.CapsuleGeometry(0.05, 0.22, 8, 18).rotateX(Math.PI / 2).translate(s * 0.245, 0.355, 0), cloth]);
    for (const z of [0.11, -0.13]) list.push([lathe([[0.001, 0], [0.018, 0], [0.028, 0.03], [0.018, 0.08], [0.001, 0.085]]).translate(s * 0.19, 0, z), wood]);
    // crochet on the arms
    list.push([pillow(0.1, 0.012, 0.11, 0.3).translate(s * 0.245, 0.407, 0.07), lace]);
    for (let i = 0; i < 5; i++) list.push([orb(0.012, s * 0.245 + (i - 2) * 0.022, 0.397, 0.128, 1, 1, 0.5), lace]);
  }
  list.push([pillow(0.22, 0.12, 0.015, 0.4).rotateX(-0.08).translate(0, 0.77, -0.102), lace]);
  for (let i = 0; i < 9; i++) list.push([orb(0.015, (i - 4) * 0.025, 0.71 - 0.012 * (i % 2), -0.093, 1, 1, 0.4), lace]);
  return still(u, list, 'chair', { glow: 0.2 });
}

export function clock(u) {
  const wood = 0x5a3220, light = 0x74452a, g = new THREE.Group(); g.name = 'clock';
  g.add(still(u, [
    [rbox(0.19, 0.16, 0.1, 0.012).translate(0, 0.08, 0), wood], [rbox(0.13, 0.48, 0.075, 0.01).translate(0, 0.39, -0.01), light],
    [rbox(0.085, 0.36, 0.006, 0.002).translate(0, 0.39, 0.028), 0x1c100c], [rbox(0.19, 0.22, 0.1, 0.014).translate(0, 0.73, 0), wood],
    [new THREE.CylinderGeometry(0.095, 0.095, 0.1, 32, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(0, 0.838, 0), wood],
    [orb(0.022, 0, 0.91, 0), 0xc9a050],
    [new THREE.CylinderGeometry(0.075, 0.075, 0.012, 40).rotateX(Math.PI / 2).translate(0, 0.73, 0.052), 0xf0e6cc],
    [new THREE.TorusGeometry(0.077, 0.008, 10, 40).translate(0, 0.73, 0.058), 0xc9a050],
    [rbox(0.008, 0.042, 0.004, 0.002).rotateZ(-1.05).translate(0.017, 0.74, 0.063), 0x141414], [rbox(0.006, 0.06, 0.004, 0.002).translate(0, 0.758, 0.065), 0x141414],
    [orb(0.007, 0, 0.73, 0.067), 0x141414],
  ], 'clock-case', { glow: 0.22 }));
  const pend = new THREE.Group(); pend.position.set(0, 0.56 * u, 0.04 * u);
  pend.add(still(u, [[rbox(0.006, 0.24, 0.004, 0.002).translate(0, -0.12, 0), 0xc9a050], [orb(0.028, 0, -0.25, 0, 1, 1, 0.3, 20, 14), 0xe0b860]], 'pendulum', { glow: 0.45, roughness: 0.3 }));
  g.add(pend);
  return { group: g, pend };
}

export function sideTable(u) {
  return still(u, [
    [new THREE.CylinderGeometry(0.11, 0.11, 0.022, 40).translate(0, 0.389, 0), 0x6a3c24], [lathe([[0.001, 0.02], [0.03, 0.03], [0.016, 0.1], [0.028, 0.2], [0.014, 0.33], [0.03, 0.385]]), 0x52301c],
    [lathe([[0.001, 0], [0.08, 0], [0.075, 0.018], [0.02, 0.035]]), 0x52301c], [new THREE.CylinderGeometry(0.085, 0.092, 0.004, 40).translate(0, 0.402, 0), 0xf2ead8],
  ], 'side-table', { glow: 0.2 });
}

// origin in the middle of the cup
export function cup(u) {
  return still(u, [
    [lathe([[0.001, -0.032], [0.022, -0.032], [0.034, -0.012], [0.04, 0.032], [0.035, 0.032], [0.03, -0.008], [0.001, -0.02]]), 0xf6f0e4],
    [new THREE.TorusGeometry(0.039, 0.003, 8, 32).rotateX(Math.PI / 2).translate(0, 0.03, 0), 0xc9a050],
    [new THREE.TorusGeometry(0.019, 0.006, 10, 24).translate(0.047, 0.005, 0), 0xf6f0e4],
    [new THREE.CylinderGeometry(0.035, 0.035, 0.003, 32).translate(0, 0.024, 0), 0x9a5a22],
    [lathe([[0.001, -0.042], [0.05, -0.04], [0.062, -0.028], [0.052, -0.034], [0.001, -0.034]]), 0xf6f0e4],
  ], 'cup', { glow: 0.3, roughness: 0.3 });
}

export function knitting(u) {
  const list = [], wool = [0xd8785a, 0xe8c078, 0xd8785a, 0xf0e2c4];
  for (let i = 0; i < 9; i++) list.push([new THREE.CapsuleGeometry(0.013, 0.17, 6, 12).rotateZ(Math.PI / 2).translate(0.004 * Math.sin(i * 2), -0.075 + i * 0.019, 0.006 * Math.sin(i)), wool[Math.floor(i / 2) % 4]]);
  for (const s of [-1, 1]) list.push([new THREE.CylinderGeometry(0.0055, 0.0055, 0.28, 8).rotateZ(Math.PI / 2 - s * 0.22).translate(0, 0.09, 0.012 * s), 0xc8ccd4], [orb(0.012, s * 0.137, 0.09 + s * s * 0.03 * s, 0.012 * s), 0x8a3a5a]);
  list.push([orb(0.052, 0.13, -0.045, 0.02, 1, 1, 1, 24, 16), 0xd8785a]);
  for (let i = 0; i < 4; i++) list.push([new THREE.TorusGeometry(0.051, 0.0045, 6, 30).rotateX(i * 0.8).rotateY(i * 1.3).translate(0.13, -0.045, 0.02), 0xe89474]);
  return still(u, list, 'knitting', { glow: 0.3 });
}

export function pad(u) {
  const body = 0x3a3f58, list = [[pillow(0.17, 0.085, 0.05, 0.6), body]];
  for (const s of [-1, 1]) list.push([new THREE.CapsuleGeometry(0.029, 0.045, 8, 16).rotateZ(s * 0.35).translate(s * 0.078, -0.028, 0), body], [new THREE.CylinderGeometry(0.016, 0.019, 0.016, 20).rotateX(Math.PI / 2).translate(s * 0.032, -0.012, 0.029), 0x14161f]);
  for (const [x, y, c] of [[0.058, 0.03, 0xf0c040], [0.075, 0.015, 0xe05060], [0.041, 0.015, 0x50a0f0], [0.058, 0, 0x60d080]]) list.push([orb(0.0085, x, y, 0.026), c]);
  list.push([rbox(0.038, 0.012, 0.008, 0.003).translate(-0.056, 0.016, 0.027), 0xd8d8e0], [rbox(0.012, 0.038, 0.008, 0.003).translate(-0.056, 0.016, 0.027), 0xd8d8e0]);
  return still(u, list, 'game-pad', { glow: 0.35, roughness: 0.4 });
}

// cat-ear headset: origin at the middle of the head, R = head radius (in u)
export function headset(u, R) {
  const g = new THREE.Group(); g.name = 'headset';
  g.add(still(u, [
    [new THREE.TorusGeometry(R * 1.13, 0.014, 10, 48, Math.PI), 0x23202e],
    ...[-1, 1].flatMap((s) => [[new THREE.CylinderGeometry(R * 0.36, R * 0.36, 0.05, 28).rotateZ(Math.PI / 2).translate(s * R * 1.12, -0.005, 0), 0x2c2840],
      [new THREE.ConeGeometry(R * 0.3, R * 0.52, 20).scale(1, 1, 0.5).rotateZ(-s * 0.42).translate(s * R * 0.66, R * 1.14, 0), 0x2c2840]]),
  ], 'headset-body', { glow: 0.2, roughness: 0.35 }));
  const lit = [];
  for (const s of [-1, 1]) lit.push(new THREE.TorusGeometry(R * 0.25, 0.008, 8, 28).rotateY(Math.PI / 2).translate(s * (R * 1.12 + 0.028), -0.005, 0),
    new THREE.ConeGeometry(R * 0.16, R * 0.3, 16).scale(1, 1, 0.2).rotateZ(-s * 0.42).translate(s * R * 0.655, R * 1.11, R * 0.15));
  const m = new THREE.MeshBasicMaterial({ color: 0x55405f });
  for (const geo of lit) { const x = new THREE.Mesh(geo.scale(u, u, u), m); x.name = 'ear-light'; g.add(x); }
  return { group: g, glow: m };
}

// the screen (faces +z) with its little game: a rocket among asteroids, then a burst of stars
export function screen(u) {
  const g = new THREE.Group(); g.name = 'screen';
  g.add(still(u, [[rbox(0.33, 0.25, 0.05, 0.02), 0x8a5a38], [rbox(0.29, 0.21, 0.01, 0.004).translate(0, 0, 0.024), 0x14121a], [rbox(0.1, 0.02, 0.07, 0.008).translate(0, -0.14, 0), 0x3a2216],
    [rbox(0.36, 0.03, 0.17, 0.01).translate(0, -0.165, 0), 0x6a3c24], ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => [new THREE.CylinderGeometry(0.014, 0.01, 0.13, 10).translate(x * 0.15, -0.24, z * 0.06), 0x52301c])], 'tv', { glow: 0.22 }));
  const U = { v: { value: 0 }, on: { value: 0 }, win: { value: 0 } };
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.27 * u, 0.19 * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float v, on, win; varying vec2 q; const float T = 6.2831853;
      float star(vec2 d, float r){ float a = atan(d.x, d.y); return smoothstep(.006, 0., length(d) - r * (.62 + .38 * pow(abs(cos(a * 2.5)), 3.))); }
      void main(){ vec2 p = vec2(q.x * 1.42, q.y); vec3 c = mix(vec3(.07,.05,.24), vec3(.16,.08,.36), q.y);
        for (int i = 0; i < 14; i++) { float f = float(i); vec2 s = vec2(fract(f * .7549) * 1.42, fract(f * .5698 - v * .3)); c += vec3(.8) * smoothstep(.012, .0, length(p - s)); }
        float x = .71 + .3 * sin(v * 2.6) * (1. - win);
        for (int i = 0; i < 4; i++) { float f = float(i), y = 1.25 - fract(v * .55 + f * .27) * 1.6; vec2 a = vec2(.71 - .3 * sin((v + (1.25 - .22 - f * .1) - y) * 2.6) + .22 * sin(f * 4.), y);
          float d = length(p - a) - .075 - .012 * sin(atan(p.y - a.y, p.x - a.x) * 5. + f); c = mix(c, vec3(.62,.46,.36), smoothstep(.008, 0., d) * (1. - win)); }
        vec2 d = p - vec2(x, .24 + .3 * win);
        c = mix(c, vec3(1.,.6,.15), smoothstep(.01, 0., length((d + vec2(0., .14)) * vec2(2.2, 1. + .25 * sin(v * 30.))) - .07));
        c = mix(c, vec3(.95,.3,.35), smoothstep(.01, 0., max(abs(d.x) - .11 + (d.y + .09) * 1.1, abs(d.y + .06) - .045)));
        c = mix(c, vec3(.95,.96,1.), smoothstep(.01, 0., length(d * vec2(1.9, 1.)) - .11));
        c = mix(c, vec3(.25,.85,.95), smoothstep(.01, 0., length(d - vec2(0., .025)) - .033));
        for (int i = 0; i < 9; i++) { float f = float(i), k = clamp(win * 1.3 - f * .03, 0., 1.); vec2 e = vec2(.71, .5) + vec2(cos(f * T / 9.), sin(f * T / 9.)) * .42 * k; c = mix(c, vec3(1.,.83,.25), star(p - e, .065) * step(.01, win)); }
        c = mix(c, vec3(1.,.83,.25), star(p - vec2(.71, .55), .2 * win) * step(.01, win));
        gl_FragColor = vec4(mix(vec3(.03,.035,.06), c, on), 1.);\n#include <colorspace_fragment>\n}` }));
  s.name = 'picture'; s.position.z = 0.0305 * u; g.add(s);
  return { group: g, set(v, on, win) { U.v.value = v; U.on.value = on; U.win.value = win; } };
}

export function cat(u) {
  const fur = 0x9a9aa4, dark = 0x6c6c78;
  const list = [[orb(0.09, 0, 0.055, 0, 1.15, 0.62, 0.85, 28, 18), fur], [orb(0.052, -0.075, 0.062, 0.05, 1.05, 0.9, 0.95, 24, 16), fur], [orb(0.022, -0.078, 0.047, 0.092, 1.4, 0.8, 0.8), 0xe8e4e0], [orb(0.006, -0.078, 0.054, 0.11), 0xe08090]];
  for (const s of [-1, 1]) list.push([new THREE.ConeGeometry(0.019, 0.036, 14).rotateZ(-s * 0.4).translate(-0.075 + s * 0.031, 0.107, 0.05), dark], [new THREE.TorusGeometry(0.01, 0.002, 6, 12, Math.PI).rotateZ(Math.PI).translate(-0.078 + s * 0.022, 0.07, 0.1), 0x24222a]);
  list.push([tube([[0.085, 0.04, 0], [0.085, 0.022, 0.06], [0.03, 0.018, 0.088], [-0.035, 0.018, 0.09]], 0.018), dark]);
  for (let i = 0; i < 3; i++) list.push([new THREE.TorusGeometry(0.075, 0.006, 6, 20, 2.2).rotateZ(0.47).rotateY(Math.PI / 2).scale(1, 0.72, 0.95).translate(-0.01 + i * 0.035, 0.038, 0), dark]);
  return still(u, list, 'cat', { glow: 0.25 });
}
