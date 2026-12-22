// parcel: a cardboard box resting on y = 0, 0.29 long in x, 0.20 tall, 0.24 deep, front toward +z.
// One solidProp (one mesh, named 'parcel'): the box with a darker flap seam on top, a red ribbon band
// running over the top along z at x +0.125 and down the front and back faces, a pale shipping label
// low on the front toward -x, a red knot with two loops on top, and the two ribbon tails merged into
// the same geometry: thin red strips lying on the top from the knot and draping over the front and
// back faces. No separate tail meshes.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const BOX = 0xc9a06a, SEAM = 0xa87f4f, RED = 0xd03040, LABEL = 0xf2ead6;

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.29, H = 0.20, D = 0.24, CX = 0.125, RB = 0.035, OFF = 0.006;
  const top = H + OFF / 2; // centre of the top ribbon strip

  const loop = (s) => G.sphere(L(0.014), 0, 0, 0, 1.35, 0.85, 1).rotateZ(s * 0.55)
    .translate(L(CX + s * 0.04), L(H + 0.03), 0);

  const body = solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), BOX],
    // flap seam down the middle of the top, under the ribbon
    [G.box(L(W - 0.02), L(0.002), L(0.004), 0, L(H + 0.001), 0), SEAM],
    // ribbon band over the top along z, down the front and back faces
    [G.box(L(RB), L(OFF), L(D), L(CX), L(top), 0), RED],
    [G.box(L(RB), L(H), L(OFF), L(CX), L(H / 2), L(D / 2 + OFF / 2)), RED],
    [G.box(L(RB), L(H), L(OFF), L(CX), L(H / 2), -L(D / 2 + OFF / 2)), RED],
    // shipping label, low on the front toward -x, clear of the band
    [G.box(L(0.1), L(0.07), L(0.004), L(-0.07), L(0.05), L(D / 2 + 0.002)), LABEL],
    // knot with two bow loops, on top of the box
    [G.sphere(L(0.035), L(CX), L(H + 0.0225), 0, 1, 0.045 / 0.07, 1), RED],
    [loop(-1), RED],
    [loop(1), RED],
    // tails merged into the body: a thin strip on the top from the knot, draping over each end face,
    // sitting slightly proud of the band it leaves from
    [G.box(L(0.018), L(0.008), L(0.10), L(CX), L(H + OFF + 0.004), L(0.07)), RED],
    [G.box(L(0.018), L(0.10), L(0.008), L(CX), L(H - 0.05), L(D / 2 + 0.008)), RED],
    [G.box(L(0.018), L(0.008), L(0.10), L(CX), L(H + OFF + 0.004), -L(0.07)), RED],
    [G.box(L(0.018), L(0.10), L(0.008), L(CX), L(H - 0.05), -L(D / 2 + 0.008)), RED],
  ], 0.12, { roughness: 0.85 });
  body.name = 'parcel';
  return new THREE.Group().add(body);
}
