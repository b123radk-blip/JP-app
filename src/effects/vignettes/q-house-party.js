// パーティー party (w1100760): night in a garden, looking through open glass doors into a friend's living room
// with coloured bulbs, paper lanterns and a mirror ball. Four friends dance to one beat (0-3 s); the doorbell
// (3 s, heads turn) and a fifth comes in with a bottle and flowers; all throw up their arms and a party popper
// lets streamers and confetti fly (4.4-5.2); glasses meet in the middle under the confetti, held (5.4-8.4, the
// key picture); then back to dancing while the newcomer steps out again (8.6-10).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { room, house, lights, mirrorBall, glass, bottle, flowers, popper, hat, streamers } from './q-house-party-parts.js';

const LOOP = 10, BEAT = LOOP / 16, TAU = Math.PI * 2;
const sm = (v, a, b) => EASE.smooth(between(v, a, b));
const TOAST = [0.845, 0.32, 0.23];

function make(ctx, spec, stage) {
  const u = stage.u, pu = u * 0.75, group = new THREE.Group(), { L } = places(stage, group);
  const wall = room(u); wall.position.copy(L(0, 0, 0)); group.add(wall);
  for (const build of [house, lights]) { const o = build(u); o.position.copy(L(0, 0, 0)); group.add(o); }
  const disco = mirrorBall(u); disco.position.copy(L(0.79, 0.93, -0.1)); group.add(disco);
  const dusk = glow(u, { color: 0x2f66c8, w: 1.7, h: 1.6 }); dusk.position.copy(L(0.86, 0.5, -0.45)); group.add(dusk);   // the blue garden behind the house
  const drinks = many(glass().map(([g, c]) => [g.scale(u, u, u), c]), 4, 0.55); group.add(drinks);
  const glassAt = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const who = [
    { o: { hair: 'long', hairColor: 'auburn', outfit: 'dress', top: 0xf0457c, skin: 'light' }, a: [0.48, -0.04], b: [0.51, 0.02], ry: 0.3, drink: 0xe03050 },
    { o: { hair: 'curly', hairColor: 'black', outfit: 'tee', top: 0xffa81c, bottom: 0x2a9a80, skin: 'brown', mustache: true }, a: [0.69, 0.08], b: [0.67, 0.07], ry: 0.45, drink: 0xf0a020 },
    { o: { hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0x2f62d8, bottom: 0x2a2a3a, tie: 0xf2c440, skin: 'tan' }, a: [0.95, 0.08], b: [1.02, 0.07], ry: -0.45, drink: 0x9a2a4a },
    { o: { hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0x1fb49c, bottom: 0xf0e6d0, skin: 'warm' }, a: [1.2, -0.03], b: [1.19, -0.01], ry: -0.35, drink: 0x80c040 },
    { o: { hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x9a60e0, bottom: 0x33334a, glasses: true, skin: 'deep' }, a: [1.3, -0.16], b: [0.845, -0.04], ry: 0, drink: 0 },
  ];
  who.forEach((p, i) => {
    p.t = toy(pu, { age: 'adult', ...p.o }); group.add(p.t.group);
    p.H = p.t.dims.neck / pu;
  });
  const fedora = hat(pu); fedora.position.y = who[3].t.dims.headY + who[3].t.dims.headR * 0.76; fedora.rotation.z = -0.12; who[3].t.head.add(fedora);
  const btl = bottle(u), bqt = flowers(u), pop = popper(u); who[4].t.group.add(btl, bqt); who[3].t.group.add(pop);

  const cols = [0xff4a6a, 0xffd23c, 0x4ad0ff, 0x7ae060, 0xd080ff];
  const bits = many([[new THREE.BoxGeometry(0.024 * u, 0.015 * u, 0.003 * u), 0xffffff]], 150, 0.7); bits.userData.flies = true; group.add(bits);
  const col = new THREE.Color(); for (let i = 0; i < 150; i++) bits.setColorAt(i, col.set(cols[i % 5]));
  const ribbons = streamers(u, [[0.42, 0], [0.56, 1], [0.7, 2], [0.93, 4], [1.08, 3], [1.27, 0]].map(([x, c], i) => [x, cols[c], 3 + (i % 3), 0.26 + (i % 3) * 0.04, 0.08 + (i % 2) * 0.06])); group.add(ribbons);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  // a world-ish plan point in the frame of a person (for arm targets, lengths x pu)
  const local = (t, x, y, z) => { P.copy(L(x, y, z)).sub(t.group.position); P.applyAxisAngle(Q.set(0, 1, 0), -t.group.rotation.y); return [P.x, P.y, P.z]; };

  return { group, step(t) {
    const S = acts(ctx, t, LOOP), v = S.u < 0 ? 0 : S.v, ph = v / LOOP, beat = v / BEAT;
    wall.userData.set(ph); disco.userData.set(ph); dusk.set(0.75, ph);
    disco.rotation.y = Math.sin(ph * TAU) * 0.3;
    const bell = inOut(v, 2.9, 0.3, 4.2, 0.4);           // heads to the door
    const hail = inOut(v, 4.3, 0.35, 4.95, 0.4);         // arms up
    const toast = inOut(v, 5.15, 0.55, 8.4, 0.5);        // glasses together
    const dance = 1 - Math.max(hail, toast, bell * 0.5);
    who.forEach((p, i) => {
      const T = p.t, nc = i === 4; T.reset(); T.idle(t, LOOP);
      const bob = Math.abs(Math.sin(beat * Math.PI)), sway = Math.sin(beat * Math.PI + (i % 2) * Math.PI);
      const come = nc ? sm(v, 3.0, 4.5) - sm(v, 8.7, 9.9) : toast;
      const x = lerp(p.a[0], p.b[0], come) + (i === 1 ? sway * 0.035 * dance : 0), z = lerp(p.a[1], p.b[1], come);
      T.group.position.copy(L(x, 0, z));
      let ry = p.ry * (1 - 0.4 * toast);
      if (nc) ry = -1.1 * (1 - sm(v, 3.9, 4.5)) * (1 - sm(v, 8.6, 8.9)) + 1.2 * sm(v, 8.6, 8.9) * (1 - sm(v, 9.85, 10)) - 1.1 * sm(v, 9.85, 10);
      if (i === 0) ry += TAU * (sm(v, 0.3, 2.5) + sm(v, 8.7, 9.9));
      T.group.rotation.y = ry;
      T.group.visible = !nc || (v > 3.0 && v < 9.9);
      if (nc) T.group.scale.setScalar(Math.max(0.01, sm(v, 3.0, 3.3) - sm(v, 9.6, 9.9)) * 1.12);   // the tall friend: seen over the glasses
      T.hop(bob * (i === 3 ? 0.045 : 0.022) * (nc ? 0.6 : 1) * pu);
      T.lean(0, sway * (i === 2 ? 0.1 : 0.07) * dance);
      if (nc) T.legs(v * 2.2, Math.max(inOut(v, 3.0, 0.2, 4.3, 0.3), inOut(v, 8.7, 0.2, 9.7, 0.2)));
      else T.legs(beat / 2 + i * 0.25, 0.35 * dance + inOut(v, 5.15, 0.15, 5.6, 0.15) * 0.6);
      T.face(hail > 0.5 || (toast > 0.5 && i % 2 === 0) ? 'happy' : 'smile', 1);
      T.blink(bump(v, 1.3 + i * 1.7, 0.18));
      const toDoor = bell * (1 - hail) * (1 - toast);
      T.look(lerp(sway * 0.18 * dance, i === 4 ? 0 : 0.75 - ry * 0.3, nc ? 0 : toDoor) + (toast * (0.8 - x) * 1.6), 0.05 + 0.1 * hail, sway * 0.12 * dance);
      // arms: dance, then up in the air, then in to the middle
      const H = p.H, pump = Math.sin(beat * Math.PI), D = { L: [0.19, H - 0.16, 0.1], R: [-0.19, H - 0.16, 0.1] };
      if (i === 0) { D.L = [0.27, H + 0.01 + pump * 0.05, 0.02]; D.R = [-0.27, H - 0.08 - pump * 0.05, 0.02]; }
      if (i === 1) { D.L = [0.2, H - 0.12 + pump * 0.09, 0.15]; D.R = [-0.2, H - 0.12 - pump * 0.09, 0.15]; }
      if (i === 2) { D.L = [0.18 + pump * 0.04, H - 0.12, 0.13]; D.R = [-0.18, H - 0.04 + bob * 0.04, 0.14]; }
      if (i === 3) { D.L = [0.25 + pump * 0.03, H + 0.04 + bob * 0.07, 0.08]; D.R = [-0.24, H - 0.12 - bob * 0.04, 0.1]; }
      for (const s of ['L', 'R']) {
        const sg = s === 'L' ? 1 : -1;
        let a = D[s];
        if (nc) a = s === 'L' ? [0.2, H - 0.05, 0.14] : [-0.2, H - 0.07, 0.14];
        a = a.map((c, k) => lerp(c, [sg * 0.33, H + 0.1 + pump * 0.02 * sg, 0.06][k], hail * (nc ? 0.25 : 1)));
        // the drink hand: the one nearer the middle
        const drinker = (i < 2 || nc) ? 'L' : 'R';
        if (s === drinker && toast > 0) {
          const off = [-0.085, -0.042, 0.042, 0.085, 0][i];
          const w = local(T, TOAST[0] + off, TOAST[1] + (nc ? 0.035 : 0) + bob * 0.012, nc ? 0.02 : TOAST[2]).map((c) => c / pu);
          a = a.map((c, k) => lerp(c, w[k], toast));
        }
        T.arm(s, a.map((c) => c * pu), 1);
      }
      if (!nc) {
        const s = i < 2 ? 'L' : 'R', k = i === 2 ? 1 : sm(v, 4.95, 5.3) - sm(v, 8.6, 9.0);
        T.handPos(s, glassAt); glassAt.z += 0.03 * u; glassAt.y -= 0.025 * u;
        glassAt.applyAxisAngle(Y, T.group.rotation.y).add(T.group.position);
        drinks.set(i, glassAt.x, glassAt.y, glassAt.z, k * 1.3, (s === 'L' ? -0.25 : 0.25) * toast);
      }
    });
    drinks.commit();
    const nc = who[4].t;
    nc.handPos('L', btl.position); btl.position.z += 0.035 * u; btl.position.y += 0.02 * u; btl.rotation.z = -0.3 * toast - 0.1;
    nc.handPos('R', bqt.position); bqt.position.z += 0.035 * u; bqt.position.y += 0.01 * u; bqt.rotation.z = 0.15 + Math.sin(beat * Math.PI) * 0.08;
    const pk = sm(v, 4.0, 4.3) - sm(v, 5.0, 5.3);
    pop.visible = pk > 0.01; pop.scale.setScalar(Math.max(0.01, pk));
    who[3].t.handPos('L', pop.position); pop.position.y += 0.035 * u; pop.position.z += 0.03 * u; pop.rotation.z = 0.5;

    // confetti: a burst from the popper, then a steady slow fall until the dancing starts again
    const env = sm(v, 4.6, 4.8) * (1 - sm(v, 8.6, 9.4));
    for (let i = 0; i < 150; i++) {
      const born = 4.6 + rand(i, 1) * 0.5, age = v - born, per = 2.2 + rand(i, 2) * 0.8;
      const q = age < 0 ? 0 : (age / per) % 1;
      let x = 0.34 + rand(i + Math.floor(Math.max(0, age) / per) * 7, 3) * 1.02, y = 1.1 - q * 1.06;
      if (age < per) { const e = EASE.out(between(age, 0, 0.55)); x = lerp(1.12, x, e); y = lerp(0.62, 1.08, e) - Math.max(0, age - 0.3) / per * 1.1; }
      P.copy(L(x + Math.sin(v * 3 + i) * 0.015, Math.max(0.02, y), 0.06 + rand(i, 4) * 0.24));
      const k = age < 0 || y < 0.02 ? 0 : env * (0.7 + rand(i, 5) * 0.5);
      bits.set(i, P.x, P.y, P.z, k, v * 2 + i, v * 3.4 + i * 2, v * 1.7 + i);
    }
    bits.commit();
    const rk = sm(v, 4.6, 5.6) * (1 - sm(v, 8.7, 9.5));
    ribbons.visible = rk > 0.15; ribbons.position.copy(L(Math.sin(v * 1.6) * 0.008, 1.12, 0)); ribbons.scale.set(1, Math.max(0.01, rk), 1);
  } };
}
export const SCENES = { 'q-house-party': make };
