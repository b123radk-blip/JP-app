// Props of 最も (q-smallest-doll): painted nesting dolls, a walnut table top, a brass lamp, a magnifying glass on a stand.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

// the turned shape, height 1: [radius, height]; it parts at CUT
const PROFILE = [[0.0, 0], [0.215, 0.002], [0.245, 0.025], [0.278, 0.13], [0.292, 0.27], [0.278, 0.40], [0.262, 0.46], [0.232, 0.545], [0.19, 0.625], [0.176, 0.66], [0.19, 0.70], [0.21, 0.77], [0.205, 0.85], [0.17, 0.925], [0.11, 0.975], [0.05, 0.996], [0.0, 1]];
export const CUT = 0.43;
const radius = (y) => { let i = 1; while (i < PROFILE.length - 1 && PROFILE[i][1] < y) i++; const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; return r0 + (r1 - r0) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0 || 1))); };

// the painting, wrapped round: across = round the doll (the middle is the front), up = height
function paint() {
  if (typeof document === 'undefined') return null;
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const Y = (y) => (1 - y) * S, px = (y) => S / (2 * Math.PI * radius(y));                // pixels for one unit across at height y
  const band = (y0, y1, col) => { x.fillStyle = col; x.fillRect(0, Y(y1), S, (y1 - y0) * S); };
  const oval = (dx, y, rx, ry, col, turn = 0) => { const k = px(y); x.fillStyle = col; x.save(); x.translate(S / 2 + dx * k, Y(y)); x.scale(k / S, 1); x.rotate(turn); x.beginPath(); x.ellipse(0, 0, rx * S, ry * S, 0, 0, 7); x.fill(); x.restore(); };
  const flower = (dx, y, r, petal, heart) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; oval(dx + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.5, petal); } oval(dx, y, r * 0.42, r * 0.42, heart); };
  band(0, 1, '#b3161c');
  for (const [a, b] of [[0.04, 0.07], [0.405, 0.425], [0.435, 0.455], [0.615, 0.64]]) band(a, b, '#e8b33a');
  for (let i = 0; i < 48; i++) { x.fillStyle = '#b3161c'; x.beginPath(); x.arc(i / 48 * S + 10, Y(0.055), 7, 0, 7); x.fill(); }
  // apron with flowers and leaves
  oval(0, 0.245, 0.195, 0.165, '#e8b33a'); oval(0, 0.245, 0.178, 0.149, '#fbf0d4');
  for (const [dx, y, a] of [[-0.1, 0.28, 0.7], [0.1, 0.28, -0.7], [-0.09, 0.17, -0.5], [0.09, 0.17, 0.5], [0, 0.35, 1.57], [0, 0.13, 1.57]]) oval(dx, y, 0.042, 0.017, '#3d7a3a', a);
  flower(0, 0.245, 0.074, '#d22a30', '#f2bd3c'); flower(-0.115, 0.215, 0.036, '#e05a7a', '#fbe08a'); flower(0.115, 0.215, 0.036, '#e05a7a', '#fbe08a'); flower(-0.085, 0.33, 0.028, '#3c6fb4', '#fbe08a'); flower(0.085, 0.33, 0.028, '#3c6fb4', '#fbe08a');
  for (const s of [-1, 1]) for (const d of [0.34, 0.52]) flower(s * d, 0.24 + (d > 0.4 ? 0.06 : -0.06), 0.06, '#f2bd3c', '#fbf0d4');
  flower(0.8, 0.25, 0.09, '#f2bd3c', '#fbf0d4'); flower(-0.8, 0.25, 0.09, '#f2bd3c', '#fbf0d4');
  // head: gold-edged opening of the kerchief, the face, hair parted in the middle
  oval(0, 0.795, 0.158, 0.138, '#e8b33a'); oval(0, 0.795, 0.144, 0.125, '#ffe3c4');
  oval(-0.062, 0.877, 0.1, 0.038, '#6b3518', 0.42); oval(0.062, 0.877, 0.1, 0.038, '#6b3518', -0.42);
  for (const s of [-1, 1]) {
    oval(s * 0.056, 0.805, 0.026, 0.02, '#ffffff'); oval(s * 0.055, 0.803, 0.017, 0.019, '#2a1a14'); oval(s * 0.055 + 0.006, 0.81, 0.005, 0.005, '#ffffff');
    oval(s * 0.056, 0.828, 0.032, 0.005, '#4a2412', s * -0.12); oval(s * 0.058, 0.846, 0.034, 0.004, '#6b3518', s * -0.1); oval(s * 0.095, 0.762, 0.026, 0.02, '#f2938a');
  }
  oval(0, 0.772, 0.008, 0.006, '#d9a080'); oval(0, 0.735, 0.025, 0.01, '#c0242c'); oval(0, 0.744, 0.012, 0.006, '#c0242c');
  flower(-0.11, 0.935, 0.03, '#fbf0d4', '#f2bd3c'); flower(0.11, 0.935, 0.03, '#fbf0d4', '#f2bd3c'); flower(0, 0.955, 0.03, '#f2bd3c', '#fbf0d4');
  oval(-0.022, 0.655, 0.03, 0.018, '#e8b33a', 0.5); oval(0.022, 0.655, 0.03, 0.018, '#e8b33a', -0.5);
  x.fillStyle = '#d9b07a'; x.fillRect(0, S - 14, 40, 14);                                // bare wood, for the rims
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

