// sun-hat: a straw sun hat at its real size (0.191 wide x 0.069 tall u), seen from the side, crown up: a rounded straw
// dome (lathe) 0.45 of the width across sitting on a wide flat brim of the full width whose edge droops, a red ribbon
// band 0.2 of the crown height round the crown's base, and a small red bow on the side facing the viewer.
// Origin at the bottom middle: the drooping brim edge rests on y = 0, centred on x and z.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, straw = 0xe6bd55, strawDeep = 0xc9973b, red = 0xc73b2f;   // the brim is a deeper straw: it sits
  // in the crown's shadow, and a third colour makes the parts read apart
  // 1. the crown: a rounded dome turned from its profile (r 0.043 = 0.45 of the width across, widest just above the
  //    brim, rounding over to the middle at 0.069u), closed flat underneath so nothing shows through from below
  const crown = G.lathe([[0.0005, 0.0030], [0.0400, 0.0030], [0.0430, 0.0120], [0.0425, 0.0260], [0.0395, 0.0400],
    [0.0335, 0.0530], [0.0240, 0.0625], [0.0120, 0.0675], [0.0005, 0.0690]].map(([r, y]) => [L(r), L(y)]), 0, 0, 0, 0, 0, 0, 26);
  // 2. the brim: a flat ring (lathe) of the full width, its top falling outward and its edge drooping so the outer
  //    edge is the lowest point of the hat on y = 0; the inner edge (r 0.040) tucks behind the crown wall
  const brim = G.lathe([[0.0400, 0.0035], [0.0400, 0.0115], [0.0620, 0.0100], [0.0840, 0.0050], [0.0955, 0.0023],
    [0.0840, 0.0000], [0.0620, 0.0045], [0.0400, 0.0035]].map(([r, y]) => [L(r), L(y)]), 0, 0, 0, 0, 0, 0, 26);
  // 3. the ribbon band: red, 0.2 of the crown height (0.0132u) round the crown's base, standing 0.0035u out of it
  const band = G.cyl(L(0.0465), L(0.0465), L(0.0132), 0, L(0.0116), 0, 0, 0, 0, 28);
  // 4. the bow: a knot and two flattened loops on the band's viewer side, standing out of it
  const knot = G.sphere(L(0.0045), 0, L(0.0128), L(0.0470), 1.1, 0.9, 0.75);
  const loop = (x) => G.sphere(L(0.0060), L(x), L(0.0140), L(0.0455), 1.4, 0.75, 0.55);
  const hat = solidProp([[crown, straw], [brim, strawDeep], [band, red], [knot, red], [loop(-0.0101), red], [loop(0.0101), red]],
    0.3, { roughness: 0.85 });
  hat.name = 'sun-hat';
  return hat;
}