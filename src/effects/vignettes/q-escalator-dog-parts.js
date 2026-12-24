// Props for q-escalator-dog: the escalator seen from the side, the store behind it and a small dachshund on a red lead.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox, mat } from './scene-kit.js';

export const Y0 = 0.09, Y1 = 0.65, XA = 0.48, XB = 1.1, SW = 0.17, RISE = ((Y1 - Y0) / (XB - XA)) * SW, LEFT = 0.15, RIGHT = 1.45;
// height of the tread line, with rounded knees
export const H = (x) => {
  const k = (Y1 - Y0) / (XB - XA), soft = 0.05;
  const ramp = (d) => (d < -soft ? 0 : d > soft ? d : ((d + soft) ** 2) / (4 * soft));
  return Y0 + k * (ramp(x - XA) - ramp(x - XB));
};
const xs = (a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const band = (a, b, lo, hi, z, depth) => {                        // a side panel between two lines that follow the slope
  const s = new THREE.Shape(), l = xs(a, b);
  l.forEach((x, i) => (i ? s.lineTo(x, hi(x)) : s.moveTo(x, hi(x))));
  [...l].reverse().forEach((x) => s.lineTo(x, lo(x)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, z - depth / 2);
};
const line = (a, b, dy, z) => xs(a, b, 40).map((x) => new THREE.Vector3(x, H(x) + dy, z));
const box = (w, h, d, x, y, z, r = 0.006) => (Math.min(w, h, d) < 0.012 ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, r, 2)).translate(x, y, z);
const metal = (g, m = 0.5, r = 0.32) => { g.material.metalness = m; g.material.roughness = r; return g; };
export const RAIL = 0.33;

export const railPath = (z) => {                                  // the handrail: along the top, round both ends and back under
  const pts = line(0.27, 1.33, RAIL, z), at = (x, dy) => new THREE.Vector3(x, H(x) + dy, z);
  return new THREE.CatmullRomCurve3([at(0.27, RAIL - 0.085), at(0.215, RAIL - 0.07), at(0.195, RAIL - 0.042), at(0.215, RAIL - 0.012), ...pts,
    at(1.385, RAIL - 0.012), at(1.405, RAIL - 0.042), at(1.385, RAIL - 0.07), at(1.33, RAIL - 0.085)], false, 'centripetal');
};

export function store(u) {
  const g = new THREE.Group(); g.name = 'store';
  const l = [[box(1.08, 1.04, 0.02, 0.91, 0.55, -0.4), 0xc3d3dd]];
  for (const x of [0.4, 0.66, 0.92, 1.18, 1.44]) l.push([box(0.008, 1.04, 0.008, x, 0.55, -0.388), 0x93a9b8]);
  l.push([box(1.08, 0.014, 0.008, 0.91, 0.8, -0.388), 0x93a9b8], [box(0.075, 1.04, 0.075, 1.41, 0.55, -0.34, 0.02), 0xe9eef2]);
  g.add(still(u, l, 'wall', { glow: 0.35 }));
  const f = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) f.push([box(0.146, 0.02, 0.186, 0.22 + i * 0.149, -0.01, -0.3 + j * 0.19, 0.004), (i + j) % 2 ? 0x8d9aa6 : 0xa9b4be]);
  const floor = still(u, f, 'floor', { roughness: 0.35 }); floor.position.y = 0.035 * u; floor.rotation.x = 0.1; g.add(floor);
  return g;
}

