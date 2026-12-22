// face-ear: flattened teardrop (taller than wide, flat back) with a front helix ridge, all brown
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

const BROWN = 0x2b1c12;

export default function build(u, opts = {}) {
  // lathe profile: narrow at the bottom, widest just above the middle, rounded top -> ear outline
  const body = G.lathe(
    [[0, 0], [0.05 * u, 0.01 * u], [0.085 * u, 0.05 * u], [0.105 * u, 0.10 * u],
     [0.11 * u, 0.15 * u], [0.10 * u, 0.20 * u], [0.06 * u, 0.235 * u], [0, 0.24 * u]],
    0, 0, 0, 0, 0, 0, 24).scale(1, 1, 0.5); // depth 0.11u, front dome toward +z
  // outer helix ridge on the front dome, half sunk so it reads as a rim, not a ring
  const helix = G.torus(0.075 * u, 0.013 * u, Math.PI * 1.5, 0, 0.12 * u, 0.045 * u, Math.PI * 0.25);
  // inner ear curve inside the helix
  const inner = G.torus(0.042 * u, 0.010 * u, Math.PI * 1.2, 0, 0.115 * u, 0.048 * u, Math.PI * 0.1);
  return solidProp([[body, BROWN], [helix, 0x4a3320], [inner, 0x1d110a]]); // brown shades: rim lighter, inner ear darker
}
