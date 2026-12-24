// Props of q-beanstalk-grows: the growing stalk (grown in the vertex shader), leaves, a cottage with gutter and weather cock, fence,
// chair, newspaper, watering can, straw hat, bird with its nest.
import * as THREE from 'three';
import { still, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const BASE = [0.64, 0.02];
// the stalk's middle at height y (u): it leans left past the gardener's head, then back into the cloud
export const spineX = (y) => BASE[0] - 0.16 * Math.exp(-(((y - 0.6) / 0.17) ** 2)) + 0.022 * Math.sin(y * 9) * Math.min(1, y * 3) + 0.04 * Math.max(0, y - 0.8);

export function stalk(u) {
  const H = 1.3, N = 150, R = 10, pos = [], idx = [];
  for (let k = 0; k < 3; k++) {
    const first = pos.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= R; j++) pos.push((j / R) * Math.PI * 2, (i / N) * H, k);
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = first + i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
  const U = { uH: { value: 0 }, uR: { value: 0.01 }, uu: { value: u } };
  const m = new THREE.MeshStandardMaterial({ color: 0x4f9a2e, roughness: 0.65, emissive: 0x4f9a2e, emissiveIntensity: 0.22 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    const fn = `uniform float uH, uR, uu; float sx(float y){ float d = (y - .6) / .17; return ${BASE[0].toFixed(3)} - .16 * exp(-d*d) + .022 * sin(y*9.) * min(1., y*3.) + .04 * max(0., y - .8); }`;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${fn}`)
      .replace('#include <beginnormal_vertex>', `float ang = position.x, yy = min(position.y, uH), k = position.z, tw = yy * 13. + k * 2.094;
        float tip = smoothstep(0., .22, uH - position.y), R0 = uR * (.3 + .7 * tip) * (1. - .28 * smoothstep(0., 1.2, yy)) * (position.y > uH ? 0. : 1.);
        vec3 objectNormal = vec3(cos(ang), 0., sin(ang));
        float rr = R0 * (k < .5 ? .85 : .66);
        vec3 grown = vec3(sx(yy) + cos(tw) * R0 * .5 + cos(ang) * rr, yy + (position.y > uH ? 0. : 0.), sin(tw) * R0 * .5 + sin(ang) * rr) * uu;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = grown;');
  };
  m.customProgramCacheKey = () => 'beanstalk';
  const mesh = new THREE.Mesh(g, m); mesh.name = 'stalk'; mesh.frustumCulled = false;
  return { mesh, set(h, r) { U.uH.value = h; U.uR.value = r; } };
}

// one heart-shaped leaf on its stem, pointing +x, for many(): length about 1 (u = 1 before scaling)
export function leafShapes(u) {
  const s = new THREE.Shape(); s.moveTo(0.22, 0);
  s.bezierCurveTo(0.16, 0.34, 0.6, 0.46, 1.05, 0.02); s.bezierCurveTo(0.6, -0.42, 0.16, -0.3, 0.22, 0);
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 14 }).rotateX(-0.45);
  const rib = tube([[0, 0, 0], [0.3, 0.03, 0.03], [0.65, 0.04, 0.03], [0.95, 0.02, 0.03]], 0.022);
  return [[blade.scale(u, u, u), 0x63bb34], [rib.scale(u, u, u), 0x2f6f1f]];
}
// a curling shoot: a flat spiral, its root at the origin
export function curl(u, turns = 1.9, size = 0.07) {
  const pts = [];
  for (let i = 0; i <= 36; i++) { const t = i / 36, a = -Math.PI / 2 + t * turns * Math.PI * 2, r = size * (1 - 0.82 * t); pts.push([Math.cos(a) * r, size + Math.sin(a) * r, 0]); }
  return still(u, [[tube(pts, size * 0.14), 0x7cc83c]], 'curl', { glow: 0.3 });
}
// the tendril that winds round the chair leg (from the foot of the stalk)
export function tendril(u, leg) {
  const pts = [[BASE[0], 0.05, 0.02], [(BASE[0] + leg[0]) / 2, 0.012, 0.11], [leg[0] + 0.035, 0.02, leg[2] + 0.015]];
  for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 5; pts.push([leg[0] + Math.cos(a) * 0.026, 0.025 + i / 30 * 0.13, leg[2] + Math.sin(a) * 0.026]); }
  const m = still(u, [[tube(pts, 0.009), 0x6cb436]], 'tendril', { glow: 0.3 }), n = m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
  return { mesh: m, set(k) { m.geometry.setDrawRange(0, Math.floor(n * k / 3) * 3); m.visible = k > 0.005; } };
}