export function escalator(u) {
  const g = new THREE.Group(); g.name = 'escalator';
  const low = (x) => H(x) - RISE - 0.004;
  const under = (x) => Math.max(0.01, low(x) - 0.085);
  // the truss with its steel trims, near side and the far wall
  const body = [[band(0.16, 1.45, under, (x) => Math.max(0.025, low(x)), 0.118, 0.022), 0x8e9aa6], [band(0.16, 1.45, under, (x) => H(x) - 0.01, -0.13, 0.02), 0x46505c]];
  g.add(metal(still(u, body, 'truss')));
  const trim = [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(xs(0.16, 1.45, 40).map((x) => new THREE.Vector3(x, Math.max(0.025, low(x)), 0.132))), 90, 0.009, 8), 0xf2f6fa],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(xs(0.16, 1.45, 40).map((x) => new THREE.Vector3(x, under(x), 0.132))), 90, 0.007, 8), 0xd5dde4]];
  for (const z of [0.122, -0.122]) trim.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line(0.25, 1.35, RAIL - 0.022, z)), 80, 0.008, 8), 0xe8eef4]);
  trim.push([box(0.2, 0.014, 0.23, 0.25, Y0 - 0.001, 0, 0.004), 0xb8c2cc], [box(0.17, 0.014, 0.23, 1.37, Y1 - 0.001, 0, 0.004), 0xb8c2cc]);
  for (const [x, y, dir] of [[0.345, Y0, 1], [1.29, Y1, -1]]) {
    trim.push([box(0.024, 0.016, 0.23, x, y + 0.001, 0, 0.004), 0xf2c531]);
    for (let i = 0; i < 9; i++) trim.push([box(0.03, 0.006, 0.01, x + dir * 0.022, y + 0.002, -0.1 + i * 0.025), 0xf2c531]);
  }
  g.add(metal(still(u, trim, 'trims', { glow: 0.3 }), 0.45, 0.28));
  const glass = new THREE.Mesh(band(0.23, 1.37, (x) => Math.max(0.03, low(x) + 0.008), (x) => H(x) + RAIL - 0.025, 0.124, 0.004).scale(u, u, u), mat.glass(0xbfe6f5, 0.13));
  glass.name = 'glass'; glass.renderOrder = 3; g.add(glass);
  const far = new THREE.Mesh(band(0.23, 1.37, (x) => H(x) - 0.02, (x) => H(x) + RAIL - 0.025, -0.124, 0.004).scale(u, u, u), mat.glass(0x7fa8c0, 0.22));
  far.name = 'far-glass'; g.add(far);
  const rails = [0.125, -0.125].map((z) => [new THREE.TubeGeometry(railPath(z), 160, 0.019, 10), 0x17181c]);
  g.add(still(u, rails, 'handrail', { roughness: 0.4, glow: 0.12 }));
  return g;
}

export function step(u) {                                         // one step: tread top at y 0, middle of the tread at x 0
  const w = SW - 0.005, s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -0.03); s.quadraticCurveTo(-0.01, -0.05, -w / 2 + 0.035, -RISE); s.lineTo(-w / 2, -RISE); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.196, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 8 }).translate(0, -0.003, -0.098);
  const l = [[geo, 0xaab4be]];
  for (let i = 0; i < 9; i++) l.push([box(w - 0.02, 0.004, 0.007, 0.004, 0.001, -0.084 + i * 0.021), 0x3d454e]);
  for (let i = 0; i < 4; i++) l.push([box(0.007, 0.03 + (3 - i) * 0.026, 0.004, -w / 2 + 0.018 + i * 0.022, -0.018 - (3 - i) * 0.013, 0.102), 0x56606a]);
  l.push([box(w, 0.008, 0.004, 0, -0.008, 0.103), 0xe6edf3], [box(0.012, 0.006, 0.19, -w / 2 + 0.007, 0.002, 0), 0xf2c531]);
  return metal(still(u, l, 'step', { glow: 0.25 }), 0.45, 0.35);
}

