// train-car: one commuter train carriage from the side, length along x, resting on y = 0, learner's side at +z.
// Three draw calls: body (silver rounded-corner slab + green stripe along the whole side at window-bottom height),
// side details (four dark doors with a small window each, eleven pale-blue windows, mirrored to both sides),
// running gear (two bogies of black wheels with grey hubs, dark bogie frames, a thin dark diamond pantograph on the roof).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, SILVER = 0xf2f5f7, GREEN = 0x2fa14b, PALE = 0x9ccfe8, DOOR = 0x4d5761, DARK = 0x2f343a;
  // body: long rounded-corner side profile (roof corners rounded), 1.42 u deep, bevel rounds the roof edges
  const body = G.slab(S.poly([[-5.3, 0.42], [5.3, 0.42], [5.3, 1.8], [-5.3, 1.8]].map(([x, y]) => [L(x), L(y)]), L(0.2)), L(1.42), 0.2, { curveSegments: 4 });
  // side details, one side, then P.mirror across z
  const win = (x, y, z) => [G.slab(S.roundRect(L(0.42), L(0.48), L(0.05), L(x), L(y)), L(0.02), 0, { curveSegments: 2 }).translate(0, 0, L(z)), PALE];
  const door = (x, y, z) => [G.slab(S.roundRect(L(0.62), L(1.26), L(0.05), L(x), L(1.11)), L(0.02), 0, { curveSegments: 2 }).translate(0, 0, L(z)), DOOR];
  const dwin = (x, y, z) => [G.slab(S.roundRect(L(0.34), L(0.46), L(0.03), L(x), L(1.44)), L(0.02), 0, { curveSegments: 2 }).translate(0, 0, L(z)), PALE];
  const wins = [...P.row(3, [-3.25, 1.26, 0.715], [-2.05, 1.26, 0.715], win),
    ...P.row(3, [-0.62, 1.26, 0.715], [0.62, 1.26, 0.715], win),
    ...P.row(3, [2.05, 1.26, 0.715], [3.25, 1.26, 0.715], win),
    win(-4.75, 1.26, 0.715), win(4.75, 1.26, 0.715)];
  const doors = P.row(4, [-3.975, 0, 0.715], [3.975, 0, 0.715], door);
  const dwins = P.row(4, [-3.975, 0, 0.73], [3.975, 0, 0.73], dwin);
  // running gear: two bogies near each end (2 axles each), bogie frames, thin diamond pantograph on the roof at x = 2
  const a = 0.3805;   // pantograph arm angle (rise 0.22 over run 0.55)
  const arm = (x, y, ang) => [G.box(L(0.62), L(0.035), L(0.035), L(x), L(y), 0, ang), DARK];
  const gear = [[G.box(L(1.5), L(0.18), L(0.6), L(-4.2), L(0.33)), DARK], [G.box(L(1.5), L(0.18), L(0.6), L(4.2), L(0.33)), DARK],
    arm(2.275, 1.91, a), arm(1.725, 1.91, -a), arm(2.275, 2.13, Math.PI - a), arm(1.725, 2.13, a - Math.PI),
    [G.box(L(0.7), L(0.035), L(0.05), L(2.0), L(2.25)), DARK]];
  for (const s of [1, -1]) for (const x of [-4.72, -3.68, 3.68, 4.72]) gear.push(...P.wheel(L(0.21), L(0.12), L(x), L(0.21), L(s * 0.56)));
  return new THREE.Group().add(
    solidProp([[body, SILVER], ...P.mirror([[G.box(L(10.5), L(0.16), L(0.02), 0, L(0.9), L(0.74)), GREEN]])]),
    solidProp([...P.mirror(wins), ...P.mirror(doors), ...P.mirror(dwins)]),
    solidProp(gear)
  );
}