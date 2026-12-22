// 窓 window (w1401400): a big square window with a cross of white bars fills a house wall. A child inside, seen through
// the glass, pushes both panes (1.0-1.6), they swing outward (to 2.4), the curtains fly, the child leans out on the sill
// and looks left and right (3.0-6.0), steps back, draws the panes shut (6.7-7.8). It ends closed, as it began.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { WIN, house, room, pane, curtain, rod } from './q-window-parts.js';

const LOOP = 9;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'window'; set.position.copy(L(0, 0, 0)); group.add(set);   // parts use plan units
  set.add(house(u), room(u), rod(u));
  const left = pane(u, 1, 'pane-left'), right = pane(u, -1, 'pane-right');
  left.position.set(WIN.x0 * u, WIN.y0 * u, WIN.z * u); right.position.set(WIN.x1 * u, WIN.y0 * u, WIN.z * u);
  const c1 = curtain(u, -1, LOOP), c2 = curtain(u, 1, LOOP);
  set.add(left, right, c1, c2);
  const kid = toy(u, { age: 'child', hair: 'bob', outfit: 'sweater', top: 0x1fa58c }); group.add(kid.group);
  const hand = new THREE.Vector3(), rel = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { push: [1.0, 0.6], swing: [1.6, 0.9, 'back'], pull: [6.6, 0.7], shut: [7.3, 0.5, 'in'], out: [2.1, 0.8], home: [5.9, 0.7] });
    const PUSH = 0.22, OPEN = 2.5;                                                     // radians
    const ang = PUSH * T.push + (OPEN - PUSH) * T.swing - (OPEN - PUSH) * T.pull - PUSH * T.shut;
    left.rotation.y = -ang; right.rotation.y = ang;
    const open = Math.min(1, Math.max(0, ang / 2));
    c1.blow(open, v); c2.blow(open, v);

    const lean = T.out - T.home, x = lerp(0.668, 0.8, lean);
    kid.reset(); kid.idle(t, LOOP);
    kid.group.position.copy(L(x, 0.1 + 0.035 * lean, lerp(-0.13, -0.065, lean)));
    kid.lean(0.27 * lean, 0);
    const lookL = inOut(v, 3.0, 0.45, 4.1, 0.4), lookR = inOut(v, 4.4, 0.45, 5.5, 0.4);
    kid.look(0.8 * lookR - 0.8 * lookL, 0.1 * (lookL + lookR), 0.1 * lookL - 0.1 * lookR);
    kid.face(v > 2.4 && v < 6.3 ? 'happy' : 'smile', 1); kid.blink(bump(v, 0.5, 0.2) + bump(v, 4.3, 0.2) + bump(v, 8.3, 0.2));
    // hands: on the meeting edges while pushing and pulling, on the sill while leaning out
    const push = inOut(v, 0.5, 0.45, 1.6, 0.4), pull = inOut(v, 6.6, 0.45, 7.85, 0.4), grip = Math.min(PUSH, Math.max(0, ang));
    const free = (WIN.x1 - WIN.x0) / 2 - 0.035;
    for (const [side, s, hinge] of [['R', -1, WIN.x0], ['L', 1, WIN.x1]]) {
      const k = Math.max(push, pull), sill = inOut(v, 2.3, 0.5, 5.7, 0.4);
      if (k > 0) {
        hand.copy(L(hinge - s * free * Math.cos(grip), 0.405, WIN.z - 0.03 + free * Math.sin(grip)));
        kid.arm(side, rel.copy(hand).sub(kid.group.position), k);
      } else if (sill > 0) {
        hand.copy(L(x + s * 0.155, 0.35, 0.075));
        kid.arm(side, rel.copy(hand).sub(kid.group.position), sill);
      }
    }
  } };
}
export const SCENES = { 'q-window': make };
