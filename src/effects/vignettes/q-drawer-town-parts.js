// Props for 引き出し: an oak chest with three broad drawers, what lies in them (socks, spoons and string, a town at night),
// a table lamp on top and the floor boards. Drawer frame: x across, z = 0 the closed face, the box goes back to -z.
import * as THREE from 'three';
import { still, ball, tube, lathe, pillow } from './toy-people-kit.js';
import { solid, mat, rbox, steam } from './scene-kit.js';
import { rand } from './timeline.js';

export const W = 0.72, DEEP = 0.36;
export const DRAWERS = [{ y: 0.6, h: 0.17, floor: 0.11 }, { y: 0.42, h: 0.17, floor: 0.11 }, { y: 0.165, h: 0.238, floor: 0.2 }];
const at = (g, x, y, z) => g.translate(x, y, z), OAK = 0x9b6a38, BRASS = 0xd9a84a;

export function chest(u) {
  const g = new THREE.Group(); g.name = 'chest';
  const side = s => at(rbox(0.04, 0.7, 0.34, 0.012), s * (W / 2 + 0.026), 0.46, -0.17);
    g.add(solid(u, mat.wood(u, OAK, { along: 'x' }), 'boards', at(rbox(W + 0.15, 0.04, 0.4, 0.014), 0, 0.825, -0.17), at(rbox(W + 0.09, 0.02, 0.36, 0.008), 0, 0.797, -0.17),
    ...[0.13, 0.415, 0.595].map(y => at(rbox(W + 0.04, 0.018, 0.32, 0.006), 0, y, -0.18))));
  const legs = [];
  for (const s of [-1, 1]) for (const z of [-0.04, -0.3]) legs.push(at(lathe([[0.001, 0], [0.018, 0], [0.024, 0.03], [0.02, 0.05], [0.032, 0.1], [0.03, 0.13], [0.001, 0.13]]), s * (W / 2 + 0.02), 0, z));
  g.add(solid(u, mat.wood(u, OAK, { along: 'y' }), 'sides', side(-1), side(1), ...legs));
  g.add(still(u, [[at(rbox(W + 0.02, 0.68, 0.015, 0.004), 0, 0.46, -0.335), 0x1a0f08]], 'back', { glow: 0.05 }));
  return g;
}

function knobAndScratches(u, d) {
  const y = d.h / 2;
  const knob = [[lathe([[0.001, 0], [0.034, 0], [0.034, 0.008], [0.013, 0.014], [0.012, 0.026], [0.029, 0.037], [0.031, 0.048], [0.02, 0.058], [0.001, 0.061]]).rotateX(Math.PI / 2).translate(0, y, 0.024), BRASS]];
  const marks = [];
  for (let i = 0; i < 9; i++) {
    const x = (rand(i, d.h * 90) - 0.5) * (W - 0.14), yy = 0.02 + rand(i, 7) * (d.h - 0.04), len = 0.015 + rand(i, 3) * 0.05, a = (rand(i, 4) - 0.5) * 0.7;
    if (Math.abs(x) > 0.06) marks.push([at(new THREE.CapsuleGeometry(0.0016, len, 3, 5).rotateZ(Math.PI / 2 + a), x, yy, 0.0262), i % 3 ? 0xc99a62 : 0x5a3718]);
  }
  return still(u, [...knob, ...marks], 'knob', { glow: 0.22, roughness: 0.4 });
}