const FUR = 0x9a4a1e, TAN = 0xc8793a, DARK = 0x3a1a0c, RED = 0xe0202a;
const cap = (r, len, x, y, rz = 0, sz = 1) => new THREE.CapsuleGeometry(r, len, 8, 20).rotateZ(rz).scale(1, 1, sz).translate(x, y, 0);
export function dachshund(u) {                                    // origin on the ground under its middle, faces +x
  const root = new THREE.Group(); root.name = 'dachshund';
  const torso = new THREE.Group(); torso.name = 'torso'; root.add(torso);
  const fur = (list, name) => still(u, list, name, { roughness: 0.55, glow: 0.28 });
  // torso: from the hips (origin) to the chest
  torso.add(fur([[cap(0.041, 0.11, 0.07, 0, Math.PI / 2, 0.95), FUR], [ball(0.047, 0.006, -0.002, 0), FUR], [ball(0.052, 0.128, -0.004, 0, 1.05, 1.05, 0.95), FUR], [ball(0.033, 0.152, -0.022, 0, 0.9, 1, 1), TAN]], 'dog-body'));
  const head = new THREE.Group(); head.name = 'dog-head'; torso.add(head);
  const h = [[cap(0.027, 0.05, 0.014, 0.034, -0.55), FUR], [ball(0.042, 0.035, 0.08, 0, 1.08, 0.98, 0.95), FUR],
    [lathe([[0.001, 0], [0.028, 0.004], [0.022, 0.04], [0.015, 0.072], [0.01, 0.082], [0.001, 0.084]], 1, 24).rotateZ(-Math.PI / 2).scale(1, 0.85, 1).translate(0.058, 0.072, 0), FUR],
    [ball(0.018, 0.092, 0.06, 0, 2.1, 0.7, 0.95), TAN], [ball(0.0125, 0.142, 0.077, 0, 0.9, 0.85, 1), 0x140a08],
    [new THREE.TorusGeometry(0.031, 0.0085, 10, 30).rotateX(Math.PI / 2).rotateZ(-0.55).translate(0.012, 0.032, 0), RED], [ball(0.009, 0.042, 0.018, 0.012), 0xf2c94c]];
  for (const s of [-1, 1]) h.push([ball(0.0072, 0.064, 0.092, s * 0.031), 0x120806], [ball(0.0022, 0.069, 0.095, s * 0.035), 0xffffff], [ball(0.008, 0.06, 0.105, s * 0.028, 1.2, 0.55, 0.8), TAN]);
  head.add(fur(h, 'dog-skull'));
  const ears = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(0.018 * u, 0.1 * u, s * 0.035 * u); head.add(e);
    e.add(fur([[ball(0.03, -0.004, -0.034, s * 0.008, 0.8, 1.45, 0.32), DARK]], 'dog-ear')); return e;
  });
  const tail = new THREE.Group(); tail.position.x = -0.035 * u; torso.add(tail);
  tail.add(fur([[tube([[0, 0.012, 0], [-0.035, 0.022, 0], [-0.062, 0.042, 0], [-0.076, 0.072, 0]], 0.0095, 20), FUR], [ball(0.0095, -0.076, 0.072, 0), FUR]], 'dog-tail'));
  const legs = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([end, s]) => {      // hip at the origin, 0.062 long
    const leg = new THREE.Group(); root.add(leg);
    leg.add(fur([[cap(0.016, 0.034, 0, -0.024), FUR], [ball(0.019, 0.009, -0.052, 0, 1.3, 0.62, 1), TAN]], 'dog-leg'));
    return { leg, end, s };
  });
  const lead = fur([[tube([[0, 0, 0], [0.035, -0.045, 0.035], [0.015, -0.095, 0.075], [-0.05, -0.1, 0.085], [-0.1, -0.1, 0.07]], 0.0055, 48), RED],
    [new THREE.TorusGeometry(0.022, 0.0055, 8, 24).rotateX(Math.PI / 2).translate(-0.122, -0.1, 0.07), RED]], 'lead'); root.add(lead);
  const P = new THREE.Vector3();
  // sit 0..1, phase/walk for the legs, tuck 0..1 while jumping
  root.userData.pose = ({ sit = 0, walk = 0, phase = 0, tuck = 0, wag = 0, t = 0 }) => {
    const pitch = 0.62 * sit, hy = 0.098 - 0.047 * sit, hx = -0.062;
    torso.position.set(hx * u, hy * u, 0); torso.rotation.z = pitch;
    head.position.set(0.14 * u, 0.012 * u, 0); head.rotation.z = -pitch * 0.92;
    for (const [i, e] of ears.entries()) e.rotation.set((i ? -1 : 1) * 0.12 * tuck, 0, -0.5 * tuck);
    tail.rotation.set(0, wag * 0.6 * Math.sin(t * Math.PI * 6), -0.35 * sit);
    for (const q of legs) {
      const f = Math.PI * 2 * phase + (q.end * q.s > 0 ? 0 : Math.PI), front = q.end > 0;
      P.set(front ? 0.125 : 0.005, -0.03, 0).applyAxisAngle(torso.up.set(0, 0, 1), pitch); P.x += hx; P.y += hy;
      q.leg.position.set(P.x * u, P.y * u, q.s * 0.032 * u);
      const up = front ? 0 : sit;                                   // hind legs fold forward along the ground
      q.leg.rotation.z = walk * 0.55 * Math.sin(f) + (front ? 1 : -1) * tuck * 0.8 + up * 1.42;
      q.leg.scale.y = front ? Math.max(0.7, P.y / 0.062 * (1 - 0.3 * tuck)) : Math.max(0.7, (P.y / 0.062) * (1 - up) + up);
      if (!front) q.leg.position.y = Math.max(0.018 * u, q.leg.position.y);
    }
    lead.position.set((hx + Math.cos(pitch) * 0.155) * u, (hy + Math.sin(pitch) * 0.155 + 0.018) * u, 0.012 * u);
    lead.scale.y = Math.max(0.6, (hy + Math.sin(pitch) * 0.155 + 0.018 - 0.006) / 0.1);
  };
  return root;
}
