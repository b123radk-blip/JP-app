// 吹く: the wind you cannot see, shown by what it moves. A garden pinwheel stands planted beside the word and a girl
// stands to its right, half turned toward it, watching. Gusts sweep past from behind the word — four of them, small,
// medium, big, small — and everything follows one wind number w:
//   0.0-0.8 rest: still, no wind;   0.8-1.9 gust 1 (w 0.55): streaks sweep, leaves blow past, blades turn 0-0.5 turn;
//   2.2-3.2 gust 2 (w 0.75): faster, blades 0.5-1.4 turns;   3.4-5.2 gust 3 (w 1, the payoff): the blades whip round
//   fastest (1.4-2.5 turns), the leaves swirl past the girl's face and 0.2 s later (3.6-4.0) her right hand comes up in
//   front of her face against them, held to 5.2, lowered 5.2-5.6;   5.4-6.8 gust 4 (w 0.4): the blades turn their last
//   0.5 turn and stop at exactly 3 turns; 6.8-8.4 the wind is gone and everything stands where it began.
// The kanji leans away from the wind (-0.06 rad at the peak) and comes straight back; she leans her body against every
// gust (a torso turn 0.14 * w) and keeps her eyes on the pinwheel's stick the whole loop.
//   q-blow   吹く: gusts turn a planted pinwheel's blades past a girl who leans against the wind and shields her face
import * as THREE from 'three';
import { acts } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { TEEN } from './q-common.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

function blow(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), loop = 8.4;   // 8.4: her Idle clip is 4.2, so the pose closes
  const p = actor('gal2', TEEN * u);
  p.group.position.set(B.maxX + 1.0 * u, B.minY, 0.1 * u); p.group.rotation.y = -0.45;   // feet at (1.00, 0, 0.10), 26° toward the pinwheel
  const watchAt = new THREE.Vector3(B.maxX + 0.58 * u, B.minY + 0.45 * u, 0.06 * u);   // the stick under the blades: the looks goal measures the whole pinwheel
  const shieldAt = new THREE.Vector3(B.maxX + 0.96 * u, B.minY + 0.6 * u, 0.16 * u);   // in front of her chin and cheek
  const W = new THREE.Vector3();                                                    // both of those are in the group's own frame; the kit takes world points
  const pw = OBJECTS['pinwheel'](u * 1); pw.name = 'pinwheel'; pw.position.set(B.maxX + 0.58 * u, B.minY, 0.06 * u);   // its origin is the bottom of the stick
  const blades = pw.getObjectByName('blades'); blades.name = 'blades';    // that group's origin is the hub, 0.66 up the stick
  const streaks = many([[G.box(0.3 * u, 0.014 * u, 0.014 * u, 0, 0, 0), 0xf0f8ff]], 6, 1.0);
  streaks.name = 'gust'; group.add(streaks);
  const leaves = many([[G.sphere(0.05 * u, 0, 0, 0, 1, 0.4, 0.16), 0x58b040]], 6, 0.6);
  leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);
  group.add(p.group, pw);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      // the wind: four gusts, each rising then falling; 0 before 0.8 s, 0 after 6.8 s, never negative
      const w = 0.55 * (between(v, 0.8, 1.1) - between(v, 1.5, 1.9)) + 0.75 * (between(v, 2.2, 2.5) - between(v, 2.9, 3.2))
        + (between(v, 3.4, 3.8) - between(v, 4.6, 5.2)) + 0.4 * (between(v, 5.4, 5.8) - between(v, 6.2, 6.8));
      // the girl: she leans against every gust, breathes and watches the pinwheel, and shields her face at the big one
      p.pose('Idle', t);
      p.turn('Torso', 0, 0, 0.14 * w);
      p.alive(v, { loop, look: group.localToWorld(W.copy(watchAt)), lookK: 1 });
      p.handTo('R', group.localToWorld(W.copy(shieldAt)), between(v, 3.6, 4.0) - between(v, 5.2, 5.6), { out: 0.4, down: 0.6 });
      // the pinwheel: planted (its place never moves) but shivering, and its blades turn three whole turns in all
      const spin = 2 * Math.PI * (0.5 * between(v, 0.9, 1.9) + 0.9 * between(v, 2.3, 3.2) + 1.1 * between(v, 3.5, 5.0)
        + 0.5 * between(v, 5.4, 6.8));
      blades.rotation.z = -spin; pw.rotation.z = 0.015 * w * Math.sin(v * 8.976);   // 12 whole cycles in 8.4 s, and w is 0 at both ends
      // the kanji leans away from the wind like grass
      stage.glyph.rotation.z = -0.06 * w;
      // six thin white bars sweep past left to right at four heights, three crossings per loop, gone when there is no wind
      const on = Math.min(1, w * 2);
      for (let i = 0; i < 6; i++) {
        const f = (v / 2.8 + i / 6) % 1;
        streaks.set(i, (0.02 + 1.55 * f) * u, B.minY + (0.4 + 0.17 * (i % 4)) * u, (0.05 + 0.04 * (i % 3)) * u, on);
      }
      streaks.commit();
      // six small flat leaves tumble past in front of everything, two crossings per loop, the top ones by her face
      const lo = Math.min(1, w * 2.5);
      for (let i = 0; i < 6; i++) {
        const f = (v / 4.2 + i / 6) % 1;
        leaves.set(i, (0.05 + 1.45 * f) * u, B.minY + (0.35 + 0.11 * (i % 4)) * u + 0.06 * u * Math.sin(f * 9 + i),
          (0.3 + 0.03 * (i % 3)) * u, lo, f * 18, f * 7);
      }
      leaves.commit();
    }
  };
}
export const SCENES = { 'q-blow': blow };