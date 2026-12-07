// desk: a wooden desk at its real size (0.583 x 0.382 x 0.318 u = 1.1 x 0.72 x 0.6 m): a full-length flat top on four
// square inset legs, a drawer block hanging under the right half of the top with one small round brass knob on its
// front (+z), and the left half open (you see through to the back legs). One draw call. The drawer front is a flat,
// crisp panel proud of a rigid box carcass (a slab would round the front soft like a pillow).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const top = 0x9c6b3a, legW = 0xc99a5b, block = 0x7e5228, brass = 0xe0b13a;   // warm mid-brown top, lighter legs, dark drawer front, brass knob
  const W = L(0.583), H = L(0.382), D = L(0.318);                            // the whole desk
  const topT = 0.05 * H, legH = H - topT, legS = L(0.028);                   // top thickness, leg height, leg section
  const lx = W / 2 - legS / 2 - L(0.006), lz = D / 2 - legS / 2 - L(0.006);  // leg centres, a hair inset from the corners
  // 1. the four square legs, from the ground up to the underside of the top
  const parts = [];
  for (const sx of [1, -1]) for (const sz of [1, -1]) parts.push([G.box(legS, legH, legS, sx * lx, legH / 2, sz * lz), legW]);
  // 2. the top: a flat rounded slab, full length and depth, top surface at y = H
  const topG = G.slab(S.roundRect(W, D, L(0.012), 0, 0), topT, 0.25).rotateX(-Math.PI / 2);
  topG.translate(0, H - topT / 2, 0); parts.push([topG, top]);
  // 3. the drawer block: 0.3 of the height tall, hanging just under the top on the right half, stopping short of the
  //    right legs and a hair behind the top's front edge: a rigid box carcass, then a flat drawer-front panel proud of it
  const bH = 0.3 * H, bCy = legH - bH / 2;
  const bx0 = L(0.014), bx1 = W / 2 - legS - L(0.012), bCx = (bx0 + bx1) / 2, bD = D - L(0.024);
  parts.push([G.box(bx1 - bx0, bH, bD, bCx, bCy, 0), block]);
  //    the front panel: a flat thin slab with near-square corners, standing a hair out of the carcass, lighter wood
  const pW = bx1 - bx0 - L(0.018), pH = bH - L(0.018), pT = L(0.006);
  parts.push([G.slab(S.roundRect(pW, pH, L(0.003), bCx, bCy), pT, 0.1).translate(0, 0, bD / 2 + pT / 2), legW]);
  // 4. one small round brass knob on the panel's face, standing proud of it
  const fz = bD / 2 + pT;
  parts.push([G.cyl(L(0.0105), L(0.0105), L(0.008), bCx, bCy, fz + L(0.004), Math.PI / 2, 0, 0, 14), brass]);
  parts.push([G.sphere(L(0.013), bCx, bCy, fz + L(0.008), 1, 1, 0.8), brass]);
  const mesh = solidProp(parts, 0.3, { roughness: 0.85 });
  mesh.name = 'desk';
  return mesh;
}