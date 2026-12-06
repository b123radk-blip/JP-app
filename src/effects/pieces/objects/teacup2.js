// teacup2: a Japanese teacup (yunomi) - a tall handle-less cup, wider at the top,
// two-tone glaze (deep blue lower, cream top third), pale green tea below the rim,
// small foot ring. opts.steam 1 adds three wavy steam wisps above the rim.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const U = 0.042; // width; height 0.048, all in u

export default function build(u, opts = {}) {
  const W = 0.042 * u;   // full width at the rim (diameter)
  const H = 0.048 * u;   // total height
  const wall = 0.08 * W; // wall thickness ~ 0.0034 u
  const split = H * 0.67; // top third is the cream band

  const rFoot = 0.012 * u;      // foot ring radius
  const footH = 0.004 * u;      // foot ring height
  const rBot = 0.0165 * u;      // body radius where it leaves the foot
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

  const group = new THREE.Group();
  group.add(solidProp(parts, 0.25));

  // steam: three wavy wisps above the rim
  if (opts.steam) {
    const wisps = [];
    const spread = [[-0.0075 * u, 0.003 * u], [0, -0.0035 * u], [0.0075 * u, 0.0025 * u]];
    for (let i = 0; i < 3; i++) {
      const [x0, z0] = spread[i];
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const y = H * 1.03 + k * 0.0024 * u;
        pts.push([x0 + Math.sin(k * 1.6 + i * 2.1) * 0.0024 * u, y, z0 + Math.cos(k * 1.4 + i) * 0.0015 * u]);
      }
      wisps.push([G.tube(pts, 0.0013 * u), 0xe9e9ee]);
    }
    group.add(solidProp(wisps, 0.5, { roughness: 0.9 }));
  }
  return group;
}