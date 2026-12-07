// 疲れる (plan 151): a tired man stops beside the word, folds forward over his hips and gasps, sags lower until his head
// hangs; five blue sweat drops flick off his head, arc out toward the word and fall (the payoff, 3.4-5.6 s); he keeps
// pumping, then straightens up and stands spent. Loop 8 s: 0-0.9 stands breathing; 0.9-2.6 folds forward to pant;
// 2.6-3.4 sags further, head hanging; 3.4-5.6 the drops; 3.6-5.4 the slouch jolts with each breath; 5.6-7.2 he rises;
// 7.2-8 quiet rest. The arms hang: no reach (the kit's arm cannot reach his own knees or forehead), the slump is
// a.bow plus a.turn('Head', ...).
import * as THREE from 'three';
import { acts, timeline, lerp, tremble } from './timeline.js';
import { actor } from './model-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';

function scene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('guy2', 1.0 * u);                                          // 1.04 u tall standing
  const mx = B.maxX + 0.72 * u, mz = 0.28 * u;                               // right of the word, a little toward the learner
  a.group.position.set(mx, floor, mz); a.group.rotation.y = -60 * Math.PI / 180;   // three-quarter, facing back toward the word
  const look = new THREE.Vector3(B.maxX + 0.2 * u, floor + 0.02 * u, 0.58 * u);   // what he glances down at: the gap by his feet
  const drops = many([[G.sphere(0.06 * u, 0, 0, 0, 0.8, 1.5, 0.8), 0x7ad0ff]], 5, 0.9);   // blue, not white: white reads as sparks
  drops.name = 'sweat';                                                      // the goals measure a thing named 'sweat'
  group.add(a.group, drops);
  const S = new THREE.Vector3(), loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.pre ? -1 : A.v;
      const T = timeline(v, { fold: [0.9, 1.7], sag: [2.6, 0.8], up: [5.6, 1.6] });
      // every helper is 0 at v 0 and v 8, so the loop closes
      const bowOf = v < 0.9 ? 0 : v < 2.6 ? 0.5 * T.fold : v < 5.6 ? 0.5 + 0.18 * T.sag : lerp(0.68, 0, T.up);
      const slump = between(v, 2.6, 3.4) * (1 - between(v, 6.4, 7.2));        // 0 until the sag, 1 from 3.4 on, back to 0 as he rises (the plan's slump stayed 1 to the wrap: a 12° head snap there)
      const lookK = between(v, 1.4, 2.6) * (1 - between(v, 6.6, 7.4));       // he looks down, then up again
      const pump = tremble(v, 2.5) * (between(v, 3.6, 4.0) - between(v, 5.0, 5.4));   // the slouch jolts with each breath
      a.pose('Idle', v);                                                      // standing, breathing
      a.alive(v, { loop, look, lookK, seed: 0.3 });                          // breath, weight, glance down
      a.bow(bowOf);                                                          // 0 -> 0.5 -> 0.68 -> 0
      a.turn('Head', (0.22 + 0.05 * pump) * slump);                          // his head hangs, and jolts with each breath
      // the drops: from the crown of his head, flicking up then falling away toward the word, shrinking as they go
      // (after the poses: the source follows his head, so it has to come last)
      a.at('over', S, 0, -0.1, -0.02); group.worldToLocal(S);                // the crown: about 0.3 u above the head bone
      for (let i = 0; i < 5; i++) {
        const k = between(v, 3.55 + 0.12 * i, 4.7 + 0.12 * i);               // 0 before, 1 when it lands
        const s = k <= 0 || k >= 1 ? 0 : 1 - 0.35 * k;                       // invisible, then shrinking
        drops.set(i, S.x - (0.22 + 0.04 * i) * u * k,
          S.y + 0.12 * u * Math.sin(Math.PI * k) - 0.5 * u * k * k,          // a flick up, then down
          S.z + 0.08 * u * k, s);
      }
      drops.commit();
    },
  };
}
export const SCENES = { 'q-tired': scene };