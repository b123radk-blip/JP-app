// book: a hardback standing up, cover toward the learner at +z, spine at -x, resting on y = 0.
// opts.open (0..1) opens it to a spread facing the learner: two white pages with lines of text, hinged on a central
// gold spine; the halves tent slightly toward the viewer so the open book keeps its depth (the picture-book cheat,
// like the door: every state stays inside the object's 0.082 x 0.117 x 0.016 u box).
// Two draw calls: the body (crimson covers with a gold title frame, darker round spine with two gold bands, pale
// page block standing a little proud of the cover at the top and fore edge) and, when open, the lines of text.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, o = Math.min(1, Math.max(0, Number(opts.open) || 0));
  const RED = 0xa03038, DARK = 0x82242e, GOLD = 0xe3b954, PAGES = 0xf2ead6, INK = 0x3c3c46;

  if (o === 0) {
    // shut: front and back covers a touch smaller than the pages, a round spine over the hinge edge, gold bands
    const cover = S.roundRect(L(0.073), L(0.106), L(0.005), L(-0.0025), L(0.053));
    return new THREE.Group().add(solidProp([
      [G.slab(cover, L(0.0022), 0.3).translate(0, 0, L(0.0069)), RED],
      [G.slab(cover, L(0.0022), 0.3).translate(0, 0, L(-0.0069)), RED],
      [G.cyl(L(0.008), L(0.008), L(0.112), L(-0.035), L(0.056), 0, 0, 0, 0, 18), DARK],
      ...P.row(2, [L(-0.042), L(0.032), 0], [L(-0.042), L(0.082), 0],
        (x, y) => [G.box(L(0.007), L(0.011), L(0.0166), x, y, 0), GOLD]),
      [G.box(L(0.069), L(0.117), L(0.0116), L(0.0035), L(0.0585), 0), PAGES],
      // the gold title frame on the front cover: a gold plate, a red inset standing proud of it, two gold title bars
      [G.slab(S.roundRect(L(0.052), L(0.062), L(0.004), L(-0.0025), L(0.064)), L(0.0015), 0.2).translate(0, 0, L(0.0087)), GOLD],
      [G.slab(S.roundRect(L(0.043), L(0.053), L(0.003), L(-0.0025), L(0.064)), L(0.0015), 0.2).translate(0, 0, L(0.009)), RED],
      ...P.row(2, [L(-0.0025), L(0.058), 0], [L(-0.0025), L(0.072), 0],
        (x, y) => [G.box(L(0.03), L(0.005), L(0.0015), x, y, L(0.0098)), GOLD]),
    ], 0.1));
  }

  // open: two halves hinged on a central crease at x = 0, tenting toward the viewer by th each side
  const th = 0.17 * o;
  const turn = (parts, s) => parts.map(([g, c]) => [g.clone().rotateY(s * th), c]);
  const half = (s) => [
    [G.slab(S.roundRect(L(0.043), L(0.112), L(0.005), L(s * 0.0215), L(0.056)), L(0.002), 0.3), RED],
    [G.slab(S.roundRect(L(0.036), L(0.100), L(0.003), L(s * 0.0205), L(0.056)), L(0.0018), 0.25).translate(0, 0, L(0.002)), PAGES],
    ...P.row(5, [L(s * 0.0205), L(0.024), 0], [L(s * 0.0205), L(0.09), 0],
      (x, y) => [G.box(L(0.026), L(0.004), L(0.002), x, y, L(0.0045)), INK]),
  ];
  return new THREE.Group().add(solidProp([
    ...turn(half(1), 1), ...turn(half(-1), -1),
    [G.box(L(0.006), L(0.112), L(0.005), 0, L(0.056), L(0.0015)), GOLD],
  ], 0.1));
}