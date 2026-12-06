// bag2: a soft shoulder bag seen from the front (+z) -- rounded tan leather body, a darker front flap on the top
// half with cream stitching and ONE gold button, and ONE long thin shoulder strap leaving the top CORNERS in a
// wide, low arch (a shoulder strap, never a short thick handle).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const LEATHER = 0xA9743F, FLAP = 0x7A4A22, GOLD = 0xE8B84B, STITCH = 0xF2E6BC;
  const bw = 0.212 * u, bh = 0.082 * u, bd = 0.07 * u;   // body length / height / depth
  const fz = bd / 2;                                       // front face z (slabs are centred on z = 0)

  // body: one soft rounded leather slab, resting on y = 0. A light bevel keeps the front face's outline
  // nearly full size, so things mounted on the front (flap, strap ends) really sit on the leather.
  const body = solidProp([
    [G.slab(S.roundRect(bw, bh, 0.03 * u, 0, bh / 2), bd, 0.15), LEATHER],
  ], 0.32, { roughness: 0.85 });

  // strap: ONE thin flat band, about 0.008u wide (0.04 of the bag width), leaving the two top corners
  // (x = +/-0.085u, on the front face near the rounded corners) and rising in a wide arch -- wider than it
  // is tall, so it reads as a shoulder strap, not a radio handle. Built at local z = 0, flattened, THEN
  // moved to the front face: scaling a mesh whose points sit at z = fz would drag the band inside the body.
  const pts = [];
  const n = 20;
  const y0 = bh * 0.8, rise = 0.156 * u - y0;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    pts.push([-Math.cos(a) * 0.085 * u, y0 + Math.sin(a) * rise, 0]);
  }
  const strap = solidProp([
    [G.tube(pts, 0.004 * u), LEATHER],
  ], 0.32, { roughness: 0.85 });
  strap.scale.z = 0.5;        // flatten the round tube into a band about the local z = 0 plane
  strap.position.z = fz;      // carry it to the front face (band half in, half out of the leather)

  // flap + stitching + button: ONE mesh, all of it on the front face and nothing proud at the sides.
  // A thin darker panel on the top half of the front, a fine cream stitch line closed round its edge,
  // and one gold button flush in its middle (recessed, so no gold pokes out at the side).
  // The flap edge is the side view's cue that a flap exists: a dark strip proud of the leather, with the
  // stitch and the button crowning it by under a pixel, so nothing pale or gold reads as a stray stud.
  const flapD = bd * 0.07;                       // a thin panel proud of the front face
  const flapZ = fz + flapD / 2;                  // panel spans z = fz .. fz + flapD
  const flapFront = fz + flapD;
  const flapG = G.slab(S.roundRect(bw * 0.72, bh * 0.44, 0.014 * u, 0, bh * 0.62), flapD, 0.15)
    .translate(0, 0, flapZ);
  const stitchPath = S.roundRect(bw * 0.6, bh * 0.34, 0.012 * u, 0, bh * 0.62).getPoints(40);
  const flap = solidProp([
    [flapG, FLAP],
    [G.tube(stitchPath.map(([x, y]) => [x, y, flapFront - 0.0012 * u]), 0.002 * u, true), STITCH],
    [G.cyl(0.009 * u, 0.009 * u, 0.0014 * u, 0, bh * 0.62, flapFront - 0.0007 * u, Math.PI / 2, 0, 0, 20), GOLD],
  ], 0.34, { roughness: 0.7 });

  const g = new THREE.Group();
  g.add(body); g.add(strap); g.add(flap);
  return g;
}