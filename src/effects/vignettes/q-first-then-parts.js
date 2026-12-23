// Shared by the four linking words (それから そうして でも しかし): span() and tilted ground; and the raccoon of それから.
import * as THREE from 'three';
import { still, ball, tube, V3 } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
// lays a mesh built from y = 0 to y = 1 between two points
export function span(m, a, b) { D.subVectors(b, a); const l = D.length(); m.position.copy(a); m.scale.set(1, Math.max(1e-4, l), 1); m.quaternion.setFromUnitVectors(UP, D.multiplyScalar(1 / (l || 1))); }

const FUR = 0x8b8a90, DARK = 0x2b2728, PALE = 0xe4ded2, BELLY = 0xbdb6aa, PAW = 0x3a3234;

function paw(u, side) {
  const g = new THREE.Group(); g.name = 'paw' + side;
  const list = [[ball(0.034, 0, 0, 0, 1, 1.05, 0.7), PAW]];
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.017; list.push([tube([[x * 0.8, -0.015, 0.004], [x * 1.25, -0.045, 0.012], [x * 1.45, -0.064, 0.022]], 0.0085, 8), PAW], [ball(0.0092, x * 1.45, -0.064, 0.022), 0x55474a]); }
  list.push([tube([[-side * 0.022, 0.004, 0.006], [-side * 0.042, -0.016, 0.016], [-side * 0.046, -0.034, 0.022]], 0.0095, 8), PAW]);
  g.add(still(u, list, 'pawm' + side, { glow: 0.35 }));
  return g;
}

export function raccoon(u) {
  const group = new THREE.Group(); group.name = 'raccoon';
  const torso = new THREE.Group(); torso.name = 'torso'; group.add(torso);
  torso.add(still(u, [[ball(0.125, 0, 0.19, -0.005, 1, 1.22, 0.9, 40), FUR], [ball(0.095, 0, 0.175, 0.045, 0.95, 1.3, 0.78, 36), BELLY]], 'body', { glow: 0.28 }));
  // head: its group at the neck, the middle of the skull 0.11 up
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.31 * u, 0.01 * u); torso.add(head);
  const H = 0.11, face = [[ball(0.128, 0, H, 0, 1.14, 0.94, 0.94, 48), FUR]];
  for (const s of [-1, 1]) {
    face.push([ball(0.07, s * 0.092, H - 0.03, 0.035, 1.2, 0.8, 0.85), FUR], [ball(0.028, s * 0.158, H - 0.052, 0.035, 1.4, 0.55, 0.7), PALE]);
    face.push([ball(0.05, s * 0.058, H + 0.038, 0.089, 1.15, 0.58, 0.55).rotateZ(0), PALE]);              // pale brow
    face.push([ball(0.052, s * 0.063, H - 0.002, 0.092, 1.22, 0.78, 0.55), DARK]);                          // mask
    face.push([ball(0.034, s * 0.105, H - 0.024, 0.078, 1.2, 0.75, 0.6), DARK]);
    face.push([ball(0.05, s * 0.098, H + 0.112, -0.005, 0.95, 1.18, 0.5), FUR], [ball(0.033, s * 0.098, H + 0.108, 0.014, 0.9, 1.2, 0.45), PALE], [ball(0.022, s * 0.099, H + 0.104, 0.026, 0.9, 1.2, 0.35), DARK]);
  }
  face.push([ball(0.062, 0, H - 0.042, 0.1, 1.15, 0.76, 0.95), PALE], [ball(0.018, 0, H + 0.04, 0.116, 0.8, 2, 0.5), DARK],
    [ball(0.022, 0, H - 0.02, 0.162, 1.25, 0.9, 0.9), DARK], [ball(0.005, -0.007, H - 0.011, 0.18), 0x9a9298],
    [tube([[-0.026, H - 0.067, 0.149], [0, H - 0.074, 0.157], [0.026, H - 0.067, 0.149]], 0.0033, 10), DARK]);
  head.add(still(u, face, 'skull', { glow: 0.28 }));
  const eyes = new THREE.Group(); eyes.name = 'eyes'; eyes.position.set(0, (H + 0.004) * u, 0.122 * u); head.add(eyes);
  const el = [];
  for (const s of [-1, 1]) el.push([ball(0.021, s * 0.054, 0, 0, 1, 1.1, 0.7), 0x0d0a0b], [ball(0.0066, s * 0.054 - 0.006, 0.008, 0.015), 0xffffff]);
  eyes.add(still(u, el, 'eyeballs', { glow: 0.45, roughness: 0.25 }));
  // tail with rings
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0.05 * u, 0.09 * u, -0.08 * u); group.add(tail);
  const C = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.11, -0.015, -0.04), V3(0.2, 0.05, -0.05), V3(0.23, 0.16, -0.04), V3(0.21, 0.25, -0.03)]), tl = [];
  for (let i = 0; i <= 44; i++) { const f = i / 44, p = C.getPoint(f); tl.push([ball(0.036 + 0.026 * Math.sin(Math.PI * Math.min(1, f * 1.05)) * (1 - 0.25 * f), p.x, p.y, p.z, 1, 1, 1, 14), Math.floor(f * 8.9) % 2 ? DARK : FUR]); }
  tail.add(still(u, tl, 'tailm', { glow: 0.28 }));
  // limbs: stretched between joint and end
  const limb = (r0, r1, col, name) => { const w = new THREE.Group(); w.name = name + 'j'; const m = still(u, [[new THREE.CylinderGeometry(r1, r0, 1, 14, 1, true).translate(0, 0.5, 0), col]], name, { glow: 0.28 }); m.scale.y = 1 / u; w.add(m); group.add(w); return w; };
  const arms = [-1, 1].map((s) => ({ s, sh: V3(), end: V3(), up: limb(0.025, 0.035, FUR, 'arm' + s), paw: paw(u, s) }));
  for (const a of arms) group.add(a.paw);
  const legs = [-1, 1].map((s) => {
    const foot = new THREE.Group(); foot.name = 'foot' + s; group.add(foot);
    const fl = [[ball(0.038, 0, 0.022, 0.018, 0.95, 0.62, 1.45), PAW]];
    for (let i = 0; i < 4; i++) fl.push([ball(0.0125, (i - 1.5) * 0.018, 0.015, 0.072 - Math.abs(i - 1.5) * 0.006), PAW]);
    foot.add(still(u, fl, 'footm' + s, { glow: 0.35 }));
    return { s, foot, up: limb(0.028, 0.052, FUR, 'leg' + s), hip: V3(), ank: V3() };
  });
  // hands: [x, y, z] in u, in the raccoon's frame; crouch lowers and tips the body
  function pose({ crouch = 0, L, R, feet, headX = 0, headY = 0, headZ = 0, blink = 0, wag = 0, rot = [0, 0] }) {
    torso.position.set(0, -0.055 * u * crouch, 0); torso.rotation.x = 0.22 * crouch;
    head.rotation.set(headX - 0.2 * crouch, headY, headZ);
    eyes.scale.y = 1 - 0.9 * blink; tail.rotation.set(0, wag, wag * 0.3);
    torso.updateMatrix();
    for (const a of arms) {
      const h = a.s < 0 ? L : R;
      a.sh.set(a.s * 0.09 * u, 0.265 * u, 0.02 * u).applyMatrix4(torso.matrix); a.end.set(h[0] * u, h[1] * u, h[2] * u);
      span(a.up, a.end, a.sh); a.paw.position.copy(a.end); a.paw.rotation.set(rot[0], 0, rot[1] * a.s);
    }
    legs.forEach((l, i) => {
      const f = feet[i]; l.foot.position.set(f[0] * u, f[1] * u, f[2] * u); l.foot.rotation.y = l.s * 0.25;
      l.hip.set(l.s * 0.065 * u, (0.16 - 0.03 * crouch) * u, -0.01 * u); l.ank.set(f[0] * u, (f[1] + 0.025) * u, f[2] * u); span(l.up, l.ank, l.hip);
    });
  }
  return { group, head, torso, pose };
}

