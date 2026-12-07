// polish-cloth: a soft cleaning cloth folded into a round pad, at its real size (0.069 x 0.026 x 0.069 u), length along x,
// front toward +z. A flat folded pad of cloth (a light-yellow top layer over a slightly turned darker underside layer, so
// its lower edge shows a shade darker all round) sitting high, with the cloth's four loose CORNERS hanging over the pad's
// four corners and down below it to soft points - each a different length and width, so nothing about them is even; one
// darker fold crease band lies across the whole top from edge to edge, with two soft wrinkles either side of it.
// Origin at the bottom middle: the hanging tips are the lowest points (y 0.0015), centred on x and z.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, D = Math.PI / 180, cloth = 0xf0d878, under = 0xb08626, crease = 0x8a6410, wrinkle = 0xdfbc55;
  // light yellow cloth on top, a shade darker underneath, the crease darker still and the wrinkles between
  // (cloth: no shine)

  // 1. the pad: two layers of the folded cloth, each a soft squarish round (16 points round a squircle, wobbled by two
  //    sines: cloth folds along its rim, never a machined box nor a ball) given a little thickness, drawn in x-y and
  //    turned over to lie flat, its edges only lightly rounded so it reads as a folded pad and not a cushion. The
  //    underside layer is smaller and turned against the top one, the way folded layers sit.
  const squircle = (h, wob, phase) => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + phase, c = Math.cos(a), s = Math.sin(a), n = 3.2;
    const r = h / Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n);
    const w = 1 + wob * (0.65 * Math.sin(3 * a + phase) + 0.35 * Math.sin(5 * a - phase));
    return [L(c * r * w), L(s * r * w)];
  });
  const layer = (h, wob, phase, y0, y1, turn) => G.slab(S.poly(squircle(h, wob, phase), L(0.004)), L(y1 - y0), 0.22)
    .rotateX(-Math.PI / 2).rotateY(turn).translate(0, L((y0 + y1) / 2), 0);
  const bottom = layer(0.0270, 0.060, 1.1, 0.0088, 0.0122, 0.26);   // the underside: its lower edge shows darker
  const top = layer(0.0325, 0.070, 0.0, 0.0112, 0.0228, 0);         // the top layer: y 0.0112..0.0228, overhanging it

  // 2. the four loose corners: sheets of cloth that leave the pad under its top surface at one of its four corners,
  //    curve over the rim and hang down past the pad's underside to a soft point, flaring a little away as they go (a
  //    draped corner, not a tab). Each is drawn in x-y for a corner at 0 degrees; `narrow` then squeezes its width
  //    across as it hangs, so it is a soft downward triangle with a cloth point and no straight edge, and `ang` turns
  //    it to the corner it belongs to. Every corner takes its own reach, tip height and width: cloth is never even.
  const drape = (rim, reach, tipY) => {
    const pts = [[rim - 0.021, 0.0198], [rim - 0.009, 0.0216], [rim, 0.0198]];
    for (const s of [0.28, 0.55, 0.80, 1]) {   // the outside of the drape, curving down and out to the tip
      pts.push([rim + (reach - rim) * (0.30 * s + 0.70 * s * s), tipY + (0.0198 - tipY) * Math.pow(1 - s, 1.25)]);
    }
    for (const s of [0.78, 0.52, 0.26]) {      // back up the inside of the drape, 0.004 closer to the pad
      pts.push([rim + (reach - rim) * (0.30 * s + 0.70 * s * s) - 0.0042,
        tipY + 0.0012 + (0.0198 - tipY) * Math.pow(1 - s, 1.25)]);
    }
    pts.push([rim - 0.011, 0.0150], [rim - 0.021, 0.0142]);
    return S.poly(pts.map(([x, y]) => [L(x), L(y)]), L(0.0016));
  };
  const narrow = (g, yTop, yTip, s1) => {   // squeeze the width across z as the cloth hangs: full at the pad's rim
    const p = g.attributes.position;      // (yTop), narrowing to s1 of it at the tip (yTip), so a corner seen face on is
    for (let i = 0; i < p.count; i++) {   // a soft triangle pointing down, and none of its edges are straight
      const t = Math.min(1, Math.max(0, (yTop - p.array[i * 3 + 1]) / (yTop - yTip))); p.array[i * 3 + 2] *= 1 + (s1 - 1) * t;
    }
    p.needsUpdate = true; return g;
  };
  const corner = (rim, reach, tipY, wide, ang) => narrow(G.slab(drape(rim, reach, tipY), L(wide), 0.15,
    { curveSegments: 5 }), L(0.0198), L(tipY), 0.42).rotateY(ang * D);
  const hangs = [corner(0.0355, 0.0425, 0.0015, 0.030, 45), corner(0.0355, 0.0400, 0.0028, 0.024, 135),
    corner(0.0355, 0.0385, 0.0012, 0.028, 225), corner(0.0355, 0.0415, 0.0024, 0.021, 315)];

  // 3. the fold crease: one band across the whole top, edge to edge, darker than the cloth and standing 0.003 out,
  //    flattened and widened so it reads as a folded line from above and as a ridge along the top from the side; its
  //    ends reach the pad's side edges
  const cre = G.tube([[-0.0300, 0.0208, 0.0008], [-0.019, 0.0228, -0.0008], [-0.006, 0.0240, 0.0008],
    [0.006, 0.0238, -0.0008], [0.019, 0.0224, 0.0008], [0.0300, 0.0204, 0]].map(([x, y, z]) => [L(x), L(y), L(z)]),
  L(0.0038), false, 30).translate(0, -L(0.0223), 0).scale(1, 0.62, 2.6).translate(0, L(0.0223), 0);
  // 4. two soft wrinkles on the top, one either side of the crease
  const wr = [[-0.017, 0.0222, 0.016], [-0.005, 0.0238, 0.013], [0.007, 0.0234, 0.015], [0.016, 0.0218, 0.019]]
    .map(([x, y, z]) => [L(x), L(y), L(z)]);
  const wrinkles = [G.tube(wr, L(0.0014), false, 18), G.tube(wr.map(([x, y, z]) => [x, y, -z]), L(0.0014), false, 18)];

  const clothProp = solidProp([[top, cloth], [bottom, under], [cre, crease], ...hangs.map((g) => [g, cloth]),
    ...wrinkles.map((g) => [g, wrinkle])], 0.25, { roughness: 0.9 });
  clothProp.name = 'polish-cloth';
  return clothProp;
}