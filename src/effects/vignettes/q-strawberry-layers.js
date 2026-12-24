// ケーキ cake (w1047860): a strawberry cake on a porcelain stand. Loop 10 s: 0-1.1 a long knife comes out of a glass of
// hot water and is wiped; 1.1-1.7 held over the cake, measuring; 1.7-3.3 three straight cuts, six equal pieces;
// 3.3-3.8 back into the glass; 3.8-5.6 a server draws the front piece out and sets it on a plate, cut face forward:
// sponge, cream, strawberries, sponge, cream; 5.6-6.4 a finger takes a dab from the rim; 6.4-8.8 hold; 8.8-9.8 all goes back.
import * as THREE from 'three';
import { acts, timeline, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, ball } from './toy-people-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { R, H, SX, SY, RV, HV, wedge, stand, plate, fork, knife, server, glass, napkin, cloth } from './q-strawberry-layers-parts.js';
const LOOP = 10, C = [0.9, 0.2, -0.12];
const V = (a) => new THREE.Vector3(...a), sm = EASE.smooth;
// a track: [[time, value..]], eased between keys
function track(keys, v) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], f = sm(between(v, a[0], b[0]));
  return a.slice(1).map((x, j) => lerp(x, b[j + 1], f));
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(), piv = L(0, 0, 0.35); set.position.copy(piv); set.rotation.x = 0.3; group.add(set);
  const P = (x, y, z) => L(x, y, z).sub(piv);
  const place = (o, x, y, z, ry = 0) => { o.position.copy(P(x, y, z)); o.rotation.y = ry; set.add(o); return o; };
  set.add(cloth(u)); set.children[0].position.copy(P(0, 0, 0));
  place(stand(u), C[0], 0, C[2]).scale.set(1.12, 1, 1.12);
  const W = [0, 1, 2, 3, 4, 5].map((k) => place(wedge(u, k), ...C, k * Math.PI / 3));
  // the cut lines: two radii and two side strokes for each of the three cuts
  const lines = [[90, 270], [30, 210], [330, 150]].map((pair, i) => {
    const each = pair.map((deg) => {
      const a = deg * Math.PI / 180, m = still(u, [
        [new THREE.BoxGeometry(0.008, 0.003, R - 0.015).translate(0, H + 0.002, (R - 0.015) / 2), 0x9a7f66],
        [new THREE.BoxGeometry(0.008, H - 0.035, 0.003).translate(0, H / 2, R + 0.001), 0xae987e]], 'cut' + i + deg, { glow: 0.12 });
      m.scale.set(SX, SY, SX);
      return { m: place(m, ...C, a), front: deg === 30 || deg === 330 };
    });
    return each;
  });
  const PL = [0.43, 0.012, 0.23];
  place(plate(u), ...PL); place(fork(u), 0.74, 0.004, 0.33, -1.45);
  place(glass(u), 1.39, 0, 0.08); place(napkin(u), 1.1, 0, 0.27, -0.2);
  const kn = place(knife(u), 0, 0, 0), sv = place(server(u), 0, 0, 0);
  const h = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0xe9e6de, cuff: 0x2a3766, arm: 0.45 }); set.add(h.group);
  const dab = still(u, [[ball(0.022, 0, 0, 0, 1, 0.8, 1), 0xfffbf2], [ball(0.012, 0.004, 0.016, 0), 0xfffbf2]], 'dab', { glow: 0.25, roughness: 0.95 }); set.add(dab);

  // knife: [t, x, y, z of the grip, yaw, roll] (roll PI/2 = blade straight down)
  const Y = C[1] + HV, D = Math.PI / 6;
  const cut = (t, yaw) => { const x = C[0] + Math.cos(yaw) * 0.46, z = C[2] - Math.sin(yaw) * 0.46; return [[t, x, Y + 0.17, z, yaw, 0.05], [t + 0.24, x, Y + 0.025, z, yaw, 0.36], [t + 0.42, x, Y + 0.17, z, yaw, 0.05]]; };
  const inGlass = [1.405, 0.69, 0.08, 0, Math.PI / 2 - 0.05];
  const KN = [[0, ...inGlass], [0.4, 1.4, 0.92, 0.1, 0, Math.PI / 2], [0.75, 1.4, 0.13, 0.28, 0, 0], [1.05, 1.22, 0.14, 0.27, 0, 0], [1.33, 1.45, 0.8, 0.12, 0, 0], ...cut(1.6, 0), ...cut(2.18, D), ...cut(2.76, -D),
    [3.45, 1.4, 0.92, 0.08, 0, Math.PI / 2], [3.7, ...inGlass], [LOOP, ...inGlass]];
  // the piece: [t, apex x, y, z, yaw]
  const YAW = -2.24, onPlate = [0.6, PL[1] + 0.024, 0.2, YAW];
  const PIECE = [[0, ...C, 0], [4.25, ...C, 0], [4.7, C[0], C[1] + 0.035, C[2] + 0.37, 0], [5.3, ...onPlate], [8.8, ...onPlate], [9.25, C[0], C[1] + 0.035, C[2] + 0.37, 0], [9.7, ...C, 0], [LOOP, ...C, 0]];
  const SREST = [1.36, 0.07, 0.34, -0.1];
  const under = (p) => { const [x, y, z, yaw] = p, m = 0.17; return [x + Math.sin(yaw) * m + 0.36, y + 0.028, z + Math.cos(yaw) * m, 0]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = track(KN, v);
    kn.position.copy(P(k[0], k[1], k[2])); kn.rotation.set(0, k[3], k[4], 'YZX');
    const p = track(PIECE, v);
    W[0].position.copy(P(p[0], p[1], p[2])); W[0].rotation.y = p[3]; const big = 1 + 0.13 * sm(between(v, 4.7, 5.3) - between(v, 8.8, 9.25)); W[0].scale.set(SX * big, SY * big, SX * big);
    const s = v < 3.9 ? SREST : v < 4.2 ? track([[3.9, ...SREST], [4.05, C[0] + 0.52, C[1] + 0.06, C[2] + 0.2, 0], [4.2, ...under([...C, 0])]], v)
      : v < 5.3 ? under(p) : track([[5.3, ...under(onPlate)], [5.55, onPlate[0] + 0.62, 0.1, 0.27, 0], [5.8, ...SREST]], v);
    sv.position.copy(P(s[0], s[1], s[2])); sv.rotation.y = s[3];

    const out = v > 4.25 && v < 9.7, gone = 1 - between(v, 9.55, 9.95);
    lines.forEach((pair, i) => { const on = between(v, 1.76 + i * 0.58, 1.9 + i * 0.58) * gone; for (const l of pair) { l.m.visible = on > 0.01 && !(out && l.front); l.m.scale.x = SX * on; } });

    // the hand: on the knife, on the server, one finger for the cream, then out of the way
    const grip = (obj, yaw, roll) => {
      const axis = new THREE.Vector3(-1, 0, 0).applyEuler(new THREE.Euler(0, yaw, roll, 'YZX'));
      const f = V([-0.85, -0.45, -0.28]); f.addScaledVector(axis, -0.4 * f.dot(axis)).normalize();
      const n = V([0, -1, 0.15]); n.addScaledVector(f, -n.dot(f)).normalize();
      return { at: obj.position.clone(), f, n };
    };
    const onK = grip(kn, k[3], k[4]), onS = grip(sv, s[3], 0);
    const rimA = 1.05, rim = [C[0] + Math.sin(rimA) * (RV - 0.04), Y + 0.04, C[2] + Math.cos(rimA) * (RV - 0.04)];
    const tip = track([[5.85, 1.3, 0.62, 0.2], [6.12, ...rim], [6.3, rim[0] + 0.04, rim[1] - 0.012, rim[2] + 0.04], [6.75, 1.56, 0.14, 0.32], [8.55, 1.56, 0.14, 0.32], [8.95, 1.45, 0.66, 0.22], [9.3, ...rim], [9.5, ...rim], [9.85, 1.4, 0.62, 0.2]], v);
    const point = { at: P(tip[0], tip[1], tip[2]), f: V([-0.8, -0.5, -0.33]).normalize(), n: V([0, -1, 0.3]).normalize() };
    // which of the three the hand is on, blended across the changes
    const toS = sm(between(v, 3.72, 3.98)) - sm(between(v, 5.5, 6.05)), toP = sm(between(v, 5.5, 6.05)) - sm(between(v, 9.7, 10));
    const toK = 1 - toS - toP, mix = (key) => new THREE.Vector3().addScaledVector(onK[key], toK).addScaledVector(onS[key], toS).addScaledVector(point[key], toP);
    const isP = toP > 0.5, at = mix('at'); at.y += 0.12 * u * Math.sin(Math.PI * Math.min(toS, 1)) * (v < 4.5 || v > 5.6 ? 1 : 0);
    h.pose('point', h.grip(0.025 * u), 1 - sm(between(toP, 0, 1)));
    const fingers = mix('f').normalize();
    h.place({ at, by: isP ? 'index' : 'grip', fingers, palm: mix('n').normalize(), elbow: at.clone().addScaledVector(fingers, -0.5 * u) });
    const has = v > 6.14 && v < 9.42;
    dab.visible = has; if (has) dab.position.copy(h.point('index')).add(V([-0.008 * u, -0.012 * u, 0.004 * u]));
  } };
}
export const SCENES = { 'q-strawberry-layers': make };
