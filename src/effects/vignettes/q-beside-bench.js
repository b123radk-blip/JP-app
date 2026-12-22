// 隣 next to (w1555830): a long golden-evening park bench, a man reading near its left third, all the rest empty. A shiba
// trots in (0.3-1.4 s), looks along the free space (1.4-1.9), hops up at the far right end (1.9-2.35), walks along to him
// (2.35-3.4), turns once (3.4-4.1) and sits pressed against his side (4.1-4.65). He looks at it, along the empty bench, back,
// shrugs and reads on (4.7-6.7); it leans its head on his arm (6.4-7.0) and they hold (to 8.3). It hops down and trots off
// (8.4-9.85), he turns a page (9.0-9.8); the loop closes on the man alone.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { bench, ground, shadow, book, SEAT, X0, X1 } from './q-beside-bench-parts.js';

const LOOP = 10, MAN = 0.47, END = 1.2, TURN = 0.9, SNUG = 0.672, FRONT = 0.25, HALF = Math.PI / 2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const path = ground(u); path.position.copy(L(0, 0, 0)); group.add(path);
  const seat = bench(u); seat.position.copy(L((X0 + X1) / 2, 0, 0)); group.add(seat);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0x50708c, bottom: 0x453f4c, shoes: 0x5a3626, glasses: true });
  group.add(man.group); man.group.position.copy(L(MAN, 0, -0.025));
  const read = book(u); man.group.add(read.group);
  const dog = toyDog(u); group.add(dog.group);
  // long shadows of a low sun from the right: they stretch to the left and back
  const cast = (x, z, rx, rz, o) => { const s = shadow(o); s.position.copy(L(x, 0.003, z)); s.scale.set(rx * u, 1, rz * u); group.add(s); return s; };
  cast((X0 + X1) / 2 - 0.05, -0.06, 0.62, 0.17, 0.2); cast(MAN - 0.1, 0.1, 0.19, 0.07, 0.22);
  const dogShade = cast(1.3, FRONT, 0.2, 0.05, 0.25);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, d, e = 'smooth') => EASE[e](between(v, a, a + d));

    // ---- the dog: x, y, z, yaw along one path
    const come = between(v, 0.3, 1.4), up = k(1.95, 0.45, 'linear'), along = between(v, 2.4, 3.45), spin = k(3.45, 0.7), snug = k(4.1, 0.5);
    const down = k(8.5, 0.45, 'linear'), away = between(v, 9.0, 9.85), round = k(8.9, 0.3);
    let x = lerp(1.5, END, EASE.out(come)), y = 0, z = FRONT, yaw = -HALF, walk = inOut(v, 0.3, 0.2, 1.2, 0.2), phase = (1.5 - x) / 0.17;
    if (v >= 1.95) { x = END; y = lerp(0, SEAT, up) + 0.13 * Math.sin(Math.PI * up); z = lerp(FRONT, 0.012, EASE.smooth(up)); walk = 0; }
    if (v >= 2.4) { x = lerp(END, TURN, EASE.smooth(along)); y = SEAT; walk = inOut(v, 2.4, 0.2, 3.25, 0.2); phase = (END - x) / 0.14; }
    if (v >= 3.45) { x = lerp(TURN, SNUG, snug); yaw = lerp(-HALF, Math.PI * 2, spin); walk = Math.max(inOut(v, 3.45, 0.15, 4.0, 0.15), 0.7 * bump(v, 4.1, 0.5)); phase = spin * 3 + snug * 1.5; }
    if (v >= 8.5) {
      x = lerp(SNUG, 0.93, EASE.smooth(down)); y = lerp(SEAT, 0, down * down) + 0.09 * Math.sin(Math.PI * down); z = lerp(0.012, FRONT, EASE.smooth(down));
      yaw = lerp(0, HALF, round); walk = 0;
      if (v >= 9.0) { x = lerp(0.93, 1.55, EASE.in(away) * 0.5 + away * 0.5); walk = between(v, 9.0, 9.2); phase = (x - 0.93) / 0.17; }
    }
    const sit = k(4.2, 0.5) - k(8.3, 0.25), lean = k(6.35, 0.75) - k(8.15, 0.3);
    const size = k(0.3, 0.3) - k(9.65, 0.2);
    dog.reset(); dog.idle(t, LOOP);
    dog.group.visible = size > 0.01; dog.group.scale.setScalar(Math.max(0.01, size));
    dog.group.position.copy(L(x - 0.008 * lean, y, z + 0.028 * sit)); dog.group.rotation.set(0, yaw, 0.1 * lean, 'ZYX');
    if (walk > 0) dog.walk(phase % 1, walk);
    if (sit > 0) dog.sit(sit);
    dog.wag((v * 30) / LOOP, 0.9 * (inOut(v, 0.4, 0.3, 1.7, 0.3) + inOut(v, 2.4, 0.2, 4.0, 0.3) + inOut(v, 8.9, 0.2, 9.6, 0.2)) + 0.25 * inOut(v, 6.6, 0.4, 7.8, 0.4));
    // it surveys the whole bench before choosing: head up and toward us, then along the slats to him
    const peek = inOut(v, 1.35, 0.25, 1.75, 0.2);
    dog.look(0.7 * peek, 0.28 * inOut(v, 1.35, 0.3, 1.9, 0.2), 0.36 * lean);
    dog.blink(Math.max(bump(v, 1.55, 0.2), bump(v, 5.5, 0.22), 0.62 * lean));
    // its shadow lies on the path or on the slats; it shrinks away while the dog is in the air, so it never jumps
    const high = v < 5 ? up : 1 - down, air = Math.max(0, 1 - 1.15 * Math.sin(Math.PI * high)), wide = size * air;
    dogShade.visible = wide > 0.02; dogShade.position.copy(L(x - 0.07, high > 0.5 ? SEAT + 0.002 : 0.004, z));
    dogShade.scale.set((0.15 + 0.03 * Math.abs(Math.sin(yaw))) * u * wide, 1, 0.055 * u * wide);

    // ---- the man: reads; only his head, a tiny shrug and the page ever move
    const atDog = k(4.7, 0.35) - k(5.25, 0.35), far = k(5.25, 0.35) - k(5.85, 0.3), again = k(5.85, 0.3) - k(6.6, 0.35);
    const shrug = inOut(v, 6.15, 0.25, 6.45, 0.3), bumped = bump(v, 4.45, 0.55), turn = between(v, 9.0, 9.75), reach = inOut(v, 8.85, 0.25, 9.55, 0.3);
    const up2 = atDog + far + again, rest = 1 - up2;
    man.reset(); man.idle(t, LOOP); man.sit(1, SEAT * u);
    man.lean(0.02, -0.06 * bumped - 0.012 * (k(4.45, 0.3) - k(8.45, 0.4)));
    man.look(0.04 * rest + 0.62 * (atDog + again) + 1.0 * far, -0.36 * rest - 0.3 * (atDog + again) + 0.02 * far + 0.08 * shrug, -0.13 * shrug);
    man.face(far > 0.4 ? 'thinking' : v > 6.3 && v < 8.4 ? 'smile' : 'neutral', far > 0.4 ? far : 1);
    man.blink(Math.max(bump(v, 0.9, 0.2), bump(v, 4.65, 0.2), bump(v, 6.6, 0.25), bump(v, 7.7, 0.2)));
    const by = 0.315 + 0.022 * shrug + 0.004 * Math.sin((v / LOOP) * Math.PI * 4), bz = 0.172;
    read.group.position.set(0, by * u, bz * u); read.group.rotation.set(0.12, 0, 0);
    read.turn(EASE.smooth(turn));
    man.arm('R', [(-0.09 - 0.035 * shrug) * u, (by - 0.028) * u, (bz - 0.014) * u], 1);
    const hx = lerp(0.09, 0.098, reach);                        // the thumb flicks the page from its outer corner
    man.arm('L', [(hx + 0.035 * shrug) * u, (by - 0.028 + 0.075 * reach + 0.012 * bump(v, 9.05, 0.3)) * u, (bz - 0.014) * u], 1);
  } };
}
export const SCENES = { 'q-beside-bench': make };
