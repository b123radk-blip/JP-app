// school-gate: two dark blue square posts joined by a top rail, a lower rail, and a light sign board on the top rail
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 1.01 * u, H = 0.9 * u, D = 0.08 * u;
  const BLUE = 0x1d3a7d, CAP = 0x3560a8, LIGHT = 0xf2ead2, DARK = 0x22304f;
  const pw = 0.155 * u, px = W / 2 - pw / 2; // post width, centre x: opening between posts = 0.7u
  const railY = 0.87 * H, railH = 0.06 * u;
  const signW = 0.3 * W, signH = 0.18 * H, signY = railY; // centred on the top rail (astride it), front +z
  const parts = [
    [G.box(pw, H, D, -px, H / 2, 0), BLUE], [G.box(pw, H, D, px, H / 2, 0), BLUE],
    [G.box(pw + 0.015 * u, 0.06 * u, D + 0.01 * u, -px, H - 0.03 * u, 0), CAP],
    [G.box(pw + 0.015 * u, 0.06 * u, D + 0.01 * u, px, H - 0.03 * u, 0), CAP],
    [G.box(W, railH, 0.07 * u, 0, railY, 0), BLUE],
    [G.box(0.9 * W, 0.06 * u, 0.06 * u, 0, 0.33 * H, 0), BLUE],
    [G.box(signW, signH, 0.05 * u, 0, signY, 0.015 * u), LIGHT],
  ];
  for (let i = 0; i < 3; i++) parts.push([G.box(signW * 0.74, 0.018 * u, 0.012 * u, 0, signY + (i - 1) * 0.045 * u, 0.043 * u), DARK]);
  return solidProp(parts);
}
