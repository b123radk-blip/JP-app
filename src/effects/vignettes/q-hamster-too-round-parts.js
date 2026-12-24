// Props of 太る: the golden hamster (parts that grow), its round-doored house, the glass terrarium, wheel, straw, food.
import * as THREE from 'three';
import { still, ball, ring, tube, lathe, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

const GOLD = 0xe9a548, GOLD2 = 0xd98f36, CREAM = 0xfff6e6, PINK = 0xf29a9a, INK = 0x1a1210;
const S = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 28) => ball(r, x, y, z, sx, sy, sz, seg);
const g = (name, ...m) => { const o = new THREE.Group(); o.name = name; o.add(...m); return o; };

// pivot: the floor under the middle of the body; it faces +z
export function hamster(u) {
  const body = g('h-body', still(u, [
    [S(0.1, 0, 0, 0, 1, 1, 1, 40), GOLD], [S(0.088, 0, -0.012, 0.022, 0.92, 0.98, 0.96, 36), CREAM],
    [S(0.066, 0, 0.042, -0.033, 0.55, 0.9, 1.08), GOLD2], [S(0.018, 0, -0.01, -0.104, 1, 1, 1, 12), CREAM]], 'ham-body'));
  const head = g('h-head', still(u, [
    [S(0.078, 0, 0, 0, 1.05, 0.94, 0.95, 40), GOLD], [S(0.048, 0, 0.035, 0.034, 0.34, 1, 0.84, 24), CREAM],
    [S(0.031, -0.058, 0.063, -0.006, 1, 1.1, 0.5, 20), GOLD2], [S(0.031, 0.058, 0.063, -0.006, 1, 1.1, 0.5, 20), GOLD2],
    [S(0.019, -0.057, 0.061, 0.009, 1, 1.15, 0.4, 16), PINK], [S(0.019, 0.057, 0.061, 0.009, 1, 1.15, 0.4, 16), PINK],
    [S(0.0085, 0, -0.008, 0.096, 1.2, 0.85, 0.8, 12), PINK], [tube([[-0.017, -0.022, 0.09], [-0.008, -0.031, 0.092], [0, -0.021, 0.096], [0.008, -0.031, 0.092], [0.017, -0.022, 0.09]], 0.0026, 24), 0x8a4a34]], 'ham-head'));
  const eye = (s) => { const e = g(`h-eye${s}`, still(u, [[S(0.0135, 0, 0, 0, 1, 1.1, 0.7, 16), INK], [S(0.0042, 0.004, 0.005, 0.0085, 1, 1, 1, 8), 0xffffff]], `ham-eye${s}`)); e.position.set(s * 0.038 * u, 0.012 * u, 0.072 * u); head.add(e); return e; };
  const cheek = (s) => { const c = g(`h-cheek${s}`, still(u, [[S(0.036, 0, 0, 0, 1.15, 0.95, 0.9, 28), CREAM], [S(0.0028, s * 0.012, 0.002, 0.032, 1, 1, 1, 6), 0x9a6a44], [S(0.0028, s * 0.022, -0.01, 0.028, 1, 1, 1, 6), 0x9a6a44]], `ham-cheek${s}`)); head.add(c); return c; };
  const chin = g('h-chin', still(u, [[S(0.05, 0, 0, 0, 1.35, 0.46, 0.75, 28), CREAM], [tube([[-0.052, 0.016, 0.022], [0, 0.008, 0.039], [0.052, 0.016, 0.022]], 0.003, 16), 0xd8b58a]], 'ham-chin'));
  head.add(chin);
  const foot = (i) => { const f = g(`h-foot${i}`, still(u, [[S(0.022, 0, 0.012, 0, 1, 0.65, 1.35, 16), PINK], [S(0.007, -0.011, 0.008, 0.028, 1, 1, 1, 8), PINK], [S(0.007, 0.011, 0.008, 0.028, 1, 1, 1, 8), PINK]], `ham-foot${i}`)); return f; };
  const feet = [0, 1, 2, 3].map(foot);
  const root = g('hamster', body, head, ...feet);
  return { group: root, body, head, eyes: [eye(-1), eye(1)], cheeks: [cheek(-1), cheek(1)], chin, feet };
}

