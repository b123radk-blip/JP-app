// 妹 younger sister (w1524590): 妹は私より小さいです. A schoolboy stands straight by a door frame marked with height
// notches; his little sister beside him tries to be as tall. 0-0.9 she stretches, 0.9-2.3 two thick books go under her
// feet, 2.3-5 HOLD: on tiptoe on the books and still smaller, light on her. 5-5.6 she steps down, 5.6-7 his flat hand
// goes from her head to his chest, she puffs her cheeks, 7.1-9.3 he lifts her onto his shoulder: tallest, arms up,
// 9.3-10 down again. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { person, armTo, floor, book, buns, cheeks, mat, solid, rbox, still, ball, G } from './q-little-sister-parts.js';

const LOOP = 10;

function hallway(u) {
  const g = new THREE.Group(); g.name = 'hallway';
  // wall round the doorway
  const wall = mat.plaster(u, 0xe9d3a8);
  g.add(solid(u, wall, 'wall', rbox(0.5, 1.22, 0.04, 0.01).translate(0.54, 0.6, -0.24), rbox(0.14, 1.22, 0.04, 0.01).translate(1.38, 0.6, -0.24), rbox(0.55, 0.14, 0.04, 0.01).translate(1.06, 1.14, -0.24)));
  g.add(solid(u, mat.plaster(u, 0x5d7f8c), 'room-beyond', rbox(0.56, 1.1, 0.02, 0.005).translate(1.05, 0.54, -0.3)));
  // the frame: the near jamb is wide, with the notches
  g.add(solid(u, mat.wood(u, 0x9a5f32, { along: 'y' }), 'frame', rbox(0.045, 1.08, 0.07, 0.01).translate(0.7, 0.54, -0.2), rbox(0.065, 1.08, 0.07, 0.012).translate(1.3, 0.54, -0.2)));
  g.add(solid(u, mat.wood(u, 0xdcae72, { along: 'y' }), 'measuring-board', rbox(0.15, 1.04, 0.06, 0.012).translate(0.797, 0.53, -0.19)));
  g.add(solid(u, mat.wood(u, 0x9a5f32), 'lintel', rbox(0.62, 0.08, 0.08, 0.012).translate(1.04, 1.09, -0.19)));
  g.add(solid(u, mat.wood(u, 0x7a4a28), 'skirting', rbox(0.46, 0.07, 0.02, 0.008).translate(0.52, 0.035, -0.21)));
  const marks = [];
  [0.25, 0.34, 0.42, 0.49, 0.56, 0.62, 0.68, 0.74, 0.8, 0.86].forEach((y, i) => marks.push([rbox(i % 2 ? 0.075 : 0.105, 0.012, 0.008, 0.003).translate(0.734 + (i % 2 ? 0.037 : 0.052), y, -0.156), i % 2 ? 0x2a1608 : 0xc0392b]));
  g.add(still(u, marks, 'notches', { glow: 0.2 }));
  // a little sunny window on the wall
  const win = [[rbox(0.22, 0.26, 0.012, 0.006).translate(0, 0, 0), 0xffffff], [rbox(0.19, 0.23, 0.012, 0.004).translate(0, 0, 0.004), 0xbfe4ff],
    [rbox(0.012, 0.23, 0.012, 0.003).translate(0, 0, 0.01), 0xffffff], [rbox(0.19, 0.012, 0.012, 0.003).translate(0, 0, 0.01), 0xffffff], [ball(0.035, 0.045, 0.06, 0.008, 1, 1, 0.2), 0xfff2a8]];
  const w = still(u, win, 'window', { glow: 0.45 }); w.position.set(0.44 * u, 0.93 * u, -0.215 * u); g.add(w);
  return g;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const hall = hallway(u); hall.position.copy(L(0, 0, 0)); group.add(hall);
  const fl = floor(u, { x0: 0.3, x1: 1.45 }); fl.position.copy(L(0, 0, 0)); group.add(fl);
  const bro = person(u, { age: 'child', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x27477a, bottom: 0x3a3d48, shoes: 0x2b2320, trim: 0xf4f4f0 }, 1.45);
  const sis = person(u, { age: 'child', hair: 'short', hairColor: 'brown', outfit: 'dress', top: 0xffcb1f, shoes: 0xd8404a }, 0.92);
  buns(u, sis, 0x5a3524, 0xe0454c);
  const puff = cheeks(u, sis);
  group.add(bro.group, sis.group);
  const books = [book(u, 0x2f7d5c, 0.23, 0.064), book(u, 0xb23a48, 0.21, 0.064)]; books.forEach((b) => group.add(b));
  const light = glow(u, { color: 0xfff0b0, w: 0.62, h: 0.95, power: 1.6 }); light.position.copy(L(0.99, 0.36, -0.14)); group.add(light);
  const shade = [shadow(u, { w: 0.34 }), shadow(u, { w: 0.26 })]; group.add(...shade);
  shade[0].position.copy(L(0.55, 0.008, 0.0));

  const BX = 0.54, SX = 0.94, H = 0.062;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, {
      b1: [0.9, 0.6], b2: [1.7, 0.6], off: [5.0, 0.6],
      hand: [5.5, 0.45], level: [6.1, 0.55], handOff: [6.95, 0.35],
      take: [7.0, 0.4], lift: [7.35, 0.75], down: [9.1, 0.75], let: [9.75, 0.25],
    });
    const up1 = T.b1 - T.off, up2 = T.b2 - T.off, lifted = T.lift - T.down;
    bro.reset(); bro.idle(t, LOOP); sis.reset(); sis.idle(t + 1.3, LOOP);

    // brother: straight, back to the frame
    bro.group.position.copy(L(BX, 0, -0.05)); bro.group.rotation.y = 0.12;
    bro.face('smile', 1); bro.blink(bump(v, 3.4, 0.2) + bump(v, 8.3, 0.2));
    const eyes = inOut(v, 0.3, 0.5, 9.4, 0.5);
    bro.look(0.38 * eyes - 0.25 * inOut(v, 3.0, 0.5, 4.6, 0.4), -0.16 * eyes + 0.3 * lifted, 0);

    // sister: up on the books, down, up onto his shoulder
    const tip = inOut(v, 0.4, 0.4, 4.95, 0.3);
    const sway = wobble(v, 2.35, 1.4, 2.4) + wobble(v, 3.9, 0.9, 2.2) * 0.6;
    const hopBooks = bump(v, 0.9, 0.6) * 0.05 + bump(v, 1.7, 0.6) * 0.055 + bump(v, 5.0, 0.6) * 0.05;
    const sy = H * (up1 + up2) + 0.012 * tip + hopBooks;
    const sx = lerp(SX, 0.8, lifted), y = lerp(sy, 0.5, lifted) + 0.07 * (bump(v, 7.35, 0.75) + bump(v, 9.1, 0.75));
    sis.group.position.copy(L(sx + 0.008 * sway, y, lerp(0.03, 0.1, lifted)));
    sis.group.rotation.set(0, lerp(-0.18, -0.05, lifted), 0.05 * sway);
    sis.sit(lifted, 0.1 * u);
    sis.face('smile', 1); sis.face('thinking', inOut(v, 5.9, 0.4, 7.0, 0.3)); if (lifted > 0.5) sis.face('happy', (lifted - 0.5) * 2);
    puff.set(inOut(v, 6.5, 0.3, 7.2, 0.3));
    sis.blink(bump(v, 1.3, 0.18) + bump(v, 4.4, 0.18));
    const gaze = inOut(v, 0.2, 0.4, 5.0, 0.4);
    sis.look(-0.55 * gaze - 0.25 * inOut(v, 6.0, 0.4, 7.0, 0.3), 0.32 * gaze + 0.08 * inOut(v, 6.2, 0.3, 7.0, 0.3), 0);
    // her arms: stiff at the sides stretching, out for balance on the books, up in the air on top
    const bal = inOut(v, 2.3, 0.3, 4.8, 0.4), win = inOut(v, 7.9, 0.4, 9.0, 0.3);
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      if (bal > 0) sis.arm(side, [s * 0.19 * u, (0.25 + 0.04 * sway * s) * u, 0.03 * u], bal);
      if (win > 0) sis.arm(side, [s * 0.25 * u, 0.52 * u, 0.04 * u], win);
    }

    // his hand: flat on her head, then level across to himself
    const headTop = L(SX - 0.05, 0.62, 0.13), chest = L(BX + 0.1, 0.39, 0.24);
    const meas = T.hand - T.handOff;
    armTo(bro, 'L', headTop.clone().lerp(chest, T.level), meas);
    const hold = T.take - T.let;
    if (hold > 0) {
      armTo(bro, 'L', L(sx - 0.05, y + 0.14, 0.14), hold);
      armTo(bro, 'R', L(lerp(sx - 0.2, BX + 0.02, lifted), y + 0.1, 0.2), hold * (1 - 0.6 * lifted));
    }

    books.forEach((b, i) => {
      const k = i ? T.b2 - T.off : T.b1 - T.off, n = 1 - i;
      const rest = L(1.22, n * H, 0.1), feet = L(SX, i * H, 0.03);
      b.position.lerpVectors(rest, feet, k); b.position.y += Math.sin(Math.PI * k) * 0.02 * u;
      b.rotation.y = lerp(n ? -0.25 : 0.12, i ? 0.08 : -0.06, k);
    });
    light.set(0.2 + 0.55 * inOut(v, 2.2, 0.5, 4.9, 0.5) + 0.3 * lifted, A.v / LOOP);
    shade[0].set(1); shade[1].position.copy(L(sx, 0.01, 0.04)); shade[1].set(1 - lifted);
  } };
}
export const SCENES = { 'q-little-sister': make };
