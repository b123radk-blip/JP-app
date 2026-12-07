// parcel: a cardboard box resting on y = 0, its 0.29 length along x and 0.24 depth along z, front toward +z, with a
// pale shipping label on its front face (three colours show from the seat: cardboard, red ribbon, pale label).
// Four draw calls: the box (cardboard with a darker flap seam down the middle of the top, the two red ribbon bands
// standing 0.006 off the faces, crossing on top at x +0.125, and the label), the knot ball with the bow's two loops ('knot'), and the
// ribbon's two tails ('tailA' toward +z, 'tailB' toward -z), each lying on the top and draping over the box's end.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const BOX = 0xc9a06a, SEAM = 0xa87f4f, RED = 0xd03040, LABEL = 0xf2ead6;

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.29, H = 0.20, D = 0.24, CX = 0.125, RB = 0.035, OFF = 0.006;
  const top = H + OFF / 2;

  const body = solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), BOX],
    // the flap seam: a thin darker line down the middle of the top, running along x, under the bands
    [G.box(L(W - 0.02), L(0.002), L(0.004), 0, L(H + 0.001), 0), SEAM],
    // band along x: over the top at z = 0, down the +x and -x ends
    [G.box(L(W), L(OFF), L(RB), 0, L(top), 0), RED],
    [G.box(L(OFF), L(H), L(RB), L(W / 2 + OFF / 2), L(H / 2), 0), RED],
    [G.box(L(OFF), L(H), L(RB), -L(W / 2 + OFF / 2), L(H / 2), 0), RED],
    // band along z at x +0.125: over the top, down the +z and -z sides
    [G.box(L(RB), L(OFF), L(D), L(CX), L(top), 0), RED],
    [G.box(L(RB), L(H), L(OFF), L(CX), L(H / 2), L(D / 2 + OFF / 2)), RED],
    [G.box(L(RB), L(H), L(OFF), L(CX), L(H / 2), -L(D / 2 + OFF / 2)), RED],
    // the shipping label on the front face, toward -x where the ribbon is not
    [G.box(L(0.1), L(0.07), L(0.004), L(-0.07), L(0.11), L(D / 2 + 0.002)), LABEL],
  ], 0.12, { roughness: 0.85 });

  // the knot: a squashed ball on the crossing, its bottom on the box top, with the bow's two loops standing up
  // beside it (each an ellipsoid stretched along x and tilted outward, so it reads as a bow loop above the top edge)
  const loop = (s) => G.sphere(L(0.014), 0, 0, 0, 1.35, 0.85, 1).rotateZ(s * 0.55).translate(L(CX + s * 0.04), L(H + 0.03), 0);
  const knot = solidProp([
    [G.sphere(L(0.035), L(CX), L(H + 0.0225), 0, 1, 0.045 / 0.07, 1), RED],
    [loop(-1), RED],
    [loop(1), RED],
  ], 0.2, { roughness: 0.5 });
  knot.name = 'knot';

  // a tail: 0.016 wide, 0.008 thick, 0.17 long, lying on the top from the knot and draping down over the end face
  const tail = (s) => solidProp([
    [G.box(L(0.016), L(0.008), L(0.09), L(CX), L(H + OFF + 0.004), s * L(0.075)), RED],
    [G.box(L(0.016), L(0.09), L(0.008), L(CX), L(H - 0.045), s * L(D / 2 + 0.004)), RED],
  ], 0.2, { roughness: 0.5 });

  const a = tail(1), b = tail(-1);
  a.name = 'tailA'; b.name = 'tailB';
  return new THREE.Group().add(body, knot, a, b);
}