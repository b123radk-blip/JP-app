// いつ: the country railway stop. A fake-depth field leaning up to a horizon, one track running to it, a painted sky
// panel with sun, moon and stars, the platform's bench, lamp and suitcase, flowers, snail, bird and nest.
import * as THREE from 'three';
import { still, ball, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const BACK = -0.34, FRONT = 0.2, HORIZON = 0.4;
// t 0 at the front edge .. 1 at the horizon
export const groundAt = (x, t) => [x, HORIZON * t, FRONT + (BACK - FRONT) * t];
export const trackX = (t) => 0.42 + 0.1 * t;
export const trackW = (t) => 0.115 * (1 - t) + 0.008;

function strip(u, nu, nv, fn) {   // a grid of [x, y, z, colour]
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const [x, y, z, hex] = fn(i / nu, j / nv); pos.push(x * u, y * u, z * u); c.set(hex); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}
const flat = (roughness = 0.9) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness, emissive: 0x000000, side: THREE.DoubleSide });

export function land(u) {
  const g = new THREE.Group(); g.name = 'land';
  const left = (t) => 0.2 + 0.14 * t;
  const field = new THREE.Mesh(strip(u, 150, 50, (s, t) => {
    const x = left(t) + (1.44 - left(t)) * s, fan = (x - trackX(1)) / (1.06 - t), stripe = Math.sin(fan * 26) > 0.2;
    const c = new THREE.Color(stripe ? 0xd9a21f : 0xf0c23c).lerp(new THREE.Color(0xe9cf82), t * 0.55);
    const [, y, z] = groundAt(x, t);
    return [x, y + 0.004 * Math.sin(x * 60) * (1 - t), z, c.getHex()];
  }), flat()); field.name = 'field'; g.add(field);
  const bed = new THREE.Mesh(strip(u, 4, 30, (s, t) => { const [x, y, z] = groundAt(trackX(t) + (s - 0.5) * 3.1 * trackW(t), t); return [x, y + 0.006, z + 0.006, 0x8a7460]; }), flat()); bed.name = 'ballast'; g.add(bed);
  const wood = [], iron = [];
  let t = 0.02;
  while (t < 0.97) {
    const w = trackW(t), [x, y, z] = groundAt(trackX(t), t);
    wood.push(rbox(w * 2.7, Math.max(0.005, w * 0.17), Math.max(0.006, w * 0.3), 0.002).rotateX(0.62).translate(x, y + 0.008, z + 0.014));
    t += w * 0.55 + 0.006;
  }
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 8 }, (_, i) => { const k = i / 7, [x, y, z] = groundAt(trackX(k) + s * trackW(k), k); return new THREE.Vector3(x, y + 0.018 - 0.008 * k, z + 0.022); });
    const rail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 1, 8), p = rail.attributes.position, curve = new THREE.CatmullRomCurve3(pts), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 9) / 40, r = 0.0105 * (1 - k) + 0.0022; curve.getPointAt(k, c); p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r); }
    iron.push(rail);
  }
  g.add(solid(u, mat.wood(u, 0x5a3a28, { along: 'x' }), 'sleepers', ...wood));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: 0.3, metalness: 0.55 }), 'rails', ...iron));
  const far = [];
  const hill = (cx, rx, ry, c, dz) => far.push([G.sphere(1, 0, 0, 0).scale(rx, ry, 0.012).translate(cx, HORIZON - 0.012, BACK + dz), c]);
  hill(0.7, 0.3, 0.075, 0x7d9a86, -0.012); hill(1.17, 0.25, 0.11, 0x6a8878, -0.02); hill(0.46, 0.13, 0.04, 0x8aa890, -0.006);
  for (let i = 0; i < 6; i++) {   // telegraph poles beside the line, smaller and smaller
    const k = 0.93 - i * 0.14 - (i > 2 ? 0 : 0.02), sc = 1 - 0.82 * k, [x, y, z] = groundAt(trackX(k) + trackW(k) * 1.9 + 0.012, k);
    far.push([new THREE.CylinderGeometry(0.007 * sc, 0.01 * sc, 0.46 * sc, 8).translate(x, y + 0.23 * sc, z), 0x4a3426], [rbox(0.09 * sc, 0.012 * sc, 0.012 * sc, 0.002).translate(x, y + 0.43 * sc, z), 0x4a3426]);
  }
  for (const [x, k, s] of [[0.93, 0.8, 1], [0.99, 0.83, 0.75], [1.35, 0.6, 1.5]]) {
    const [, y, z] = groundAt(x, k);
    far.push([ball(0.04 * s, x, y + 0.065 * s, z, 1, 1.15, 0.8), 0x4f7a3c], [ball(0.028 * s, x + 0.025 * s, y + 0.045 * s, z + 0.01), 0x5d8a42], [new THREE.CylinderGeometry(0.006, 0.008, 0.05 * s, 8).translate(x, y + 0.02 * s, z), 0x4a3426]);
  }
  g.add(still(u, far, 'far', { glow: 0.12 }));
  return g;
}

