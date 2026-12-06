// teacup: a Japanese yunomi at its real size (0.042 x 0.048 x 0.042 u): a tall handle-less cup a little wider at the
// rim, a pale rim over a darker indigo glaze, a small foot ring, the green tea surface tilted toward the viewer.
// opts.steam: 1 adds two white wisps rising from the tea (its own draw call, transparent).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, h]) => [L(r), L(h)]);
  const glaze = 0x3d4f7c, rim = 0xf0e7d2, foot = 0x2e3a5e, tea = 0x74b13c, steamC = 0xffffff;
  // 1. the cup: lathe up the outside (wider at the top) to a waist at y 0.038, then a pale rim section continues it
  //    to the lip and folds down the inside, so the rim shows its thickness (the two lathes share the waist ring)
  const glazeWall = G.lathe(prof([
    [0.0075, 0], [0.0088, 0.004], [0.0088, 0.0052], [0.0132, 0.0058], [0.0146, 0.008],   // foot ring and its step
    [0.016, 0.018], [0.0176, 0.029], [0.0186, 0.038],                                     // the wall, a little flared
  ]), 0, 0, 0, 0, 0, 0, 26);
  const rimWall = G.lathe(prof([
    [0.0186, 0.038], [0.0202, 0.046], [0.0186, 0.046], [0.0168, 0.041], [0.0156, 0.036], // over the lip, down the inside
  ]), 0, 0, 0, 0, 0, 0, 26);
  const body = solidProp([[glazeWall, glaze], [rimWall, rim]], 0.35, { roughness: 0.35 });
  body.name = 'teacup';
  // 2. the dark foot ring and the tea: a flat green disc tilted toward the viewer, just below the rim, so its green
  //    shows from the front without crossing the rim line
  const teaDisc = G.cyl(L(0.0178), L(0.0178), L(0.003), 0, L(0.0425), 0, -0.36, 0, 0, 22);
  const top = solidProp([[teaDisc, tea],
    [G.cyl(L(0.0088), L(0.0088), L(0.004), 0, L(0.002), 0, 0, 0, 0, 18), foot]], 0.5, { roughness: 0.4 });
  const group = new THREE.Group().add(body, top);
  // 3. steam: two wisps in soft S curves rising from the tea, white and translucent, readable from every side
  if (opts.steam === 1) {
    const wisp = (dx, s) => G.tube([[dx, L(0.043), 0], [dx + L(0.005 * s), L(0.0465), L(0.003 * s)],
      [dx + L(0.007 * s), L(0.0505), L(-0.003 * s)], [dx - L(0.003 * s), L(0.0535), L(-0.004 * s)],
      [dx + L(0.002 * s), L(0.0565), 0]], L(0.0032), false, 40);
    const mist = solidProp([[wisp(-0.006, 1), steamC], [wisp(0.006, -1), steamC]], 0.8,
      { roughness: 0.9, transparent: true, opacity: 0.8, depthWrite: false });
    group.add(mist);
  }
  return group;
}