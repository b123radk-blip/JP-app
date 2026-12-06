// 磨く "to polish; to shine" (card w1523940, plans/qwen/queue/066b-migaku-build.md): a girl stands beside the word with
// a white cloth, bends over a big brown shoe on a little wooden stand and rubs it with the cloth — three strokes back
// and forth — when she stops the shoe has turned shiny and golden sparkles rise off it while she looks at her work and
// gives one small nod; the shine fades and the scene is exactly where it began. Loop 8 s:
//   0.0-1.0  Idle: she stands facing the learner, the cloth in her left palm at her chest, her palm already on its edge
//   1.0-1.4  she bends over the shoe (bow 0.35 in), her head follows down toward it
//   1.2-1.5  the cloth goes up to the shoe: its middle eases (0.58, 0.46, 0.24) -> (0.855, 0.37, 0.10), the heel's left end
//   1.5-3.9  three strokes: the cloth slides along the heel, x 0.855 -> 0.945 -> 0.855 ... (0.4 s a leg, cosine ease;
//            the layout's 0.09u amplitude — the plan text's 0.08u legs sit exactly on the strokes goal's 0.08 leg minimum)
//   3.7-4.1  she straightens up (bow out); 3.9-4.3 she holds the cloth on the heel one beat
//   3.9-4.4  the shoe turns shiny: its material colour lerps as a multiplier 0xffffff -> 0xa8a094 (the vertex browns darkening, not tinting)
//   3.9/4.1/4.3 the sparkles pop over the shoe one after another and rise 0.10u while they show
//   4.3-4.7  the cloth comes back to her chest; her palm rides its edge the whole way
//   5.5-6.2  she looks at her work and gives one small nod
//   6.2-6.5  the sparkles pop out; 6.6-7.4 the shine fades back to dull; 7.4-8.0 Idle exactly as at the start
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, lerp, pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

const MID = new THREE.Vector3(), TOWARD = new THREE.Vector3();
const DULL = new THREE.Color(0xffffff), SHINE = new THREE.Color(0xa8a094);   // a multiplier on the 0x8a5a30 vertex browns (0xa8a094 darkens them to the plan's shiny 0x5a3418)
const SPARK = [[3.9, 0.85, 0.48, 0.06], [4.1, 1.02, 0.50, 0.16], [4.3, 0.93, 0.54, 0.10]];   // [pop at, x, y, z]

function polish(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal3', ADULT * u);
  const stand = solidProp([                                       // a little wooden stand: its bottom middle is the origin
    [G.box(0.30 * u, 0.18 * u, 0.26 * u, 0, 0.09 * u, 0), 0x8a6a4a],
    [G.box(0.34 * u, 0.02 * u, 0.30 * u, 0, 0.19 * u, 0), 0x9a7a56],
  ], 0.3);
  const shoe = solidProp([                                        // the big shoe lying on it, heel toward the girl: bottom middle is the origin
    [G.box(0.34 * u, 0.04 * u, 0.15 * u, 0, 0.02 * u, 0), 0x3a2a1a],
    [G.box(0.16 * u, 0.10 * u, 0.15 * u, -0.08 * u, 0.09 * u, 0), 0x8a5a30],
    [G.box(0.15 * u, 0.06 * u, 0.14 * u, 0.09 * u, 0.07 * u, 0), 0x8a5a30],
  ], 0.3);
  const cloth = solidProp([                                       // the white cloth with a fold on top: its origin is its middle
    [G.box(0.10 * u, 0.03 * u, 0.08 * u), 0xf2eee2],
    [G.box(0.06 * u, 0.025 * u, 0.05 * u, 0.005 * u, 0.027 * u, 0.005 * u), 0xe8e2d2],
  ], 0.3);
  const spark = [burst(u, { s: 0.06, color: 0xffe040 }), burst(u, { s: 0.055, color: 0xffe040 }), burst(u, { s: 0.05, color: 0xfff3c0 })];
  stand.name = 'stand'; shoe.name = 'shoe'; cloth.name = 'cloth';
  spark[0].name = 'spark1'; spark[1].name = 'spark2'; spark[2].name = 'spark3';
  stand.position.set(B.maxX + 0.93 * u, floor, 0.10 * u);
  shoe.position.set(B.maxX + 0.93 * u, floor + 0.20 * u, 0.10 * u);
  group.add(a.group, stand, shoe, cloth, ...spark);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      a.pose('Idle', t);                                          // ALWAYS first, every frame
      a.group.position.set(B.maxX + 0.55 * u, floor, 0.06 * u);   // she faces the learner the whole loop and never walks
      const bow = 0.35 * inOut(v, 1.0, 0.4, 3.7, 0.4);            // bends over the shoe: in 1.0-1.4, out 3.7-4.1
      a.bow(bow);
      a.turn('Head', 0.22 * bow + 0.15 * bump(v, 5.5, 0.7));      // head down while she works, one nod at the end
      // the cloth: chest -> heel, three strokes (0.4 s a leg), a hold beat, chest again — a pure function of v
      const up = between(v, 1.2, 1.5) * (1 - between(v, 4.3, 4.7));         // 0 at the chest, 1 over the shoe
      const live = between(v, 1.5, 1.54) * (1 - between(v, 3.9, 3.94));     // the stroke window only
      const x = 0.855 + live * 0.09 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (v - 1.5) / 0.8));
      cloth.position.set(B.maxX + lerp(0.58, x, up) * u, floor + lerp(0.46, 0.37, up) * u, lerp(0.24, 0.10, up) * u);
      cloth.rotation.set(0, 0, 0);                                 // it never tips: the palm keeps it flat
      // the shine: dull -> shiny after the last stroke, back to dull before the loop ends (a multiplier: kitMaterial's
      // colour multiplies the vertex colours, so lerping two browns would tint the 0x8a5a30 heel/toe twice and read black)
      shoe.material.color.lerpColors(DULL, SHINE, between(v, 3.9, 4.4) * (1 - between(v, 6.6, 7.4)));
      // the sparkles: pop in staggered over the shoe, rise while they show, pop out
      spark.forEach((s, i) => {
        const [at, bx, by, bz] = SPARK[i];
        const k = between(v, at, at + 0.3) * (1 - between(v, 6.2, 6.5));
        pop(s, k, B.maxX + bx * u, floor + (by + 0.10 * between(v, at, 6.4)) * u, bz * u);
      });
      // her palm on the cloth's edge for the whole loop: the grip takes the cloth's LIVE middle every frame
      MID.copy(cloth.position); group.localToWorld(MID);           // grip wants world space
      TOWARD.copy(MID).sub(a.at('chest')).normalize();             // from her body to the cloth: the palm faces it
      a.grip('L', MID, TOWARD, 0.05 * u, 1);                       // r = half the cloth's width: the palm lands ON its edge
    },
  };
}

export const SCENES = { 'q-polish': polish };