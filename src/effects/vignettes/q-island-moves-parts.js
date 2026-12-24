// Props for q-island-moves: the sea (a shader that draws the bow foam and the wake), the island, palm, deck chair,
// table and lemonade, straw hat, rod, buoy, lighthouse and the whale's eye. Unit space (u = 1); still() scales.
import * as THREE from 'three';
import { still, ball, ring, lathe, pillow, tube, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const SEA = { x0: 0.13, x1: 1.66, z0: -0.46, z1: 0.36, y0: 0.0, tilt: 0.3 };
export const seaY = (z) => SEA.y0 + (SEA.z1 - z) * SEA.tilt;
const cyl = (r0, r1, h, x, y, z, seg = 20) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const bar = (a, b, r, seg = 10) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
};

export function sea(u) {
  const g = new THREE.PlaneGeometry(SEA.x1 - SEA.x0, SEA.z1 - SEA.z0, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (SEA.x0 + SEA.x1) / 2, z = (SEA.z0 + SEA.z1) / 2 - p.getY(i);
    p.setXYZ(i, x * u, seaY(z) * u, z * u);
  }
  const uni = { uU: { value: u }, uI: { value: 0.6 }, uStart: { value: 0.6 }, uMove: { value: 0 }, uPh: { value: 0 }, uFade: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'uniform float uU; varying vec2 p; void main(){ p = position.xz / uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uI, uStart, uMove, uPh, uFade; varying vec2 p;
      float wav(float x, float z, float k){ return sin(x*21.0 + sin(z*33.0)*1.6 + uPh*6.2832*k); }
      void main(){
        float far = smoothstep(0.34, -0.46, p.y);
        vec3 c = mix(vec3(0.004,0.22,0.25), vec3(0.05,0.50,0.50), smoothstep(0.0,0.6,far));
        c = mix(c, vec3(0.36,0.72,0.74), smoothstep(0.65,1.0,far));
        float r = wav(p.x, p.y, 2.0) * sin(p.y*70.0 + p.x*6.0 - uPh*6.2832*3.0);
        c += vec3(0.10,0.22,0.20) * smoothstep(0.6, 1.0, r) * 0.7;
        vec2 q = (p - vec2(uI, 0.0)) / vec2(0.29, 0.20); float d = length(q), ang = atan(q.y, q.x);
        c = mix(c, vec3(0.003,0.13,0.14), smoothstep(1.35, 1.0, d) * 0.55);
        float lap = smoothstep(0.09, 0.02, abs(d - 1.05 - 0.02*sin(ang*9.0 + uPh*31.4)));
        float front = smoothstep(-0.35, 0.7, q.x / max(d, 0.01));
        float bow = smoothstep(0.11, 0.03, abs(d - 1.2)) * front + 0.6*smoothstep(0.07, 0.02, abs(d - 1.46 - 0.03*sin(ang*7.0 - uPh*50.0))) * front;
        float back = uI - p.x - 0.18, len = uI - uStart + 0.14;
        float inW = smoothstep(0.0, 0.08, back) * smoothstep(len + 0.16, len - 0.12, back) * uFade;
        float half_ = 0.11 + back * 0.22, az = abs(p.y - 0.01);
        float n = sin(p.x*55.0 + uPh*6.2832*9.0) * sin(p.y*90.0 + p.x*23.0);
        float lines = smoothstep(0.035, 0.006, abs(az - half_ + 0.008*n)) + 0.55*smoothstep(0.02, 0.004, abs(az - half_*0.45 + 0.01*n));
        float churn = smoothstep(half_, 0.0, az) * smoothstep(0.35, 0.95, n) * 0.6;
        float foam = clamp(lap*0.55 + bow*uMove + (lines + churn) * inW * smoothstep(0.0, 0.25, uMove + back*0.0), 0.0, 1.0);
        c = mix(c, vec3(0.88,0.97,0.95), foam);
        float a = smoothstep(0.13, 0.27, p.x) * smoothstep(1.66, 1.42, p.x);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'sea'; mesh.frustumCulled = false; mesh.renderOrder = -1; mesh.userData.uni = uni;
  return mesh;
}

// the island: a sand rim and a grass dome, tufts and white flowers; origin at the water line, radius 0.27
export function island(u) {
  const list = [
    [lathe([[0.285, -0.035], [0.275, 0.004], [0.255, 0.022], [0.225, 0.034], [0, 0.036]]).scale(1, 1, 0.68), 0xf0d69a],
    [lathe([[0.232, 0.026], [0.226, 0.042], [0.19, 0.058], [0.11, 0.07], [0, 0.074]]).scale(1, 1, 0.66), 0x58ad3a],
  ];
  for (let i = 0; i < 110; i++) {
    const a = i * 2.399, r = Math.sqrt((i * 0.7549) % 1) * 0.215, x = r * Math.cos(a), z = r * Math.sin(a) * 0.66, y = 0.072 - (r / 0.23) ** 2 * 0.03;
    const h = 0.018 + ((i * 0.5698) % 1) * 0.022, lean = (((i * 0.3819) % 1) - 0.5) * 0.02;
    list.push([bar([x, y - 0.006, z], [x + lean, y + h, z], 0.0028, 4), i % 3 ? 0x6fc043 : 0x3f8f2c]);
  }
  for (const [x, z] of [[-0.18, 0.09], [-0.12, 0.12], [0.06, 0.125], [0.17, 0.08], [0.13, 0.11], [-0.215, 0.03]]) {
    const y = 0.078;
    for (let k = 0; k < 5; k++) list.push([ball(0.009, x + 0.011 * Math.cos(k * 1.2566), y + 0.011 * Math.sin(k * 1.2566), z, 1, 1, 0.45, 8), 0xffffff]);
    list.push([ball(0.0065, x, y, z + 0.006, 1, 1, 0.8, 8), 0xffc62e]);
  }
  return still(u, list, 'island', { glow: 0.22 });
}

// palm: a ringed curved trunk and drooping fronds with leaflets; origin at its foot
export function palm(u) {
  const list = [], at = (t) => [0.075 * t * t, 0.56 * t, -0.01 * t];
  for (let i = 0; i < 17; i++) {
    const a = at(i / 17), b = at((i + 1) / 17), g = bar(a, b, 0.02 - i * 0.0005, 12);
    list.push([g, i % 2 ? 0x9a6a3a : 0x855730], [ring(0.0195 - i * 0.0005, 0.0045, ...b), 0x6e4626]);
  }
  const top = at(1);
  [[0.1, 0.24, 0.12], [3.0, 0.24, 0.1], [0.9, 0.2, 0.17], [2.3, 0.21, 0.17], [-0.9, 0.2, 0.1], [4.0, 0.2, 0.09], [1.7, 0.15, 0.2]].forEach(([a, len, rise], i) => {
    const c = Math.cos(a), s = Math.sin(a) * 0.6, spine = (t) => [top[0] + c * len * t, top[1] + rise * 1.1 * t - (rise + 0.09) * t * t * 1.15, top[2] + s * len * t];
    for (const side of [-1, 1]) list.push([sheet(20, 2, (t, w) => {
      const q = spine(t), W = 0.056 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)) * (1 - 0.3 * t) * (1 - 0.4 * w * ((Math.floor(t * 20) % 2)));
      return [q[0] - s * side * W * w + c * 0.03 * w, q[1] - W * w * 0.75, q[2] + c * side * W * w * 0.6];
    }), i % 2 ? 0x2f8f3a : 0x46a83c]);
    list.push([tube([0, 0.33, 0.66, 1].map(spine), 0.0045, 16), 0x8fbf4a]);
  });
  for (const [x, y, z] of [[-0.022, -0.025, 0.02], [0.022, -0.03, 0.02], [0, -0.035, 0.032]]) list.push([ball(0.025, top[0] + x, top[1] + y, top[2] + z), 0x7a4a22]);
  return still(u, list, 'palm', { glow: 0.22 });
}