export function cottage(u) {
  const C = 0xf1e6cc, ROOF = 0xb8503a, W = 0x6a4a34, list = [];
  list.push([rbox(0.38, 0.42, 0.14, 0.012).translate(0, 0.21, 0), C], [rbox(0.07, 0.17, 0.02, 0.008).translate(0.08, 0.085, 0.072), 0x3f6f8a], [new THREE.SphereGeometry(0.007, 10, 8).translate(0.055, 0.085, 0.086), 0xd8b050]);
  list.push([rbox(0.11, 0.11, 0.015, 0.006).translate(-0.085, 0.22, 0.072), 0xffffff], [rbox(0.085, 0.085, 0.015, 0.004).translate(-0.085, 0.22, 0.078), 0x8fc4e0], [rbox(0.008, 0.085, 0.006, 0.002).translate(-0.085, 0.22, 0.088), 0xffffff], [rbox(0.085, 0.008, 0.006, 0.002).translate(-0.085, 0.22, 0.088), 0xffffff], [rbox(0.13, 0.018, 0.035, 0.005).translate(-0.085, 0.155, 0.078), W]);
  const s = new THREE.Shape(); s.moveTo(-0.23, 0); s.lineTo(0.23, 0); s.lineTo(0, 0.2); s.closePath();
  list.push([new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }).translate(0, 0.42, -0.07), C]);
  const a = Math.atan2(0.2, 0.23), len = Math.hypot(0.23, 0.2) + 0.035;
  for (const side of [-1, 1]) {
    list.push([rbox(len, 0.03, 0.2, 0.008).rotateZ(-side * a).translate(side * 0.122, 0.525, 0), ROOF]);
    for (let i = 1; i < 6; i++) { const t = i / 6; list.push([rbox(0.012, 0.012, 0.202, 0.004).rotateZ(-side * a).translate(side * 0.25 * t + side * 0.011, 0.643 - 0.218 * t, 0), 0x98402e]); }
    list.push([tube([[side * 0.262, 0.408, -0.1], [side * 0.262, 0.406, 0.105]], 0.014), 0x8a98a2]);
  }
  list.push([tube([[-0.262, 0.406, 0.095], [-0.215, 0.37, 0.09], [-0.197, 0.33, 0.082], [-0.197, 0.02, 0.082]], 0.009), 0x8a98a2]);
  list.push([rbox(0.055, 0.13, 0.055, 0.006).translate(0.12, 0.59, -0.02), 0xa86048], [rbox(0.068, 0.018, 0.068, 0.004).translate(0.12, 0.66, -0.02), 0x70402e]);
  // the weather cock
  const k = 0x2e2a30;
  list.push([tube([[0, 0.62, 0.02], [0, 0.79, 0.02]], 0.006), k], [tube([[-0.07, 0.72, 0.02], [0.07, 0.72, 0.02]], 0.005), k], [new THREE.ConeGeometry(0.016, 0.03, 12).rotateZ(-Math.PI / 2).translate(0.078, 0.72, 0.02), k], [new THREE.SphereGeometry(0.012, 12, 10).translate(0, 0.72, 0.02), 0xd8b050]);
  const c = new THREE.Shape(); c.moveTo(-0.03, 0); c.bezierCurveTo(-0.075, 0.02, -0.07, 0.075, -0.045, 0.065); c.bezierCurveTo(-0.03, 0.035, 0, 0.035, 0.012, 0.045); c.bezierCurveTo(0.012, 0.08, 0.045, 0.085, 0.045, 0.06); c.lineTo(0.065, 0.053); c.lineTo(0.043, 0.042); c.bezierCurveTo(0.045, 0.005, 0.01, -0.005, -0.03, 0);
  list.push([new THREE.ExtrudeGeometry(c, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 }).translate(0, 0.787, 0.016), k]);
  return still(u, list, 'cottage', { glow: 0.3 });
}

export function garden(u) {
  const list = [[rbox(1.24, 0.04, 0.66, 0.015).translate(0.8, -0.022, -0.04), 0x6fae3e]];
  for (let i = 0; i < 13; i++) { const x = 0.33 + i * 0.062; list.push([rbox(0.03, 0.17, 0.012, 0.005).translate(x, 0.085, -0.31), 0xfbfaf4], [new THREE.CylinderGeometry(0.015, 0.015, 0.012, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, 0.17, -0.31), 0xfbfaf4]); }
  for (const y of [0.05, 0.12]) list.push([rbox(0.76, 0.022, 0.012, 0.004).translate(0.702, y, -0.322), 0xe8e6de]);
  list.push([new THREE.SphereGeometry(0.06, 20, 12).scale(1, 0.35, 0.8).translate(BASE[0], 0, 0.02), 0x6a4428]);
  for (let i = 0; i < 26; i++) { const x = 0.24 + ((i * 0.7549) % 1) * 1.12, z = -0.24 + ((i * 0.5698) % 1) * 0.46; for (let j = -1; j <= 1; j++) list.push([new THREE.ConeGeometry(0.006, 0.035, 6).rotateZ(j * 0.45).translate(x + j * 0.01, 0.014, z), 0x4f8c2c]);
    if (i % 4 === 0) list.push([new THREE.SphereGeometry(0.011, 10, 8).translate(x, 0.035, z), i % 8 ? 0xffd84a : 0xffffff]); }
  return still(u, list, 'garden', { glow: 0.26 });
}

