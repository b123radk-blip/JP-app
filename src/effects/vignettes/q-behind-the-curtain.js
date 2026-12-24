// カーテン curtain (w1036290): a night drawing room, a heavy red velvet curtain that breathes; black shoes look out under it.
// Loop 10 s: 0-2 the hand at the edge trembles and waits; 2.0-2.7 one pull, the rings rattle; 2.7-5.6 a coat stand with hat,
// coat and a big sleepy parrot (it opens its eyes at 3.8); 2.6-3.4 the hand sinks; 5.5-6.4 it comes back; 6.5-7.4 draws it
// shut; 7.4-10-2.0 the closed curtain with its breathing bulge, the hand at its edge (the longest beat).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { curtain, coatStand, parrot, shoes, room, lampTable, candle, edgeX, CUR } from './q-behind-the-curtain-parts.js';

const LOOP = 10, TAU = Math.PI * 2;
const openness = (v) => EASE.out(between(v, 2.0, 2.85)) - EASE.smooth(between(v, 6.5, 7.4));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const R = room(); root.add(R.group);
  const cur = curtain(); root.add(cur.mesh);
  const stand = coatStand(); stand.position.set(CUR.bx, 0, -0.14); root.add(stand);
  const bird = parrot(); bird.group.position.set(CUR.bx + 0.004, 0.695, -0.12); bird.group.scale.setScalar(1.15); root.add(bird.group);
  const feet = shoes(); feet.position.set(CUR.bx, 0.002, 0.055); root.add(feet);
  const lamp = lampTable(); lamp.position.set(1.28, 0, -0.25); root.add(lamp);
  const light = glow(1, { color: 0xffb060, w: 0.62, h: 0.62 }); light.position.set(1.28, 0.62, -0.2); root.add(light);
  const sh = shadow(1, { w: 0.34, d: 0.16 }); sh.position.set(CUR.bx, 0.006, 0.03); root.add(sh);
  const rings = many([[G.torus(0.028, 0.006, TAU, 0, 0, 0).rotateY(Math.PI / 2), 0xe0b04a]], 11, 0.3); root.add(rings);
  const stick = candle(); root.add(stick.group);
  const halo = glow(1, { color: 0xffa040, w: 0.26, h: 0.3 }); root.add(halo);
  const opts = { size: 0.25, skin: 'light', sleeve: 0x2b4a86, cuff: 0xd9a842, arm: 0.55 };
  const pull = realHand(u, { side: 'L', ...opts }), hold = realHand(u, { side: 'R', ...opts }); group.add(pull.group, hold.group);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const o = openness(v), oL = openness(v - 0.16);
    const breath = Math.sin(TAU * ph * 3);
    cur.U.o.value = o; cur.U.oL.value = oL; cur.U.br.value = breath; cur.U.ph.value = ph;
    const flash = bump(v, 0.7, 1.1) * 0.35 + bump(v, 4.3, 1.4) * 0.6;
    R.U.fl.value = flash; R.U.ph.value = ph;
    const rattle = wobble(v, 2.1, 1.3, 7) + wobble(v, 6.6, 1.2, 7);
    const w = edgeX(o) - CUR.xl, wTop = edgeX(oL) - CUR.xl;
    for (let i = 0; i < 11; i++) { const s = 0.015 + i / 10 * 0.97; rings.set(i, CUR.xl + s * lerp(wTop, w, 0.15), 1.077, 0.004, 1, rattle * 0.5 * (i % 2 ? 1 : -1)); }
    rings.commit();
    bird.body.scale.set(1 + 0.04 * breath, 1 + 0.025 * breath, 1 + 0.04 * breath);
    bird.head.position.y = 0.19 + 0.005 * breath;
    const wake = inOut(v, 3.7, 0.5, 4.7, 0.5);
    bird.open(wake); bird.head.rotation.set(0.16 * (1 - wake), -0.25 * wake, 0.2 * (1 - wake) - 0.05);
    light.set(0.42, ph); sh.set(1, ph);
    // the hand at the curtain's edge: waits, pulls, lets go and sinks, comes back, draws it shut
    const tremble = Math.sin(TAU * v * 6) * 0.0035 * (1 - between(v, 1.7, 2.0) * between(v, 7.9, 7.6)) + Math.sin(TAU * v * 0.8) * 0.002;
    const away = EASE.smooth(between(v, 2.55, 3.4)) - EASE.smooth(between(v, 5.5, 6.35));
    const hx = v > 6.4 || v < 2 ? edgeX(o) : edgeX(Math.min(o, openness(2.55)));
    const x = lerp(hx + 0.004, 1.17, away), y = lerp(0.41 + tremble, 0.1, away) - 0.02 * bump(v, 1.7, 0.3);
    pull.pose(pull.pinch(lerp(0.01, 0.07, Math.max(away, bump(v, 6.15, 0.35))) * u), pull.pinch(0.01 * u), between(v, 6.3, 6.45));
    pull.place({ at: L(x, y, lerp(0.045, 0.16, away)), by: 'pinch', fingers: [-1, 0.27, lerp(-0.3, -0.1, away)], palm: [0.2, -1, 0.15], elbow: L(x + 0.42, y - 0.13, lerp(0.19, 0.22, away)) });
    // the other hand with the candle
    const sx = 1.12 + Math.sin(TAU * v * 0.4) * 0.004, sy = 0.145 + Math.sin(TAU * v * 5) * 0.0025 + 0.02 * bump(v, 2.2, 1), sz = 0.2;
    stick.group.position.set(sx, sy, sz); stick.group.rotation.z = Math.sin(TAU * v * 3) * 0.02;
    hold.pose(hold.grip(0.016 * u));
    hold.place({ at: L(sx, sy, sz), by: 'grip', fingers: [-0.72, 0.1, -0.69], palm: [-0.69, 0, 0.72], elbow: L(sx + 0.36, sy - 0.1, sz + 0.18) });
    const fk = 1 + 0.12 * Math.sin(TAU * v * 3.3) + 0.07 * Math.sin(TAU * v * 5.7);
    stick.flame.scale.set(1, fk, 1); stick.flame.rotation.z = 0.1 * Math.sin(TAU * v * 2.1);
    halo.position.set(sx, sy + 0.21, sz - 0.01); halo.set(0.45 + 0.05 * fk, ph);
  } };
}
export const SCENES = { 'q-behind-the-curtain': make };
