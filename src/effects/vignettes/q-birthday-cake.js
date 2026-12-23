// 誕生日 "birthday" (w1419110): 誕生日のケーキのろうそくを消しました. A dark room, a two-tier cake with eight candles, presents,
// a garland, three friends; the middle one wears a paper crown. They clap (to 2.6), she leans in, takes a breath and blows
// (3.4-4.4): the flames bend and go out left to right, smoke rises, a dim moment; a lamp comes on warm (5.0-5.6), confetti
// falls, hands go up, all smiling. Hold to 8.7; then the lamp goes down, the candles light again, the clapping restarts. 10 s.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { steam, glow } from './scene-kit.js';
import { cake, flames, table, presents, glasses, garland, crown, falling, toned, CANDLES, CAKE } from './q-birthday-cake-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = new THREE.Group(); room.position.copy(L(0, 0, 0)); group.add(room);       // below: plan u
  room.add(table(u), cake(u), presents(u), glasses(u), garland(u));
  const fire = flames(u); room.add(fire);
  const bits = falling(u); room.add(bits);
  const friends = [
    { x: 0.4, o: { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0x3c6e8f, glasses: true }, turn: 0.28 },
    { x: 0.755, o: { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0xc9546a, skin: 'light' }, turn: 0 },
    { x: 1.11, o: { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0x5f8a5a, skin: 'tan' }, turn: -0.28 },
  ].map((f) => { const p = toy(u, f.o); p.group.position.set(f.x * u, 0, -0.31 * u); p.group.rotation.y = f.turn; room.add(p.group); return { ...f, p }; });
  const her = friends[1].p, hat = crown(u, her.dims.headR / u);
  hat.position.set(0, her.dims.headY + her.dims.headR * 0.86, 0.005 * u); hat.rotation.x = -0.1; her.head.add(hat);
  const tone = toned(room);
  const smoke = [0.67, 0.755, 0.84].map((x) => { const s = steam(u, { w: 0.09, h: 0.17, n: 3 }); s.position.set(x * u, (CAKE.y2 + CAKE.stick + 0.01) * u, (CAKE.z + 0.05) * u); room.add(s); return s; });
  const warm = glow(u, { color: 0xffa245, w: 1.3, h: 1.0 }); warm.position.set(0.755 * u, 0.55 * u, -0.45 * u); room.add(warm);
  const AMB = { fire: new THREE.Color(0.2, 0.19, 0.27), dark: new THREE.Color(0.2, 0.23, 0.36), lamp: new THREE.Color(1.02, 0.92, 0.82) };
  const at = new THREE.Vector3(), scale = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, w = v > 8.6 ? v - LOOP : v;       // w: the clapping runs over the seam
    const lamp = EASE.smooth(between(v, 5.0, 5.6)) * (1 - EASE.smooth(between(v, 8.7, 9.3)));
    const breathe = EASE.smooth(between(v, 2.7, 3.2)), blow = EASE.smooth(between(v, 3.35, 3.7)), after = EASE.smooth(between(v, 4.5, 5.1));
    const lean = -0.1 * breathe * (1 - blow) + 0.3 * blow * (1 - after), puff = blow * (1 - EASE.smooth(between(v, 4.45, 4.8)));
    let burning = 0;
    CANDLES.forEach((c, i) => {
      const gone = EASE.smooth(between(v, 3.75 + i * 0.1, 3.93 + i * 0.1)), back = EASE.out(between(v, 9.15 + i * 0.05, 9.5 + i * 0.05));
      const size = v < 6 ? 1 - gone : back;
      const flick = 1 + 0.09 * Math.sin(v / LOOP * 6.283 * (23 + i) + i * 2) + 0.05 * Math.sin(v / LOOP * 6.283 * (41 - i) + i);
      const bend = puff * (0.85 + 0.2 * Math.sin(v * 31 + i * 2));
      fire.set(i, size * flick, 0.05 * Math.sin(v / LOOP * 6.283 * 17 + i) + bend, puff * (0.45 + (i - 3.5) * 0.09));
      burning += size / 8;
    });
    fire.commit();
    bits.run(v, 5.15);
    friends.forEach(({ p, turn }, k) => {
      p.reset(); p.idle(t + k * 1.3, LOOP);
      const mid = k === 1, side = k - 1;
      const clap = EASE.smooth(between(w, -0.9, -0.4)) * (1 - EASE.smooth(between(w, mid ? 2.2 : 2.9, mid ? 2.7 : 3.4)));
      const beat = 0.5 - 0.5 * Math.cos(w * 6.283 / 0.6), up = EASE.back(between(v, 5.2 + k * 0.1, 5.9 + k * 0.1)) * (1 - EASE.smooth(between(v, 8.3, 8.9)));
      const cheer = 0.012 * Math.sin((v - 6) * 5 + k) * up;
      for (const [s, sign] of [['L', 1], ['R', -1]]) {
        const y = mid ? 0.52 : 0.5;
        if (clap > 0) p.arm(s, [sign * (0.026 + 0.055 * beat) * u, y * u, 0.19 * u], clap);
        // hands up, clear of every face: she holds hers open at the shoulders, the others raise their outer arm high
        const outer = !mid && sign === side, reach = mid ? [0.19, 0.57, 0.13] : outer ? [0.22, 0.72, 0.06] : [0.04, 0.5, 0.17];
        if (up > 0.001) p.arm(s, [sign * reach[0] * u, (reach[1] + cheer) * u, reach[2] * u], Math.min(1.04, up));
      }
      if (mid) {
        p.lean(lean, 0); p.look(0, -0.28 * Math.max(blow * (1 - after), 0.35 * (1 - lamp)), 0);
        if (puff > 0.02) { p.face('surprised', puff * 0.85); p.blink(0.75 * puff); }
        else p.face(breathe > 0.5 && blow < 0.5 ? 'neutral' : 'smile', 1);
      } else {
        p.look(-side * (0.3 - 0.15 * lamp), -0.14 * (1 - lamp), 0); p.face('smile', 1); p.blink(bump(v, 1.4 + k, 0.2) + bump(v, 7.2 + k * 0.3, 0.2));
      }
    });
    // light: candles, a dim blue moment, the lamp
    const dim = 1 - burning, flick = 1 + 0.05 * Math.sin(v / LOOP * 6.283 * 19) + 0.03 * Math.sin(v / LOOP * 6.283 * 31);
    tone.uAmb.value.copy(AMB.fire).lerp(AMB.dark, dim).lerp(AMB.lamp, lamp);
    tone.uFire.value.setRGB(1.5, 1.05, 0.62).multiplyScalar(burning * flick * (1 - lamp));
    room.updateWorldMatrix(true, false);
    tone.uAt.value.copy(at.set(CAKE.x * u, 0.6 * u, 0.04 * u)).applyMatrix4(room.matrixWorld);
    tone.uR.value = 0.42 * u * room.getWorldScale(scale).x;
    warm.set(0.3 * burning * flick + 0.5 * lamp);
    smoke.forEach((s, i) => s.set(0.45 * EASE.smooth(between(v, 3.95 + i * 0.25, 4.4 + i * 0.25)) * (1 - between(v, 4.7, 5.3)), (v / LOOP * 4) % 1));
  } };
}
export const SCENES = { 'q-birthday-cake': make };
