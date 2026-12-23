// Props for お酒: the white sake flask with blue rings, the small cups, the dish of beans, the worn counter, the back wall,
// the shelves of glass bottles and the red paper lantern. All lengths in u.
import * as THREE from 'three';
import { still, ball, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid, glow } from './scene-kit.js';

const china = () => { const m = mat.china(0xf7f5ee); m.emissive.set(0x77736a); return m; };
const blue = () => { const m = mat.china(0x1f4fa8); m.emissive.set(0x0a1c44); return m; };
const band = (r, y, h) => new THREE.CylinderGeometry(r, r, h, 40, 1, true).translate(0, y, 0);

export const BIG = 1.15;
export const FLASK = { grip: 0.09 * BIG, mouth: 0.26 * BIG };
// A tokkuri: round belly, narrow neck, a small flared lip. Origin under its middle.
export function flask(u) {
  const g = new THREE.Group(); g.name = 'flask';
  const P = [[0, 0], [0.052, 0.001], [0.066, 0.014], [0.077, 0.052], [0.078, 0.084], [0.069, 0.122], [0.048, 0.156], [0.030, 0.182], [0.0245, 0.208], [0.026, 0.232], [0.038, 0.256], [0.036, 0.263], [0.027, 0.261], [0.021, 0.248]];
  g.add(solid(u, china(), 'flaskBody', lathe(P)));
  g.scale.setScalar(BIG);
  g.add(solid(u, blue(), 'flaskRings', band(0.0792, 0.078, 0.020), band(0.0786, 0.105, 0.006), band(0.0785, 0.052, 0.005), G.torus(0.0355, 0.0045, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.260, 0)));
  return g;
}

export const CUP_H = 0.062 * BIG;
export function cup(u) {
  const g = new THREE.Group(); g.name = 'cup'; g.scale.setScalar(BIG);
  g.add(solid(u, china(), 'cupBody', lathe([[0, 0], [0.027, 0], [0.028, 0.008], [0.038, 0.020], [0.045, 0.044], [0.047, 0.062], [0.043, 0.063], [0.040, 0.046], [0.032, 0.028], [0, 0.026]])));
  g.add(solid(u, blue(), 'cupRing', band(0.0472, 0.048, 0.011), band(0.0405, 0.0245, 0.004)));
  const sake = new THREE.Mesh(new THREE.CircleGeometry(0.0405 * u, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdfe9e4 }));
  sake.name = 'sake'; g.add(sake); g.userData.sake = sake;
  return g;
}

export function beans(u) {
  const P = [[lathe([[0, 0], [0.050, 0], [0.072, 0.016], [0.082, 0.030], [0.074, 0.030], [0.062, 0.016], [0, 0.012]]), 0x3c4a63]];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = i < 6 ? 0.038 : 0.014, y = i < 6 ? 0.025 : 0.042;
    const pod = new THREE.CapsuleGeometry(0.0105, 0.038, 4, 10).rotateZ(Math.PI / 2).rotateY(a + 1.2).translate(Math.cos(a) * r, y, Math.sin(a) * r * 0.8);
    P.push([pod, i % 3 ? 0x7fae3e : 0x97c455]);
  }
  return still(u, P, 'beans', { glow: 0.2 });
}

// The counter: a worn board (its grain along x) and the panelled front under it.
export function counter(u) {
  const top = solid(u, mat.wood(u, 0xa8703e, { along: 'x' }), 'counterTop', rbox(1.34, 0.046, 0.29, 0.014));
  const slats = []; for (let i = 0; i < 11; i++) slats.push(rbox(0.112, 0.31, 0.03, 0.008).translate(-0.60 + i * 0.12, 0, 0));
  const front = solid(u, mat.wood(u, 0x4a2a18, { along: 'y' }), 'counterFront', ...slats);
  return { top, front };
}

