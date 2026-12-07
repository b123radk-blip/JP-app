// cooking-pot: a metal cooking pot with a lid at its real size (about 0.17 x 0.095 x 0.127 u), seen from the side,
// handles along x: a short wide steel-grey pot (lathe, r 0.064, 0.057 tall) with a darker bottom band, a silvery
// shallow domed lid just wider than the pot with a round black knob on top, and two dark loop handles sticking out
// left and right just under the rim. Three draw calls: the pot (body + band), the lid (disc + dome + knob), the
// handles (two ear-shaped loops). Rests on y = 0, centred on x and z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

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
  // 3. the handles: two stubby dark ear-loops sticking out 0.021 past the pot wall each side, just under the rim.
  //    Each is the picture-book shape: a thick rounded outline with a small hole, pushed out along z (0.014 deep),
  //    so every view sees a chunky handle end, never the thin slit a flat wire loop makes seen edge-on.
  const ear = () => {
    const s = S.poly([[0.0560, 0.0505], [0.0700, 0.0530], [0.0800, 0.0495], [0.0850, 0.0420], [0.0800, 0.0340],
      [0.0700, 0.0305], [0.0560, 0.0330]].map(([x, y]) => [L(x), L(y)]), L(0.0035));
    const hole = new THREE.Path();
    hole.absarc(L(0.0725), L(0.0420), L(0.0058), 0, Math.PI * 2, true);
    s.holes.push(hole);
    return G.slab(s, L(0.0140), 0.2);
  };
  const handles = solidProp(P.mirror([[ear(), dark]], 'x'), 0.25, { roughness: 0.6 });
  return new THREE.Group().add(pot, lid, handles);
}