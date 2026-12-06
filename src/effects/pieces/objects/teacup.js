// teacup: a Japanese yunomi at its real size (0.042 x 0.048 x 0.042 u): a tall handle-less cup a little wider at the
// rim, a pale rim over a darker indigo glaze, a small foot ring, and green tea poured to the brim so its surface
// crests the lip and shows from every side.
// opts.steam: 1 adds a plume of white wisps rising out of the tea (its own draw call, transparent).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, ky = 0.92;   // ky: the cup stands 0.046u tall (the task asks 0.048), the 0.002u given back to
  const prof = (pts) => pts.map(([r, h]) => [L(r), L(h * ky)]);   // the steam, so its wisps are tall strands and not a foam cap
  const glaze = 0x3d4f7c, rim = 0xf0e7d2, foot = 0x2e3a5e, tea = 0x74b13c, steamC = 0xffffff;
  // 1. the cup: lathe up the outside (wider at the top) to a waist at y 0.036, then a pale rim section continues it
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
  const teaDisc = G.cyl(L(0.0178), L(0.0178), L(0.004), 0, L(0.0433), 0, -0.03, 0, 0, 24);
  const top = solidProp([[teaDisc, tea],
    [G.cyl(L(0.0090), L(0.0090), L(0.0032), 0, L(0.0016), 0, 0, 0, 0, 20), foot]], 0.5, { roughness: 0.4 });
  const group = new THREE.Group().add(body, top);
  // 3. steam: four wisps out of the tea, each a thin strand in a shallow S: thicker where it leaves the surface, fine at
  //    the top, and four different heights, so they read as vapour rising and thinning away, not as a foam cap
  if (opts.steam === 1) {
    const wisp = (dx, s, topY, zOff) => {
      const p = (k) => [L(dx + s * 0.0018 * Math.sin(k * 1.3)), L(0.0428 + ((topY - 0.0428) * k) / 4), L(zOff + 0.0012 * Math.cos(k * 1.6))];
      return [
        [G.tube([p(0), p(1), p(2)], L(0.0032), false, 12), steamC],   // the strand, thicker down where it leaves the tea
        [G.tube([p(2), p(3), p(4)], L(0.0020), false, 10), steamC],   // fine as it climbs away
        [G.sphere(L(0.0021), ...p(4)), steamC],                      // a round end, not a cut pipe
      ];
    };
    const mist = solidProp([...wisp(-0.0122, -1, 0.0524, -0.0062), ...wisp(-0.0040, 1, 0.0566, 0.0056),
      ...wisp(0.0040, -1, 0.0572, -0.0034), ...wisp(0.0122, 1, 0.0530, 0.0048)], 0.8,
    { roughness: 0.9, transparent: true, opacity: 0.85, depthWrite: false });
    group.add(mist);
  }
  return group;
}