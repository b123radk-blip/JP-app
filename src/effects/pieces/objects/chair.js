// chair: a wooden chair at its real size (0.239 x 0.451 x 0.239 u): four legs, a flat seat at 0.45 m with a red
// cushion, and a backrest (two uprights + three dark slats with gaps you can see through) toward -z. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const wood = 0xa06a36, slat = 0x6e4520, cushion = 0xd8402c;   // picture-book colours: warm wood, dark slats, red pad
  const H = L(0.451), seatTop = L(0.2385), seatT = L(0.024);    // overall height, seat top (0.45 m), seat thickness
  const legS = L(0.028), off = L(0.239) / 2 - legS / 2;         // leg section and its centre offset (legs at the corners)
  // a square leg tapered from legS at the top to 0.82 of that at the foot (4-sided cylinder, faces turned square)
  const leg = (h, x, y, z) => G.cyl(legS * 0.7071, legS * 0.7071 * 0.82, h, x, y, z, 0, Math.PI / 4, 0, 4);
  // 1. the frame: four legs to the seat, the back two running on up to full height as the backrest uprights
  const parts = [];
  for (const sx of [1, -1]) {
    parts.push([leg(seatTop - seatT, sx * off, (seatTop - seatT) / 2, off), wood]);                          // front leg
    parts.push([leg(H - legS / 2, sx * off, (H - legS / 2) / 2, -off), wood]);                               // back leg + upright
    parts.push([G.sphere(legS / 2, sx * off, H - legS / 2, -off), wood]);                                    // a round top on each upright
  }
  // 2. the seat: a rounded flat slab, top at seatTop, slightly overhanging the legs
  const seatG = G.slab(S.roundRect(L(0.239), L(0.239), L(0.03), 0, 0), seatT, 0.25).rotateX(-Math.PI / 2);
  seatG.translate(0, seatTop - seatT / 2, 0); parts.push([seatG, wood]);
  // 3. three slats between the uprights, gaps around them so the sky shows through (the tell: a backrest, not a bench)
  const slatW = L(0.239) - legS, slatH = L(0.030), slatD = L(0.013);
  for (const y of [0.283, 0.333, 0.383]) {
    parts.push([G.slab(S.roundRect(slatW, slatH, L(0.010), 0, 0), slatD, 0.2).translate(0, L(y), -off), slat]);
  }
  // 4. the cushion: a fat rounded red pad sitting on the seat, a size smaller so the wood rim still shows
  const padG = G.slab(S.roundRect(L(0.215), L(0.215), L(0.06), 0, 0), L(0.024), 0.35).rotateX(-Math.PI / 2);
  padG.translate(0, seatTop + L(0.012), 0); parts.push([padG, cushion]);
  const mesh = solidProp(parts, 0.3, { roughness: 0.85 });
  mesh.name = 'chair';
  return mesh;
}