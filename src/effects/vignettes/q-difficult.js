// 難しい difficult (w1460850): mini golf. A tiny flat lane: one tap and the ball is in. The other lane is absurd (a loop, a
// windmill, a steep hill with a little hole on top) and turns the ball back three different ways. Loop 9 s.
// 0.4-1.3 the easy putt. 2.0-3.7 up the loop and back down. 4.0-5.8 through the loop, the windmill swats it back.
// 6.2-8.9 through both, up the hill, teeters just short of the hole, rolls all the way back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { course, sails, golfBall, putter, R, DECK, Z, LOOP_X, LOOP_R, MILL_X, HUB_Y, HILL, CUP } from './q-difficult-parts.js';

const LOOP = 9, MAN_X = 0.43, TEE = { easy: 0.385, hard: 0.565 };
const HIT = [0.6, 2.2, 4.2, 6.3], SWAT = 5.0;                  // when the putter meets the ball; when the sail meets it
const smooth = (k) => k * k * (3 - 2 * k);

// the way the ball's middle goes on the big course: tee, once round the loop, past the mill, up the hill
function route() {
  const pts = [[TEE.hard, DECK + R]], r = LOOP_R - 0.012 - R, cy = DECK + R + r, mark = {};
  const push = (x, y) => pts.push([x, y]);
  push(LOOP_X, DECK + R); mark.loop = pts.length - 1;
  for (let i = 1; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; push(LOOP_X + r * Math.sin(a), cy - r * Math.cos(a)); }
  mark.out = pts.length - 1;
  push(MILL_X - 0.015, DECK + R); mark.mill = pts.length - 1;
  push(HILL[0][0] - 0.02, DECK + R);
  HILL.slice(1).forEach(([x, y]) => push(x - R * 0.75, y + R * 0.7));
  push(CUP.hard - 0.062, HILL[HILL.length - 1][1] + R); mark.lip = pts.length - 1;
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (s) => {
    let i = 1;
    while (i < pts.length - 1 && len[i] < s) i++;
    const f = Math.min(1, Math.max(0, (s - len[i - 1]) / (len[i] - len[i - 1] || 1)));
    return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
  };
  return { at, loop: len[mark.loop], out: len[mark.out], mill: len[mark.mill], lip: len[mark.lip] };
}
const P = route();
const up = (f) => 1 - (1 - f) ** 1.8, down = (f) => f ** 1.8;
const ease = (v, a, b, from, to, fn) => lerp(from, to, fn(between(v, a, b)));

// the hard ball at time v: [x, y]
function hardBall(v) {
  const high = P.loop + 0.43 * (P.out - P.loop);
  let s = 0;
  if (v >= HIT[1] && v < 2.95) s = ease(v, HIT[1], 2.95, 0, high, up);                          // not enough for the loop
  else if (v >= 2.95 && v < 3.65) s = ease(v, 2.95, 3.65, high, 0, down);
  else if (v >= HIT[2] && v < SWAT) s = ease(v, HIT[2], SWAT, 0, P.mill, (f) => f);
  else if (v >= SWAT && v < 5.75) {                                                             // swatted: it flies back
    const f = between(v, SWAT, 5.65), [x0, y0] = P.at(P.mill);
    return [lerp(x0, TEE.hard, f), lerp(y0, DECK + R, f) + 1.5 * f * (1 - f) + 0.05 * bump(v, 5.65, 0.1)];
  } else if (v >= HIT[3] && v < 7.65) s = ease(v, HIT[3], 7.65, 0, P.lip, (f) => 1 - (1 - f) ** 1.5);
  else if (v >= 7.65 && v < 7.95) s = P.lip + 0.012 * Math.sin((v - 7.65) / 0.3 * Math.PI);      // on the very edge...
  else if (v >= 7.95 && v < 8.85) s = ease(v, 7.95, 8.85, P.lip, 0, down);                      // ...and all the way back
  return P.at(s);
}
// the easy ball: a short roll and in; a fresh one is set down before the loop ends
function easyBall(v) {
  if (v >= 8.6) return [TEE.easy, DECK + R, between(v, 8.6, 8.95)];
  const roll = 1 - (1 - between(v, HIT[0], 1.2)) ** 1.4, drop = down(between(v, 1.12, 1.3));
  return [lerp(TEE.easy, CUP.easy, roll), DECK + R - 0.072 * drop + 0.012 * bump(v, 1.3, 0.18), 1 - between(v, 8.2, 8.5)];
}

