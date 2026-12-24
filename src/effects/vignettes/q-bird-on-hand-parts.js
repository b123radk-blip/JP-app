// Props of 小鳥 (q-bird-on-hand): the tit, the snowy birch wood, sunflower seeds, pale bokeh, breath and the sleeve's knit.
import * as THREE from 'three';
import { still, ball, tube, lathe, V3 } from './toy-people-kit.js';
import { kitMaterial, mergeColored } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';

const C = (h) => new THREE.Color(h), YELLOW = C(0xffc81e), OLIVE = C(0x6f8a2a), BLUE = C(0x3d6fae), BLACK = C(0x14121a), WHITE = C(0xfdfcf6);
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// a sphere painted by direction, its surface ruffled into soft feathers
function feathered(u, r, scale, paint, name, fuzz = 0.035) {
  const g = new THREE.SphereGeometry(1, 56, 40), p = g.attributes.position, col = new Float32Array(p.count * 3), c = C(0), d = V3();
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i); paint(d, c); c.toArray(col, i * 3);
    const n = 1 + fuzz * (Math.sin(d.x * 23 + d.y * 17) * Math.sin(d.z * 29 - d.y * 13) + 0.5 * Math.sin(d.x * 47 + d.z * 41 + d.y * 37));
    p.setXYZ(i, d.x * r * scale[0] * n * u, d.y * r * scale[1] * n * u, d.z * r * scale[2] * n * u);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, kitMaterial(0.28, { roughness: 0.82 })); m.name = name; return m;
}

// facing +z, its feet at the origin
export function tit(u) {
  const bird = new THREE.Group(); bird.name = 'tit';
  const body = new THREE.Group(); body.name = 'tit-body'; body.position.y = 0.068 * u; bird.add(body);
  body.add(feathered(u, 0.055, [1, 0.98, 1.08], (d, c) => {
    c.copy(YELLOW).lerp(OLIVE, sm(0.15, -0.25, d.z + 0.15 - d.y * 0.35));
    c.lerp(BLACK, sm(0.17, 0.09, Math.abs(d.x)) * sm(0.35, 0.6, d.z) * sm(0.75, 0.2, -d.y));
    c.lerp(WHITE, sm(-0.65, -0.9, d.y) * sm(-0.3, 0.2, d.z) * 0.7);
  }, 'tit-breast'));
  const tail = [];
  for (const [x, a] of [[-0.011, -0.1], [0.011, 0.1], [0, 0]]) tail.push([ball(0.012, 0, 0, -0.036, 1, 0.3, 3.6).rotateY(-a).translate(x, x ? 0 : 0.003, -0.05), x ? 0x35506e : 0x44648a]);
  const t = still(u, tail, 'tit-tail'); t.rotation.x = 0.35; t.position.set(0, -0.005 * u, 0); body.add(t);
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'tit-wing'; w.position.set(s * 0.047 * u, 0.014 * u, 0.008 * u); body.add(w);
    // long axis along +x (mirrored for the other side), flat in y
    const list = [[ball(0.03, s * 0.026, 0, 0, 1.25, 0.2, 0.92), BLUE.getHex()], [ball(0.022, s * 0.033, 0.004, -0.004, 1.35, 0.14, 0.5), 0xf4f4ee],
      [ball(0.024, s * 0.056, -0.001, -0.008, 1.5, 0.13, 0.6), 0x2c4466], [ball(0.018, s * 0.072, -0.002, -0.014, 1.5, 0.12, 0.45), 0x1f2c44]];
    w.add(still(u, list, 'tit-feathers', { glow: 0.3 })); return w;
  });
  const head = new THREE.Group(); head.name = 'tit-head'; head.position.set(0, 0.052 * u, 0.02 * u); body.add(head);
  head.add(feathered(u, 0.043, [1.02, 0.97, 1], (d, c) => {
    c.copy(BLACK);
    const cheek = sm(0.36, 0.46, Math.abs(d.x)) * sm(0.3, 0.2, d.y) * sm(-0.66, -0.54, d.y) * sm(-0.55, -0.35, d.z);
    c.lerp(WHITE, cheek); c.lerp(YELLOW, sm(-0.78, -0.92, d.y)); c.lerp(WHITE, sm(0.25, 0.12, Math.hypot(d.x * 1.4, d.y - 0.45, d.z + 0.9)));
  }, 'tit-skull', 0.022));
  const eyes = [];
  for (const s of [-1, 1]) eyes.push([ball(0.0095, s * 0.022, 0.009, 0.036), 0x050408], [G.torus(0.0095, 0.0016, 6.28, s * 0.022, 0.009, 0.0388), 0x8a8078], [ball(0.0028, s * 0.022 + 0.003, 0.0125, 0.045), 0xffffff]);
  eyes.push([lathe([[0.0105, 0], [0.0075, 0.009], [0.001, 0.022]], 1, 16).rotateX(Math.PI / 2 + 0.1).translate(0, -0.004, 0.039), 0x3a3844]);
  head.add(still(u, eyes, 'tit-face', { glow: 0.2 }));
  const jaw = new THREE.Group(); jaw.name = 'tit-jaw'; jaw.position.set(0, -0.009 * u, 0.038 * u); head.add(jaw);
  jaw.add(still(u, [[lathe([[0.0065, 0], [0.004, 0.008], [0.001, 0.015]], 0.7, 12).rotateX(Math.PI / 2 + 0.12), 0x55525c]], 'tit-beak-low'));
  // thin legs, three toes forward round the perch and one back
  const feet = [], leg = 0x55606c;
  for (const s of [-1, 1]) {
    feet.push([tube([[s * 0.022, 0.03, 0], [s * 0.025, 0.014, 0.006], [s * 0.024, 0.004, 0.002]], 0.0042, 8), leg]);
    for (const [dx, z] of [[-0.011, 0.026], [0.001, 0.03], [0.012, 0.025], [0, -0.024]]) feet.push([tube([[s * 0.024, 0.005, 0.002], [s * 0.024 + dx * 0.7, 0.005, z * 0.65], [s * 0.024 + dx, -0.012, z]], 0.0032, 10), leg]);
  }
  bird.add(still(u, feet, 'tit-feet'));
  return { group: bird, body, head, jaw, wings };
}

