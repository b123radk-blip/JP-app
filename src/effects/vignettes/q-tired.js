// 疲れる: a tired man stops beside the word, folds forward over his hips and gasps, sags lower until his head hangs;
// five blue sweat drops flick off his head, arc out toward the word and fall away while he keeps pumping, then he
// straightens up and stands spent. Loop 8 s.
//   0–0.9  standing, breathing (Idle)
//   0.9–2.6  folds forward to pant
//   2.6–3.4  sags further, head hangs
//   3.4–5.6  payoff: five blue sweat drops flick off his head, arc out and fall; he keeps pumping
//   5.6–7.2  straightens up
//   7.2–8  quiet rest, loop closes
import * as THREE from 'three';
import { acts, timeline, lerp, tremble } from './timeline.js';
import { actor } from './model-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';

function qTired(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('guy2', 1.0 * u);
  group.add(who.group);
  const loop = 8;

  // the drops: five blue spheres, one draw call
  const drops = many([[G.sphere(0.05 * u, 0, 0, 0, 0.8, 1.5, 0.8), 0x7ad0ff]], 5, 0.9);
  drops.name = 'sweat';
  group.add(drops);

  const S = new THREE.Vector3();
  const lookPt = new THREE.Vector3(0.2 * u, 0.02 * u, 0.58 * u);   // where he glances down

  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.pre ? -1 : A.v;
      const T = timeline(v, { fold: [0.9, 1.7], sag: [2.6, 0.8], up: [5.6, 1.6] });

      // helpers: every one is 0 at v 0 and v 8, so the loop closes
      const bowOf = v < 0.9 ? 0
        : v < 2.6 ? 0.5 * T.fold
        : v < 5.6 ? 0.5 + 0.18 * T.sag
        : lerp(0.68, 0, T.up);
      const slump = between(v, 2.6, 3.4) * (1 - between(v, 5.6, 7.2));
      const lookK = between(v, 1.4, 2.6) * (1 - between(v, 6.6, 7.4));
      const pump  = tremble(v, 2.5) * (between(v, 3.6, 4.0) - between(v, 5.0, 5.4));

      // place the man: right of the kanji, turned -60° (three-quarter, facing back toward the word)
      who.group.position.set(B.maxX + 0.72 * u, floor, 0.28 * u);
      who.group.rotation.y = -60 * Math.PI / 180;

      // pose first, then alive, then bow, then head turn (the plan's order)
      who.pose('Idle', v);
      who.alive(v, { loop, look: lookPt, lookK, seed: 0.3 });
      who.bow(bowOf);
      who.turn('Head', (0.22 + 0.05 * pump) * slump);

      // the drops: source follows his head; convert world position to group-local
      group.updateWorldMatrix(true, false);
      who.at('over', S, 0, -0.1, -0.02);   // crown: about 0.3 u above the head bone
      group.worldToLocal(S);
      for (let i = 0; i < 5; i++) {
        const k = between(v, 3.55 + 0.12 * i, 4.7 + 0.12 * i);
        const s = k <= 0 || k >= 1 ? 0 : 1 - 0.55 * k;
        drops.set(i,
          S.x - (0.22 + 0.04 * i) * u * k,
          S.y + 0.12 * u * Math.sin(Math.PI * k) - 0.5 * u * k * k,
          S.z + 0.08 * u * k,
          s);
      }
      drops.commit();
    },
  };
}

export const SCENES = { 'q-tired': qTired };