// ニュース news (w1091500): a television studio seen from beside the big studio camera. The presenter sits at a curved
// desk in front of a curved picture wall. 0-1.2 she taps her papers straight, then looks into the camera and speaks;
// the wall slides to a rocket (1.2), a storm from space (3.0), a runner breaking the tape (4.8), each also landing small
// beside her head; 6.6 the turning globe comes back behind her, she nods; the globe holds to the loop's end (9.6 s).
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, FACES } from './toy-people.js';
import { glow } from './scene-kit.js';
import { wall, insetCard, desk, papers, studioCamera } from './q-news-studio-parts.js';

const LOOP = 9.6, CUT = [1.2, 3.0, 4.8, 6.7], SLIDE = 0.4, DESK = 0.42;
FACES.newsTalk = { w: 0.16, up: 0.7, o: 0, by: 0.02 };

function make(ctx, spec, stage) {
  const u = stage.u, U = u * 1.12, group = new THREE.Group(), { L } = places(stage, group);
  const W = wall(u); W.group.position.copy(L(0, 0, 0)); group.add(W.group);
  const small = insetCard(u, W.U); group.add(small);
  const her = toy(U, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'suit', top: 0x1d2f6b, tie: 0xc8323c, trim: 0xf4f4f4 }); group.add(her.group);
  const table = desk(u, DESK); table.position.copy(L(0.68, 0, 0)); group.add(table);
  const sheets = papers(u); group.add(sheets);
  const cam = studioCamera(u); cam.position.copy(L(1.24, 0, 0.26)); cam.rotation.y = 2.55; group.add(cam);
  const tally = glow(u, { color: 0xff3020, w: 0.13, power: 2.4 }); group.add(tally);
  const soft = glow(u, { color: 0x6aa8ff, w: 0.9, h: 0.5 }); soft.position.copy(L(0.7, 0.45, -0.25)); group.add(soft);
  const home = L(0.66, 0.035, -0.1);
  const to = (x, y, z) => L(x, y, z).sub(home);              // a plan point in her own frame (she is not turned)
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the wall
    let n = 0; for (const c of CUT) if (v >= c) n++;
    const at = n ? CUT[n - 1] : -9, s = between(v, at, at + SLIDE), ease = s * s * (3 - 2 * s);
    const mode = (i) => [0, 1, 2, 3, 0][i];
    W.U.A.value = mode(Math.max(0, n - 1)); W.U.B.value = mode(n); W.U.s.value = n ? ease : 0;
    W.U.ph.value = (v / LOOP) % 1;
    W.U.rk.value = n === 1 ? between(v, CUT[0], CUT[1] + 0.3) : n === 2 && s < 1 ? 1 : n === 3 ? between(v, CUT[2], CUT[3] - 0.3) : n === 4 ? 1 : 0;
    // the small picture: pops in after each slide, gone for the globe
    const shown = n >= 1 && n <= 3 ? between(v, at + 0.3, at + 0.6) : 0, out = n === 4 ? 1 - between(v, at, at + 0.25) : 0;
    const k = Math.max(shown, out), pop = k * (1 + 0.25 * Math.sin(Math.PI * k));
    small.visible = k > 0.01; small.position.copy(L(0.34, 0.95, -0.2)); small.scale.setScalar(Math.max(0.01, pop)); small.rotation.y = 0.12;
    // her
    const look = inOut(v, 1.15, 0.5, 8.4, 0.6), talk = inOut(v, 1.5, 0.2, 6.6, 0.3), turn = inOut(v, 3.1, 0.6, 4.7, 0.6);
    const tap = bump(v, 0.15, 0.4) + bump(v, 0.65, 0.4), nod = bump(v, 7.3, 0.55) + 0.55 * bump(v, 7.9, 0.45);
    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(home);
    FACES.newsTalk.o = talk * Math.max(0, Math.sin(v * 14) * 0.55 + Math.sin(v * 9.3) * 0.35);
    her.face('newsTalk', 1); her.blink(Math.max(bump(v, 1.0, 0.18), bump(v, 4.6, 0.18), bump(v, 8.6, 0.18)));
    her.look(0.32 * look + 0.05 * talk * Math.sin(v * 2.6), -0.3 * (1 - look) - 0.3 * nod + 0.04 * talk * Math.sin(v * 4.3), 0.06 * turn);
    her.lean(0.05 * nod + 0.02 * talk * Math.sin(v * 2.1), 0);
    const lift = 0.05 * tap;
    her.arm('R', to(0.575, DESK + 0.06 + lift, 0.075), 1);
    const hL = to(0.745, DESK + 0.06 + lift, 0.075).lerp(to(0.95, 0.61 + 0.015 * Math.sin(v * 5), 0.08), turn);
    her.arm('L', hL, 1);
    sheets.position.copy(L(0.66 - 0.022 * turn, DESK + 0.002 + lift, 0.085)); sheets.rotation.set(-0.12 + 0.12 * tap, 0, 0.05 * turn);
    // the camera's lamp breathes
    const lp = cam.position.clone(); tally.position.set(lp.x - 0.065 * u, lp.y + 0.522 * u, lp.z - 0.02 * u);
    tally.set(0.75 + 0.2 * Math.sin((v / LOOP) * Math.PI * 8));
    soft.set(0.16);
  } };
}
export const SCENES = { 'q-news-studio': make };
