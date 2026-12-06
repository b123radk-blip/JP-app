// つける "to turn on" (plan 080, card w1610400): night, a dark TV on its stand, and a girl beside it with the remote.
// Beats (loop 8 s; v is the second into the loop, nothing moves while the strokes draw):
//   0.0-0.9   Idle: she stands at the TV's left, her body 30° turned toward it, the remote against her left palm; from
//             0.6 her head turns to the screen (alive's look).
//   0.9-1.3   the lift: her left hand and the remote ease up and out to (0.63, 0.62, 0.12), aimed at the screen.
//   1.3-1.7   the press: the hand dips 0.02u down and back (a bump about 1.5), the red button flashes, she nods with it.
//   1.7-1.9   the screen comes on: dark #1b2430 -> glowing yellow #ffd75e over 0.15 s; the big star pops at 1.85.
//   1.9-3.4   the payoff hold: the remote stays raised, she watches the lit screen; the small star pops at 2.7.
//   3.4-3.8   the hand lowers to the mid point (0.52, 0.56, 0.14), still aimed at the screen.
//   3.8-5.6   she holds it and keeps watching; alive breathes and shifts her weight, a glance rides on it.
//   5.6-6.0   the lift again; 6.0-6.4 the second press (the same dip and button flash); 6.5-6.65 the screen goes dark.
//   6.6-6.8   a breath; 6.8-7.2 the hand lowers to the rest point (0.47, 0.50, 0.14) and her look eases back off.
//   7.2-8.0   Idle exactly as at the start, so the loop begins again. The TV never moves (it is furniture).
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { burst } from '../pieces/kit-things.js';

const DARK = new THREE.Color(0x1b2430), LIT = new THREE.Color(0xffd75e), RED = new THREE.Color(0xd03040), FLASH = new THREE.Color(0xff5060);

function switchOn2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, D = Math.PI / 180;
  const who = actor('gal2', ADULT * u);
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // the scene's points, in the group
  const REST = P(0.47, 0.50, 0.14), MID = P(0.52, 0.56, 0.14), UP = P(0.63, 0.62, 0.12), SCREEN = P(0.85, 0.50, 0.06);
  // grip's `toward`: the screen's direction pulled toward the viewer (z 0.20). Aimed straight at the screen it leaves the
  // wrist past its 100° turn, where kit twist()'s angle wraps and the remote jumped 0.11u in one frame at t+3.8 and 5.7.
  const AIM = P(0.85, 0.50, 0.20);
  // the TV: four named meshes in one group, each part's own .position at its centre (the motion tracks read those)
  const tv = new THREE.Group(); tv.name = 'tv'; tv.position.copy(P(0.85, 0, 0));
  const tvBase = mesh(merge([G.box(0.18 * u, 0.025 * u, 0.12 * u, 0, 0, 0)]), solid(0x23272e, 0.3));
  tvBase.name = 'tvBase'; tvBase.position.set(0, 0.0125 * u, 0);
  const tvPost = mesh(merge([G.cyl(0.028 * u, 0.024 * u, 0.39 * u, 0, 0, 0)]), solid(0x2c313a, 0.3));
  tvPost.name = 'tvPost'; tvPost.position.set(0, 0.215 * u, 0);
  const tvFrame = mesh(merge([G.box(0.28 * u, 0.20 * u, 0.03 * u, 0, 0, 0)]), solid(0x14181f, 0.2));
  tvFrame.name = 'tvFrame'; tvFrame.position.set(0, 0.50 * u, 0);
  const screen = mesh(merge([G.box(0.24 * u, 0.16 * u, 0.01 * u, 0, 0, 0)]), solid(0x1b2430, 0.2));
  screen.name = 'screen'; screen.position.set(0, 0.50 * u, 0.021 * u);
  tv.add(tvBase, tvPost, tvFrame, screen);
  // the remote: its body and its red button, both resting against her left palm, the body's long axis on z
  const remote = new THREE.Group(); remote.name = 'remote';
  const body = mesh(merge([G.box(0.03 * u, 0.016 * u, 0.075 * u, 0, 0, 0)]), solid(0x23272e, 0.3)); body.name = 'remote';
  const btn = mesh(merge([G.box(0.012 * u, 0.006 * u, 0.012 * u, 0, 0, 0)]), solid(0xd03040, 0.4));
  btn.name = 'btn'; btn.position.set(0, 0.011 * u, 0.02 * u);
  remote.add(body, btn);
  // the two star pops at the screen's middle (a burst flies on purpose)
  const star1 = burst(u, { s: 0.05, color: 0xffe27a }); star1.name = 'star1';
  const star2 = burst(u, { s: 0.05, color: 0xffe27a }); star2.name = 'star2';
  group.add(who.group, tv, remote, star1, star2);
  const loop = 8, HAND = new THREE.Vector3(), TOW = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const dipK = bump(v, 1.5, 0.3) + bump(v, 6.1, 0.3);                            // the two presses
      const kU = between(v, 0.9, 1.3) - between(v, 3.4, 3.8);                        // 1 while raised (first time)
      const kA = between(v, 5.6, 6.0) - between(v, 6.8, 7.2);                        // 1 while raised (second time)
      const kM = Math.max(0, between(v, 3.4, 3.8) - between(v, 5.6, 6.0));           // 1 while at the mid point
      const k = Math.max(kU, kA, kM);                                                // the hand is out from 0.9 to 7.2
      who.pose('Idle', t);                                                           // ALWAYS first, every frame
      who.group.position.copy(P(0.40, 0, 0.08)); who.group.rotation.y = 30 * D;      // a third of a turn toward the TV
      // the screen's light: a colour and glow blend over 0.15 s at each end, never a new mesh
      const lit = between(v, 1.75, 1.9) - between(v, 6.5, 6.65);          // between()'s third number is the END, not a length
      screen.material.color.copy(DARK).lerp(LIT, lit); screen.material.emissive.copy(screen.material.color);   // it glows, not only tints
      screen.material.emissiveIntensity = 0.2 + 0.9 * lit;
      btn.material.color.copy(RED).lerp(FLASH, Math.min(1, dipK));                   // the red button flashes with the press
      // the hand and the remote: raised, dipped by the press, lowered to the mid point and back, all back at REST at 8
      HAND.copy(REST).lerp(UP, kU + kA).lerp(MID, kM); HAND.y -= 0.02 * u * dipK;
      who.turn('Head', 0.18 * dipK, 0, 0);                                           // the nod with each press
      who.alive(v, { loop, look: group.localToWorld(SCREEN.clone()), lookK: inOut(v, 0.6, 0.4, 6.8, 0.4) });
      const to = group.localToWorld(TOW.copy(AIM));                                // grip wants world space, every frame
      who.grip('L', group.localToWorld(HAND.clone()), to.sub(group.localToWorld(HAND.clone())).normalize(), 0.012 * u, k);
      who.hold(remote, 'L', group, 0.012 * u);                                       // the remote rests against her palm
      remote.rotation.y = Math.atan2(SCREEN.x - remote.position.x, SCREEN.z - remote.position.z);   // its long axis at the screen
      // the star pops: one bigger at 1.85, gone by 2.4; one smaller at 2.7, gone by 3.1 (never over her face)
      pop(star1, 1.2 * between(v, 1.85, 2.05) * (1 - between(v, 2.15, 2.4)), SCREEN.x, SCREEN.y, SCREEN.z);
      pop(star2, 0.8 * between(v, 2.7, 2.9) * (1 - between(v, 2.9, 3.1)), SCREEN.x, SCREEN.y, SCREEN.z);
    },
  };
}

export const SCENES = { 'q-switch-on2': switchOn2 };