export const DOOR = { r: 0.158, y: 0.172 };
// front wall at z = 0, the house behind it; x = 0 is the middle of the door
export function house(u) {
  const wall = (w, h) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + 0.1); s.lineTo(-w / 2, h); s.closePath();
    const hole = new THREE.Path(); hole.absarc(0, DOOR.y, DOOR.r, 0, Math.PI * 2, false); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.03);
  };
  const house = new THREE.Group(); house.name = 'house';
  const wood = mat.wood(u, 0xb9804a, { along: 'x' }), dark = mat.wood(u, 0x7c4526, { along: 'x' });
  house.add(solid(u, wood, 'house-front', wall(0.43, 0.365)));
  house.add(solid(u, wood, 'house-sides', rbox(0.022, 0.37, 0.31, 0.008).translate(-0.205, 0.185, -0.17), rbox(0.022, 0.37, 0.31, 0.008).translate(0.205, 0.185, -0.17)));
  const roof = (s) => rbox(0.272, 0.032, 0.37, 0.012).rotateZ(-s * 0.425).translate(s * 0.118, 0.428, -0.15);
  house.add(solid(u, dark, 'house-roof', roof(-1), roof(1), new THREE.TorusGeometry(DOOR.r + 0.004, 0.011, 12, 56).translate(0, DOOR.y, 0.003)));
  house.add(still(u, [[new THREE.CircleGeometry(DOOR.r + 0.035, 40).translate(0, DOOR.y, -0.11), 0x2a140c]], 'house-dark', { glow: 0.05 }));
  return house;
}

export function terrarium(u) {
  const t = new THREE.Group(); t.name = 'terrarium';
  t.add(still(u, [[rbox(1.2, 0.05, 0.64, 0.015).translate(0.81, -0.028, -0.07), 0x9a6c3c]], 'tray', { glow: 0.25 }));
  t.add(still(u, [[rbox(1.18, 0.74, 0.015, 0.006).translate(0.81, 0.36, -0.39), 0x2f6b6c]], 'back-panel', { glow: 0.3 }));
  const bar = (a, b) => tube([a, b], 0.011, 2), x0 = 0.22, x1 = 1.4, y1 = 0.73, zf = 0.25, zb = -0.39;
  t.add(still(u, [
    [bar([x0, y1, zb], [x1, y1, zb]), 0x26282c], [bar([x0, y1, zf], [x1, y1, zf]), 0x3a3d44], [bar([x0, -0.01, zf], [x1, -0.01, zf]), 0x3a3d44],
    ...[x0, x1].flatMap((x) => [[bar([x, -0.02, zf], [x, y1, zf]), 0x3a3d44], [bar([x, -0.02, zb], [x, y1, zb]), 0x26282c], [bar([x, y1, zb], [x, y1, zf]), 0x3a3d44]])], 'frame', { glow: 0.2 }));
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe6ee, transparent: true, opacity: 0.12, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false });
  t.add(solid(u, glass, 'glass-sides', new THREE.PlaneGeometry(0.64, 0.74).rotateY(Math.PI / 2).translate(x0, 0.36, -0.07), new THREE.PlaneGeometry(0.64, 0.74).rotateY(Math.PI / 2).translate(x1, 0.36, -0.07)));
  const streak = (x, y, w, h) => new THREE.PlaneGeometry(w, h).rotateZ(-0.6).translate(x, y, zf + 0.004);
  t.add(solid(u, shine, 'glass-shine', streak(0.35, 0.55, 0.03, 0.26), streak(0.4, 0.55, 0.01, 0.2), streak(1.3, 0.6, 0.018, 0.17)));
  return t;
}

export function straw(u) {
  const out = [];
  for (const [k, c, n] of [[0, 0xf0c24e, 330], [1, 0xd9a032, 270]]) {
    const d = many([[new THREE.CapsuleGeometry(0.0038 * u, 0.075 * u, 2, 5), c]], n, 0.4);
    for (let i = 0; i < n; i++) {
      const j = i + k * 331, x = 0.25 + 1.12 * ((j * 0.7549) % 1), z = -0.37 + 0.6 * ((j * 0.5698) % 1);
      d.set(i, x * u, (0.004 + 0.018 * rand(j, 2) * (z < 0 ? 1.6 : 0.8)) * u, z * u, 0.6 + 0.6 * rand(j, 3), 1.57 + (rand(j, 4) - 0.5) * 0.9, rand(j, 5) * 3.14);
    }
    d.commit(); d.name = `straw${k}`; out.push(d);
  }
  return out;
}

