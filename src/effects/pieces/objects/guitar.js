// guitar: an acoustic guitar lying along x, soundboard toward +z, resting on y = 0, about 0.515 x 0.20 x 0.065 u
// (real 1.03 x 0.4 x 0.12 m). The body is a figure-8 of two honey-wood discs (big at -x, small toward +x), a big round
// black soundhole in the middle of the big disc ringed by a bright rosette and standing a little out of the soundboard,
// a dark brown neck and taller headstock out to +x with dark fret bars across the neck, a bridge on the lower body,
// and four pale strings (two thick basses, two thin trebles) running from the bridge over the soundhole up the neck to
// the headstock. Two solids: the body in wood (one draw call), the tell on top (one draw call, its own light so the
// black hole and the pale strings stay black and pale from every side).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, HONEY = 0xb5762a, DARK = 0x4a2f1a, FRET = 0x2e1c0d, BLACK = 0x0b0b0b, PALE = 0xf2e8d0, ROSE = 0xffd166;
  const cy = 0.10, bx = -0.135, sx = -0.02, fz = 0.025;                              // centre height, big/small disc x, body front face
  const wood = [
    // the body: two flattened discs (axis along z, 0.05 deep) joined into the figure-8
    [G.cyl(L(0.10), L(0.10), L(0.05), L(bx), L(cy), 0, Math.PI / 2, 0, 0, 40), HONEY],
    [G.cyl(L(0.075), L(0.075), L(0.05), L(sx), L(cy), 0, Math.PI / 2, 0, 0, 36), HONEY],
    // the neck (into the small disc, out to the headstock) and the slightly taller headstock at its very end
    [G.box(L(0.25), L(0.04), L(0.03), L(0.105), L(cy), 0), DARK],
    [G.box(L(0.05), L(0.055), L(0.025), L(0.255), L(cy), 0), DARK],
  ];
  // the bridge on the lower body, 0.06 below the soundhole, and six fret bars across the neck's top face
  wood.push([G.box(L(0.024), L(0.085), L(0.014), L(-0.196), L(cy), L(fz + 0.004)), DARK]);
  for (let i = 0; i < 6; i++) wood.push([G.box(L(0.005), L(0.036), L(0.005), L(0.055 + i * 0.035), L(cy), L(0.0165)), FRET]);
  // the tell, drawn the way a picture book draws it: a hole big and dead black, ringed by a thick black rim and a
  // bright rosette, both standing out of the soundboard, and four pale strings strung over the hole near its edges
  // (never over its middle, so at seat size the black still shows between them), up the neck and out to the headstock
  const tell = [
    // the hole itself: a black disc just proud of the soundboard, big enough to read but leaving a wood ring
    [G.cyl(L(0.064), L(0.064), L(0.012), L(bx), L(cy), L(fz + 0.004), Math.PI / 2, 0, 0, 44), BLACK],
    // a thick black rim round it, standing out of the body: a raised ring reads as depth from any angle
    [G.torus(L(0.064), L(0.012), Math.PI * 2, L(bx), L(cy), L(fz + 0.008)), BLACK],
    // and a bright rosette ring outside that rim
    [G.torus(L(0.077), L(0.011), Math.PI * 2, L(bx), L(cy), L(fz + 0.008)), ROSE],
  ];
  const sz = L(fz + 0.017);                                                          // the strings' plane, over the rosette
  // four strings: the two outer ones (the basses) thicker, the two inner ones thin, spread so they cross near the
  // hole's edges and leave its black middle bare, so at seat size the round black soundhole still shows between them
  for (const [spread, thin] of [[0.05, 0.0038], [0.026, 0.003]]) {
    for (const s of [-1, 1]) {
      tell.push([G.poly([[L(-0.192), L(cy + s * spread), sz], [L(-0.075), L(cy + s * spread), sz],
        [L(0.055), L(cy + s * spread * 0.5), sz], [L(0.262), L(cy + s * spread * 0.22), sz]], L(thin)), PALE]);
    }
  }
  const group = new THREE.Group();
  group.add(solidProp(wood, 0.18, { roughness: 0.75 }));
  const top = solidProp(tell, 0.55, { roughness: 0.6 }); top.name = 'tell';
  group.add(top);
  return group;
}