export function chair(u, h) {
  const W = 0x9a6436, list = [[rbox(0.2, 0.025, 0.17, 0.008).translate(0, h - 0.012, -0.01), W]];
  for (const x of [-0.085, 0.085]) list.push([rbox(0.022, h, 0.022, 0.006).translate(x, h / 2, 0.055), W], [rbox(0.022, h + 0.2, 0.022, 0.006).translate(x, (h + 0.2) / 2, -0.085), W]);
  for (const y of [h + 0.1, h + 0.175]) list.push([rbox(0.19, 0.035, 0.014, 0.006).translate(0, y, -0.085), W]);
  return still(u, list, 'chair', { glow: 0.25 });
}
// two pages that open from the middle; columns are lines, not letters
export function newspaper(u) {
  const group = new THREE.Group(); group.name = 'paper';
  const pages = [-1, 1].map((s) => {
    const list = [[rbox(0.1, 0.13, 0.004, 0.0015).translate(s * 0.05, 0, 0), 0xefece2]];
    list.push([rbox(0.075, 0.016, 0.002, 0.001).translate(s * 0.05, 0.045, 0.003), 0x4a484e]);
    for (let i = 0; i < 6; i++) list.push([rbox(0.072, 0.005, 0.002, 0.001).translate(s * 0.05, 0.022 - i * 0.014, 0.003), 0x9a979c]);
    if (s > 0) list.push([rbox(0.035, 0.03, 0.002, 0.001).translate(0.066, -0.035, 0.004), 0x77808a]);
    const m = still(u, list, `page-${s < 0 ? 'l' : 'r'}`, { glow: 0.3 }); group.add(m); return m;
  });
  return { group, open(k) { pages[0].rotation.y = (1 - k) * 1.45 + 0.18; pages[1].rotation.y = -(1 - k) * 1.45 - 0.18; } };
}
export function can(u) {
  const C = 0x3f86a8;
  return still(u, [[lathe([[0.001, -0.05], [0.045, -0.05], [0.05, -0.04], [0.048, 0.035], [0.042, 0.048], [0.036, 0.046]]), C], [tube([[0.035, -0.02, 0], [0.085, 0.015, 0], [0.12, 0.045, 0]], 0.009), C],
    [new THREE.CylinderGeometry(0.022, 0.012, 0.022, 20).rotateZ(-0.9).translate(0.127, 0.05, 0), 0x2f6a88], [tube([[-0.04, 0.03, 0], [-0.075, 0.035, 0], [-0.078, -0.01, 0], [-0.045, -0.03, 0]], 0.008), C], [tube([[-0.035, 0.045, 0], [0, 0.082, 0], [0.035, 0.045, 0]], 0.007), C]], 'can', { glow: 0.28 });
}
export function hat(u) {
  return still(u, [[lathe([[0.001, 0.062], [0.04, 0.06], [0.062, 0.045], [0.068, 0.006], [0.1, 0.0], [0.122, -0.004], [0.12, -0.012], [0.066, -0.006]]), 0xe2bc62], [new THREE.CylinderGeometry(0.0695, 0.0705, 0.018, 40, 1, true).translate(0, 0.016, 0), 0x8a3a2a]], 'straw-hat', { glow: 0.3 });
}
export function birdNest(u) {
  const group = new THREE.Group(); group.name = 'bird-and-nest';
  const list = [];
  for (let i = 0; i < 4; i++) list.push([new THREE.TorusGeometry(0.038 - i * 0.002, 0.008, 8, 24).rotateX(Math.PI / 2 + (i % 2 ? 0.12 : -0.1)).translate(0, 0.008 + i * 0.006, 0), i % 2 ? 0x8a6236 : 0x6e4a28]);
  for (const x of [-0.014, 0.012]) list.push([new THREE.SphereGeometry(0.012, 12, 10).scale(1, 1.3, 1).translate(x, 0.026, 0.008), 0xf2f0e6]);
  group.add(still(u, list, 'nest', { glow: 0.28 }));
  const bird = still(u, [[new THREE.SphereGeometry(0.032, 20, 14).scale(1.15, 0.95, 0.9), 0xd9452e], [new THREE.SphereGeometry(0.022, 18, 12).translate(-0.028, 0.028, 0), 0xd9452e], [new THREE.ConeGeometry(0.008, 0.022, 10).rotateZ(Math.PI / 2).translate(-0.057, 0.027, 0), 0xf0a830],
    [new THREE.SphereGeometry(0.0045, 8, 6).translate(-0.036, 0.035, 0.019), 0x141014], [new THREE.SphereGeometry(0.022, 16, 10).scale(1.3, 0.6, 0.4).rotateZ(0.3).translate(0.008, 0.002, 0.027), 0xa83020], [new THREE.ConeGeometry(0.014, 0.045, 10).rotateZ(-1.2).translate(0.045, 0.012, 0), 0xa83020]], 'bird', { glow: 0.3 });
  group.add(bird);
  return { group, bird };
}