// a drawer: front with a raised panel, a box with sides, a knob
export function drawer(u, i) {
  const d = DRAWERS[i], g = new THREE.Group(); g.name = 'drawer' + i;
  const top = d.floor + 0.018, sh = top - 0.02;
  g.add(solid(u, mat.wood(u, 0xae7a42, { along: 'x' }), 'front', at(rbox(W, d.h, 0.028, 0.01), 0, d.h / 2, 0.012), at(rbox(W - 0.07, d.h - 0.06, 0.012, 0.005), 0, d.h / 2, 0.022),
    at(rbox(0.022, sh, DEEP, 0.007), -W / 2 + 0.03, 0.02 + sh / 2, -DEEP / 2), at(rbox(0.022, sh, DEEP, 0.007), W / 2 - 0.03, 0.02 + sh / 2, -DEEP / 2),
    at(rbox(W - 0.06, sh, 0.02, 0.006), 0, 0.02 + sh / 2, -DEEP + 0.01), at(rbox(W - 0.07, 0.016, DEEP - 0.01, 0.004), 0, d.floor - 0.009, -DEEP / 2)));
  g.add(knobAndScratches(u, d));
  return g;
}

export function socks(u) {
  const list = [], cols = [0xc23a3a, 0x2f5f9e, 0xe6dcc4, 0x3f7a55, 0xd99a2b, 0x7a4a86, 0x2f5f9e, 0xc23a3a, 0xe6dcc4, 0x4a4a52];
  for (let i = 0; i < 10; i++) {
    const x = -0.24 + (i % 5) * 0.12, z = i < 5 ? -0.25 : -0.11, c = cols[i];
    list.push([at(new THREE.CapsuleGeometry(0.04, 0.05, 8, 16).rotateX(Math.PI / 2), x, 0.035, z), c],
      [new THREE.TorusGeometry(0.04, 0.012, 8, 20).translate(x, 0.035, z + 0.028), i % 2 ? 0xf2ede0 : 0x2a2a30], [new THREE.TorusGeometry(0.041, 0.005, 6, 20).translate(x, 0.035, z - 0.01), i % 2 ? 0x2a2a30 : 0xf2ede0]);
  }
  return still(u, list, 'socks');
}

export function spoons(u) {
  const list = [], wood = [0xd3a86a, 0xb98446, 0xe0bd85];
  for (let i = 0; i < 3; i++) {
    const x = -0.26 + i * 0.085, w = wood[i];
    list.push([ball(0.036, x, 0.022, -0.09 - i * 0.015, 0.95, 0.45, 1.35), w], [ball(0.026, x, 0.033, -0.09 - i * 0.015, 0.95, 0.2, 1.35), 0x9a6c36],
      [tube([[x, 0.022, -0.12], [x + 0.02, 0.025, -0.22], [x + 0.025, 0.022, -0.31]], 0.012), w]);
  }
  for (const [x, z, r, c] of [[0.09, -0.17, 0.062, 0xc9b183], [0.24, -0.24, 0.048, 0xb8442f]]) {
    list.push([ball(r, x, r, z), c]);
    for (let k = 0; k < 9; k++) list.push([new THREE.TorusGeometry(r, 0.0045, 6, 32).rotateX(rand(k, r * 100) * 3).rotateY(rand(k, 5) * 3).translate(x, r, z), k % 2 ? c : 0xe0cda0]);
  }
  list.push([tube([[0.12, 0.01, -0.12], [0.18, 0.008, -0.07], [0.25, 0.008, -0.11], [0.3, 0.008, -0.06]], 0.005), 0xc9b183]);
  return still(u, list, 'things');
}

// ---------- the town (floor at y = 0, x -0.32..0.32, z -0.34..-0.01) ----------
const gable = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }).translate(0, 0, -d / 2); };
export const TRAM = { cx: -0.01, cz: -0.175, rx: 0.25, rz: 0.042 };
export const CHIMNEYS = [[-0.215, 0.2, -0.29], [0.205, 0.215, -0.29]];