export function seed(u) {
  const list = [[lathe([[0.001, -0.02], [0.009, -0.01], [0.012, 0.004], [0.008, 0.016], [0.001, 0.02]], 0.55, 16), 0x2a2420]];
  for (const x of [-0.005, 0, 0.005]) list.push([ball(0.0016, x, 0.001, 0.0064 - Math.abs(x) * 0.2, 0.9, 9, 0.6), 0xe8e0cc]);
  return still(u, list.map(([g, c]) => [g.rotateX(-Math.PI / 2), c]), 'seed', { glow: 0.25 });
}

// a birch twig through points; snow lies along its top
function twig(list, pts, r, snow = 0.9, color = 0x4b2f2a) {
  list.push([tube(pts, r, 40), color]);
  if (snow) list.push([tube(pts.map(([x, y, z]) => [x, y + r * 0.95, z]), r * snow, 40), 0xf6faff]);
  for (const [x, y, z] of pts) if (snow) list.push([ball(r * 1.15 * snow, x, y + r * 1.2, z, 2, 0.8, 1), 0xf6faff]);
}
export function branch(u) {
  const l = [];
  twig(l, [[1.55, 0.98, -0.2], [1.22, 0.875, -0.13], [1.0, 0.83, -0.08], [0.76, 0.795, 0], [0.55, 0.8, 0.02], [0.45, 0.83, 0.03]], 0.017, 0.55);
  twig(l, [[1.0, 0.83, -0.08], [0.9, 0.93, -0.12], [0.73, 1.0, -0.14], [0.62, 1.09, -0.15]], 0.009);
  twig(l, [[1.22, 0.875, -0.13], [1.1, 0.98, -0.14], [1.08, 1.12, -0.15]], 0.008);
  twig(l, [[0.55, 0.8, 0.02], [0.45, 0.74, 0.0], [0.37, 0.72, 0.0]], 0.006, 0.8);
  twig(l, [[0.9, 0.93, -0.12], [0.93, 1.06, -0.15], [0.88, 1.15, -0.17]], 0.005, 0.8);
  for (const [x, y, z] of [[0.62, 1.085, -0.15], [1.08, 1.12, -0.15], [0.37, 0.72, 0], [0.88, 1.15, -0.17], [0.45, 0.83, 0.03]]) l.push([ball(0.012, x, y, z, 0.8, 1.6, 0.8), 0x7a3f30]);
  return still(u, l, 'branch', { glow: 0.25 });
}
export function wood(u) {
  const g = new THREE.Group(); g.name = 'wood';
  const l = [];
  for (const [x, r, z, lean, n] of [[0.78, 0.028, -0.42, 0.05, 1], [1.16, 0.055, -0.38, -0.03, 2], [1.4, 0.032, -0.3, 0.09, 3], [1.0, 0.016, -0.45, -0.06, 4]]) {
    l.push([G.cyl(r * 0.8, r, 1.15, 0, 0.57, 0, 0, 0, 0, 20).rotateZ(lean).translate(x, 0, z), 0xdfe4e6]);
    for (let i = 0; i < 11; i++) { const y = 0.1 + i * 0.097 + 0.03 * Math.sin(i * 7 + n * 3), a = Math.sin(i * 12.3 + n) * 0.9, rr = r * (1 - 0.18 * y); l.push([ball(rr * 0.5, 0, 0, rr * 0.93, 1.2 + 0.5 * Math.sin(i * 5 + n), 0.2, 0.3).rotateY(a).translate(x - lean * y, y, z), 0x4a4448]); }
  }
  // drifts of snow, and dry stems standing in them
  for (const [x, y, z, rx, ry] of [[0.55, -0.05, -0.28, 0.4, 0.17], [1.15, -0.04, -0.24, 0.5, 0.2], [0.85, -0.06, -0.06, 0.72, 0.13], [1.42, -0.03, 0.04, 0.34, 0.12]]) l.push([new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(rx, ry, 0.18).translate(x, y, z), 0xe4eefc]);
  for (let i = 0; i < 16; i++) { const x = 0.35 + (i * 0.618 % 1) * 1.05, z = -0.2 + 0.2 * (i * 0.37 % 1), h = 0.09 + 0.08 * (i * 0.77 % 1), a = Math.sin(i * 9) * 0.04;
    l.push([tube([[x, 0, z], [x + a * 0.4, h * 0.6, z], [x + a, h, z]], 0.0025, 8), 0x8a6a48], [ball(0.007, x + a, h, z, 0.8, 1.5, 0.8), 0x8a6a48]); }
  g.add(still(u, l, 'wood', { glow: 0.22 }));
  return g;
}

