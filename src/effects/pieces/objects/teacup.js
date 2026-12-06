// teacup: a Japanese yunomi at its real size (0.042 x 0.048 x 0.042 u): a tall handle-less cup a little wider at the
// rim, a pale rim over a darker indigo glaze, a small foot ring, and green tea poured to the brim so its surface
// crests the lip and shows from every side.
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
    [0.0076, 0], [0.0090, 0.003], [0.0090, 0.0046], [0.0118, 0.0055], [0.0128, 0.009],   // foot ring, the shelf, the base
    [0.0144, 0.017], [0.0160, 0.027], [0.0170, 0.036],                                    // the wall: a yunomi's straight flare
  ]), 0, 0, 0, 0, 0, 0, 26);
  const rimWall = G.lathe(prof([
    [0.0170, 0.036], [0.0186, 0.0445], [0.0198, 0.046], [0.0180, 0.0462], [0.0164, 0.042], // over the lip, down the inside
    [0.0152, 0.034],
  ]), 0, 0, 0, 0, 0, 0, 26);
  const body = solidProp([[glazeWall, glaze], [rimWall, rim]], 0.35, { roughness: 0.35 });
  body.name = 'teacup';
  // 2. the foot ring under the base and the tea: tea poured to the brim (as it is in Japan), a flat green surface just
  //    cresting the lip and tipped a little toward the viewer, so its green fills the mouth from every side
  const teaDisc = G.cyl(L(0.0178), L(0.0178), L(0.004), 0, L(0.0473), 0, -0.03, 0, 0, 24);
  const top = solidProp([[teaDisc, tea],
    [G.cyl(L(0.0090), L(0.0090), L(0.0032), 0, L(0.0016), 0, 0, 0, 0, 20), foot]], 0.5, { roughness: 0.4 });
  const group = new THREE.Group().add(body, top);
  // 3. steam: two fine wisps in S curves climbing straight up out of the tea (thicker where they leave the surface, fine
  //    at the top), white and translucent, readable from every side
  if (opts.steam === 1) {
    const wisp = (dx, s, h) => {
      const p = [0, 1, 2, 3, 4].map((k) => [L(dx + s * 0.0013 * Math.sin(k * 1.6)), L(0.046 + (h * k) / 4),
        L(s * 0.0021 * Math.sin(k * 1.4 + 0.8))]);
      return [G.tube(p.slice(0, 3), L(0.0026), false, 20), G.tube(p.slice(2), L(0.0013), false, 20)].map((g) => [g, steamC]);
    };
    const mist = solidProp([...wisp(-0.006, 1, 0.0112), ...wisp(0.0065, -1, 0.0092)], 0.8,
      { roughness: 0.9, transparent: true, opacity: 0.85, depthWrite: false });
    group.add(mist);
  }
  return group;
}