let tex;
function half(y0, y1, lip) {
  const rows = 26, pts = [], ys = [];
  for (let i = 0; i <= rows; i++) { const y = y0 + (y1 - y0) * i / rows; ys.push(y); pts.push(new THREE.Vector2(Math.max(1e-4, y >= 1 ? 0 : y <= 0 ? 0.2 : radius(y)), y)); }
  if (y0 === 0) pts[0].x = 1e-4;
  const g = new THREE.LatheGeometry(pts, 48, Math.PI, Math.PI * 2), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, ys[i % (rows + 1)]);
  // the turned rim where the halves meet: bare wood
  const r = radius(CUT), rim = new THREE.RingGeometry(r * 0.8, r, 48).rotateX(lip > 0 ? -Math.PI / 2 : Math.PI / 2).translate(0, CUT, 0);
  const uw = rim.attributes.uv; for (let i = 0; i < uw.count; i++) uw.setXY(i, 0.015, 0.005);
  return merge2([g, rim]);
}
// like shape-kit's merge, but keeping the uv
function merge2(list) {
  const pos = [], nor = [], uv = [], idx = []; let n = 0;
  for (const g of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + n); n += g.attributes.position.count; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); out.setIndex(idx);
  return out;
}

let shared;
// a doll h tall (in u), its foot at its origin: base and top (its own group, so that it lifts off)
export function doll(u, h, i) {
  tex ??= paint();
  shared ??= { base: half(0, CUT, 1), top: half(CUT, 1, -1) };
  const m = new THREE.MeshPhysicalMaterial({ map: tex, color: 0xffffff, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.16, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide });
  const g = new THREE.Group(), top = new THREE.Group(); g.name = 'doll' + i; top.name = 'top' + i;
  const a = new THREE.Mesh(shared.base, m), b = new THREE.Mesh(shared.top, m); a.name = 'doll-base' + i; b.name = 'doll-top' + i;
  a.scale.setScalar(h * u); b.scale.setScalar(h * u); b.position.y = -CUT * h * u; top.position.y = CUT * h * u;
  top.add(b); g.add(a, top); g.userData.top = top;
  return g;
}

// the table top, its surface at y = 0, x centred
export function desk(u, w, d) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x5a321b, { along: 'x', gloss: 0.6, light: 0.16 }), 'walnut', rbox(w, 0.07, d, 0.022).translate(0, -0.035, 0)));
  g.add(solid(u, mat.wood(u, 0x32190d, { along: 'x', gloss: 0.4, light: 0.12 }), 'apron', rbox(w - 0.09, 0.06, d - 0.1, 0.012).translate(0, -0.095, 0)));
  return g;
}

// a brass lamp: foot, two arms, a shade whose mouth looks along its own -y
export function lamp(u, foot, elbow, head, aim) {
  const g = new THREE.Group(); g.name = 'lamp';
  const brass = mat.metal(0xa9772c);
  const rod = (a, b) => G.tube([a, b], 0.011);
  g.add(solid(u, brass, 'lamp-arm', G.lathe([[0.001, 0], [0.085, 0], [0.085, 0.015], [0.05, 0.028], [0.018, 0.045], [0.001, 0.047]], foot[0], foot[1], foot[2]),
    rod(foot, elbow), rod(elbow, head), G.sphere(0.022, ...elbow), G.sphere(0.022, ...head)));
  const shade = new THREE.Group(); shade.name = 'shade'; shade.position.set(head[0] * u, head[1] * u, head[2] * u);
  shade.add(solid(u, brass, 'lamp-shade', G.lathe([[0.112, -0.115], [0.108, -0.1], [0.09, -0.05], [0.05, -0.012], [0.02, 0.012], [0.001, 0.016]], 0, 0, 0, 0, 0, 0, 36), G.torus(0.111, 0.007).rotateX(Math.PI / 2).translate(0, -0.113, 0)));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); bulb.name = 'bulb'; bulb.position.y = -0.085 * u; shade.add(bulb);
  shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(aim[0] - head[0], aim[1] - head[1], aim[2] - head[2]).normalize());
  g.add(shade);
  return g;
}

// a magnifying glass of radius r on a stand: the group turns about its post (origin), the lens at `at` from there
export function magnifier(u, r, at) {
  const g = new THREE.Group(); g.name = 'magnifier';
  const brass = mat.metal(0xc0913c), [x, y, z] = at;
  g.add(solid(u, brass, 'stand', G.lathe([[0.001, 0], [0.07, 0], [0.068, 0.016], [0.02, 0.032], [0.001, 0.033]]), G.tube([[0, 0.02, 0], [0, y, 0]], 0.012), G.tube([[0, y, 0], [x + r, y, z]], 0.011), G.sphere(0.022, 0, y, 0),
    G.torus(r, 0.016).translate(x, y, z), G.torus(r - 0.016, 0.006).translate(x, y, z + 0.006)));
  const pane = new THREE.Mesh(new THREE.CircleGeometry(r * u, 48), new THREE.MeshBasicMaterial({ color: 0xf6e3bd, transparent: true, opacity: 0.93 }));
  pane.name = 'pane'; pane.position.set(x * u, y * u, (z - 0.012) * u); g.add(pane);
  return g;
}
