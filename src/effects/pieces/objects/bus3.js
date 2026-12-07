// bus3: a city bus seen from the side, front toward +x, resting on y = 0, real 11 x 3 x 2.5 m = 5.83 x 1.59 x 1.325 u.
// Three draw calls: body (one bright red rounded side-profile slab, front face at x 2.855, roof at 1.56, rear at -2.915),
// glass & face (a big pale-blue windscreen across the front in a dark trim frame, with the glass wrapping round BOTH
// front corners onto the sides, six large pale-blue windows along BOTH sides, a tall dark double door near the front
// on +z with two vertical windows, a lit yellow destination sign over the windscreen, two pale headlights, and two red
// tail lights on the back), running gear (four big black tyres with grey hubs, one under the front third at x 1.60,
// one under the back third at x -1.90, mirrored to both sides).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function bus3(u, opts = {}) {
  const RED = 0xd23a2e, GLASS = 0xcfeaf7, DARK = 0x2c2f36, TYRE = 0x1e1e22, SIGN = 0xffd95c, TAIL = 0xff5a4a;
  // body: side profile in u; nose face at 2.855, sloped roof corner, roof at 1.56, rounded rear at -2.915
  const body = G.slab(S.poly([
    [2.855 * u, 0.18 * u], [2.855 * u, 1.38 * u], [2.52 * u, 1.56 * u], [-2.68 * u, 1.56 * u],
    [-2.915 * u, 1.32 * u], [-2.915 * u, 0.34 * u], [-2.80 * u, 0.18 * u],
  ], 1.24 * u, 0.12), 1.325 * u, 0.14);
  // the front: a dark trim frame nearly as wide as the bus (y 0.76 to 1.48, z +-0.58) with the big pale-blue
  // windscreen standing proud of it (y 0.82 to 1.42, z +-0.52), so the front reads as one large window in a frame
  const windY = 1.12 * u;
  const windTrim = G.box(0.04 * u, 0.72 * u, 1.16 * u, 2.865 * u, windY, 0);
  const windscreen = G.box(0.04 * u, 0.60 * u, 1.04 * u, 2.885 * u, windY, 0);
  // the wrap: the same pale-blue glass carries round both front corners onto the sides (x 2.58 to 2.82, standing
  // 0.02 u proud of the side) inside a dark trim, so the window band runs from side, round the corner, to side
  const wrapTrim = P.mirror([[G.box(0.30 * u, 0.72 * u, 0.035 * u, 2.70 * u, windY, 0.668 * u), DARK]], 'z');
  const wrapGlass = P.mirror([[G.box(0.24 * u, 0.60 * u, 0.035 * u, 2.70 * u, windY, 0.688 * u), GLASS]], 'z');
  // six large windows along the side, both sides; centres from x 1.15 to -2.45, 0.54 wide, y 0.80 to 1.38
  const sideWins = P.mirror(P.row(6, [1.15 * u, 1.09 * u, 0.665 * u], [-2.45 * u, 1.09 * u, 0.665 * u],
    (x, y, z) => [G.slab(S.roundRect(0.54 * u, 0.58 * u, 0.05 * u, x, y), 0.03 * u, 0.25).translate(0, 0, z), GLASS]), 'z');
  // door: a tall dark double door near the front on +z only, with two vertical windows, standing proud of the side
  const door = G.slab(S.roundRect(0.52 * u, 1.20 * u, 0.04 * u, 2.15 * u, 0.82 * u), 0.05 * u, 0.2).translate(0, 0, 0.6625 * u);
  const doorWins = [2.03 * u, 2.27 * u].map((x) =>
    G.slab(S.roundRect(0.13 * u, 0.82 * u, 0.04 * u, x, 0.92 * u), 0.03 * u, 0.25).translate(0, 0, 0.685 * u));
  // the front face: a lit yellow destination sign over the windscreen at the roof line, two round headlights below
  const sign = G.box(0.10 * u, 0.12 * u, 0.92 * u, 2.86 * u, 1.49 * u, 0);
  const lamps = [-0.42, 0.42].map((z) => [G.cyl(0.085 * u, 0.085 * u, 0.04 * u, 2.87 * u, 0.56 * u, z * u, 0, 0, Math.PI / 2, 14), 0xfff3c4]);
  // the back: two red tail lights low down (the rear wall itself stays plain red, as a real bus's does)
  const tails = [-0.42, 0.42].map((z) => [G.box(0.03 * u, 0.14 * u, 0.16 * u, -2.925 * u, 0.52 * u, z * u), TAIL]);
  // wheels: tyres r 0.28 under the front and back thirds, both sides, hubs on the outer faces
  const wheels = [];
  for (const x of [1.60, -1.90]) for (const z of [0.60, -0.60]) wheels.push(...P.wheel(0.28 * u, 0.16 * u, x * u, 0.28 * u, z * u, { tyre: TYRE }));
  return new THREE.Group().add(
    solidProp([[body, RED]]),
    solidProp([[windTrim, DARK], [windscreen, GLASS], ...wrapTrim, ...wrapGlass, ...sideWins,
      [door, DARK], [doorWins[0], GLASS], [doorWins[1], GLASS], [sign, SIGN], ...lamps, ...tails], 0.45),
    solidProp(wheels)
  );
}