function scene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const land = course(u); land.position.copy(L(0, 0, 0));
  const mill = sails(u); mill.position.copy(L(MILL_X, HUB_Y, Z + 0.012));
  const easy = golfBall(u, 0xffe34d), hard = golfBall(u, 0xffffff), club = putter(u);
  const kid = toy(u, { age: 'child', hair: 'short', hairColor: 'black', outfit: 'tee', top: 0xffa02e, bottom: 0x3858a8, shorts: true, cap: 0xe8433c });
  kid.group.scale.setScalar(1.12);
  group.add(land, mill, easy, hard, club.shaft, club.head, kid.group);
  const grip = new THREE.Vector3(), head = new THREE.Vector3(), dir = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the sails: three turns a loop, one of them exactly down as it swats the ball
    mill.rotation.z = Math.PI + (v - SWAT) * (2 * Math.PI * 3 / LOOP);

    const [ex, ey, es] = easyBall(v), [hx, hy] = hardBall(v);
    easy.position.copy(L(ex, ey, Z)); easy.scale.setScalar(Math.max(0.001, es)); easy.visible = es > 0.01;
    hard.position.copy(L(hx, hy, Z));

    // which lane he is playing: 0 the easy one (he hits toward the word), 1 the big one
    const k = inOut(v, 1.45, 0.45, 8.45, 0.45), aim = 2 * k - 1, tee = lerp(TEE.easy, TEE.hard, k);
    let swing = 0;                                                        // the putter: back, through, rest
    for (const at of HIT) swing += -inOut(v, at - 0.42, 0.28, at - 0.12, 0.12) + inOut(v, at - 0.1, 0.12, at + 0.2, 0.25) * 0.8;

    const mx = lerp(MAN_X, MAN_X + 0.02, k);
    kid.reset(); kid.idle(v, LOOP);
    kid.group.position.copy(L(mx, 0, -0.1));
    kid.group.rotation.y = lerp(-0.22, 0.22, k);
    kid.lean(0.1, 0);
    const gx = mx + lerp(-0.035, 0.05, k), gy = 0.285, gz = 0.045;
    grip.copy(L(gx + 0.028 * swing * aim, gy, gz));
    kid.group.updateMatrix();
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const local = grip.clone().sub(kid.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -kid.group.rotation.y).divide(kid.group.scale);
      kid.arm(side, local.add(new THREE.Vector3(s * 0.012 * u, -s * 0.008 * u, 0)), 1);
    }
    head.copy(L(tee - aim * (R + 0.026) + 0.085 * swing * aim, DECK + 0.028 + 0.03 * Math.abs(swing) + 0.11 * Math.sin(Math.PI * k), Z));   // lifted over to the other ball
    club.head.position.copy(head);
    dir.subVectors(head, grip);
    club.shaft.position.copy(grip); club.shaft.scale.set(1, dir.length(), 1); club.shaft.quaternion.setFromUnitVectors(DOWN, dir.normalize());

    // head and eyes go with whichever ball is moving
    const watchHard = inOut(v, 2.2, 0.3, 8.6, 0.35);
    const bx = lerp(ex, hx, smooth(k)), by = lerp(ey, hy, watchHard);
    const hm = inOut(v, 5.7, 0.25, 6.0, 0.2) + inOut(v, 8.15, 0.25, 8.55, 0.3);
    const yaw = Math.atan2(bx - mx, 0.42) - kid.group.rotation.y, pitch = Math.atan2(by - 0.48, 0.7);
    kid.look(yaw * (1 - 0.5 * hm), pitch * (1 - 0.6 * hm), 0.14 * hm);
    if (v >= 1.2 && v < 1.9) kid.face('smile', 1);
    else if (hm > 0.3) kid.face('thinking', 0.45);
    else kid.face('neutral', 1);
    kid.blink(Math.max(bump(v, 1.9, 0.22), bump(v, 3.85, 0.22), bump(v, 6.0, 0.22)));
  } };
}
export const SCENES = { 'q-difficult': scene };
