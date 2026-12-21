// soap: a wide low bright-pink bar (0.058 x 0.019 x 0.032 u), length along x, front toward +z.
// Flat slightly domed top, two thin white grooves across the top near the ends, rounded corners. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const pink = 0xf28aa8, pinkTop = 0xf59db9, white = 0xfdf6f2;
  const W = L(0.058), H = L(0.019), D = L(0.032), R = L(0.0053); // corner radius 0.01 m
  // body: top-view rounded rect pushed up (slab extrudes along z, rotated flat), bevel rounds the vertical edges
  const body = G.slab(S.roundRect(W, D, R, 0, 0), L(0.0165), 0.3).rotateX(-Math.PI / 2).translate(0, L(0.00825), 0);
  // domed top: a thinner, slightly inset slab on top (0.004 m = 0.0021 u above the sides)
  const dome = G.slab(S.roundRect(L(0.056), L(0.030), R, 0, 0), L(0.0026), 0.3).rotateX(-Math.PI / 2).translate(0, L(0.0172), 0);
  const parts = [[body, pink], [dome, pinkTop]];
  // two thin white grooves across the top (along z), near the two ends, not the middle
  for (const sx of [1, -1]) {
    parts.push([G.box(L(0.008), L(0.002), L(0.024), sx * L(0.019), L(0.0189), 0), white]);
  }
  const mesh = solidProp(parts, 0.35, { roughness: 0.55 });
  mesh.name = 'soap';
  return mesh;
}
