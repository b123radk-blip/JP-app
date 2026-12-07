// cooking-pot: a metal cooking pot with a lid at its real size (about 0.17 x 0.095 x 0.127 u), seen from the side,
// handles along x: a short wide steel-grey pot (lathe, r 0.064, 0.057 tall) with a darker bottom band, a silvery
// shallow domed lid just wider than the pot with a round black knob on top, and two dark loop handles sticking out
// left and right just under the rim. Three draw calls: the pot (body + band), the lid (disc + dome + knob), the
// handles (two tube loops). Rests on y = 0, centred on x and z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, y]) => [L(r), L(y)]);
  const steel = 0x8f959e, band = 0x3a3f47, silver = 0xb9c0c9, black = 0x17171c, dark = 0x26262c;
  // 1. the pot: a short wide lathe cylinder (belly r 0.0637, rim folded back at 0.057) with a darker bottom band as a
  //    lathe shell a hair outside the pot's lower wall (its floor lifted 0.0006 so nothing fights the pot's bottom)
  const pot = solidProp([[G.lathe(prof([[0, 0], [0.0500, 0], [0.0580, 0.0030], [0.0625, 0.0090], [0.0637, 0.0200],
    [0.0637, 0.0500], [0.0622, 0.0570], [0.0580, 0.0568]]), 0, 0, 0, 0, 0, 0, 30), steel],
    [G.lathe(prof([[0, 0.0006], [0.0508, 0.0006], [0.0588, 0.0034], [0.0633, 0.0092], [0.0645, 0.0140],
    [0.0638, 0.0148]]), 0, 0, 0, 0, 0, 0, 30), band]], 0.30, { roughness: 0.35 });
  pot.name = 'cooking-pot';
  // 2. the lid: a silver disc a little wider than the pot sitting on the rim, a shallow dome over it, and a round
  //    black knob (stem + squashed sphere) reaching the top of the object (0.095)
  const lid = solidProp([[G.cyl(L(0.0680), L(0.0680), L(0.0045), 0, L(0.0592), 0, 0, 0, 0, 30), silver],
    [G.dome(L(0.0580), L(0.0105), 0, L(0.0615), 0), silver],
    [G.cyl(L(0.0032), L(0.0032), L(0.0090), 0, L(0.0765), 0, 0, 0, 0, 10), black],
    [G.sphere(L(0.0128), 0, L(0.0830), 0, 1, 0.94, 1), black]], 0.40, { roughness: 0.30 });
  // 3. the handles: two dark tube loops sticking out 0.02 past the pot wall each side, just under the rim
  const loop = (s) => [[0.0600, 0.0480], [0.0740, 0.0505], [0.0810, 0.0460], [0.0815, 0.0380], [0.0750, 0.0325],
    [0.0605, 0.0340]].map(([x, y]) => [L(s * x), L(y)]);
  const handles = solidProp([[G.tube(loop(1), L(0.0035), false, 40), dark], [G.tube(loop(-1), L(0.0035), false, 40), dark]],
    0.25, { roughness: 0.6 });
  return new THREE.Group().add(pot, lid, handles);
}