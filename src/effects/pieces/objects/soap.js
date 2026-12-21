// soap: a wide low bright-pink bar (0.058 x 0.019 x 0.032 u), length along x, front toward +z.
// Flat slightly domed top (0.004 m above the sides), two thin white grooves across the top near the
// ends, running along z, rounded corners (0.01 m). One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const pink = 0xf28aa8, pinkTop = 0xf9c2d4, white = 0xffffff;
  const W = L(0.058), H = L(0.019), D = L(0.032), R = L(0.0053); // corner radius 0.01 m
  const domeH = L(0.0021); // 0.004 m above the sides
  // body: top-view rounded rect pushed up. Low bevel keeps the sides vertical and the bottom flat
  // (a high bevel tapered it into a pot); only the edges round.
  const body = G.slab(S.roundRect(W, D, R, 0, 0), H - domeH, 0.12).rotateX(-Math.PI / 2).translate(0, (H - domeH) / 2, 0);
  // domed top: a barely inset slab on top, its rounded rim sloping down to the body, top at H
  // (a bigger inset reads as a separate lid plate).
  const dome = G.slab(S.roundRect(L(0.0556), L(0.0296), R, 0, 0), domeH, 0.4).rotateX(-Math.PI / 2).translate(0, H - domeH / 2, 0);
  const parts = [[body, pink], [dome, pinkTop]];
  // two white grooves across the top (along z), near the two ends, not the middle: thin inlay strips
  // sunk flush into the dome and run all the way to the front face, so each groove's white end
  // shows on the top front edge as well as its line across the top from above.
  for (const sx of [1, -1]) {
    parts.push([G.box(L(0.0075), L(0.0022), L(0.0296), sx * L(0.019), H - L(0.0010), 0), white]);
  }
  const mesh = solidProp(parts, 0.35, { roughness: 0.55 });
  mesh.name = 'soap';
  return mesh;
}
