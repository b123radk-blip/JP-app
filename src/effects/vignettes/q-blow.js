// 吹く "to blow (of the wind)" (plan 150, card w1370760): wind you cannot see, shown by the things it moves. Loop 8.4 s
// (gal2's Idle is 4.2 s, so the clip pose matches at the wrap). Beat by beat:
//   0-0.8 rest: a tall pinwheel stands planted beside the word, the girl beside it half turned toward it, watching
//     (alive: breath, weight shift, gaze on the pinwheel); no wind, blades still;
//   gust 1 (0.8-1.9, small): white streaks sweep past, leaves blow by, the pinwheel shivers, the blades turn 0 -> 0.5
//     turn, the kanji leans, she leans 0.077 rad against it;
//   1.9-2.2 lull; gust 2 (2.2-3.2, medium): the blades turn 0.5 -> 1.4 turns, she leans 0.105 rad;
//   gust 3 (3.4-5.2, the big one): the blades whip round fastest (1.4 -> 2.5 turns), the leaves swirl past her face,
//     she leans the whole 0.14 rad, and at 3.6 s her right hand comes up in front of her face (3.6-4.0) and holds
//     there while the gust blows (to 5.2 s);
//   5.2-5.6 she lowers the hand as the gust dies; gust 4 (5.4-6.8, the wind going): the blades' last 0.5 turn stops
//     at exactly 3 turns; 6.8-8.4 rest: everything is back at its t = 0 place, the loop closes on itself.
import * as THREE from 'three';
import { acts } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { TEEN } from './q-common.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

function blow(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  // the girl, turned 26 degrees toward the pinwheel: she still faces the learner at three-quarters, her neck does the rest
  const p = actor('gal2', TEEN * u);
  p.group.position.set(B.maxX + 1.00 * u, floor, 0.10 * u); p.group.rotation.y = -0.45;
  group.add(p.group);
  const watchAt = new THREE.Vector3(B.maxX + 0.58 * u, floor + 0.45 * u, 0.06 * u);    // the stick just under the blades (not the hub)
  const shieldAt = new THREE.Vector3(B.maxX + 0.96 * u, floor + 0.60 * u, 0.16 * u);   // in front of her chin and cheek
  const TMP = new THREE.Vector3();
  // the pinwheel: the library object, planted (its origin is the bottom of its stick); its blades turn about the hub
  const pw = OBJECTS['pinwheel'](u * 1); pw.name = 'pinwheel';
  pw.position.set(B.maxX + 0.58 * u, floor, 0.06 * u); group.add(pw);
  const blades = pw.getObjectByName('blades'); blades.name = 'blades';
  // the wind made visible: six thin white bars sweeping left to right, and six small flat leaves tumbling past
  const streaks = many([[G.box(0.30 * u, 0.014 * u, 0.014 * u, 0, 0, 0), 0xf0f8ff]], 6, 1.0);
  streaks.name = 'gust'; group.add(streaks);
  const leaves = many([[G.sphere(0.05 * u, 0, 0, 0, 1, 0.4, 0.16), 0x58b040]], 6, 0.6);
  leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);
  const loop = 8.4;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      // the wind is a number, and everything follows it: four gusts (small, medium, big, small), 0 at both ends
      const w = 0.55 * (between(v, 0.8, 1.1) - between(v, 1.5, 1.9)) + 0.75 * (between(v, 2.2, 2.5) - between(v, 2.9, 3.2))
        + 1 * (between(v, 3.4, 3.8) - between(v, 4.6, 5.2)) + 0.4 * (between(v, 5.4, 5.8) - between(v, 6.2, 6.8));
      // the girl: pose, then the lean against every gust, then alive (breath, weight shift, the gaze), then the shield
      p.pose('Idle', t);
      p.turn('Torso', 0, 0, 0.14 * w);
      p.alive(v, { loop, look: group.localToWorld(TMP.copy(watchAt)), lookK: 1 });
      const brace = between(v, 3.6, 4.0) - between(v, 5.2, 5.6);
      p.handTo('R', group.localToWorld(TMP.copy(shieldAt)), brace, { out: 0.4, down: 0.6 });
      // the pinwheel: the blades turn about the hub (three whole turns, so they stop where they started) and the whole
      // pinwheel shivers about its bottom (8.976 rad/s is 12 whole cycles in the loop; w is 0 at both ends)
      const spin = 2 * Math.PI * (0.5 * between(v, 0.9, 1.9) + 0.9 * between(v, 2.3, 3.2) + 1.1 * between(v, 3.5, 5.0) + 0.5 * between(v, 5.4, 6.8));
      blades.rotation.z = -spin;
      pw.rotation.z = 0.015 * w * Math.sin(v * 8.976);
      // the kanji leans away from the wind like grass and comes straight back
      stage.glyph.rotation.z = -0.06 * w;
      // the streaks: three crossings per loop, gone whenever there is no wind
      const on = Math.min(1, w * 2);
      for (let i = 0; i < 6; i++) { const f = (v / 2.8 + i / 6) % 1; streaks.set(i, (0.02 + 1.55 * f) * u, floor + (0.40 + 0.17 * (i % 4)) * u, (0.05 + 0.04 * (i % 3)) * u, on); }
      streaks.commit();
      // the leaves: two crossings per loop, in front of everything; the two top ones pass her face at the big gust
      const lo = Math.min(1, w * 2.5);
      for (let i = 0; i < 6; i++) { const f = (v / 4.2 + i / 6) % 1; leaves.set(i, (0.05 + 1.45 * f) * u, floor + (0.35 + 0.11 * (i % 4)) * u + 0.06 * u * Math.sin(f * 9 + i), (0.30 + 0.03 * (i % 3)) * u, lo, f * 18, f * 7); }
      leaves.commit();
    },
  };
}

export const SCENES = { 'q-blow': blow };