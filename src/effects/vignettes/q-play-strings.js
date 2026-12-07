// 弾く "to play (a stringed instrument or piano)" (plan 148, card w1419370): a woman stands holding a guitar — left hand on
// the neck, right hand over the soundhole — and sweeps her right hand down over the strings again and again; a golden note
// pops out of the soundhole and floats up with every sweep, and a small dog beside her bounces with every sweep. At the last
// note the dog leaps for joy while she turns her head to look at it. Loop 8.4 s (her Idle clip is 4.2 s: two whole cycles,
// so the clip pose at the loop's end matches its start); nothing moves while the strokes draw:
//   0.0-1.05 rest: she stands holding the guitar, left hand on the neck from the first frame, right hand easing over the
//     strings by 0.5, looking down at the guitar and her hands (alive), breathing and shifting weight; the dog stands at
//     its spot turned -35°, idle. No note is out.
//   the sweeps: six, every 0.8 s — down at 1.05, 1.85, 2.65, 3.45, 4.25, 5.05 (each 0.3 s down 0.10 u, then 0.3 s back
//     up; the plan's 0.07 leaves the goals' down window — which runs 0.1 s into the return — under its 0.06 min);
//     her body sways with alive; her head follows her hands.
//   the dog bounces with the music: 0.1 s after each sweep starts (1.15, 1.95, 2.75, 3.55, 4.35, 5.15) it hops 0.04 u
//     over 0.3 s and lands before the next sweep.
//   the notes pop 0.2 s after each sweep lands: at 1.55, 2.35, 3.15, 3.95, 4.75, 5.55. Each floats up 0.44 u over 2.0 s,
//     drifts 0.06 u toward the kanji and shrinks away: n1 gone by 3.55 ... n6 gone by 7.55.
//   the payoff: 5.55 the last note pops; 5.7 the dog leaps for joy (0.08 u, 5.7-6.25) and a second smaller leap follows
//     (0.06 u, 6.3-6.75); 5.85-6.9 she turns her head to look at the dog (up 5.85-6.25, hold to 6.5, back by 6.9); the
//     guitar gaze eases off a little earlier (5.55-5.85, the plan's 5.8-6.4 leaves her face on the guitar when the
//     looks-at-the-dog goal's window opens at 5.95).
//   7.6-7.75 her right hand drops back to her side (the left hand never leaves the neck); 7.75-8.4 rest: standing with
//     the guitar, no notes out, the dog on the ground — every note at scale 0 and the hop 0 at t = 0 and t = 8.4, so the
//     loop ends exactly where it started.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { createModel } from '../models.js';
import { NOTE } from './q-music.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { ADULT } from './q-common.js';

