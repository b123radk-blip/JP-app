// bed: a single bed seen from the side at its real size (1.06 x 0.292 x 0.53 u = 2 x 0.55 x 1 m), head at -x: a low
// wooden base box (0.4 of the height tall) on four short legs, a tall rounded-top wooden headboard at the -x end at
// the full height, a white soft rounded pillow slab lying on the base top at the headboard end (0.2 of the length),
// and a blue blanket slab covering the top from just after the pillow to the foot end, hanging 0.15 of the height
// down both sides. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const wood = 0x8a5a32, head = 0x74492a, pillowC = 0xf5f2e8, blue = 0x3f74c0;   // mid-brown frame, darker headboard, white pillow, blue blanket
  const W = L(1.06), H = L(0.292), D = L(0.53);                                  // the whole bed
  const x0 = -W / 2, x1 = W / 2;
  // 1. the frame: a base box 0.4 of the height tall on four short legs, running from the headboard to the foot end
  const legH = L(0.016), legS = L(0.04), baseTop = 0.4 * H, baseH = baseTop - legH;
  const hbT = L(0.05), bx0 = x0 + hbT, bLen = x1 - bx0, baseD = L(0.47);
  const parts = [];
  const lx = bLen / 2 - legS / 2 - L(0.01), lz = baseD / 2 - legS / 2 - L(0.01), bcx = (bx0 + x1) / 2;
  for (const sx of [1, -1]) for (const sz of [1, -1]) parts.push([G.box(legS, legH, legS, bcx + sx * lx, legH / 2, sz * lz), wood]);
  parts.push([G.box(bLen, baseH, baseD, bcx, legH + baseH / 2, 0), wood]);
  // 2. the headboard: a plank at the -x end, the full height, rounded top corners, a hair wider than the base
  const hd = L(0.52), r = L(0.045), hx1 = x0 + hbT;
  const hbS = new THREE.Shape();
  hbS.moveTo(x0, 0); hbS.lineTo(hx1, 0); hbS.lineTo(hx1, H - r);
  hbS.quadraticCurveTo(hx1, H, hx1 - r, H); hbS.lineTo(x0 + r, H);
  hbS.quadraticCurveTo(x0, H, x0, H - r); hbS.closePath();
  parts.push([G.slab(hbS, hd, 0.12), head]);
  // 3. the pillow: a soft rounded white slab lying flat on the base top, 0.2 of the length long, just off the headboard
  const pLen = 0.2 * W, pD = L(0.36), pT = L(0.045), pCx = hx1 + L(0.018) + pLen / 2;
  parts.push([G.slab(S.roundRect(pLen, pD, pD * 0.45, 0, 0), pT, 0.4).rotateX(-Math.PI / 2).translate(pCx, baseTop + pT / 2, 0), pillowC]);
  // 4. the blanket: a blue slab over the top from just after the pillow to the foot end, full depth, with side panels
  //    hanging 0.15 of the height down both sides
  const bt = L(0.018), dropH = 0.15 * H, dt = L(0.016), blx0 = pCx + pLen / 2 + L(0.012), blLen = x1 - blx0, blCx = (blx0 + x1) / 2;
  parts.push([G.box(blLen, bt, D, blCx, baseTop + bt / 2, 0), blue]);
  for (const sz of [1, -1]) parts.push([G.box(blLen, dropH + bt, dt, blCx, baseTop + bt / 2 - dropH / 2, sz * (D / 2 - dt / 2)), blue]);
  const mesh = solidProp(parts, 0.3, { roughness: 0.85 });
  mesh.name = 'bed';
  return mesh;
}