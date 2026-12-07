// bus3: a city bus seen from the side, front toward +x, resting on y = 0, real 11 x 3 x 2.5 m = 5.83 x 1.59 x 1.325 u.
// Three draw calls: body (one bright red rounded side-profile slab, flat vertical nose at x 2.75, flat rear at -2.915),
// glass & door (a pale-blue wrap-around front window: a curved glass band across the nose over a dark panel, six large
// pale-blue windows along BOTH sides, a tall dark double door near the front on +z with two vertical windows, and a
// lit yellow sign box over the front window), running gear (four big black tyres with grey hubs, one under the front
// third at x 1.60, one under the back third at x -1.90, mirrored to both sides).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function bus3(u, opts = {}) {
  const RED = 0xd23a2e, GLASS = 0xcfeaf7, DARK = 0x2c2f36, TYRE = 0x1e1e22, SIGN = 0xffd95c;
  // body: side profile in u; nose vertical at 2.75 up to the sloped roof corner, roof at 1.56, flat rear at -2.915
  const body = G.slab(S.poly([
    [2.75 * u, 0.18 * u], [2.75 * u, 1.38 * u], [2.52 * u, 1.56 * u], [-2.68 * u, 1.56 * u],
    [-2.915 * u, 1.32 * u], [-2.915 * u, 0.34 * u], [-2.80 * u, 0.18 * u],
  ], 0.12 * u), 1.325 * u, 0.14);
  // wrap-around front window: a curved glass band (cylinder segment, axis vertical) across the nose, bulging to the
  // full length x 2.915 at the centre and rounding back toward the sides, over a dark panel so it reads as glass
  const R = 1.5 * u, xc = 2.915 * u - R, a = 0.38, windY = 1.16 * u, windH = 0.52 * u;
  const windscreen = new THREE.CylinderGeometry(R, R, windH, 16, 1, true, Math.PI / 2 - a, 2 * a).translate(xc, windY, 0);
  const darkPanel = G.box(0.02 * u, 0.60 * u, 1.14 * u, 2.765 * u, windY, 0);
  // six large windows along the side, both sides; centres from x 1.15 to -2.45, 0.54 wide, y 0.80 to 1.38
  const sideWins = P.mirror(P.row(6, [1.15 * u, 1.09 * u, 0.665 * u], [-2.45 * u, 1.09 * u, 0.665 * u],
    (x, y, z) => [G.slab(S.roundRect(0.54 * u, 0.58 * u, 0.05 * u, x, y), 0.03 * u, 0.25).translate(0, 0, z), GLASS]), 'z');
  // door: a tall dark double door near the front on +z only, with two vertical windows, standing proud of the side
  const door = G.slab(S.roundRect(0.52 * u, 1.20 * u, 0.04 * u, 2.15 * u, 0.82 * u), 0.05 * u, 0.2).translate(0, 0, 0.6625 * u);
  const doorWins = [2.03 * u, 2.27 * u].map((x) =>
    G.slab(S.roundRect(0.13 * u, 0.82 * u, 0.04 * u, x, 0.92 * u), 0.03 * u, 0.25).translate(0, 0, 0.685 * u));
  // sign box over the front window, lit
  const sign = G.box(0.10 * u, 0.13 * u, 0.90 * u, 2.80 * u, 1.475 * u, 0);
  // wheels: tyres r 0.28 under the front and back thirds, both sides, hubs on the outer faces
  const wheels = [];
  for (const x of [1.60, -1.90]) for (const z of [0.60, -0.60]) wheels.push(...P.wheel(0.28 * u, 0.16 * u, x * u, 0.28 * u, z * u, { tyre: TYRE }));
  return new THREE.Group().add(
    solidProp([[body, RED]]),
    solidProp([[windscreen, GLASS], [darkPanel, DARK], ...sideWins, [door, DARK], [doorWins[0], GLASS], [doorWins[1], GLASS], [sign, SIGN]], 0.45),
    solidProp(wheels)
  );
}