// deck chair: two wooden side frames and a sagging striped canvas; the sitter's hips at z = 0, facing +z
export function deckChair(u) {
  const list = [], W = 0x9c6a38, path = [[0.335, -0.2], [0.17, -0.105], [0.062, -0.02], [0.062, 0.06], [0.085, 0.105]];
  for (const s of [-1, 1]) {
    const x = s * 0.088;
    list.push([bar([x, 0.0, 0.14], [x, 0.36, -0.215], 0.009), W], [bar([x, 0.0, -0.18], [x, 0.1, 0.12], 0.009), W], [bar([x, 0.0, -0.18], [x, 0.21, -0.12], 0.007), W]);
  }
  for (const [y, z] of [[path[0][0], path[0][1]], [path[4][0], path[4][1]], [0.02, 0.12]]) list.push([bar([-0.095, y, z], [0.095, y, z], 0.008), W]);
  const at = (t) => { const k = Math.min(3, Math.floor(t * 4)), f = t * 4 - k; return [path[k][0] + (path[k + 1][0] - path[k][0]) * f, path[k][1] + (path[k + 1][1] - path[k][1]) * f]; };
  for (let i = 0; i < 7; i++) list.push([sheet(2, 24, (a, t) => { const [y, z] = at(t); return [-0.082 + (i + a) * 0.02343, y, z]; }), i % 2 ? 0xfff4e0 : 0xe8663c]);
  return still(u, list, 'chair', { glow: 0.2 });
}

