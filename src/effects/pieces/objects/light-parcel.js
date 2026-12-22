// light-parcel: a small white gift parcel 0.16 long (x) x 0.13 tall (y) x 0.13 deep (z), resting on y = 0,
// front toward +z. A red ribbon wraps the box in both directions so it crosses on the front face, and a
// broad pale-blue feather sticks up out of the top. Two draw calls: box + ribbons, feather + shaft + barbs.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

// the feather vane is pale blue-grey, not pure white, so it separates from the white box;
// darker barbs and a brown shaft give it feather texture from front and back
const WHITE = 0xf7f5ef, RED = 0xd81e30, FEATHER = 0xa3b8cc, BARB = 0x5f7c96, SHAFT = 0x5f4c33;

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.16, H = 0.13, D = 0.13, RB = 0.024, OFF = 0.006, BY = 0.065;
  const body = solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), WHITE],
    // vertical band (along z) over the top, down the front and back faces, centred on x
    [G.box(L(RB), L(OFF), L(D), 0, L(H + OFF / 2), 0), RED],
    [G.box(L(RB), L(H), L(OFF), 0, L(H / 2), L(D / 2 + OFF / 2)), RED],
    [G.box(L(RB), L(H), L(OFF), 0, L(H / 2), -L(D / 2 + OFF / 2)), RED],
    // horizontal band (along x) around the box at mid-height: crosses the vertical band on front and back
    [G.box(L(W), L(RB), L(OFF), 0, L(BY), L(D / 2 + OFF / 2)), RED],
    [G.box(L(W), L(RB), L(OFF), 0, L(BY), -L(D / 2 + OFF / 2)), RED],
    [G.box(L(OFF), L(RB), L(D), L(W / 2 + OFF / 2), L(BY), 0), RED],
    [G.box(L(OFF), L(RB), L(D), -L(W / 2 + OFF / 2), L(BY), 0), RED],
  ], 0.1, { roughness: 0.85 });
  // Feather, built in local coords (base at y = 0) then leaned toward +x and tipped toward
  // the learner (+z): a wide vane, pointed tip, V-notch at the base, a thick shaft and
  // diagonal barbs on both faces. The height budget (total <= 0.1625u) caps how far it can
  // rise above the top (~0.032u), so it reads by width and texture, not height. Base sunk
  // only 0.006 into the top, at x = 0.048 to clear the vertical ribbon band.
  const vaneShape = new THREE.Shape();
  vaneShape.moveTo(L(-0.036), 0);
  vaneShape.quadraticCurveTo(L(-0.060), L(0.011), L(0.014), L(0.032)); // left edge bulges out, then to the tip
  vaneShape.quadraticCurveTo(L(0.054), L(0.015), L(0.036), 0);          // right edge back to the base
  vaneShape.lineTo(0, L(0.010)); vaneShape.closePath();                  // V-notch at the base
  const place = (g) => g.rotateZ(-0.14).rotateX(0.15).translate(L(0.048), L(H - 0.006), L(0.032));
  const featherParts = [[place(G.slab(vaneShape, 0.006 * u, 0.1)), FEATHER],
    [place(G.box(L(0.008), L(0.036), L(0.009), 0, L(0.016), 0)), SHAFT]];
  // half-width of the vane at a given local y (in u), so barbs stay inside the outline
  const halfW = (y) => L(y < 0.012 ? 0.052 + (y - 0.007) * 0.15 : 0.054 - (y - 0.012) * 1.8);
  for (const s of [1, -1]) for (const zf of [1, -1]) for (let i = 0; i < 5; i++) {
    const y0 = L(0.007 + i * 0.005), x0 = s * L(0.004), x1 = s * Math.min(halfW(0.007 + i * 0.005 + 0.005) * 0.85, L(0.045)), y1 = y0 + L(0.005);
    featherParts.push([place(G.box(Math.hypot(x1 - x0, y1 - y0), L(0.006), L(0.003), (x0 + x1) / 2, (y0 + y1) / 2, zf * L(0.0042), Math.atan2(y1 - y0, x1 - x0))), BARB]);
  }
  const feather = solidProp(featherParts, 0.2, { roughness: 0.9 });
  feather.name = 'feather';
  return new THREE.Group().add(body, feather);
}
