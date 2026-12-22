// 結婚 marriage (w1254790): the wedding moment. A bride and groom under a flower arch turn to each other and kiss; a heart
// pops up, the golden bells swing and petals shower; then they face us, she lifts her bouquet and he waves. Loop 9 s:
// 0-0.7 facing us, celebrating, 0.7-1.9 turn to each other, hands joined, 2.3-3.0 lean in, 3.0-4.4 the kiss (heart, bells,
// petals from 3.1), 4.4-5.0 lean back, 4.9-5.8 turn to us, 5.8-9 celebrate (two happy hops).
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { arch, dais, bell, bow, bouquet, heart, petal, ARCH, DAIS } from './q-marriage-parts.js';

const LOOP = 9, CX = 0.88, HALF = 0.2, Z = 0.04;
const AT = 0.74, SIZE = 0.87;
const frac = (x) => x - Math.floor(x);
const smooth = (k) => k * k * (3 - 2 * k);

function marriage(ctx, spec, stage) {
  const u = stage.u, root = new THREE.Group(), group = new THREE.Group(), { L } = places(stage, root);
  // everything is laid out round x = CX, then the whole picture is sized and stood beside the word
  const stand = new THREE.Group(); stand.position.copy(L(AT, 0, 0)); stand.scale.setScalar(SIZE); root.add(stand);
  stand.add(group); group.position.copy(L(CX, 0, 0)).negate();
  const at = (obj, x, y, z) => { obj.position.copy(L(x, y, z)); group.add(obj); return obj; };
  at(arch(u), CX, 0, 0);
  at(dais(u), CX, 0, 0);
  const top = ARCH.post + ARCH.r;
  at(bow(u), CX, top, ARCH.z + 0.11);
  const bells = [at(bell(u, 0.035, 'bellL'), CX - 0.085, top - 0.02, ARCH.z + 0.1), at(bell(u, 0.075, 'bellR'), CX + 0.085, top - 0.02, ARCH.z + 0.09)];

  const groom = toy(u * 1.02, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'weddingSuit', top: 0x39508c, bottom: 0x304478, tie: 0xf2648c });
  const bride = toy(u * 0.97, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'weddingDress' });
  groom.group.name = 'groom'; bride.group.name = 'bride';
  at(groom.group, CX - HALF, DAIS, Z); at(bride.group, CX + HALF, DAIS, Z);
  const flowers = bouquet(u); group.add(flowers);
  const love = heart(u); love.userData.flies = true; group.add(love);

  const N = 40, petals = [0xff9ab8, 0xfffaf2, 0xf2648c].map((c, i) => { const m = many(petal(u, c), N, 0.6); m.name = `petals${i}`; m.userData.flies = true; group.add(m); return m; });

  // a plan point -> a person's own space (their arm targets)
  const local = (p, x, y, z) => L(x, y, z).sub(p.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -p.group.rotation.y);
  const inPerson = (p, x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(u).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.group.rotation.y).add(p.group.position);

  return { group: root, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? frac(A.u / LOOP) * LOOP : A.v;
    const turn = inOut(v, 0.8, 1.0, 4.9, 0.9);                        // 0 facing us .. 1 facing each other
    const lean = inOut(v, 2.3, 0.75, 4.35, 0.6);                      // in for the kiss
    const shut = inOut(v, 2.65, 0.3, 4.25, 0.3);
    const joy = 1 - inOut(v, 0.7, 0.8, 5.3, 0.7);                     // bouquet up, waving
    const hop = bump(v, 6.25, 0.5) + bump(v, 7.35, 0.5);

    for (const [p, s] of [[groom, 1], [bride, -1]]) {                 // s: toward the partner
      p.reset(); p.idle(v, LOOP);
      p.group.position.copy(L(CX - s * (HALF + 0.012 * joy + 0.026 * lean), DAIS + 0.035 * hop, Z));
      p.group.rotation.y = s * lerp(0.12, 1.22, turn);
      p.lean((s > 0 ? 0.27 : 0.2) * lean + 0.02 * turn, -s * 0.05 * (1 - turn));
      const tilt = -s * (0.13 * (1 - turn) + 0.13 * lean) + 0.05 * joy * Math.sin((v - 5.8) * Math.PI * 1.6 + s);
      p.look(s * 0.04 * turn, s > 0 ? -0.1 * lean : 0.12 * lean, tilt);
      p.face(joy > 0.5 ? 'happy' : 'smile', 1);
      p.blink(Math.max(shut, bump(v, 2.0, 0.25)));
    }

    // hands. Facing us: inner hands joined between them. Facing each other: joined low between the two
    const inner = [CX, 0.4, Z + 0.15];
    const wave = Math.sin((v - 5.8) * Math.PI * 3);
    {                                                                  // groom: left is inner, right is outer
      const g = groom;
      g.arm('L', local(g, inner[0] - 0.015, inner[1] + DAIS + 0.035 * hop, inner[2]), 1);
      const up = inPerson(g, -0.3 - 0.015 * wave, 0.69 + 0.03 * wave, 0.06), meet = L(CX - 0.02, 0.43 + DAIS, Z + 0.13);
      const out = up.lerp(meet, smooth(between(turn, 0, 1)));
      out.sub(g.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -g.group.rotation.y);
      g.arm('R', out, Math.max(joy, turn));
    }
    {                                                                  // bride: right is inner, left holds the bouquet
      const b = bride;
      b.arm('R', local(b, inner[0] + 0.015, inner[1] + DAIS + 0.035 * hop, inner[2]), 1);
      const up = inPerson(b, 0.27 + 0.008 * wave, 0.62 + 0.012 * wave, 0.08), meet = L(CX + 0.015, 0.39 + DAIS, Z + 0.15);
      const low = inPerson(b, 0.11, 0.38, 0.17);
      const hold = low.lerp(up, joy).lerp(meet, turn);
      hold.sub(b.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -b.group.rotation.y);
      b.arm('L', hold, 1);
    }
    groom.flush(); bride.flush();

    // the bouquet sits on her left palm, a little toward us
    const palm = bride.handPos('L').applyAxisAngle(new THREE.Vector3(0, 1, 0), bride.group.rotation.y).add(bride.group.position);
    flowers.position.set(palm.x, palm.y + 0.055 * u, palm.z + 0.045 * u);
    flowers.rotation.set(0, 0, -0.3 * joy + 0.05 * wave * joy);

    // the heart: pops between their heads at the kiss, floats up, beats, and goes as they turn to each other again
    const born = between(v, 3.05, 3.55), gone = v > 3 ? 0 : between(v, 0.9, 1.5);
    const size = v >= 3.05 ? born * (1 + 0.45 * Math.sin(Math.PI * born)) : 1 - smooth(gone);
    const rise = v >= 3.05 ? smooth(between(v, 3.05, 4.2)) : 1;
    love.visible = size > 0.01;
    love.scale.setScalar(Math.max(0.01, size * (1 + 0.09 * (bump(frac(v * 4 / 3), 0, 0.3) + bump(frac(v * 4 / 3), 0.32, 0.3)))));
    love.position.copy(L(CX, 0.9 + 0.11 * rise + 0.008 * Math.sin((2 * Math.PI * v * 2) / LOOP), Z + 0.12));
    love.rotation.z = 0.08 * Math.sin((2 * Math.PI * v * 3) / LOOP);

    // the bells ring from the kiss to the end of the loop
    const ring = inOut(v, 3.05, 0.3, 8.0, 1.0);
    bells.forEach((b, i) => { b.rotation.z = ring * 0.34 * Math.sin((v - 3.05) * Math.PI * 2.4 + i * 2.2); });

    // petals: a shower that starts at the kiss and runs on over the seam until they turn to each other
    const since = frac((v - 3.1) / LOOP) * LOOP;                      // s since the shower began
    petals.forEach((m, c) => {
      for (let i = 0; i < N; i++) {
        const k = c * N + i, start = (k / (3 * N)) * 5.2 + 0.25 * rand(k, 1), life = 2.0 + 0.9 * rand(k, 2), f = (since - start) / life;
        if (f <= 0 || f >= 1) { m.set(i, 0, 0, 0, 0); continue; }
        const side = rand(k, 3) - 0.5, x = CX + 1.05 * side + 0.06 * Math.sin(f * 9 + k), y = 1.36 - 1.33 * f - 0.08 * rand(k, 4) * (1 - f);
        const z = Math.abs(side) < 0.32 && y < 0.95 ? Z - 0.14 - 0.08 * rand(k, 5) : -0.08 + 0.34 * rand(k, 5);   // never over a face
        const p = L(x, y, z);
        m.set(i, p.x, p.y, p.z, (0.75 + 0.5 * rand(k, 6)) * Math.min(1, 8 * f, 8 * (1 - f)), f * 7 + k, f * 5 + k * 2, 0.6 * Math.sin(f * 8 + k));
      }
      m.commit();
    });
  } };
}
export const SCENES = { 'q-marriage': marriage };