export function town(u) {
  const g = new THREE.Group(); g.name = 'town';
  const list = [], win = [];
  list.push([at(rbox(0.66, 0.008, 0.34, 0.002), 0, 0, -0.175), 0x2b3350], [at(rbox(0.66, 0.012, 0.055, 0.002), 0, 0.001, -0.08), 0x17406e]);
  for (const s of [-1, 1]) list.push([new THREE.TorusGeometry(TRAM.rz + s * 0.011, 0.0022, 5, 64).rotateX(Math.PI / 2).scale((TRAM.rx + s * 0.011) / (TRAM.rz + s * 0.011), 1, 1).translate(TRAM.cx, 0.006, TRAM.cz), 0xaab2c4]);
  const house = (x, z, w, h, c, roof) => {
    list.push([at(rbox(w, h, 0.062, 0.006), x, h / 2, z), c], [gable(w + 0.014, w * 0.62, 0.068).translate(x, h - 0.002, z), roof]);
    for (let r = 0; r < Math.floor(h / 0.045); r++) for (const s of [-1, 1]) win.push(at(rbox(0.017, 0.022, 0.006, 0.003), x + s * w * 0.23, 0.028 + r * 0.043, z + 0.033));
  };
  house(-0.275, -0.285, 0.07, 0.11, 0x9a5548, 0x4a2a38); house(-0.19, -0.295, 0.082, 0.145, 0xc7b08a, 0x8e3b32); house(-0.098, -0.285, 0.072, 0.095, 0x5d7390, 0x2c3858);
  house(0.108, -0.292, 0.08, 0.105, 0x7a8a68, 0x6a2f2c); house(0.19, -0.29, 0.07, 0.165, 0xb9785a, 0x34314e); house(0.276, -0.27, 0.066, 0.09, 0xc7b08a, 0x8e3b32);
  // the church tower
  list.push([at(rbox(0.078, 0.2, 0.074, 0.008), 0.005, 0.1, -0.29), 0xd8d2c2], [at(rbox(0.092, 0.012, 0.088, 0.004), 0.005, 0.202, -0.29), 0x8d8878],
    [new THREE.ConeGeometry(0.05, 0.12, 24).translate(0.005, 0.267, -0.29), 0x3d7a70], [ball(0.008, 0.005, 0.332, -0.29), BRASS], [at(rbox(0.004, 0.028, 0.004, 0.001), 0.005, 0.35, -0.29), BRASS], [at(rbox(0.018, 0.004, 0.004, 0.001), 0.005, 0.353, -0.29), BRASS],
    [new THREE.TorusGeometry(0.02, 0.003, 6, 24).translate(0.005, 0.162, -0.251), 0x3a3428]);
  win.push(new THREE.CircleGeometry(0.018, 24).translate(0.005, 0.162, -0.251), at(rbox(0.02, 0.04, 0.006, 0.008), 0.005, 0.085, -0.252), at(rbox(0.026, 0.038, 0.006, 0.008), 0.005, 0.022, -0.252));
  for (const [x, y, z] of CHIMNEYS) list.push([at(rbox(0.018, 0.045, 0.018, 0.003), x, y - 0.03, z), 0x5a3030]);
  // the canal bridge, a few trees, quay posts
  list.push([new THREE.TorusGeometry(0.035, 0.009, 8, 24, Math.PI).rotateY(Math.PI / 2).scale(1, 0.6, 1).translate(-0.11, 0.006, -0.08), 0x8d8878], [at(rbox(0.05, 0.007, 0.07, 0.002), -0.11, 0.028, -0.08), 0xa49c88]);
  for (const [x, z] of [[-0.3, -0.125], [-0.215, -0.035], [0.02, -0.03], [0.3, -0.12]]) list.push([ball(0.022, x, 0.043, z), 0x2f5c46], [at(rbox(0.008, 0.03, 0.008, 0.002), x, 0.015, z), 0x4a2f1c]);
  for (const x of [-0.27, -0.04]) { list.push([at(rbox(0.006, 0.07, 0.006, 0.002), x, 0.035, -0.028), 0x20242c]); win.push(new THREE.SphereGeometry(0.01, 12, 8).translate(x, 0.075, -0.028)); }
  g.add(still(u, list, 'houses', { glow: 0.28 }));
  const lit = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  g.add(solid(u, lit, 'windows', ...win));
  const out = solid(u, lit.clone(), 'lastwindow', at(rbox(0.026, 0.032, 0.006, 0.004), 0.19, 0.138, -0.254)); g.add(out);
  const rip = new THREE.Group(); rip.name = 'ripples';
  rip.add(solid(u, new THREE.MeshBasicMaterial({ color: 0x8fc4e8 }), 'glints', ...Array.from({ length: 14 }, (_, i) => at(rbox(0.022 + rand(i, 2) * 0.02, 0.002, 0.004, 0.001), -0.29 + i * 0.044, 0.009, -0.095 + rand(i, 1) * 0.032))));
  g.add(rip);
  const tram = new THREE.Group(); tram.name = 'tram';
  tram.add(still(u, [[at(rbox(0.085, 0.036, 0.036, 0.012), 0, 0.032, 0), 0xc93a30], [at(rbox(0.087, 0.012, 0.038, 0.005), 0, 0.056, 0), 0xf0e6cc], [at(rbox(0.07, 0.006, 0.026, 0.003), 0, 0.066, 0), 0x7a2a26],
    [ball(0.009, -0.026, 0.012, 0.018), 0x22242a], [ball(0.009, 0.026, 0.012, 0.018), 0x22242a], [tube([[0, 0.068, 0], [-0.012, 0.09, 0]], 0.002), 0xaab2c4],
    ...[-0.026, 0, 0.026].flatMap(x => [1, -1].map(s => [at(rbox(0.018, 0.015, 0.003, 0.002), x, 0.04, s * 0.0185), 0xfff0b0]))], 'tramcar', { glow: 0.45 }));
  g.add(tram);
  // the street lamp that leans: origin at its foot
  const lamp = new THREE.Group(); lamp.name = 'streetlamp'; lamp.position.set(0.2 * u, 0, -0.04 * u);
  lamp.add(still(u, [[tube([[0, 0, 0], [0, 0.13, 0]], 0.0065), 0x20242c], [ball(0.013, 0, 0.004, 0, 1, 0.6, 1), 0x20242c], [new THREE.ConeGeometry(0.026, 0.022, 20).translate(0, 0.166, 0), 0x20242c]], 'pole'));
  lamp.add(solid(u, lit, 'bulb', new THREE.SphereGeometry(0.019, 16, 12).translate(0, 0.143, 0)));
  g.add(lamp);
  const smoke = CHIMNEYS.map(([x, y, z], i) => { const s = steam(u, { w: 0.07, h: 0.2, n: 2 }); s.position.set(x * u, y * u, z * u); g.add(s); return s; });
  return { group: g, tram, lamp, out, rip, smoke };
}