// a leaf-shaped napkin
export function leafNapkin(u) {
  const s = new THREE.Shape(); s.moveTo(0, -0.1); s.quadraticCurveTo(0.09, -0.045, 0.085, 0.015); s.quadraticCurveTo(0.05, 0.03, 0, 0.012); s.quadraticCurveTo(-0.05, 0.03, -0.085, 0.015); s.quadraticCurveTo(-0.09, -0.045, 0, -0.1);
  return still(u, [[G.slab(s, 0.006, 0.003), 0x6fae3c], [tube([[0, 0.012, 0.009], [0.004, -0.04, 0.012], [0, -0.092, 0.009]], 0.0035, 10), 0xb9d66a],
    ...[-1, 1].flatMap((k) => [0, 1].map((i) => [tube([[0.002, -0.015 - i * 0.03, 0.01], [k * 0.05, 0.004 - i * 0.035, 0.009]], 0.0022, 6), 0xb9d66a]))], 'napkin', { glow: 0.3 });
}

export function apple(u, bitten) {
  const geo = new THREE.SphereGeometry(0.07, 40, 30), P = geo.attributes.position, v = V3(), bite = V3(-0.062, 0.012, 0.042);
  const flesh = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const t = v.y / 0.07;
    v.x *= 1.06 - 0.07 * Math.max(0, -t); v.z *= 1.06 - 0.07 * Math.max(0, -t); v.y -= 0.016 * Math.pow(Math.max(0, t), 8) - 0.01 * Math.pow(Math.max(0, -t), 8);
    const d = v.distanceTo(bite); if (bitten && d < 0.048) { v.addScaledVector(v.clone().sub(bite).normalize(), 0.048 - d); flesh[i] = 1; }
    P.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = still(u, [[geo, 0xc81f1c], [tube([[0, 0.05, 0], [0.004, 0.078, 0], [0.016, 0.095, 0]], 0.0055, 8), 0x5a3a1c], [ball(0.024, 0.034, 0.082, 0, 1.3, 0.25, 0.7).rotateZ(0.0), 0x5ea032]], bitten ? 'apple-bitten' : 'apple', { glow: 0.3, roughness: 0.3 });
  if (bitten) {   // cream flesh where the bite is
    const c = m.geometry.attributes.color, col = new THREE.Color(0xf6e6b0);
    for (let i = 0; i < P.count && i < c.count; i++) if (flesh[i]) c.setXYZ(i, col.r, col.g, col.b);
  }
  return m;
}

// the tilted ground of these scenes: height (u) at depth z (u); a slab with rounded corners from x0 to x1
export const TILT = 0.28;
export const gy = (z) => 0.08 - z * TILT;
export function slabFlat(pts, thick = 0.012, bevel = 0.006) {
  const s = new THREE.Shape(); s.moveTo(...mid(pts[pts.length - 1], pts[0]));
  pts.forEach((p, i) => s.quadraticCurveTo(p[0], -p[1], ...mid(p, pts[(i + 1) % pts.length])));
  return G.slab(s, thick, bevel).rotateX(-Math.PI / 2).rotateX(TILT);
}
function mid(a, b) { return [(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2]; }