export function skyPanel(u) {
  const x0 = 0.33, x1 = 1.45, y0 = HORIZON - 0.01, y1 = 1.19;
  const uni = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, stars: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, low; uniform float stars; varying vec2 q;
      void main(){ vec3 c = mix(low, top, smoothstep(0.0, 0.85, q.y));
        vec2 g = q * vec2(26.0, 19.0), i = floor(g); float h = fract(sin(dot(i, vec2(12.9, 78.2))) * 43758.5);
        float s = step(0.86, h) * smoothstep(0.16, 0.03, length(fract(g) - 0.5 - 0.6 * (vec2(fract(h * 17.0), fract(h * 53.0)) - 0.5))) * smoothstep(0.15, 0.4, q.y);
        c += stars * s * vec3(0.95, 0.95, 0.85);
        vec2 d = vec2((q.x - 0.5) * 2.0, max(0.0, q.y - 0.45) / 0.55);
        float a = 1.0 - smoothstep(0.86, 1.0, max(abs(d.x), length(d)));
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * u, (y1 - y0) * u), m); mesh.name = 'sky-panel';
  return { mesh, uni, mid: [(x0 + x1) / 2, (y0 + y1) / 2, BACK - 0.05] };
}
export function sun(u) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.068 * u, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); m.name = 'sun'; return m;
}
export function moon(u) {
  const s = new THREE.Shape(); s.absarc(0, 0, 0.068, -1.9, 1.9, false); s.quadraticCurveTo(0.03, 0, Math.cos(-1.9) * 0.068, Math.sin(-1.9) * 0.068);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, curveSegments: 40 }).scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf4f2e4 })); m.name = 'moon'; return m;
}

