// では: the concert hall: curtain, stage, podium and stand, and the players (simple dark figures, a moving head and bow arm each).
import * as THREE from 'three';
import { still, lathe, ball, tube, pillow } from './toy-people-kit.js';
import { floorY, box, stick, orb, prop, floor } from './q-come-on-parts.js';

const DARK = 0x1c1f2e, SHIRT = 0xd8d4c8, SKIN = 0xd9a482, AMBER = 0xc9762c, EBONY = 0x1a100c, GOLD = 0xe4bd5c;

export function hall(u, L) {
  const list = [...floor(0.2, 1.46, -0.42, 0x6e4526, 0x4a2c18, 12)];
  // a curtain in soft folds
  const geo = new THREE.PlaneGeometry(1.14, 1.1, 90, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * Math.sin(p.getX(i) * 62));
  geo.computeVertexNormals(); geo.translate(0.89, floorY(-0.41) + 0.54, -0.43);
  list.push([geo, 0x4a121c], box(1.17, 0.07, 0.07, 0.89, floorY(-0.41) + 1.1, -0.42, 0x32101a, 0.4));
  return prop(u, L, list, 'hall', { glow: 0.14, roughness: 0.8 });
}

export function podium(u, L, x, z) {
  const b = floorY(z);
  return prop(u, L, [box(0.24, 0.07, 0.2, x, b + 0.02, z, 0x7c1f2a, 0.15), box(0.25, 0.012, 0.21, x, b + 0.058, z, GOLD)], 'podium');
}
export function desk(u, L, x, z) {
  const b = floorY(z);
  return prop(u, L, [stick([[x, b + 0.03, z], [x, b + 0.42, z]], 0.009, EBONY), box(0.09, 0.015, 0.09, x, b + 0.01, z, EBONY),
    [pillow(0.14, 0.014, 0.17, 0.12).rotateZ(0.45).translate(x, b + 0.44, z), 0x2a1a12], [pillow(0.1, 0.006, 0.13, 0.1).rotateZ(0.45).translate(x - 0.004, b + 0.452, z), 0xf4ead0]], 'music-stand', { roughness: 0.45 });
}

// the outline of a violin or cello, standing along y, middle at 0
function fiddle(s) {
  const o = new THREE.Shape(), P = (x, y) => [x * s, y * s];
  o.moveTo(0, -0.5 * s);
  o.bezierCurveTo(...P(0.34, -0.5), ...P(0.36, -0.2), ...P(0.17, -0.1));
  o.bezierCurveTo(...P(0.12, 0), ...P(0.12, 0.04), ...P(0.2, 0.1));
  o.bezierCurveTo(...P(0.34, 0.2), ...P(0.24, 0.45), ...P(0, 0.45));
  o.bezierCurveTo(...P(-0.24, 0.45), ...P(-0.34, 0.2), ...P(-0.2, 0.1));
  o.bezierCurveTo(...P(-0.12, 0.04), ...P(-0.12, 0), ...P(-0.17, -0.1));
  o.bezierCurveTo(...P(-0.36, -0.2), ...P(-0.34, -0.5), ...P(0, -0.5));
  return new THREE.ExtrudeGeometry(o, { depth: s * 0.1, bevelEnabled: true, bevelSize: s * 0.03, bevelThickness: s * 0.03, curveSegments: 10 }).translate(0, 0, -s * 0.05);
}
const instrument = (s, pos, rz, ry = 0) => {
  const at = (g) => g.rotateZ(rz).rotateY(ry).translate(...pos);
  return [[at(fiddle(s)), AMBER], [at(pillow(s * 0.08, s * 0.75, s * 0.06, 0.3).translate(0, s * 0.45, s * 0.1)), EBONY],
    [at(ball(s * 0.07, 0, s * 0.85, s * 0.1)), AMBER], [at(pillow(s * 0.18, s * 0.04, s * 0.04, 0.3).translate(0, -s * 0.18, s * 0.12)), EBONY]];
};

