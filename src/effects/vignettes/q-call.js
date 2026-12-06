// 呼ぶ (plans/qwen/queue/062b-yobu-build.md): a boy beside the word shouts across the field to a friend far away and turned
// the other way. Loop 8 s: 0-0.8 both Idle (he faces 40°, she 160°, back three-quarters away); 0.9-1.3 he gathers breath and
// cups both hands round his mouth (body 40° -> 52°, chest tips in); 1.3-3.2 he holds the cup leaning in while five gold arcs
// of sound leave his mouth and travel right, each growing and shrinking to nothing before it nears her; 2.4-2.8 her head
// whips round toward him first, 2.5-3.3 her whole body turns 160° -> 20° to face him; 3.2-3.6 his hands come down; 3.3-4.6
// she answers, her hand up beside her head waving side to side; 4.2-4.6 his right hand comes out to chest height and
// 4.5-5.4 he beckons "come here"; 5.3-6.2 she waves back; 5.6-6.0 his hand goes down; 6.3-7.3 she turns back round and by
// 6.6 he is at 40° again; 7.3-8 Idle at the start pose, so the loop closes. Nobody walks: feet stay on their spots.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { TEEN } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';

function call(ctx, spec, stage) {
  const D = Math.PI / 180, u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, LOOP = 8;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const Wp = (x, y, z) => group.localToWorld(P(x, y, z));            // handTo aims in WORLD space: the effect group sits at the kanji's height
  const boy = actor('guy2', TEEN * u), girl = actor('gal2', TEEN * u);
  boy.group.position.copy(P(0.4, 0, 0.12)); girl.group.position.copy(P(1.12, 0, -0.28));   // once: neither of them walks
  const rings = many([[G.torus(0.1 * u, 0.013 * u, Math.PI * 0.75, 0, 0, 0, -Math.PI * 0.375), 0xffd75e]], 5, 0.9);
  rings.name = 'voice'; rings.userData.flies = true;                                        // the arcs are in the air on purpose
  group.add(boy.group, girl.group, rings);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, LOOP), pre = A.u < 0, v = pre ? -1 : A.v;
      const lean = inOut(v, 0.9, 0.7, 5.6, 1.0), cup = inOut(v, 0.9, 0.4, 3.2, 0.4), beck = inOut(v, 4.2, 0.4, 5.6, 0.4);
      const head = inOut(v, 2.4, 0.4, 6.4, 0.8), turn = inOut(v, 2.5, 0.8, 6.3, 1.0);
      const wA = inOut(v, 3.3, 0.3, 4.4, 0.3), wB = inOut(v, 5.3, 0.3, 6.0, 0.3);
      const wob = 0.03 * Math.sin((v - 3.4) * Math.PI * 2 / 0.9);                            // the wave: her hand swings side to side
      boy.pose('Idle', t); girl.pose('Idle', t);                                             // ALWAYS first, every frame
      boy.group.rotation.y = (40 + 12 * lean) * D;                                           // he tips in toward her while he shouts
      boy.turn('Torso', 0.1 * inOut(v, 1.1, 0.4, 3.0, 3.5), 0, 0);
      boy.turn('Head', -0.06 * lean, 0.12 * lean, 0);                                        // …and lifts his chin to her
      girl.group.rotation.y = (160 - 140 * turn) * D;
      girl.turn('Head', 0, -0.35 * head * (1 - turn), 0);                                    // her head leads the turn, then settles
      group.updateWorldMatrix(true, false);
      boy.handTo('R', Wp(0.42, 0.63, 0.15), cup);                                             // the cup at his mouth
      boy.handTo('L', Wp(0.4, 0.62, 0.16), cup);
      boy.handTo('R', Wp(0.49 - 0.035 * Math.sin((v - 4.5) * Math.PI * 2 / 0.9), 0.45, 0.23), beck);   // the beckon: out and back once
      girl.handTo('R', Wp(0.98 + wob, 0.62, -0.24), wA);                                     // her answer: a hand up beside her head, waving
      girl.handTo('R', Wp(0.99 + wob, 0.61, -0.23), wB);                                      // …and a second wave
      const shout = !pre && v > 1.3 && v < 3.2;                                              // the five arcs leave his mouth
      for (let i = 0; i < 5; i++) {
        const f = shout ? (((v - 1.3) * 0.55 + i / 5) % 1) : 0;
        rings.set(i, B.maxX + (0.58 + 0.3 * f) * u, floor + (0.66 - 0.04 * f) * u, (0.2 - 0.15 * f) * u, f > 0.02 ? (0.55 + 0.7 * f) * Math.min(1, 5 * (1 - f)) * shout : 0);
      }
      rings.commit();
    },
  };
}

export const SCENES = { 'q-call': call };