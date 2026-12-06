// teacup2: a Japanese teacup (yunomi) - a tall handle-less cup, wider at the top, two-tone glaze (deep blue lower,
// cream top third), pale green tea below the rim, small foot ring. opts.steam 1 adds three wavy steam wisps above.
// The cup leans toward the viewer (the picture-book way of showing contents): the seat camera sits below the rim,
// so an upright cup hides its tea completely - the lean is what makes the tell ("pale green tea showing at the top,
// reads from every side") actually show. The lean is baked into the geometry (not a mesh rotation) so the object's
// bounding box stays its true size, and the cup is then seated: bottom on y = 0, centred on x and z.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const W = 0.046 * u;   // rim diameter (a little wider than the 0.042 brief: the lean needs a wide mouth)
  const H = 0.040 * u;   // cup height
  const wall = 0.08 * W; // wall thickness ~ 0.0037 u
  const split = H * 0.67; // top third is the cream band
  const TILT = 27 * Math.PI / 180; // lean toward the viewer

  const rFoot = 0.0105 * u;     // foot ring radius
  const footH = 0.004 * u;      // foot ring height
  const rBot = 0.0145 * u;      // body radius where it leaves the foot
  const rTop = W / 2;           // rim radius
  const rIn = rTop - wall;      // inner radius at the rim

  const parts = [];

  // foot ring: a short ring, slightly narrower, unglazed clay colour
  parts.push([G.lathe([[0, 0], [rFoot, 0], [rFoot, footH], [rBot * 0.86, footH + 0.001 * u]]), 0xb59a7a]);

  // lower two thirds: deep blue glaze, outer wall only
  const lower = [
    [rBot * 0.86, footH + 0.001 * u],
    [rBot, footH + 0.003 * u],
    [(rBot + rTop) / 2, H * 0.42],
    [rTop - wall * 0.6, split],
  ];
  parts.push([G.lathe(lower), 0x2a4d8f]);

  // top third + rim + inside: pale cream glaze, one continuous surface
  const upper = [
    [rTop - wall * 0.6, split],
    [(rTop + rIn) / 2 + wall * 0.3, H * 0.86],
    [rTop, H],          // outer rim
    [rIn, H],           // over the rim
    [(rIn + rBot * 0.9) / 2, H * 0.45], // inner wall down
    [rBot * 0.9, footH + 0.004 * u],
    [0, footH + 0.004 * u],           // inside floor
  ];
  parts.push([G.lathe(upper), 0xf2ead6]);

  // tea: a flat pale-green disc inside, 0.15 of the cup height below the rim
  const teaY = H - 0.15 * H;
  const teaR = (rIn + rBot * 0.9) / 2 - 0.0008 * u;
  parts.push([G.cyl(teaR, teaR, 0.0012 * u, 0, teaY, 0, 0, 0, 0, 24), 0x9cc46a]);

  // lean every part toward the viewer about the cup's base, then seat the whole set
  const box = new THREE.Box3();
  for (const [geo] of parts) { geo.rotateX(TILT); geo.computeBoundingBox(); box.union(geo.boundingBox); }
  const dx = -(box.min.x + box.max.x) / 2, dy = -box.min.y, dz = -(box.min.z + box.max.z) / 2;
  for (const [geo] of parts) geo.translate(dx, dy, dz);

  const group = new THREE.Group();
  group.add(solidProp(parts, 0.25));

  // the rim centre after the lean and seating: where the steam rises from
  const rim = new THREE.Vector3(0, H, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT);
  rim.add(new THREE.Vector3(dx, dy, dz));

  // steam: three wavy wisps rising off the leaning mouth (kept under the 0.06u height tolerance)
  if (opts.steam) {
    const wisps = [];
    const spread = [[-0.0075 * u, 0.003 * u], [0, -0.003 * u], [0.0075 * u, 0.002 * u]];
    for (let i = 0; i < 3; i++) {
      const [x0, z0] = spread[i];
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const y = rim.y - 0.004 * u + k * 0.0022 * u;
        pts.push([rim.x + x0 + Math.sin(k * 0.8 + i * 2.1) * 0.003 * u, y,
          rim.z + z0 + Math.cos(k * 0.7 + i) * 0.0018 * u]);
      }
      wisps.push([G.tube(pts, 0.0015 * u), 0xe9e9ee]);
    }
    group.add(solidProp(wisps, 0.5, { roughness: 0.9 }));
  }
  return group;
}