export function platform(u) {   // top at y = 0, x from 0 to w, z centred
  const w = 0.82, d = 0.32, g = new THREE.Group(); g.name = 'platform';
  g.add(solid(u, mat.stone(u, 0xb9ad9c), 'platform-stone', rbox(w, 0.03, d, 0.008).translate(w / 2, -0.015, 0)));
  g.add(solid(u, mat.wood(u, 0x6e4630, { along: 'y' }), 'platform-posts', ...[0.04, 0.3, 0.56, 0.78].map((x) => rbox(0.035, 0.1, 0.035, 0.006).translate(x, -0.075, d / 2 - 0.035))));
  g.add(still(u, [[rbox(0.03, 0.006, d - 0.02, 0.002).translate(0.045, 0.002, 0), 0xf6e9c0], [rbox(w, 0.012, 0.012, 0.003).translate(w / 2, -0.02, d / 2), 0x8d8272]], 'platform-line'));
  return g;
}
export function bench(u) {   // seat top at y = 0.19, faces +z
  const wood = [];
  for (let i = 0; i < 3; i++) wood.push(rbox(0.3, 0.018, 0.036, 0.006).translate(0, 0.181, -0.04 + i * 0.042));
  for (let i = 0; i < 2; i++) wood.push(rbox(0.3, 0.04, 0.015, 0.005).translate(0, 0.25 + i * 0.056, -0.072));
  const g = new THREE.Group(); g.name = 'bench';
  g.add(solid(u, mat.wood(u, 0x3f7058, { along: 'x' }), 'bench-wood', ...wood));
  g.add(solid(u, mat.metal(0x2c2a30), 'bench-iron', ...[-0.13, 0.13].flatMap((x) => [rbox(0.016, 0.18, 0.016, 0.004).translate(x, 0.09, 0.05), rbox(0.016, 0.34, 0.016, 0.004).translate(x, 0.17, -0.076), rbox(0.016, 0.016, 0.13, 0.004).translate(x, 0.167, -0.012)])));
  return g;
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(solid(u, mat.metal(0x34363e), 'lamp-post', lathe([[0, 0], [0.03, 0], [0.026, 0.03], [0.011, 0.05], [0.009, 0.78], [0, 0.78]]),
    tube([[0, 0.75, 0], [-0.015, 0.815, 0], [-0.07, 0.82, 0], [-0.09, 0.795, 0]], 0.007), lathe([[0.052, 0], [0.04, 0.022], [0.014, 0.036], [0, 0.038]]).translate(-0.09, 0.76, 0)));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.027 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0x777766 })); bulb.name = 'lamp-bulb';
  bulb.position.set(-0.09 * u, 0.748 * u, 0); g.add(bulb);
  return { g, bulb };
}
export function suitcase(u) {   // stands on y = 0, top at 0.165
  return still(u, [[pillow(0.19, 0.14, 0.075, 0.22).translate(0, 0.07, 0), 0x2f7a72], [rbox(0.022, 0.143, 0.079, 0.006).translate(-0.05, 0.07, 0), 0x1f4f4a], [rbox(0.022, 0.143, 0.079, 0.006).translate(0.05, 0.07, 0), 0x1f4f4a],
    [tube([[-0.03, 0.14, 0], [-0.022, 0.165, 0], [0.022, 0.165, 0], [0.03, 0.14, 0]], 0.007), 0x3a2418], [ball(0.008, -0.05, 0.105, 0.04), 0xe0b450], [ball(0.008, 0.05, 0.105, 0.04), 0xe0b450]], 'suitcase');
}
export function bouquet(u, n = 5) {   // the hand's place at the origin; each flower is its own group so that it can hang
  const g = new THREE.Group(); g.name = 'bouquet';
  g.add(still(u, [[lathe([[0, -0.05], [0.014, -0.04], [0.04, 0.05], [0.036, 0.052], [0, 0.03]]), 0xf1e6cc], [lathe([[0.022, -0.008], [0.026, 0.008]]), 0xc4463e]], 'bouquet-paper'));
  const flowers = [[-0.055, 0.14, 0xe2364a], [0.0, 0.17, 0xffffff], [0.055, 0.138, 0xc46ad0], [-0.022, 0.122, 0xf6f0ff], [0.028, 0.118, 0xe86a8a]].slice(0, n).map(([x, y, c], i) => {
    const stem = new THREE.Group(); stem.name = `flower-${i}`; stem.position.set(0, 0.03 * u, (0.006 * (i % 2)) * u);
    const h = y - 0.03, list = [[tube([[0, 0, 0], [x * 0.5, h * 0.6, 0], [x, h, 0]], 0.0045), 0x3f7a34], [ball(0.012, x, h, 0.012), 0xffc83c], [ball(0.022, x * 0.6, h * 0.55, 0, 0.5, 1, 0.3), 0x4f8a3c]];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; list.push([ball(0.017, x + Math.cos(a) * 0.022, h + Math.sin(a) * 0.022, 0.006, 1, 1, 0.45), c]); }
    stem.add(still(u, list, `flower-head-${i}`, { glow: 0.3 })); g.add(stem); return { stem, x };
  });
  return { g, flowers };
}
export function snail(u) {   // crawls toward -x, foot at y = 0
  return still(u, [[tube([[0.06, 0.008, 0], [0.01, 0.012, 0], [-0.038, 0.014, 0], [-0.052, 0.038, 0]], 0.012), 0xe8c79a], [ball(0.018, -0.055, 0.04, 0), 0xe8c79a],
    [tube([[-0.06, 0.05, 0.008], [-0.072, 0.078, 0.012]], 0.0032), 0xe8c79a], [tube([[-0.052, 0.052, -0.008], [-0.052, 0.082, -0.012]], 0.0032), 0xe8c79a], [ball(0.006, -0.072, 0.08, 0.012), 0x2a1c14], [ball(0.006, -0.052, 0.084, -0.012), 0x2a1c14],
    [ball(0.038, 0.012, 0.05, 0, 1, 1, 0.66), 0x9a5a34], [new THREE.TorusGeometry(0.022, 0.0055, 8, 28).translate(0.012, 0.05, 0.026), 0xdca868], [new THREE.TorusGeometry(0.009, 0.005, 8, 20).translate(0.015, 0.05, 0.028), 0xdca868]], 'snail');
}
export function bird(u) {   // sits with its belly at y = 0, faces -x
  const g = new THREE.Group(); g.name = 'bird';
  g.add(still(u, [[ball(0.034, 0, 0.032, 0, 1.25, 1, 1), 0x3f6fb0], [ball(0.026, -0.008, 0.022, 0.012, 1.15, 0.85, 1), 0xf0d9b8], [ball(0.023, -0.04, 0.064, 0), 0x3f6fb0], [new THREE.ConeGeometry(0.008, 0.022, 10).rotateZ(Math.PI / 2).translate(-0.069, 0.062, 0), 0xf0a030],
    [ball(0.005, -0.052, 0.07, 0.019), 0x14100c], [ball(0.02, 0.05, 0.036, 0, 1.6, 0.35, 0.8), 0x2c5288]], 'bird-body'));
  const wings = still(u, [[ball(0.026, 0.008, 0, 0.034, 1.25, 0.65, 0.3), 0x2c5288], [ball(0.026, 0.008, 0, -0.034, 1.25, 0.65, 0.3), 0x2c5288]], 'bird-wings'); wings.position.y = 0.038 * u; g.add(wings);
  return { g, wings };
}
export function nest(u) {
  const list = [];
  for (let i = 0; i < 16; i++) {
    const r = 0.043 + 0.012 * Math.sin(i * 2.3);
    list.push([new THREE.TorusGeometry(r, 0.0042, 6, 24, 4.4).rotateZ(i * 1.9).rotateX(Math.PI / 2 + 0.16 * Math.sin(i * 4.1)).translate(0.008 * Math.sin(i), 0.006 + 0.0022 * i, 0.006 * Math.cos(i)), [0xe0b866, 0xf2d488, 0xb8904a][i % 3]]);
  }
  return still(u, list, 'nest');
}