// round side table with a tall glass of lemonade: { table, drink } (the drink shakes on its own)
export function lemonade(u) {
  const table = still(u, [[cyl(0.062, 0.062, 0.012, 0, 0.15, 0, 32), 0xfff8ee], [ring(0.062, 0.006, 0, 0.15, 0), 0xd8c8b0], [cyl(0.008, 0.008, 0.145, 0, 0.075, 0), 0xd8c8b0], [cyl(0.03, 0.042, 0.012, 0, 0.006, 0), 0xd8c8b0]], 'table');
  const drink = still(u, [[cyl(0.028, 0.023, 0.07, 0, 0.037, 0, 24), 0xffd21f], [ring(0.0305, 0.0028, 0, 0.09, 0), 0xffffff], [ring(0.025, 0.004, 0, 0.004, 0), 0xf4fbff],
    [bar([0.002, 0.02, 0.004], [0.03, 0.135, 0.004], 0.0038), 0xe23b4a], [new THREE.TorusGeometry(0.02, 0.006, 8, 20, 3.6).translate(-0.028, 0.092, 0.006), 0xf7b500], [ball(0.018, -0.028, 0.092, 0.006, 1, 1, 0.25), 0xfff08a]], 'drink', { glow: 0.4 });
  const glass = new THREE.Mesh(cyl(0.031, 0.026, 0.092, 0, 0.047, 0, 28).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.22, roughness: 0.15, depthWrite: false }));
  drink.add(glass);
  return { table, drink };
}

// straw hat: brim in the xz plane, crown up
export function hat(u) {
  return still(u, [[lathe([[0.162, -0.004], [0.164, 0.004], [0.12, 0.01], [0.086, 0.014], [0.082, 0.07], [0.062, 0.094], [0, 0.1]]), 0xe8c26a], [ring(0.163, 0.006, 0, 0, 0), 0xc99c46],
    [cyl(0.085, 0.087, 0.022, 0, 0.026, 0, 32), 0x2b4a7a], [ring(0.115, 0.002, 0, 0.012, 0), 0xc99c46], [ring(0.14, 0.002, 0, 0.008, 0), 0xc99c46]], 'hat', { glow: 0.25 });
}

// a red buoy on its float, with a cage, a lamp and a chain going down into the water; origin at the water line
export function buoy(u) {
  const list = [[lathe([[0, -0.04], [0.05, -0.02], [0.058, 0.012], [0.052, 0.034], [0.03, 0.045], [0, 0.047]]), 0xd92d25], [ring(0.058, 0.007, 0, 0.012, 0), 0xfff4e8],
    [cyl(0.014, 0.036, 0.09, 0, 0.088, 0, 24), 0xd92d25], [cyl(0.026, 0.026, 0.008, 0, 0.134, 0), 0x8c1c18], [ball(0.018, 0, 0.158, 0), 0xffd45a], [cyl(0.002, 0.022, 0.018, 0, 0.19, 0), 0x8c1c18]];
  for (const s of [-1, 1]) list.push([bar([s * 0.022, 0.136, 0], [s * 0.012, 0.186, 0], 0.0028, 6), 0x8c1c18]);
  for (let i = 0; i < 6; i++) {
    const t = i / 5, l = new THREE.TorusGeometry(0.011, 0.0035, 8, 14).rotateY(i % 2 ? 1.25 : 0.1).rotateZ(0.75);
    list.push([l.translate(0.056 + 0.062 * t, 0.026 - 0.044 * t * t, 0.03), 0x454c55]);
  }
  return still(u, list, 'buoy', { glow: 0.3 });
}

