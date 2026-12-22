// snow-tray: shallow rectangular wooden tray, open top, four low walls flaring to a darker rim band.
// The seat camera looks level with the object, so the interior never shows from the front: the tray must
// read from its front profile alone -- a thick base plank protruding past the wall bases, light walls
// flaring outward, and a dark rim ledge on top: three bands, not one flat slab.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const W = 0.201 * u, H = 0.033 * u, D = 0.148 * u; // length x, height y, depth z (H at +22%, within 25%)
  const botT = 0.010 * u;                            // bottom board thickness (30% of H)
  const wt = 0.014 * u;                              // wall thickness
  const inset = 0.011 * u;                           // wall bases set in from the board edges: a visible base lip
  const rimH = 0.3 * H;                              // darker rim band: top 30% of height
  const wallH = H - botT;                            // walls: 0.023u, floor 70% of H below the rim
  const WOOD = 0xe0b57e, DARK = 0x5a3718, BASE = 0x6e4a28, FLOOR = 0xecd9ae;
  // One flared wall: trapezoid profile (base narrower than top), extruded `wt` thick, local origin at its base centre.
  const wall = (len) => {
    const s = new THREE.Shape();
    s.moveTo(-(len / 2 - inset), 0); s.lineTo(len / 2 - inset, 0);
    s.lineTo(len / 2, wallH); s.lineTo(-len / 2, wallH); s.closePath();
    return G.slab(s, wt, 0.12);
  };
  const front = wall(W).translate(0, botT, D / 2 - inset - wt / 2);            // front wall (+z)
  const back = wall(W).translate(0, botT, -D / 2 + inset + wt / 2);            // back wall
  const right = wall(D).rotateY(Math.PI / 2).translate(W / 2 - inset - wt / 2, botT, 0); // right wall (+x)
  const left = wall(D).rotateY(Math.PI / 2).translate(-W / 2 + inset + wt / 2, botT, 0); // left wall
  const parts = [
    [G.box(W, botT, D, 0, botT / 2, 0), BASE],                                   // flat bottom board, protrudes past wall bases
    [G.box(W - 2 * inset - 2 * wt, 0.0015 * u, D - 2 * inset - 2 * wt, 0, botT + 0.0007 * u, 0), FLOOR], // pale interior floor
    [front, WOOD], [back, WOOD], [right, WOOD], [left, WOOD],                   // four low upright-ish walls, no lid
    [G.box(W + 0.004 * u, rimH, wt + 0.004 * u, 0, H - rimH / 2, D / 2 - wt / 2), DARK],   // rim ledges, proud of the walls
    [G.box(W + 0.004 * u, rimH, wt + 0.004 * u, 0, H - rimH / 2, -D / 2 + wt / 2), DARK],
    [G.box(wt + 0.004 * u, rimH, D - 2 * wt + 0.002 * u, W / 2 - wt / 2, H - rimH / 2, 0), DARK],
    [G.box(wt + 0.004 * u, rimH, D - 2 * wt + 0.002 * u, -W / 2 + wt / 2, H - rimH / 2, 0), DARK],
  ];
  return solidProp(parts, 0, { roughness: 0.85 });
}
