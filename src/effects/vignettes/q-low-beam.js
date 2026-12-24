// 注意 care; caution (w1426530): an old inn's corridor with beams far too low. A tiny landlady in grey leads a very tall
// guest; the corridor slides past them as they walk. 0..2.6 the key picture: the striped beam has stopped a hair before
// his forehead, she has turned, one finger up. 2.6 he ducks and slides under, 3.6 the second (deeper), 4.6 the third (she
// only looks up), 5.5 he stands up proud, 6.4 a paper lamp stops before his forehead, he freezes and ducks once more while
// she smiles behind her hand; 8.3 the first beam comes again and she raises her finger: the loop closes on the key picture.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { fader, glow, shadow } from './scene-kit.js';
import { beamOf, lampOf, corridor, postOf, seamOf, fingerOf, kimono, rucksack } from './q-low-beam-parts.js';

const LOOP = 10, GX = 1.02, LX = 0.4, STOP = 0.72, BY = 0.925;
const ramp = (v, a, b) => EASE.smooth(between(v, a, b));
// how far the corridor has slid (u) and the stretches in which it moves
const MOVES = [[2.7, 3.7, 0.85], [3.7, 4.7, 0.85], [4.7, 5.6, 0.7], [5.6, 6.6, 0.55], [7.5, 8.3, 0.75], [8.3, 9.3, 0.6]];
const TOTAL = MOVES.reduce((s, m) => s + m[2], 0);
const slid = (v) => MOVES.reduce((s, [a, b, d]) => s + d * between(v, a, b), 0);
const going = (v) => Math.max(...MOVES.map(([a, b]) => Math.min(between(v, a - 0.15, a + 0.15), 1 - between(v, b - 0.15, b + 0.15))));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const hall = corridor(u); hall.position.copy(L(0, 0, 0)); group.add(hall);
  const posts = [0, 1, 2].map((i) => postOf(u, i)), seams = [0, 1, 2, 3].map((i) => seamOf(u, i)); group.add(...posts, ...seams);
  const lights = [0.55, 1.22].map((x) => { const g = glow(u, { color: 0xffb860, w: 0.5, h: 0.5 }); g.position.copy(L(x, 0.55, -0.34)); group.add(g); return g; });

  const guest = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0xc2502e, bottom: 0x34425e, shoes: 0x4a2c1c, mustache: true });
  guest.group.scale.setScalar(1.15); group.add(guest.group);
  guest.group.getObjectByName('torso').add(rucksack(u));
  const host = toy(u, { age: 'elder', hair: 'bun', hairColor: 'grey', outfit: 'weddingDress', veil: false, top: 0x6d7078, bottom: 0x6d7078, shoes: 0xf2ece0, trim: 0x6d7078 });
  host.group.scale.setScalar(0.79); group.add(host.group);
  host.group.getObjectByName('torso').add(kimono(u));
  const finger = fingerOf(u); host.group.add(finger);
  const shades = [[GX, 0.34], [LX, 0.24]].map(([x, w]) => { const s = shadow(u, { w, d: 0.16 }); s.position.copy(L(x, 0.004, 0.02)); group.add(s); s.set(0.7); return s; });

  const beams = [0, 1, 2].map((i) => { const b = beamOf(u, i); b.rotation.y = -0.85; group.add(b); return { b, f: fader(b) }; });
  const lamp = lampOf(u); group.add(lamp); const lampF = fader(lamp);
  // put a hanging thing at x (it fades in at the far end of the corridor and out behind him)
  const hang = (obj, f, x, y, z, on) => {
    const k = on ? Math.min(between(x, 0.18, 0.36), 1 - between(x, 1.3, 1.5)) : 0;
    obj.visible = k > 0.01; f(k); obj.position.copy(L(x, y, z));
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const S = slid(v), walk = going(v);
    // beam 0 is the key one: arrives 8.3..9.3, waits, leaves 2.7..3.7
    const x0 = v > 6 ? lerp(0.18, STOP, ramp(v, 8.3, 9.3)) : lerp(STOP, 1.52, ramp(v, 2.7, 3.7));
    hang(beams[0].b, beams[0].f, x0, BY, -0.08, v > 8.3 || v < 3.7);
    const x1 = v < 3.7 ? lerp(0.18, STOP, ramp(v, 2.9, 3.7)) : lerp(STOP, 1.52, ramp(v, 3.75, 4.7));
    hang(beams[1].b, beams[1].f, x1, BY - 0.03, -0.08, v > 2.9 && v < 4.7);
    const x2 = lerp(0.18, 1.52, ramp(v, 3.9, 5.7));
    hang(beams[2].b, beams[2].f, x2, BY - 0.03, -0.08, v > 3.9 && v < 5.7);
    const xl = v < 7.4 ? lerp(0.18, 0.78, ramp(v, 5.6, 6.6)) : lerp(0.78, 1.52, ramp(v, 7.5, 8.5));
    hang(lamp, lampF, xl, 0.83, 0.03, v > 5.6 && v < 8.5);

    posts.forEach((p, i) => { const x = 0.16 + ((i * 0.44 + S * (1.32 * 3 / TOTAL)) % 1.32); p.position.copy(L(x, 0, -0.34)); const s = Math.min(1, Math.min(x - 0.14, 1.48 - x) * 12); p.scale.set(Math.max(0.001, s), 1, 1); p.visible = x < 1.2; });
    seams.forEach((m, i) => { const x = 0.18 + ((i * 0.32 + S * (1.28 * 3 / TOTAL)) % 1.28); m.position.copy(L(x, 0, 0)); m.visible = x > 0.26 && x < 1.38; });
    lights.forEach((g, i) => g.set(0.35, i * 0.3));

    // how deep he ducks: under each beam, and deepest under the second
    const d1 = inOut(v, 2.6, 0.45, 3.45, 0.3), d2 = inOut(v, 3.4, 0.5, 4.4, 0.4), d3 = inOut(v, 4.4, 0.4, 5.35, 0.45), d4 = inOut(v, 7.35, 0.6, 8.3, 0.55);
    const low = Math.min(1.35, d1 + 1.3 * d2 + 1.1 * d3 + 0.9 * d4);
    const freeze = Math.max(v < 2.6 ? 1 : ramp(v, 9.0, 9.4), inOut(v, 6.45, 0.25, 7.35, 0.4));
    const proud = inOut(v, 5.65, 0.35, 6.3, 0.2);

    guest.reset(); guest.idle(t, LOOP);
    guest.group.position.copy(L(GX, 0, 0.02)); guest.group.rotation.y = -0.95;
    guest.legs(S * (9 / TOTAL), walk);
    guest.hop(-0.13 * u * low); guest.lean(0.72 * low - 0.07 * freeze - 0.06 * proud);
    guest.face(freeze > 0.5 ? 'surprised' : proud > 0.3 ? 'smile' : 'neutral', freeze > 0.5 ? 0.7 * freeze : 1);
    const peek = inOut(v, 2.0, 0.3, 2.6, 0.2);                       // he looks up at what she shows
    guest.look(0.28 + 0.1 * proud, 0.42 * low + 0.14 * proud + 0.12 * peek, 0);
    guest.blink(Math.max(bump(v, 1.9, 0.18), bump(v, 7.0, 0.18), bump(v, 5.9, 0.4)));
    for (const s of ['L', 'R']) guest.arm(s, [(s === 'L' ? 0.17 : -0.17) * u, 0.36 * u, 0.16 * u], 0.55 * Math.min(1, low));

    // the landlady: walks ahead, turns back to warn, smiles behind her hand
    const back = v < 5.2 ? 1 - ramp(v, 4.45, 4.8) : Math.max(inOut(v, 6.5, 0.35, 8.0, 0.35), ramp(v, 8.7, 9.15));
    const up = Math.max(v < 5.2 ? 1 - ramp(v, 2.85, 3.25) + inOut(v, 3.3, 0.35, 3.9, 0.35) : 0, ramp(v, 8.95, 9.3));
    const hush = inOut(v, 7.0, 0.35, 8.1, 0.3);
    host.reset(); host.idle(t, LOOP);
    host.group.position.copy(L(LX, 0, 0.05)); host.group.rotation.y = lerp(-1.15, 0.75, back);
    host.legs(S * (15 / TOTAL), walk * (1 - back));
    host.face(hush > 0.3 || proud > 0.3 ? 'smile' : 'neutral', 1); host.blink(Math.max(bump(v, 0.9, 0.18), bump(v, 5.0, 0.18)));
    const nod = bump(v, 3.0, 0.35) + bump(v, 8.0, 0.35);
    host.look(0.2 * back, 0.24 * up + 0.42 * inOut(v, 4.5, 0.25, 5.0, 0.3) - 0.28 * nod, -0.14 * hush);
    host.arm('L', [0.23 * u, 0.7 * u, 0.2 * u], up);
    if (hush > 0) host.arm('R', [-0.04 * u, 0.55 * u, 0.17 * u], hush);
    finger.position.copy(host.handPos('L')); finger.visible = up > 0.5; finger.scale.setScalar(Math.max(0.001, between(up, 0.5, 0.98) * 1.1));
    finger.rotation.z = -0.15;
  } };
}
export const SCENES = { 'q-low-beam': make };