// Players in their own frame: feet at 0, facing -x (the conductor), turned a little to the viewer. kind 'violin' | 'cello'
export function player(u, kind, seed) {
  const g = new THREE.Group(); g.name = `player-${kind}`;
  const sit = kind === 'cello', hy = sit ? 0.2 : 0.27, dress = seed % 2 ? 0x25283c : DARK;
  const body = [[lathe([[0.001, 0], [0.062, 0.005], [0.066, 0.08], [0.052, 0.17], [0.062, 0.21], [0.03, 0.245], [0.001, 0.25]], 0.75).translate(0, hy, 0), dress],
    box(0.012, 0.09, 0.035, -0.052, hy + 0.17, 0, SHIRT, 0.4)];
  for (const s of [-1, 1]) {
    if (sit) body.push(stick([[0, hy + 0.01, s * 0.03], [-0.13, hy + 0.01, s * 0.06], [-0.14, 0.02, s * 0.065]], 0.025, DARK));
    else body.push(stick([[0, hy + 0.02, s * 0.028], [0, 0.02, s * 0.032]], 0.025, DARK));
    body.push(box(0.065, 0.026, 0.038, sit ? -0.15 : -0.014, 0.013, s * (sit ? 0.065 : 0.032), EBONY, 0.5));
  }
  if (sit) body.push(box(0.11, 0.022, 0.11, 0.02, hy - 0.015, 0, 0x3a1c14), stick([[0.06, hy - 0.02, 0], [0.07, 0.01, 0]], 0.009, EBONY));
  // the instrument and the arm that holds it
  const fr = sit ? { s: 0.25, pos: [-0.11, 0.2, 0.05], rz: -0.16, ry: -0.35 } : { s: 0.16, pos: [-0.11, hy + 0.23, 0.035], rz: 1.35, ry: -0.3 };
  body.push(...instrument(fr.s, fr.pos, fr.rz, fr.ry));
  if (sit) body.push(stick([[-0.11, 0.06, 0.05], [-0.11, 0.015, 0.05]], 0.005, EBONY));
  const hold = sit ? [-0.085, hy + 0.2, 0.07] : [-0.19, hy + 0.245, 0.09];
  body.push(stick([[0, hy + 0.205, -0.055], sit ? [-0.05, hy + 0.12, -0.08] : [-0.11, hy + 0.14, -0.04], hold], 0.019, dress), orb(0.022, ...hold, SKIN));
  g.add(still(u, body, 'player-body', { glow: 0.3, roughness: 0.4 }));

  const head = new THREE.Group(); head.name = 'player-head'; head.position.set(0, (hy + 0.305) * u, 0); head.rotation.order = 'YZX';
  const hair = [0x2a1a12, 0x6a4024, 0x14100e, 0x8a8680][seed % 4];
  head.add(still(u, [orb(0.066, 0, 0, 0, SKIN), orb(0.069, 0.012, 0.014, -0.002, hair, 1, 0.98, 1), orb(0.01, -0.062, 0.004, 0.023, EBONY), orb(0.01, -0.062, 0.004, -0.023, EBONY),
    orb(0.011, -0.067, -0.015, 0, 0xc98e70), ...(seed % 2 ? [orb(0.035, 0.07, 0.02, 0, hair)] : [])], 'head'));
  g.add(head);

  // the bow arm pivots at the near shoulder: hand and bow move together
  const arm = new THREE.Group(); arm.name = 'bow-arm'; const sh = [0, hy + 0.205, 0.06];
  arm.position.set(sh[0] * u, sh[1] * u, sh[2] * u);
  const hand = sit ? [-0.11, -0.085, 0.07] : [-0.1, -0.005, 0.085];
  const tip = sit ? [hand[0] - 0.19, hand[1] + 0.01, 0.07] : [hand[0] - 0.14, hand[1] + 0.11, 0.02];
  arm.add(still(u, [stick([[0, 0, 0], sit ? [0.01, -0.1, 0.05] : [-0.02, -0.09, 0.07], hand], 0.019, dress), orb(0.023, ...hand, SKIN),
    stick([[hand[0] + (hand[0] - tip[0]) * 0.18, hand[1] + (hand[1] - tip[1]) * 0.18, hand[2]], tip], 0.0045, 0xf3dfae), orb(0.01, ...tip, 0xf3dfae)], 'arm-bow', { glow: 0.45 }));
  g.add(arm);
  return { g, head, arm };
}

export function harpAndDrum(u, L) {
  const hx = 1.33, hz = -0.3, b = floorY(hz), list = [];
  list.push(stick([[hx + 0.07, b, hz], [hx + 0.075, b + 0.62, hz]], 0.014, GOLD), stick([[hx + 0.075, b + 0.62, hz], [hx + 0.02, b + 0.57, hz], [hx - 0.04, b + 0.62, hz], [hx - 0.1, b + 0.58, hz]], 0.013, GOLD),
    stick([[hx - 0.1, b + 0.58, hz], [hx + 0.06, b + 0.05, hz]], 0.02, GOLD), orb(0.024, hx + 0.075, b + 0.645, hz, GOLD), box(0.12, 0.03, 0.08, hx + 0.04, b + 0.015, hz, GOLD));
  for (let i = 1; i < 9; i++) { const k = i / 9, x = hx - 0.1 + 0.16 * k; list.push(stick([[x, b + 0.58 - 0.53 * k, hz], [x, b + 0.585, hz]], 0.0018, 0xfff1c4, 2)); }
  const dx = 0.99, dz = -0.34, d = floorY(dz);
  list.push([lathe([[0.001, 0.07], [0.07, 0.085], [0.11, 0.15], [0.12, 0.23], [0.001, 0.235]]).translate(dx, d, dz), 0xb4702e],
    [lathe([[0.001, 0.236], [0.115, 0.236], [0.122, 0.228], [0.115, 0.222]]).translate(dx, d, dz), 0xf0e6cc], ...[-0.07, 0.07].map((o) => stick([[dx + o, d, dz], [dx + o, d + 0.13, dz]], 0.008, EBONY)));
  return prop(u, L, list, 'harp-drum', { glow: 0.3, roughness: 0.3 });
}