export function tableLamp(u) {
  const g = new THREE.Group(); g.name = 'tablelamp';
  g.add(still(u, [[lathe([[0.001, 0], [0.06, 0], [0.062, 0.012], [0.028, 0.026], [0.045, 0.07], [0.04, 0.1], [0.01, 0.12], [0.008, 0.16], [0.001, 0.16]]), 0x2f5c58],
    [new THREE.TorusGeometry(0.095, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, 0.135, 0), 0x8a5a2a], [new THREE.TorusGeometry(0.05, 0.005, 8, 32).rotateX(Math.PI / 2).translate(0, 0.245, 0), 0x8a5a2a]], 'foot', { glow: 0.2, roughness: 0.4 }));
  const shade = new THREE.MeshBasicMaterial({ color: 0xf2bb66, side: THREE.DoubleSide });
  g.add(solid(u, shade, 'shade', new THREE.CylinderGeometry(0.05, 0.095, 0.11, 32, 1, true).translate(0, 0.19, 0)));
  return g;
}

export function boards(u) {
  const list = [];
  for (let i = 0; i < 9; i++) list.push([at(rbox(0.142, 0.03, 0.72, 0.008), 0.25 + i * 0.146, -0.015, 0), [0x4a2e1e, 0x533323, 0x452a1a][i % 3]]);
  return still(u, list, 'floor', { glow: 0.12 });
}