// white lighthouse on a rock; origin at the water line
export function lighthouse(u) {
  const list = [];
  for (const [r, x, y, z, sx, sy] of [[0.075, 0, 0.01, 0, 1.5, 0.75], [0.055, -0.07, 0, 0.02, 1.2, 0.7], [0.05, 0.08, 0, 0.015, 1.3, 0.6], [0.045, 0.01, 0.05, 0.01, 1.2, 0.8]]) list.push([ball(r, x, y, z, sx, sy, 0.9, 16), 0x7d7268]);
  list.push([cyl(0.032, 0.05, 0.42, 0, 0.29, 0, 28), 0xfdfbf4], [cyl(0.052, 0.052, 0.014, 0, 0.505, 0, 28), 0x39424e], [ring(0.05, 0.004, 0, 0.535, 0), 0x39424e],
    [cyl(0.028, 0.028, 0.055, 0, 0.54, 0, 20), 0xffe38a], [lathe([[0.04, 0.566], [0.028, 0.59], [0, 0.604]]), 0x39424e], [ball(0.008, 0, 0.61, 0), 0x39424e]);
  for (let i = 0; i < 6; i++) { const a = i * 1.047; list.push([bar([0.029 * Math.sin(a), 0.512, 0.029 * Math.cos(a)], [0.029 * Math.sin(a), 0.568, 0.029 * Math.cos(a)], 0.0028, 6), 0x39424e]); }
  for (const y of [0.17, 0.3, 0.41]) list.push([ball(0.012, 0, y, 0.047 - (y - 0.08) * 0.043, 0.8, 1.3, 0.4, 10), 0x2c3a4c]);
  return still(u, list, 'lighthouse', { glow: 0.3 });
}

// the whale: a low smooth brow above the water with one big eye. { group, eye (scale y to open), lid }
export function whale(u) {
  const group = new THREE.Group(); group.name = 'whale';
  const skin = 0x3c5a78;
  group.add(still(u, [[new THREE.SphereGeometry(0.23, 56, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.52, 0.3), skin], [ring(0.262, 0.007, 0, 0.002, 0, 0.27), 0xe4f8f4]], 'whale-brow', { glow: 0.2, roughness: 0.35 }));
  const eye = new THREE.Group(); eye.name = 'eye'; eye.position.set(-0.03 * u, 0.055 * u, 0.078 * u); group.add(eye);
  eye.add(still(u, [[ball(0.05, 0, 0, 0, 1.25, 0.82, 0.35, 32), 0xf4f1e6], [ball(0.033, 0.004, -0.002, 0.012, 1, 1, 0.4, 32), 0x7a4a1c], [ball(0.022, 0.004, -0.002, 0.021, 1, 1, 0.4, 24), 0x0c0a10],
    [ball(0.008, -0.008, 0.012, 0.032), 0xffffff]], 'eyeball', { glow: 0.45, roughness: 0.3 }));
  const arc = (rise) => [-1, -0.5, 0, 0.5, 1].map((k) => [k * 0.067, rise * (1 - k * k), 0.005 - 0.012 * k * k]);
  const upper = still(u, [[tube(arc(0.047), 0.01, 32), 0x2c4560]], 'lid-up'), lower = still(u, [[tube(arc(-0.042), 0.007, 32), 0x2c4560]], 'lid-down');
  eye.add(upper, lower);
  return { group, eye, parts: eye.children[0], upper, lower, arc };
}

export function stripes(u, radius) {
  const list = [];
  for (const y of [0.075, 0.125, 0.175, 0.218]) list.push([ring(radius(y) + 0.0015, 0.0085, 0, y, 0, 0.84), 0x1f3f78]);
  return still(u, list, 'stripes', { glow: 0.3 });
}

// the bow wave: a curl of water and foam that runs along the island's leading edge
export function bowWave(u) {
  const list = [], at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a) * 0.68];
  const curl = (r, rad, high, colour) => {
    list.push([sheet(32, 8, (s, w) => {
      const a = -1.5 + s * 2.9, k = Math.sin(Math.PI * s) ** 0.7, q = w * Math.PI;
      return at(a, r + Math.cos(q) * rad * k, Math.sin(q) * high * k);
    }), colour]);
  };
  curl(0.31, 0.022, 0.04, 0x9fe4e0); curl(0.318, 0.012, 0.048, 0xf6ffff); curl(0.375, 0.012, 0.016, 0xdaf7f4);
  for (let i = 0; i < 14; i++) { const s = 0.15 + 0.7 * ((i * 0.7549) % 1), k = Math.sin(Math.PI * s); list.push([ball(0.006 + 0.006 * ((i * 0.5698) % 1), ...at(-1.5 + s * 2.9, 0.325, 0.048 * k)), 0xffffff]); }
  return still(u, list, 'bow', { glow: 0.45 });
}
