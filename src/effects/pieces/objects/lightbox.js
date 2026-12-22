// lightbox: an open empty cardboard carton (w1252560, 軽い: the box that pops out of her hand). Built by the object task
// plans/qwen/queue/199b-light-weight-build-obj-lightbox.md: four upright light-brown walls with no lid, a darker inside
// floor 0.1 of the height up off the base, a folded-over rim band along the top edge of each wall. One solidProp.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = L(0.127), D = L(0.127), H = L(0.106), t = L(0.009), fl = L(0.011), rim = L(0.014);
  const OUT = 0xc89a63, IN = 0xa8814e, FLOOR = 0xba9155, EDGE = 0xdcb980, FOLD = 0x7f5f33, BASE = 0xdcb877;
  const wallX = W / 2 - t / 2, wallZ = D / 2 - t / 2;
  const parts = [
    // the four walls, upright to the full height, no lid
    [G.box(t, H, D, -wallX, H / 2, 0), OUT], [G.box(t, H, D, wallX, H / 2, 0), OUT],
    [G.box(W - 2 * t, H, t, 0, H / 2, -wallZ), OUT], [G.box(W - 2 * t, H, t, 0, H / 2, wallZ), OUT],
    // the base closing it (a shade lighter so its bottom edge reads as lit cardboard, not a black band), and the
    // darker inside floor just above it
    [G.box(W, fl, D, 0, fl / 2, 0), BASE], [G.box(W - 2 * t, L(0.003), D - 2 * t, 0, fl + L(0.0015), 0), FLOOR],
    // the inside faces of the walls a shade darker than the outside
    ...P.mirror(P.mirror([
      [G.box(L(0.002), H - fl, D - 2 * t, -wallX + t / 2 + L(0.001), (H + fl) / 2, 0), IN],
      [G.box(W - 2 * t, H - fl, L(0.002), 0, (H + fl) / 2, wallZ - t / 2 - L(0.001), ), IN],
    ], 'x'), 'z'),
    // the folded corner seams: a dark line down each vertical corner, standing just out of the walls
    ...P.mirror(P.mirror([
      [G.box(L(0.007), H - fl, L(0.003), -wallX, (H + fl) / 2, wallZ + t / 2 + L(0.0015)), FOLD],
    ], 'x'), 'z'),
    // the folded-over rim: a lighter band round the top edge of each wall
    ...P.mirror(P.mirror([
      [G.box(t + L(0.003), rim, D, -wallX, H - rim / 2, 0), EDGE],
      [G.box(W - 2 * t, rim, t + L(0.003), 0, H - rim / 2, wallZ), EDGE],
    ], 'x'), 'z'),
  ];
  return solidProp(parts, 0, { roughness: 0.85 });
}