export function wheel(u) {
  const R = 0.165, turn = new THREE.Group(); turn.name = 'wheel-turn';
  const list = [];
  for (const z of [-0.035, 0.035]) list.push([new THREE.TorusGeometry(R, 0.012, 10, 48).translate(0, 0, z), 0xd8382e]);
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; list.push([new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8).rotateX(Math.PI / 2).translate(Math.cos(a) * R, Math.sin(a) * R, 0), 0xf05a48]); }
  for (let i = 0; i < 4; i++) list.push([new THREE.CylinderGeometry(0.0055, 0.0055, R * 2, 8).rotateZ(i * Math.PI / 4).translate(0, 0, -0.035), 0xd8382e]);
  list.push([S(0.022, 0, 0, -0.035), 0xb82820]);
  turn.add(still(u, list, 'wheel-rim')); turn.position.y = (R + 0.035) * u;
  const stand = still(u, [[tube([[-0.11, 0.01, -0.06], [0, R + 0.035, -0.06], [0.11, 0.01, -0.06]], 0.012, 2), 0x8c2a22], [tube([[0, R + 0.035, -0.07], [0, R + 0.035, -0.035]], 0.009, 2), 0x8c2a22], [rbox(0.28, 0.02, 0.06, 0.008).translate(0, 0.01, -0.06), 0x8c2a22]], 'wheel-stand');
  const w = new THREE.Group(); w.name = 'wheel'; w.add(stand, turn);
  return { group: w, turn };
}

// seed, cucumber slice, hazelnut, walnut: the middle of each is its pivot
export function foods(u) {
  const one = (name, list) => { const o = g(name, still(u, list, `${name}-mesh`)); o.name = name; return o; };
  const seed = one('seed', [[S(0.022, 0, 0, 0, 0.75, 1.45, 0.5, 20), 0x3a3230], [S(0.0222, 0, 0, 0.002, 0.16, 1.4, 0.5, 12), 0xf4efe0], [S(0.0222, -0.01, 0, 0.002, 0.1, 1.2, 0.48, 12), 0xf4efe0], [S(0.0222, 0.01, 0, 0.002, 0.1, 1.2, 0.48, 12), 0xf4efe0]]);
  const disc = (r, h, c, z) => [new THREE.CylinderGeometry(r, r, h, 36).rotateX(Math.PI / 2).translate(0, 0, z), c];
  const pips = [...Array(7)].map((_, i) => [S(0.006, Math.cos(i * 0.9) * 0.02, Math.sin(i * 0.9) * 0.02, 0.012, 0.7, 1, 0.5, 8), 0xf6f2c8]);
  const cucumber = one('cucumber', [disc(0.052, 0.018, 0xcfeaa0, 0), [new THREE.TorusGeometry(0.052, 0.0095, 10, 40), 0x2f7a34], disc(0.028, 0.02, 0xb4da7c, 0.001), ...pips]);
  const nut = one('nut', [[S(0.038, 0, 0, 0, 1, 1.05, 0.9, 24), 0xa8622c], [S(0.035, 0, -0.022, 0, 1, 0.55, 0.92, 20), 0xd9b084], [S(0.008, 0, 0.041, 0, 1, 1.2, 1, 8), 0x6a3a1a]]);
  const bumps = [...Array(46)].map((_, i) => { const y = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.4; return [S(0.019, Math.cos(a) * r * 0.053, y * 0.056, Math.sin(a) * r * 0.05, 1, 1, 1, 10), i % 3 ? 0xb4814a : 0xa57040]; });
  const walnut = one('walnut', [[S(0.059, 0, 0, 0, 1, 1.05, 0.95, 32), 0x9c6a36], ...bumps, [new THREE.TorusGeometry(0.064, 0.0065, 8, 48).rotateY(Math.PI / 2 - 0.25).scale(1, 1.06, 1), 0xc99558]]);
  return [seed, cucumber, nut, walnut];
}

// the slim hamster it once was: a pale outline on the wall, pivot on the floor
export function ghost(u) {
  const pts = [[-0.05, 0.205], [-0.085, 0.25], [-0.045, 0.262], [-0.028, 0.232], [0, 0.236], [0.028, 0.232], [0.045, 0.262], [0.085, 0.25], [0.05, 0.205], [0.075, 0.165], [0.062, 0.125], [0.09, 0.075], [0.082, 0.028], [0.05, 0.008], [0.028, 0.02], [0, 0.012], [-0.028, 0.02], [-0.05, 0.008], [-0.082, 0.028], [-0.09, 0.075], [-0.062, 0.125], [-0.075, 0.165]];
  const line = new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.9, depthWrite: false });
  const fill = new THREE.MeshBasicMaterial({ color: 0xfff1cc, transparent: true, opacity: 0.2, depthWrite: false });
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).concat([pts[0]]).map((p) => new THREE.Vector2(...p)));
  const o = new THREE.Group(); o.name = 'ghost';
  const C = (x, y) => new THREE.CircleGeometry(0.012, 16).translate(x, y, 0.001);
  o.add(solid(u, line, 'ghost-line', tube(pts.map((p) => [p[0], p[1], 0]), 0.0065, 160, true), C(-0.03, 0.18), C(0.03, 0.18), C(0, 0.155)), solid(u, fill, 'ghost-fill', new THREE.ShapeGeometry(s, 24)));
  return o;
}