// Dark plank wall, warm round the middle and fading out at its edges.
export function wall(u, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv;
      float hash(float n) { return fract(sin(n * 91.7) * 4375.5); }
      void main() { vec2 p = vUv; float k = floor(p.x * 13.0), fx = fract(p.x * 13.0);
        vec3 c = vec3(0.17, 0.095, 0.065) * (0.8 + 0.35 * hash(k)) * (0.93 + 0.07 * sin(p.y * 90.0 + sin(p.x * 160.0) * 2.0 + k * 7.0));
        c *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.07, fx));
        c += vec3(0.20, 0.09, 0.02) * exp(-dot((p - vec2(0.55, 0.45)) * vec2(2.2, 2.6), (p - vec2(0.55, 0.45)) * vec2(2.2, 2.6)));
        float a = smoothstep(0.0, 0.12, p.x) * smoothstep(1.0, 0.88, p.x) * smoothstep(1.0, 0.80, p.y);
        gl_FragColor = vec4(c, a); }` }));
  m.name = 'wall'; m.renderOrder = -3; return m;
}

// Two shelves of bottles: round-shouldered, in brown, green and blue glass, some with a blank paper label.
export function shelves(u, x0, x1, ys) {
  const g = new THREE.Group(); g.name = 'shelves';
  const glassMat = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e, roughness: 0.12, metalness: 0.2 });
  const sets = [[], [], []], labels = [], boards = [];
  const shape = lathe([[0, 0], [0.034, 0], [0.037, 0.008], [0.037, 0.100], [0.030, 0.122], [0.014, 0.142], [0.012, 0.172], [0.016, 0.175], [0.015, 0.186], [0, 0.187]], 1, 20);
  ys.forEach((y, row) => {
    boards.push(rbox(x1 - x0, 0.024, 0.09, 0.008).translate((x0 + x1) / 2, y - 0.012, 0));
    const n = Math.floor((x1 - x0) / 0.098);
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.055 + i * 0.098 + (row ? 0.02 : 0), k = (i * 2 + row) % 3, s = 0.82 + 0.22 * ((i * 7 + row * 3) % 5) / 4;
      sets[k].push(shape.clone().scale(1, s, 1).translate(x, y, 0));
      if ((i + row) % 2) labels.push(new THREE.CylinderGeometry(0.0378, 0.0378, 0.040 * s, 20, 1, true, -1, 2).translate(x, y + 0.052 * s, 0));
    }
  });
  g.add(solid(u, glassMat(0x8a4514, 0x341500), 'brown', ...sets[0]), solid(u, glassMat(0x1f7a46, 0x062a14), 'green', ...sets[1]),
    solid(u, glassMat(0x2a62b8, 0x08204a), 'blue', ...sets[2]), solid(u, new THREE.MeshStandardMaterial({ color: 0xcdbb98, roughness: 0.9 }), 'labels', ...labels),
    solid(u, mat.wood(u, 0x5a3820, { along: 'x' }), 'boards', ...boards));
  return g;
}

// A red paper lantern on its cord; the origin is where it hangs from.
export function lantern(u) {
  const g = new THREE.Group(); g.name = 'lantern';
  const prof = []; for (let i = 0; i <= 16; i++) { const a = -1.15 + 2.3 * i / 16; prof.push([0.098 * Math.cos(a) * (1 + (i % 2 ? 0.015 : -0.015)), -0.20 + 0.118 * Math.sin(a)]); }
  const paper = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 36);
  const m = new THREE.Mesh(paper.scale(u, u, u), new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN, vP; void main() { vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vN, vP; uniform float uU;
      void main() { float y = vP.y / uU + 0.20; float f = abs(normalize(vN).z);
        vec3 c = mix(vec3(0.45, 0.03, 0.02), vec3(0.95, 0.24, 0.08), f * f) + vec3(0.10, 0.12, 0.02) * exp(-y * y * 500.0) * f;
        c *= 0.88 + 0.12 * smoothstep(-0.4, 0.4, sin(y * 330.0));
        gl_FragColor = vec4(c, 1.0); }`, uniforms: { uU: { value: u } } }));
  m.name = 'paper'; g.add(m);
  g.add(still(u, [[G.cyl(0.048, 0.048, 0.028, 0, -0.09, 0), 0x1a1210], [G.cyl(0.048, 0.042, 0.028, 0, -0.31, 0), 0x1a1210], [G.cyl(0.004, 0.004, 0.10, 0, -0.035, 0), 0x2a1c14], [ball(0.012, 0, -0.335, 0), 0xc89a40]], 'caps'));
  const halo = glow(u, { color: 0xff7030, w: 0.55, h: 0.55 }); halo.position.set(0, -0.2 * u, -0.06 * u); g.add(halo); g.userData.halo = halo;
  return g;
}
