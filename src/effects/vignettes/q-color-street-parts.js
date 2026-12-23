// Props of q-color-street: a small old street as ONE merged geometry. Every vertex carries the id of the thing it belongs to
// (aId) and that thing's full colour; the scene's material shows it grey until the thing's drop lands. All in u = 1.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { ball, tube, lathe, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';

// ids, in the order their drops land
export const ID = { car: 0, blue: 1, orange: 2, coral: 3, awning: 4, violet: 5, teal: 6, flowers: 7, rose: 8, green: 9 };
export const UMB = [[0.42, ID.orange, 0xff7410], [0.78, ID.violet, 0x8a35d8], [1.14, ID.green, 0x12a843]];
const CREAM = 0xfff1d6, GLASS = 0x8fc4dc, DARK = 0x3a3440, LEAF = 0x3f9b45;

export function street() {
  const list = [], ids = [];
  const add = (id, g, c) => { list.push([g, c]); ids.push(id); };
  const poly = (pts, depth, bevel, z, seg = 14, round = 2) => { const s = new THREE.Shape(); pts(s); return new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: round, curveSegments: seg }).translate(0, 0, z); };
  const rect = (x, y, w, h, d, z, r = 0.008) => poly((s) => {
    const a = x - w / 2, b = x + w / 2, c = y - h / 2, e = y + h / 2, q = Math.min(r, w / 2.2, h / 2.2);
    s.moveTo(a + q, c); s.lineTo(b - q, c); s.quadraticCurveTo(b, c, b, c + q); s.lineTo(b, e - q); s.quadraticCurveTo(b, e, b - q, e);
    s.lineTo(a + q, e); s.quadraticCurveTo(a, e, a, e - q); s.lineTo(a, c + q); s.quadraticCurveTo(a, c, a + q, c);
  }, d, Math.min(0.004, q0(w, h)), z, Math.max(w, h) > 0.15 ? 4 : 3, 1);
  function q0(w, h) { return Math.min(w, h) / 5; }
  const flower = (id, x, y, z, r, c) => { for (let k = 0; k < 5; k++) add(id, ball(r * 0.6, x + Math.cos(k * 1.257) * r * 0.6, y + Math.sin(k * 1.257) * r * 0.6, z, 1, 1, 0.6, 8), c); add(id, ball(r * 0.4, x, y, z + r * 0.45, 1, 1, 1, 8), 0xffe14a); };
  const windowAt = (id, x, y, w, h, shutter, box) => {
    add(id, rect(x, y, w + 0.022, h + 0.022, 0.008, -0.3), CREAM);
    add(id, rect(x, y, w, h, 0.006, -0.288), GLASS);
    add(id, rect(x, y, 0.008, h, 0.004, -0.278, 0.002), CREAM); add(id, rect(x, y + h * 0.12, w, 0.008, 0.004, -0.278, 0.002), CREAM);
    add(id, rect(x, y - h / 2 - 0.014, w + 0.04, 0.016, 0.022, -0.296), CREAM);
    if (shutter) for (const sx of [-1, 1]) {
      const cx = x + sx * (w / 2 + 0.031);
      add(id, rect(cx, y, 0.036, h + 0.012, 0.008, -0.296), shutter);
      for (let k = 0; k < 6; k++) add(id, rect(cx, y - h / 2 + 0.012 + k * (h - 0.02) / 5, 0.026, 0.007, 0.005, -0.285, 0.002), shutter);
    }
    if (box !== undefined) {
      const by = y - h / 2 - 0.043;
      add(id, rect(x, by, w + 0.03, 0.032, 0.028, -0.29), 0x9a5a34);
      for (let k = 0; k < 6; k++) { const fx = x - w / 2 + k * w / 5; add(id, ball(0.016, fx, by + 0.02, -0.27, 1, 0.8, 1, 8), LEAF); add(id, ball(0.012, fx + 0.008, by + 0.03 + 0.008 * (k % 2), -0.255, 1, 1, 1, 8), box); }
    }
  };
  const door = (id, x, w, h, c) => {
    const arch = (ww, hh, d, z) => poly((s) => { s.moveTo(x - ww / 2, 0); s.lineTo(x + ww / 2, 0); s.lineTo(x + ww / 2, hh - ww / 2); s.absarc(x, hh - ww / 2, ww / 2, 0, Math.PI, false); s.lineTo(x - ww / 2, 0); }, d, 0.004, z);
    add(id, arch(w + 0.03, h + 0.016, 0.008, -0.3), CREAM); add(id, arch(w, h, 0.006, -0.286), c);
    for (const [py, ph] of [[0.055, 0.07], [0.145, 0.075]]) for (const sx of [-1, 1]) add(id, rect(x + sx * w * 0.21, py * h / 0.25, w * 0.3, ph * h / 0.25, 0.005, -0.278), c);
    add(id, ball(0.009, x + w * 0.05, h * 0.42, -0.265), 0xffd34a);
    add(id, rect(x, 0.006, w + 0.06, 0.012, 0.05, -0.29), 0xb9b0a4);
  };
  // the four fronts: each its own gable
  const wall = (id, x, c, top) => add(id, poly((s) => { s.moveTo(x - 0.148, 0); s.lineTo(x + 0.148, 0); top(s, x); s.lineTo(x - 0.148, 0); }, 0.05, 0.006, -0.358), c);
  const trim = (id, pts, c = CREAM, r = 0.012) => add(id, tube(pts.map(([x, y]) => [x, y, -0.296]), r, 40), c);
  // 1: coral, pointed gable
  let x = 0.315;
  wall(ID.coral, x, 0xff5f4a, (s) => { s.lineTo(x + 0.148, 0.64); s.lineTo(x, 0.8); s.lineTo(x - 0.148, 0.64); });
  trim(ID.coral, [[x - 0.152, 0.637], [x - 0.076, 0.722], [x, 0.806]], 0xa8322c, 0.016); trim(ID.coral, [[x, 0.806], [x + 0.076, 0.722], [x + 0.152, 0.637]], 0xa8322c, 0.016);
  add(ID.coral, G.torus(0.033, 0.009, Math.PI * 2, x, 0.685, -0.292), CREAM); add(ID.coral, ball(0.031, x, 0.685, -0.306, 1, 1, 0.35), GLASS);
  windowAt(ID.coral, x, 0.49, 0.1, 0.13, 0x1f8a70, 0xff4d8d); windowAt(ID.coral, x - 0.05, 0.27, 0.085, 0.1, 0, undefined); door(ID.coral, x + 0.075, 0.082, 0.21, 0x7a3428);
  // 2: butter front, cobalt door, curved gable
  x = 0.625;
  wall(ID.blue, x, 0xffd978, (s) => { s.lineTo(x + 0.148, 0.64); s.quadraticCurveTo(x + 0.08, 0.65, x + 0.07, 0.7); s.quadraticCurveTo(x, 0.81, x - 0.07, 0.7); s.quadraticCurveTo(x - 0.08, 0.65, x - 0.148, 0.64); });
  trim(ID.blue, [[x - 0.15, 0.642], [x - 0.085, 0.66], [x - 0.066, 0.706], [x, 0.758], [x + 0.066, 0.706], [x + 0.085, 0.66], [x + 0.15, 0.642]]);
  for (const sx of [-0.066, 0.066]) windowAt(ID.blue, x + sx, 0.52, 0.072, 0.13, 0, 0xe8452c);
  door(ID.blue, x, 0.135, 0.33, 0x1546d8);
  // 3: turquoise, stepped gable, chimney
  x = 0.935;
  add(ID.teal, rect(x + 0.085, 0.7, 0.045, 0.14, 0.03, -0.35), 0x0d8f8a); add(ID.teal, rect(x + 0.085, 0.775, 0.06, 0.018, 0.045, -0.357), CREAM);
  wall(ID.teal, x, 0x08b9b0, (s) => { for (const [a, b] of [[0.148, 0.62], [0.095, 0.62], [0.095, 0.68], [0.048, 0.68], [0.048, 0.74], [-0.048, 0.74], [-0.048, 0.68], [-0.095, 0.68], [-0.095, 0.62], [-0.148, 0.62]]) s.lineTo(x + a, b); });
  for (const [a, b, w] of [[-0.122, 0.625, 0.06], [-0.072, 0.685, 0.055], [0, 0.745, 0.11], [0.072, 0.685, 0.055], [0.122, 0.625, 0.06]]) add(ID.teal, rect(x + a, b, w, 0.018, 0.02, -0.31), CREAM);
  windowAt(ID.teal, x, 0.51, 0.09, 0.13, 0xf4f0e4, 0xffc21a); windowAt(ID.teal, x - 0.06, 0.24, 0.085, 0.13, 0, undefined); door(ID.teal, x + 0.07, 0.085, 0.23, 0xf4f0e4);
  // 4: raspberry, flat cornice and dormer
  x = 1.248;
  wall(ID.rose, x, 0xc22866, (s) => { s.lineTo(x + 0.148, 0.67); s.lineTo(x + 0.06, 0.68); s.absarc(x, 0.69, 0.062, 0, Math.PI, false); s.lineTo(x - 0.148, 0.67); });
  add(ID.rose, rect(x, 0.655, 0.32, 0.03, 0.03, -0.32), CREAM); add(ID.rose, ball(0.03, x, 0.705, -0.303, 1, 1, 0.35), GLASS); add(ID.rose, G.torus(0.032, 0.008, Math.PI * 2, x, 0.705, -0.296), CREAM);
  for (const sx of [-0.065, 0.065]) windowAt(ID.rose, x + sx, 0.51, 0.07, 0.14, 0, 0xffffff);
  door(ID.rose, x - 0.075, 0.08, 0.22, 0x4a1836); windowAt(ID.rose, x + 0.05, 0.17, 0.1, 0.12, 0, undefined);
  // street lamp (with house 2): post and balloon globe
  const lx = 0.782, lz = -0.14;
  add(ID.blue, lathe([[0.032, 0], [0.03, 0.02], [0.012, 0.05], [0.008, 0.2], [0.007, 0.36], [0.018, 0.375], [0.008, 0.39]], 1, 20).translate(lx, 0, lz), 0x1d5c46);
  add(ID.blue, ball(0.055, lx, 0.44, lz, 1, 1.08, 1, 32), 0xffd45a); add(ID.blue, lathe([[0.03, 0], [0.018, 0.012], [0.004, 0.022], [0.006, 0.032], [0, 0.036]], 1, 20).translate(lx, 0.494, lz), 0x1d5c46);
  // the awning on house 4: scalloped stripes, with table and chair under it
  for (let k = 0; k < 7; k++) {
    const a = 1.085 + k * 0.047, col = k % 2 ? 0xfff6e0 : 0xffbf00;
    add(ID.awning, sheet(8, 8, (s, t) => { const lip = t > 0.999 ? 0.012 * Math.sin(Math.PI * s) : 0; return [a + s * 0.047, 0.385 - t * 0.075 + 0.02 * Math.sin(Math.PI * t) - lip, -0.3 + t * 0.19]; }), col);
    add(ID.awning, sheet(8, 2, (s, t) => [a + s * 0.047, 0.31 - t * (0.022 + 0.016 * Math.sin(Math.PI * s)), -0.11]), col);
  }
  for (const px of [1.09, 1.41]) add(ID.awning, tube([[px, 0.21, -0.3], [px, 0.31, -0.112]], 0.005, 6), DARK);
  const tx = 1.215, tz = 0.07;
  add(ID.awning, lathe([[0, 0], [0.045, 0.004], [0.012, 0.018], [0.008, 0.14], [0.02, 0.15], [0.082, 0.153], [0.084, 0.163], [0, 0.166]], 1, 32).translate(tx, 0, tz), 0xf5a400);
  add(ID.awning, lathe([[0, 0], [0.016, 0], [0.022, 0.035], [0.019, 0.036], [0.014, 0.008]], 1, 20).translate(tx - 0.02, 0.167, tz + 0.01), 0xfff6e0);
  add(ID.awning, G.torus(0.011, 0.004, Math.PI * 2, tx + 0.003, 0.186, tz + 0.01), 0xfff6e0);
  const cx = 1.345;
  add(ID.awning, rect(cx, 0.095, 0.085, 0.016, 0.065, 0.025), 0xd9480f);
  for (const [a, b] of [[-0.036, 0.03], [0.036, 0.03], [-0.036, 0.087], [0.036, 0.087]]) add(ID.awning, tube([[cx + a, 0, b], [cx + a * 0.9, 0.095, b]], 0.006, 4), DARK);
  add(ID.awning, tube([[cx + 0.03, 0.095, 0.03], [cx + 0.048, 0.2, 0.025], [cx + 0.044, 0.245, 0.06], [cx + 0.046, 0.21, 0.092], [cx + 0.03, 0.095, 0.088]], 0.007, 30), 0xd9480f);
  // bicycle (with house 3), side on
  const bx = 0.952, bz = 0.02, wr = 0.064, rear = [bx - 0.092, wr + 0.006], front = [bx + 0.092, wr + 0.006], crank = [bx - 0.012, 0.064], seat = [bx - 0.038, 0.16], head = [bx + 0.062, 0.162];
  for (const [wx, wy] of [rear, front]) {
    add(ID.teal, G.torus(wr, 0.0085, Math.PI * 2, wx, wy, bz), DARK); add(ID.teal, G.torus(wr - 0.011, 0.0035, Math.PI * 2, wx, wy, bz), 0xd8d8dc);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6, c = Math.cos(a) * (wr - 0.012), s = Math.sin(a) * (wr - 0.012); add(ID.teal, tube([[wx - c, wy - s, bz], [wx + c, wy + s, bz]], 0.0018, 2), 0xd8d8dc); }
    add(ID.teal, ball(0.01, wx, wy, bz), DARK);
  }
  const bar = (a, b, r = 0.0075, c = 0xff3d2e) => add(ID.teal, tube([[a[0], a[1], bz], [b[0], b[1], bz]], r, 4), c);
  bar(rear, crank); bar(rear, seat); bar(crank, seat); bar(crank, head); bar(seat, head); bar(head, front); bar(seat, [seat[0] - 0.006, 0.19], 0.005, DARK);
  add(ID.teal, ball(0.026, seat[0] - 0.008, 0.195, bz, 1.2, 0.4, 0.7), 0x6b3418);
  add(ID.teal, tube([[head[0], head[1], bz], [head[0] - 0.005, 0.2, bz], [head[0] + 0.02, 0.212, bz + 0.02], [head[0] - 0.012, 0.205, bz + 0.045]], 0.006, 20), DARK);
  add(ID.teal, G.torus(0.017, 0.004, Math.PI * 2, crank[0], crank[1], bz + 0.008), DARK);
  // the car: a small round one, side on, nose to the left
  const kx = 0.345, kz = 0.11;
  add(ID.car, poly((s) => { s.moveTo(kx - 0.19, 0.06); s.quadraticCurveTo(kx - 0.2, 0.135, kx - 0.125, 0.145); s.quadraticCurveTo(kx - 0.085, 0.15, kx - 0.07, 0.19); s.quadraticCurveTo(kx - 0.045, 0.262, kx + 0.04, 0.26); s.quadraticCurveTo(kx + 0.14, 0.255, kx + 0.165, 0.16); s.quadraticCurveTo(kx + 0.2, 0.13, kx + 0.19, 0.06); s.quadraticCurveTo(kx + 0.185, 0.045, kx + 0.16, 0.045); s.lineTo(kx - 0.165, 0.045); s.quadraticCurveTo(kx - 0.188, 0.045, kx - 0.19, 0.06); }, 0.1, 0.018, kz), 0xf0140f);
  const fz = kz + 0.119;
  add(ID.car, poly((s) => { s.moveTo(kx - 0.058, 0.165); s.quadraticCurveTo(kx - 0.035, 0.237, kx + 0.012, 0.237); s.lineTo(kx + 0.012, 0.165); s.lineTo(kx - 0.058, 0.165); }, 0.003, 0.002, fz - 0.002), GLASS);
  add(ID.car, poly((s) => { s.moveTo(kx + 0.028, 0.165); s.lineTo(kx + 0.028, 0.237); s.quadraticCurveTo(kx + 0.11, 0.232, kx + 0.128, 0.165); s.lineTo(kx + 0.028, 0.165); }, 0.003, 0.002, fz - 0.002), GLASS);
  add(ID.car, tube([[kx + 0.02, 0.155, fz], [kx + 0.022, 0.07, fz]], 0.0025, 4), 0x8c100c); add(ID.car, ball(0.014, kx + 0.052, 0.135, fz, 1.6, 0.45, 0.6), 0xe8e8ec);
  for (const wx of [kx - 0.115, kx + 0.115]) {
    add(ID.car, G.torus(0.056, 0.012, Math.PI, wx, 0.052, fz), 0xb80c08);
    add(ID.car, G.torus(0.033, 0.017, Math.PI * 2, wx, 0.052, fz + 0.002), 0x25222a); add(ID.car, ball(0.026, wx, 0.052, fz + 0.006, 1, 1, 0.45), 0xe8e8ec); add(ID.car, ball(0.008, wx, 0.052, fz + 0.019), 0x9a9aa2);
  }
  add(ID.car, ball(0.02, kx - 0.19, 0.11, fz - 0.028, 0.8, 1, 1), 0xfff0b0);
  for (const wx of [kx - 0.19, kx + 0.19]) add(ID.car, ball(0.02, wx, 0.058, kz + 0.06, 0.8, 0.6, 3.4), 0xd8d8dc);
  // the big pot of flowers
  const px = 0.742, pz = 0.19;
  add(ID.flowers, lathe([[0, 0], [0.043, 0], [0.062, 0.09], [0.072, 0.095], [0.072, 0.112], [0.058, 0.112], [0.056, 0.1], [0, 0.1]], 1, 32).translate(px, 0, pz), 0xd96a35);
  for (let i = 0; i < 16; i++) add(ID.flowers, ball(0.028, px + (rand(i, 1) - 0.5) * 0.11, 0.12 + rand(i, 2) * 0.07, pz + (rand(i, 3) - 0.5) * 0.07, 1, 0.8, 1, 10), LEAF);
  [[-0.052, 0.15], [0, 0.155], [0.05, 0.145], [-0.028, 0.195], [0.03, 0.198], [0.002, 0.235], [-0.055, 0.21], [0.058, 0.205]].forEach(([a, b], i) => flower(ID.flowers, px + a, b, pz + 0.052 - Math.abs(a) * 0.3, 0.027, i % 3 === 1 ? 0xff8ac4 : 0xff2f8e));
  // three open umbrellas hung from a wire
  add(-1, tube([[0.15, 1.085, -0.12], [0.6, 1.058, -0.12], [0.96, 1.056, -0.12], [1.42, 1.085, -0.12]], 0.003, 40), DARK);
  for (const [ux, id, c] of UMB) {
    const R = 0.165, m = new THREE.Matrix4().makeRotationX(0.3).setPosition(ux, 0.945, -0.11);
    const put = (g, col) => add(id, g.applyMatrix4(m), col), shade = new THREE.Color(c).multiplyScalar(0.72).getHex();
    const at = (a, t) => { const dip = 1 - 0.07 * Math.abs(Math.sin(a * 4)) * t, r = R * Math.sin(t * 1.35) / Math.sin(1.35) * (1 - 0.04 * Math.abs(Math.sin(a * 4)) * t); return [Math.cos(a) * r, 0.105 * (Math.cos(t * 1.35) - Math.cos(1.35)) / (1 - Math.cos(1.35)) + (1 - dip) * 0.35, Math.sin(a) * r]; };
    for (let k = 0; k < 8; k++) { put(sheet(8, 10, (s, t) => at((k + s) * Math.PI / 4, t)), k % 2 ? shade : c); put(tube([0, 0.25, 0.5, 0.75, 1].map((t) => at(k * Math.PI / 4, t)), 0.0028, 12), shade); }
    put(tube([[0, 0.128, 0], [0, -0.075, 0], [0.008, -0.095, 0], [0.028, -0.093, 0], [0.032, -0.072, 0]], 0.0055, 30), 0x6b3418);
    put(ball(0.009, 0, 0.11, 0), DARK);
  }
  // pavement, kerb and cobbles (never coloured)
  add(-1, rect(0.79, -0.014, 1.3, 0.024, 0.55, -0.37), 0xb4a898);
  for (let i = 0; i < 15; i++) add(-1, rect(0.183 + i * 0.0867, -0.03, 0.078, 0.022, 0.05, 0.19, 0.008), 0xd0c4b2);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 17; i++) add(-1, ball(0.03, 0.18 + i * 0.075 + j * 0.035, -0.05, 0.27 + j * 0.045, 1.15, 0.35, 0.7, 10), rand(i, j) > 0.5 ? 0x8d8478 : 0x9c9284);

  const counts = list.map(([g]) => g.attributes.position.count), geo = mergeColored(list);
  const aId = new Float32Array(geo.attributes.position.count);
  let v = 0; counts.forEach((n, i) => { aId.fill(ids[i], v, v + n); v += n; });
  geo.setAttribute('aId', new THREE.BufferAttribute(aId, 1));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}