function playStrings(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  // the scene's numbers are in its units (x from the kanji's right edge, y up, z toward the learner); the hands reach in
  // WORLD space, so every point the kit is given goes through the vignette group's matrix
  const T1 = new THREE.Vector3();
  const W = (x, y, z, out = T1) => group.localToWorld(out.set(B.maxX + x * u, floor + y * u, z * u));
  // the guitar: the library object a little bigger (round 2: the probe read it as a violin — the object rests on its
  // origin, its neck 0.10 above it, so at the plan's 35° roll the neck and headstock reached her chin and the hands
  // floated below the neck), rolled 15° about its own z and set low: the neck runs across her chest 0.14 below her
  // chin, the soundhole at (0.32, 0.44), the neck tip at (0.79, 0.57), the body end at (0.21, 0.41); at (0.50, 0.37,
  // 0.25); it never moves again
  const gtr = OBJECTS['guitar'](u * 1.18); gtr.name = 'guitar';
  const guitar = new THREE.Group(); guitar.add(gtr);
  guitar.position.set(B.maxX + 0.50 * u, floor + 0.37 * u, 0.25 * u); guitar.rotation.z = 15 * Math.PI / 180;
  // the woman (feet at (0.60, 0, 0.20), facing the learner) and the little dog (feet at (0.85, 0, 0.55))
  const p = actor('gal2', ADULT * u), dog = createModel('dog', { height: 0.45 * u });
  dog.group.name = 'dog';
  guitar.userData.heldBy = p.group.uuid;   // the left hand is on the neck the whole loop: the guitar is carried (as the blockout marks it)
  // the six golden notes: NOTE from q-music, one solidProp each, gold, named, in the air on purpose
  const notes = [];
  const names = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
  for (let i = 0; i < 6; i++) {
    const n = solidProp(NOTE(u, 0.9).map(([g]) => [g, 0xffd030]), 0.6);
    n.name = names[i]; n.userData.flies = true; notes.push(n); group.add(n);
  }
  group.add(guitar, p.group, dog.group);
  const T0 = [1.05, 1.85, 2.65, 3.45, 4.25, 5.05], loop = 8.4;
  p.group.position.set(B.maxX + 0.60 * u, floor, 0.20 * u); p.group.rotation.y = 0;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // she: Idle first, then alive — breath, weight shift, and the head down at the guitar and her hands
      p.pose('Idle', t);
      p.alive(v, { loop, seed: 3, look: W(0.32, 0.45, 0.29), lookK: inOut(v, 0.6, 0.8, 5.55, 0.3) });
      // at the payoff she turns her head to look at the dog (+y about the up axis turns it toward +x, where the dog is)
      p.turn('Head', 0, 0.45 * inOut(v, 5.85, 0.4, 6.5, 0.4), 0);
      // her left hand rests ON the neck's front face (the neck's centre is 0.10 above the object's origin: the point
      // is local (0.15, 0.10) on the neck, at chest height 0.14 below her chin) the whole loop: k is 1 from the first
      // frame to the last, so the hand is on the neck at t = 0 and at the loop's end (no snap at the wrap)
      p.handTo('L', W(0.64, 0.53, 0.28), 1);
      // her right hand strums: s (0 at the top, 1 at the bottom of the sweep) is the max over the six starts of the
      // down-and-back stroke — each sweep 0.3 s down and 0.3 s back up, the stroke comes back
      let s = 0;
      for (const t1 of T0) {
        if (v >= t1 && v <= t1 + 0.3) s = Math.max(s, (v - t1) / 0.3);
        else if (v >= t1 + 0.3 && v <= t1 + 0.6) s = Math.max(s, (t1 + 0.6 - v) / 0.3);
      }
      const kR = between(v, 0.2, 0.5) * (1 - between(v, 7.6, 7.75));
      p.handTo('R', W(0.385 - 0.01 * s, 0.504 - 0.10 * s, 0.315 - 0.005 * s), kR);
      // the dog: the idle clip the whole loop; its root leaves the ground only by hop — 0.04 u with every sweep (0.1 s
      // after each sweep starts, landing before the next), then the joy leap 0.08 u at 5.7 and 0.06 u at 6.3. Every bump
      // is 0 outside its window, so the hop is 0 at t = 0 and t = 8.4 and the loop closes
      const hop = (0.04 * (bump(v, 1.15, 0.3) + bump(v, 1.95, 0.3) + bump(v, 2.75, 0.3) + bump(v, 3.55, 0.3) + bump(v, 4.35, 0.3) + bump(v, 5.15, 0.3)) + 0.08 * bump(v, 5.7, 0.55) + 0.06 * bump(v, 6.3, 0.45)) * u;
      dog.pose('idle', t);
      dog.group.rotation.set(0, -35 * Math.PI / 180, 0);
      dog.group.position.set(B.maxX + 0.85 * u, floor + hop, 0.55 * u);
      // the six notes: note i pops at 1.55 + 0.8 i and is gone 2.0 s later; it pops out over the soundhole, floats up
      // 0.44 u and drifts 0.06 u toward the kanji while it shrinks away (scale 0 outside its window: the loop closes)
      for (let i = 0; i < 6; i++) {
        const f = (v - (1.55 + 0.8 * i)) / 2.0, k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;
        notes[i].scale.setScalar(k);
        notes[i].position.set(B.maxX + (0.27 + 0.02 * i - 0.06 * f) * u, floor + (0.54 + 0.02 * i + 0.44 * f) * u, (0.30 + 0.02 * f) * u);
      }
    },
  };
}

export const SCENES = { 'q-play-strings': playStrings };