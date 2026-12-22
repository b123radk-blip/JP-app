// snow-tray: shallow rectangular wooden tray, open top, four low walls flaring to a darker rim band.
// The seat camera looks level with the object, so the interior never shows from the front: three plain
// horizontal bands (dark rim, light wall, dark base) read as a book's covers and pages. The wall band is
// therefore broken up vertically -- dark plank seams following the flare plus dark corner posts -- so the
// front profile reads as a framed, slatted container, not a flat slab or a book.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const W = 0.201 * u, H = 0.033 * u, D = 0.148 * u; // length x, height y, depth z (H at +22%, within 25%)
  const botT = 0.010 * u;                            // bottom board thickness (30% of H)
  const wt = 0.014 * u;                              // wall thickness
  const inset = 0.010 * u;                           // wall bases set in from the board edges: a visible base lip
  const rimH = 0.3 * H;                              // darker rim band: top 30% of height
  const wallH = H - botT;                            // walls: 0.023u, floor 70% of H below the rim
  const bandH = wallH - rimH;                        // wall band below the rim (where seams/posts run)
  const WOOD = 0xe8c07a, DARK = 0x4a2c12, BASE = 0x7a5230, FLOOR = 0xf2e3b8;
  const flare = Math.atan2(inset, wallH);            // walls lean outward as they rise
  // One flared wall: trapezoid profile (base narrower than top), extruded `wt` thick, local origin at its base centre.
  const wall = (len) => {
    const s = new THREE.Shape();
    s.moveTo(-(len / 2 - inset), 0); s.lineTo(len / 2 - inset, 0);
    s.lineTo(len / 2, wallH); s.lineTo(-len / 2, wallH); s.closePath();
    return G.slab(s, wt, 0.12);
  };
  // Dark vertical plank seams on the outer face of a wall, tilted to follow the flare, standing 0.002u proud.
  const seams = (len, n, sign, axis) => { // axis 'z': front/back walls; 'x': side walls; sign: outward
    const out = [];
    const off = inset * (bandH / 2) / wallH; // flare offset at seam mid-height
    for (let i = 1; i < n; i++) {
      const a = -len / 2 + (len * i) / n;
      const g = axis === 'z'
        ? G.box(0.0045 * u, bandH, 0.003 * u, 0, 0, 0).rotateX(sign * flare).translate(a, botT + bandH / 2, sign * (D / 2 - inset + off + 0.0005 * u))
        : G.box(0.003 * u, bandH, 0.0045 * u, 0, 0, 0).rotateZ(-sign * flare).translate(sign * (W / 2 - inset + off + 0.0005 * u), botT + bandH / 2, a);
      out.push([g, DARK]);
    }
    return out;
  };
  const parts = [
    [G.box(W, botT, D, 0, botT / 2, 0), BASE],                                   // flat bottom board, protrudes past wall bases
    [G.box(W - 2 * inset - 2 * wt, 0.0015 * u, D - 2 * inset - 2 * wt, 0, botT + 0.0007 * u, 0), FLOOR], // pale interior floor
    [wall(W).translate(0, botT, D / 2 - inset - wt / 2), WOOD],                 // front wall (+z)
    [wall(W).translate(0, botT, -D / 2 + inset + wt / 2), WOOD],                // back wall
    [wall(D).rotateY(Math.PI / 2).translate(W / 2 - inset - wt / 2, botT, 0), WOOD], // right wall (+x)
    [wall(D).rotateY(Math.PI / 2).translate(-W / 2 + inset + wt / 2, botT, 0), WOOD], // left wall
    ...seams(W, 5, 1, 'z'), ...seams(W, 5, -1, 'z'), ...seams(D, 3, 1, 'x'), ...seams(D, 3, -1, 'x'),
    [G.box(W + 0.003 * u, rimH, wt + 0.004 * u, 0, H - rimH / 2, D / 2 - wt / 2), DARK],   // rim ledges, proud of the walls
    [G.box(W + 0.003 * u, rimH, wt + 0.004 * u, 0, H - rimH / 2, -D / 2 + wt / 2), DARK],
    [G.box(wt + 0.004 * u, rimH, D + 0.003 * u, W / 2 - wt / 2, H - rimH / 2, 0), DARK],
    [G.box(wt + 0.004 * u, rimH, D + 0.003 * u, -W / 2 + wt / 2, H - rimH / 2, 0), DARK],
  ];
  for (const sx of [1, -1]) for (const sz of [1, -1]) // dark corner posts: verticals that break the horizontal bands
    parts.push([G.box(0.018 * u, wallH, 0.018 * u, sx * (W / 2 - wt / 2), botT + wallH / 2, sz * (D / 2 - wt / 2)), DARK]);
  return solidProp(parts, 0, { roughness: 0.85 });
}
