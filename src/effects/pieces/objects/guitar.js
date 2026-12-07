// guitar: an acoustic guitar lying along x, soundboard toward +z, resting on y = 0, about 0.51 x 0.20 x 0.05 u
// (real 1.03 x 0.4 x 0.12 m). The body is a figure-8 of two honey-wood discs (big at -x, small toward +x), a round
// black soundhole with a light rosette in the middle of the big disc, a dark brown neck and taller headstock out to
// +x with dark fret bars across the neck, a bridge on the lower body, and six pale strings running from the bridge
// over the soundhole up the neck to the headstock. One solidProp: one draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, HONEY = 0xb5762a, DARK = 0x4a2f1a, FRET = 0x2e1c0d, BLACK = 0x141414, PALE = 0xe8dcc0, ROSE = 0xecd9a8;
  const cy = 0.10, bx = -0.135, sx = -0.02;                                            // centre height, big/small disc x
  const parts = [
    // the body: two flattened discs (axis along z, 0.05 deep) joined into the figure-8
    [G.cyl(L(0.10), L(0.10), L(0.05), L(bx), L(cy), 0, Math.PI / 2, 0, 0, 40), HONEY],
    [G.cyl(L(0.075), L(0.075), L(0.05), L(sx), L(cy), 0, Math.PI / 2, 0, 0, 36), HONEY],
    // the neck (into the small disc, out to the headstock) and the slightly taller headstock at its very end
    [G.box(L(0.25), L(0.04), L(0.03), L(0.105), L(cy), 0), DARK],
    [G.box(L(0.05), L(0.055), L(0.025), L(0.255), L(cy), 0), DARK],
  ];
  // the soundhole: a flat black disc on the +z face with a light rosette ring round it
  parts.push([G.cyl(L(0.035), L(0.035), L(0.004), L(bx), L(cy), L(0.0255), Math.PI / 2, 0, 0, 32), BLACK],
    [G.torus(L(0.041), L(0.004), Math.PI * 2, L(bx), L(cy), L(0.026)), ROSE]);
  // the bridge on the lower body, 0.06 below the soundhole, and six fret bars across the neck's top face
  parts.push([G.box(L(0.02), L(0.08), L(0.012), L(-0.195), L(cy), L(0.028)), DARK]);
  for (let i = 0; i < 6; i++) parts.push([G.box(L(0.004), L(0.036), L(0.004), L(0.055 + i * 0.035), L(cy), L(0.0165)), FRET]);
  // six pale strings: from the bridge over the soundhole, converging up the neck to the headstock
  for (let i = 0; i < 6; i++) {
    const k = i - 2.5;
    parts.push([G.poly([[L(-0.19), L(cy + k * 0.0085), L(0.034)], [L(0.26), L(cy + k * 0.004), L(0.034)]], 0.0018), PALE]);
  }
  return solidProp(parts, 0.18, { roughness: 0.75 });
}