// a soft disc of light (normal blending, so it also shows on a pale sky)
export function disc(u, color, r, op, edge = 0.55) {
  const U = { c: { value: C(color) }, k: { value: op } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r * u, 2 * r * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 c; uniform float k; varying vec2 q; void main(){ gl_FragColor = vec4(c, k * (1. - smoothstep(${edge.toFixed(2)}, 1., length(q))));\n#include <colorspace_fragment>\n}` }));
  m.name = 'bokeh'; m.userData.flies = true; m.set = (k) => { U.k.value = k; m.visible = k > 0.004; };
  return m;
}

// knit ribs on a sleeve of realHand (its axis runs along y)
export function knit(mesh, ribs, rows) {
  mesh.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKnit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKnit = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKnit; float kt = 1.;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float a = atan(vKnit.z, vKnit.x) * ${ribs.toFixed(1)}; float f = abs(fract(a / 6.2832) - .5); float st = sin((vKnit.y * ${rows.toFixed(1)} + f * 2.2) * 6.2832); kt = .62 + .55 * smoothstep(.02, .2, .5 - f) + .14 * st; } diffuseColor.rgb *= kt;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= kt;');
  };
  mesh.material.customProgramCacheKey = () => `knit-${ribs}-${rows}`; mesh.material.needsUpdate = true;
}
