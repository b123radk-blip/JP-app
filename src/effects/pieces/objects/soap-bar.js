// soap-bar: rectangular bar lying flat, length along x, top toward +y, blue stripe on front (+z), oval dent on top.
// One draw call: body + stripe + dent shading merged as coloured parts of one solidProp.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 0.058 * u, H = 0.021 * u, D = 0.037 * u;
  const body = G.slab(S.roundRect(W, H, 0.006 * u, 0, H / 2), D, 0.3);
  // stripe: plain pale-blue band painted across the middle of the front face. Shorter than the body's
  // flat front (the bevel eats 0.18*H at each end) so its ends stop on the flat face, and sunk into
  // the body so only a hair shows: a printed stripe, not a bar stuck on past the corners.
  const stripe = G.slab(S.roundRect(0.048 * u, 0.007 * u, 0.002 * u, 0, H / 2), 0.0012 * u, 0.3).translate(0, 0, D / 2 - 0.0002 * u);
  // dent: shallow oval in the top centre - a darker oval inset just at the top surface (0.4 of length x 0.3 of depth)
  const dentShape = new THREE.Shape(); dentShape.absellipse(0, 0, 0.0232 * u, 0.0111 * u, 0, Math.PI * 2);
  const dent = G.slab(dentShape, 0.0012 * u, 0.4).rotateX(-Math.PI / 2).translate(0, H - 0.0002 * u, 0);
  return solidProp([[body, 0xf2e6a8], [stripe, 0x7fb2d9], [dent, 0xdcc97e]]);
}
