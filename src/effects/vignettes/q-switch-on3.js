// つける "to turn on; to switch on" (plan 132b, card w1610400): a woman (gal3) stands beside a low wooden desk (desk)
// with a flat TV (tv2) on it, its screen dark; she presses the TV's power button with one finger — the screen lights up
// at once with a bright picture (blue sky, sun, green hills) and the power light turns from red to green; she takes her
// hand off, watches the picture and nods. Beats (loop 8 s): 0-1.2 Idle, breathing and a weight shift, the TV dark, her
// hands at her sides, she looks at the TV (look window 0.4-1.6); 1.2-2.0 the reach starts: her right hand rises and
// reaches out to the button's front at (0.535, 0.42, -0.14) (0.4 s of easing from 1.6, on it from 2.0) while her torso
// bows forward (a.bow(0.3), eased in and out over 0.4 s inside 1.4-2.7); 2.05-2.45 the press, her finger against the TV
// at the button; the screen flips dark -> bright at 2.20 (a plain switch: a real TV switch is instant) and a warm flash
// burst pops at the screen from 2.20 to 2.55; 2.45-2.9 she lets go, her hand eases off and down to her side (the reach
// ends at 2.5) and the bow straightens back; 2.9-5.4 she watches the picture (look window 2.6-5.8), her body sways a
// little (its turn -32° at 0 -> -36° at 3 -> -33° at 4.6 -> -36° at 6 -> -32° at 8), her left hand comes up to chest
// height in front of her at (0.75, 0.60, 0.14) over 3.3-4.3 as if showing the picture, then down again, and she dips her
// head once toward the screen (0.2 rad, eased in and out over 0.4 s around 4.3-4.7, the Head bone driven by hand);
// 5.4-6.1 her glance eases back to the front (the look window ends at 5.8), her hand at her side, still swaying;
// 6.1-7.3 the loop comes back: a smaller bow (a.bow(0.2), 6.1-7.6) tips her forward and her right hand rises to the
// button (the reach runs 6.4-7.3, on it by 6.8) and presses once more — the screen goes dark at 7.00 with the same
// flash (7.00-7.35); 7.3-8.0 her hand back at her side, Idle, the dark TV, her body at its t = 0 turn: the loop closes.
// The TV is two instances of the library object tv2 built once (tvOff: dark screen and red light; tvOn: the bright
// sky-and-hills screen and green light) in a group named tv; which one shows is the plain switch at 2.20 / 7.00.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { burst } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;

function switchOn3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local: x from the kanji's right edge
  const who = actor('gal3', ADULT * u);
  const desk = OBJECTS['desk'](u * 0.9); desk.position.copy(L(0.29, 0, -0.16));      // 0.525 x 0.344 x 0.286, spans x 0.03-0.55
  const tv = new THREE.Group(); tv.name = 'tv'; tv.position.copy(L(0.29, 0.344, -0.19));   // its base plate on the desk top
  const tvOff = OBJECTS['tv2'](u * 1.2, { on: 0 }), tvOn = OBJECTS['tv2'](u * 1.2, { on: 1 });
  tvOff.name = 'tvOff'; tvOn.name = 'tvOn'; tv.add(tvOff, tvOn);
  const flash = burst(u * 0.16, { s: 0.05 });                                        // the plan's literal numbers (see report: this measures 0.008u, a speck)
  group.add(who.group, desk, tv, flash);
  const screen = L(0.29, 0.56, -0.165), press = L(0.535, 0.42, -0.14), show = L(0.75, 0.60, 0.14);   // screen centre, the hand's aim at the button's front, the left hand's spot
  const w = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { sway1: [0, 3, 'linear'], sway2: [3, 1.6, 'linear'], sway3: [4.6, 1.4, 'linear'], sway4: [6, 2, 'linear'] });
      const lookK = inOut(v, 0.4, 0.4, 1.2, 0.4) + inOut(v, 2.6, 0.4, 5.4, 0.4);   // at the TV before the press and at the lit screen after (the windows do not overlap)
      who.pose('Idle', t);                                                        // ALWAYS first, every frame
      who.group.position.set(B.maxX + 0.80 * u, floor, -0.12 * u);
      who.group.rotation.y = (-32 - 4 * T.sway1 + 3 * T.sway2 - 3 * T.sway3 + 4 * T.sway4) * D;   // the layout's sway keys, back at the start
      who.alive(v, { loop, glanceK: 1 - lookK });                                // breath and weight shift all loop; glances only when she is not looking at the TV
      who.bow(0.3 * inOut(v, 1.4, 0.4, 2.3, 0.4) + 0.2 * inOut(v, 6.1, 0.4, 7.2, 0.4));   // tips forward for each press, straightens between
      who.lookAt(group.localToWorld(w.copy(screen)), lookK);                     // her head turns to the screen from its bowed position
      who.turn('Head', 0.2 * bump(v, 4.3, 0.4));                                 // the one dip toward the lit screen (a.nod oscillates, so the bone is driven by hand)
      who.handTo('R', group.localToWorld(w.copy(press)), inOut(v, 1.6, 0.4, 2.5, 0.4) + inOut(v, 6.4, 0.4, 7.3, 0.4));   // on the button's front from 2.0 until 2.5, off by 2.9; again 6.4-7.3, off by 7.7
      who.handTo('L', group.localToWorld(w.copy(show)), inOut(v, 3.3, 0.5, 3.8, 0.5));   // up to chest height as if showing the picture, then down
      // the switch: a real TV switch is instant, so the two built states flip with nothing to ease, and the warm flash hides the flip
      tvOff.visible = v < 2.2 || v >= 7.0; tvOn.visible = !tvOff.visible;
      pop(flash, inOut(v, 2.2, 0.1, 2.45, 0.1) + inOut(v, 7.0, 0.1, 7.25, 0.1), screen.x, screen.y, screen.z);
    },
  };
}

export const SCENES = { 'q-switch-on3': switchOn3 };