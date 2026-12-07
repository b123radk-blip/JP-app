// polish-cloth: a soft cleaning cloth folded into a round pad, at its real size (0.069 x 0.026 x 0.069 u), length along x,
// front toward +z. ONE soft light-yellow pad of cloth, low and wide: its bottom edge is one shade darker (the pad's own
// underside, the same outline - no step, no ledge), with the cloth's four loose CORNERS drooping over the pad's FOUR
// SIDES (one each, off each side's middle, unequal in reach, tip height and width): each corner is a WIDE soft sheet of
// cloth that crosses the pad's rim and hangs down over the side to a broad rounded tip near the ground - cloth
// drooping over an edge, never fins, shards or plates. On top, ONE fold crease line (a thin tapering darker line,
// nearly flush - a raised ridge reads as a stick) with two soft wrinkles of the cloth's OWN colour sunk into the top
// (shading only, never bars). Origin at the bottom middle: the hanging tips are the lowest points, centred on x and z.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, D = Math.PI / 180, cloth = 0xf0d878, under = 0xc79a4e, crease = 0xf0d878, wrinkle = 0xf7e08a;
  // light yellow cloth, its underside one shade darker, the crease line a shade darker still, the wrinkles a shade
  // lighter but sunk almost flush: soft shading on the top, never raised bars

  // 1. the pad: low and wide, a soft round (16 points round a roundish squircle, its rim wobbled by two sines so cloth
  //    folds along it: the outline undulates and is never a machined rounded rectangle nor a ball), lightly rounded so
  //    it reads as a folded pad and not a cushion. The underside is the SAME outline as a thin layer under it
  //    (overlapping, no step between them), one shade darker: from the side the pad's bottom edge is visibly darker.
  const squircle = (h, wob, phase) => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + phase, c = Math.cos(a), s = Math.sin(a), n = 2.8;
    const r = h / Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n);
    const w = 1 + wob * (0.65 * Math.sin(3 * a + phase) + 0.35 * Math.sin(5 * a - phase));
    return [L(c * r * w), L(s * r * w)];
  });
  const layer = (h, wob, y0, y1) => G.slab(S.poly(squircle(h, wob, 0), L(0.004)), L(y1 - y0), 0.16)
    .rotateX(-Math.PI / 2).translate(0, L((y0 + y1) / 2), 0);
  const bottom = layer(0.0280, 0.030, 0.0000, 0.0062);   // the underside: a shade darker, tucked a little UNDER the top
  const top = layer(0.0280, 0.030, 0.0048, 0.0195);      // the pad: y 0.0060..0.0195, low and wide, overhanging the fold

  // 2. the four loose corners: WIDE soft sheets of cloth that leave the pad under its top surface over the middle of
  //    one of its four sides, cross the rounded rim, and hang down over the side - flaring only a little (the tip
  //    stays close above the pad's footprint), broad and rounded at the tip, hanging to near the ground. Each is drawn
  //    in x-y for a corner at 0 degrees; `narrow` squeezes its width gently across as it hangs (0.68 - the tip stays
  //    broad and soft), and `ang` turns it to the side it belongs to. One over each side, off its middle, each with
  //    its own reach, tip height and width: cloth is never even, and every side shows hanging cloth.
  const drape = (rim, reach, tipY) => {
    // the corner starts INSIDE the pad under its top surface (y ~0.0158, the top ends at 0.0195), rises over the
    // rounded rim and hangs down over the side: a broad soft flap with a ROUNDED tip (the outline turns through the
    // tip in three points, so no corner is ever sharp), hanging close to the pad. Nothing lies ON the top.
    const pts = [[rim - 0.018, 0.0150], [rim - 0.008, 0.0178], [rim + 0.002, 0.0184]];
    for (const s of [0.35, 0.65, 0.88]) {     // over the rim, then down and a little out
      pts.push([rim + 0.002 + (reach - rim - 0.002) * (0.30 * s + 0.70 * s * s), tipY + 0.0050 + (0.0134 - 0.0050) * Math.pow(1 - s, 1.3)]);
    }
    pts.push([reach + 0.0014, tipY + 0.0034], [reach, tipY + 0.0012], [reach - 0.0018, tipY + 0.0006]);   // the rounded tip
    for (const s of [0.88, 0.65, 0.35]) {     // back up the inside, a hair closer to the pad
      pts.push([rim + 0.002 + (reach - rim - 0.002) * (0.30 * s + 0.70 * s * s) - 0.0052,
        tipY + 0.0012 + (0.0172 - 0.0012) * Math.pow(1 - s, 1.3)]);
    }
    pts.push([rim - 0.008, 0.0118], [rim - 0.018, 0.0112]);   // the corner's underside, back into the pad
    return S.poly(pts.map(([x, y]) => [L(x), L(y)]), L(0.0040));
  };
  const narrow = (g, yTop, yTip, s1) => {   // squeeze the width across z as the cloth hangs: full where it crosses the
    const p = g.attributes.position;      // rim (yTop), narrowing gently to s1 at the tip (yTip): a broad soft corner
    for (let i = 0; i < p.count; i++) {
      const t = Math.min(1, Math.max(0, (yTop - p.array[i * 3 + 1]) / (yTop - yTip))); p.array[i * 3 + 2] *= 1 + (s1 - 1) * t;
    }
    p.needsUpdate = true; return g;
  };
  const corner = (rim, reach, tipY, wide, ang) => narrow(G.slab(drape(rim, reach, tipY), L(wide), 0.15,
    { curveSegments: 5 }), L(0.0184), L(tipY), 0.72).rotateY(ang * D);
  const hangs = [corner(0.0262, 0.0318, 0.0014, 0.030, 40), corner(0.0262, 0.0306, 0.0028, 0.026, 130),
    corner(0.0262, 0.0314, 0.0020, 0.028, 220), corner(0.0262, 0.0300, 0.0034, 0.024, 310)];

  // 3. the fold crease: ONE thin line along the pad's top, a shade darker than the cloth, widest in the middle and
  //    tapering to soft points at both ends along a very gentle S, standing barely proud (0.0006) so it reads as the
  //    crease a picture book draws - a line - and never as a raised stick or a slit.
  const creline = [[-0.0225, 0.0010], [-0.015, 0.0022], [-0.006, 0.0028], [0.004, 0.0030], [0.014, 0.0022], [0.0225, 0.0010]];
  //            x, half-width: the line is widest in the middle and narrows to a soft point at both ends
  const creS = [[-0.0250, 0.0004], [-0.013, -0.0006], [0.0, 0.0007], [0.013, -0.0005], [0.0250, 0.0004]];
  const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, v0] = pts[i - 1], [x1, v1] = pts[i]; return v0 + (v1 - v0) * (x - x0) / (x1 - x0); } return pts.at(-1)[1]; };
  const crePts = [];
  for (let i = 0; i <= 8; i++) { const x = -0.0220 + 0.044 * i / 8; crePts.push([L(x), L(at(creline, x) + at(creS, x))]); }
  for (let i = 8; i >= 0; i--) { const x = -0.0220 + 0.044 * i / 8; crePts.push([L(x), L(at(creS, x) - at(creline, x))]); }
  const cre = G.slab(S.poly(crePts, 0), L(0.0024), 0.25)
    .rotateX(-Math.PI / 2).translate(0, L(0.0196), 0);   // ~0.0013 proud of the pad's 0.0195 top: a line, not a stick
  // 4. two soft wrinkles on the top, one either side of the crease, a shade lighter than the cloth: sunk almost into
  //    the pad (0.0007 proud, mostly shading) so they never read as raised bars or a second mark.
  const ridge = (x0, x1, zc) => {   // a soft fold lying along x: a low lens-shaped swell of the cloth's own colour
    const pts = [], mid = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    for (let i = 0; i <= 8; i++) { const x = x0 + (x1 - x0) * i / 8; pts.push([L(x), L(zc + 0.0072 * Math.sin(Math.PI * i / 8))]); }
    for (let i = 8; i >= 0; i--) { const x = x0 + (x1 - x0) * i / 8; pts.push([L(x), L(zc - 0.0072 * Math.sin(Math.PI * i / 8))]); }
    return G.slab(S.poly(pts, 0), L(0.0026), 0.35).rotateX(-Math.PI / 2).translate(0, L(0.0203), 0);
  };
  const wrinkles = [ridge(-0.0235, 0.0055, 0.0130), ridge(-0.0035, 0.0235, -0.0120)];

  const clothProp = solidProp([[top, cloth], [bottom, under], [cre, crease], ...hangs.map((g) => [g, cloth]),
    ...wrinkles.map((g) => [g, wrinkle])], 0.25, { roughness: 0.9 });
  clothProp.name = 'polish-cloth';
  return clothProp;
}