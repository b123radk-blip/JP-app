// snow-tray: shallow rectangular wooden tray, open top, four low walls with a darker rim band
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 0.201 * u, H = 0.027 * u, D = 0.148 * u; // length x, height y, depth z
  const botT = 0.007 * u;                            // bottom board thickness
  const wt = 0.012 * u;                              // wall thickness
  const rimH = 0.3 * H;                              // darker rim band: top 30% of height
  const wallTop = H;
  const wallH = wallTop - botT;
  const wallCy = botT + wallH / 2;
  const WOOD = 0xb98a5a, DARK = 0x7a4e2c, BASE = 0x9c7448; // light wood walls, darker rim, mid-wood base
  const parts = [
    [G.box(W, botT, D, 0, botT / 2, 0), BASE],                       // flat bottom board
    [G.box(W - 2 * wt, 0.001 * u, D - 2 * wt, 0, botT + 0.0005 * u, 0), 0xe6cda0], // pale worn interior floor
    [G.box(W, wallH, wt, 0, wallCy, D / 2 - wt / 2), WOOD],          // front wall (+z)
    [G.box(W, wallH, wt, 0, wallCy, -D / 2 + wt / 2), WOOD],         // back wall
    [G.box(wt, wallH, D - 2 * wt, W / 2 - wt / 2, wallCy, 0), WOOD], // right wall
    [G.box(wt, wallH, D - 2 * wt, -W / 2 + wt / 2, wallCy, 0), WOOD],// left wall
    [G.box(W + 0.002 * u, rimH, wt + 0.002 * u, 0, H - rimH / 2, D / 2 - wt / 2), DARK],
    [G.box(W + 0.002 * u, rimH, wt + 0.002 * u, 0, H - rimH / 2, -D / 2 + wt / 2), DARK],
    [G.box(wt + 0.002 * u, rimH, D - 2 * wt + 0.002 * u, W / 2 - wt / 2, H - rimH / 2, 0), DARK],
    [G.box(wt + 0.002 * u, rimH, D - 2 * wt + 0.002 * u, -W / 2 + wt / 2, H - rimH / 2, 0), DARK],
  ];
  return solidProp(parts, 0, { roughness: 0.85 });
}
