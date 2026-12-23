// 留学生 exchange student (w1552750): an arrivals hall. A plane has landed and rolls past the big window; a host family
// waits on tiptoe behind a rope with paper flags. The door slides open (0.4) and a tall red-haired student steps out with
// a huge rucksack, guitar, stickered suitcase and phrase book, looks round (1.6..2.6), sees them, bows (2.8): the
// rucksack slides over his head; they bow. Both bow again, lower, and hold (4.4..6.8); laughter; grandmother takes his
// hand in both of hers (7.4..9.3). Soft reset; loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { fader, joined } from './scene-kit.js';
import { ground, hall, leaf, plane, belt, beltCase, rope, flag, rucksack, guitar, suitcase, phrasebook } from './q-exchange-student-parts.js';

const LOOP = 10, Y = new THREE.Vector3(0, 1, 0);
const smooth = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = hall(u); set.position.copy(L(0, 0, 0)); group.add(set);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  at(rope(u), 0, 0, 0);
  const jet = at(plane(u), 0.66, 0.66, -0.34); jet.scale.setScalar(1.15);
  const doors = [leaf(u, -1), leaf(u, 1)]; for (const d of doors) group.add(d);
  at(belt(u), 0.87, ground(-0.24), -0.25);
  const cases = [0x9a3f8c, 0xd8a33a].map((c) => { const m = many(beltCase(c).map(([g, k]) => [g.scale(u, u, u), k]), 1, 0.3); m.userData.flies = true; group.add(m); return m; });

  const father = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0x4a6b45, trim: 0xe9e2cf, bottom: 0x3b3f4a, glasses: true });
  const mother = toy(u, { age: 'adult', hair: 'bob', hairColor: 'black', outfit: 'sweater', top: 0xc9556a, trim: 0xc9556a, bottom: 0x4a3a58, skirt: true });
  const granny = toy(u, { age: 'elder', hair: 'bun', outfit: 'sweater', top: 0x7b62a8, trim: 0xf3ead8, bottom: 0x57453c, skirt: true, glasses: true });
  const guest = toy(u, { age: 'adult', hair: 'curly', hairColor: 0xc8461a, skin: 'light', outfit: 'sweater', top: 0x2f9e8f, trim: 0xf2efe2, bottom: 0x3d5a8a, shoes: 0x7a4a26 });
  const family = [father, mother, granny];
  const SC = [0.88, 0.84, 0.88], FX = [0.24, 0.46, 0.69], FZ = [-0.04, 0.08, 0.21], GS = 1.02;
  family.forEach((p, i) => { p.group.scale.setScalar(SC[i]); group.add(p.group); });
  guest.group.scale.setScalar(GS); group.add(guest.group);
  const flags = [flag(u, 0x2a78c8, 0xffd23f, 'dot'), flag(u, 0xfff3d6, 0x2fa56a, 'bars'), flag(u, 0xf4a03a, 0xffffff, 'dots')];
  for (const f of flags) { f.scale.setScalar(0.88); group.add(f); }

  const pack = new THREE.Group(); pack.name = 'pack'; guest.group.getObjectByName('torso').add(pack);
  const sack = rucksack(u), axe = guitar(u); axe.position.set(-0.035 * u, 0.2 * u, -0.29 * u); axe.rotation.set(0, 0.25, 0.42); axe.scale.setScalar(0.84); pack.add(sack, axe);
  const trunk = suitcase(u); group.add(trunk);
  const pages = phrasebook(u); group.add(pages);
  const fades = [fader(guest.group), fader(trunk), fader(pages), fader(jet)], flagFade = fader(flags[2]);

  // a point of the scene in a person's own frame (for the arm targets), and back
  const local = (p, v) => v.clone().sub(p.group.position).applyAxisAngle(Y, -p.group.rotation.y).divideScalar(p.group.scale.x);
  const world = (p, v) => v.clone().multiplyScalar(p.group.scale.x).applyAxisAngle(Y, p.group.rotation.y).add(p.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const show = Math.min(1, 1 - between(v, 9.4, 9.9)), back = smooth(between(v, 9.3, 9.95));

    // the plane: comes down, touches, rolls on past the window
    const land = smooth(between(v, 0.1, 1.7)), roll = between(v, 1.1, 7.5);
    jet.position.copy(L(lerp(0.8, 0.54, roll * (2 - roll)), lerp(0.97, 0.845, land), -0.34));
    jet.rotation.z = -0.13 * bump(v, 0.2, 1.7);
    fades[3](Math.min(between(v, 0, 0.5), 1 - between(v, 9.3, 9.9)));

    const open = inOut(v, 0.4, 0.6, 3.0, 0.8);
    doors.forEach((d, i) => d.position.copy(L(1.145 + i * 0.17 + (i ? 1 : -1) * 0.13 * open, ground(-0.33), -0.33 + i * 0.012)));
    cases.forEach((m, i) => { const f = (v / LOOP + i * 0.5) % 1, p = L(lerp(1.0, 0.76, f), ground(-0.24), -0.245); m.set(0, p.x, p.y, p.z, Math.min(1, f * 8, (1 - f) * 8), 0); m.commit(); });

    // the student: out of the door, a look round, bows
    const out = smooth(between(v, 0.8, 2.2)), nearer = smooth(between(v, 7.3, 8.0)) * (1 - back);
    const gx = lerp(1.23, 1.1, out) - 0.06 * nearer, gz = lerp(-0.34, 0.12, out);
    const bow1 = inOut(v, 2.9, 0.5, 3.6, 0.45), bow2 = inOut(v, 4.4, 0.7, 6.7, 0.6);
    const g = guest; g.reset(); g.idle(t, LOOP);
    g.group.position.copy(L(v > 9.95 ? 1.23 : gx, ground(gz), v > 9.95 ? -0.34 : gz));
    g.group.rotation.y = lerp(0.1, -0.85, smooth(between(v, 2.55, 2.95)));
    g.legs(out * 2.3 + nearer * 0.6, bump(v, 0.8, 1.4) + bump(v, 7.3, 0.7));
    const bend = bow1 * 0.62 + bow2 * 0.85;
    g.lean(bend, 0); g.look(0.75 * Math.sin((v - 1.7) * 5.2) * inOut(v, 1.7, 0.25, 2.5, 0.3), -0.2 * inOut(v, 1.0, 0.3, 1.7, 0.2) + 0.15 * bend);
    g.face(v < 2.6 ? 'thinking' : (v > 6.9 && v < 9.6 ? 'happy' : 'smile'), 1); g.blink(bump(v, 1.3, 0.18) + bump(v, 8.3, 0.18) + bend * 0.9);
    pack.position.set(0, 0.17 * u * (bow1 * 0.75 + bow2), 0.05 * u * (bow1 * 0.75 + bow2)); pack.rotation.x = 0.35 * bow1 + 0.5 * bow2;

    const caseX = gx + 0.17, caseZ = lerp(gz + 0.11, 0.23, out);
    trunk.position.copy(L(caseX, ground(caseZ), caseZ)); trunk.rotation.y = -0.3;
    g.arm('L', local(g, L(caseX, ground(caseZ) + 0.36, caseZ - 0.02)).toArray(), 1);
    const reachOut = inOut(v, 7.4, 0.5, 9.3, 0.4);
    const bookAt = [-0.1 * u, (0.47 - 0.1 * bend) * u, (0.16 + 0.07 * bend) * u];
    g.arm('R', bookAt, 1 - reachOut);
    const meet = L(0.875, ground(0.3) + 0.4, 0.32);
    if (reachOut > 0) g.arm('R', local(g, meet).lerp(new THREE.Vector3(...bookAt), 1 - reachOut).toArray(), 1);
    const bk = world(g, g.handPos('R')); bk.z += 0.045 * u; bk.y += 0.025 * u;
    pages.position.copy(bk); pages.rotation.set(-0.2, 0.15, 0.1);
    fades[0](show); fades[1](show); fades[2](Math.min(show, 1 - between(v, 7.4, 7.8)));

    // the family: flags, tiptoes, bows, grandmother's two hands
    family.forEach((p, i) => {
      p.reset(); p.idle(t + i * 2.1, LOOP);
      const wait = v < 2.7 || v > 9.6 ? 1 : (v < 3.1 ? 1 - between(v, 2.7, 3.1) : between(v, 9.3, 9.6));
      const theirs = inOut(v, 3.25 + i * 0.07, 0.45, 3.85 + i * 0.05, 0.4) * 0.42 + inOut(v, 4.6 + i * 0.08, 0.7, 6.75, 0.55) * 0.6;
      const step = i === 2 ? nearer : 0, z = FZ[i] + 0.05 * step;
      p.group.position.copy(L(FX[i] + 0.015 * step, ground(z), z));
      p.group.rotation.y = [0.62, 0.7, 0.8][i] - 0.45 * (i === 2 ? nearer : 0);
      p.legs(step * 1.2, i === 2 ? bump(v, 7.3, 0.7) : 0);
      p.hop(0.028 * u * wait * Math.abs(Math.sin(v * Math.PI * 1.3 + i * 1.3)));
      p.lean(theirs + (i === 2 ? 0.1 * reachOut : 0), 0);
      p.face(v > 3.9 && v < 9.6 && (v < 4.4 || v > 6.9) ? 'happy' : 'smile', 1); p.blink(bump(v, 1.1 + i, 0.18) + theirs * 0.9);
      p.look(0.15 + (i === 2 ? 0.45 * reachOut : 0), i === 2 ? 0.25 * reachOut : 0);
      const sh = [0.64, 0.64, 0.55][i], up = 1 - between(v, 3.0, 3.4) + between(v, 6.9, 7.3);
      const wave = Math.min(1, Math.max(0, up)), sway = Math.sin(v * Math.PI * 2.6 + i * 2);
      p.arm('R', [(-0.13 + 0.05 * sway * wave) * u, lerp(sh - 0.26, sh - 0.23, wave) * u, 0.18 * u], 1);
            if (i === 2 && reachOut > 0) {
        const hand = world(g, g.handPos('R')), rest = new THREE.Vector3(-0.13 * u, (sh - 0.26) * u, 0.18 * u);
        for (const [s, dy, dz] of [['R', -0.022, 0.015], ['L', 0.024, 0.02]]) {
          const to = local(p, hand.clone().add(new THREE.Vector3(-0.02 * u, dy * u, dz * u)));
          p.arm(s, (s === 'R' ? rest.clone().lerp(to, reachOut) : to).toArray(), s === 'R' ? 1 : reachOut);
        }
      }
      const f = flags[i], h = world(p, p.handPos('R'));
      f.position.set(h.x, h.y, h.z + 0.035 * u); f.rotation.set(theirs * 0.5, 0, 0.3 + 0.35 * sway * wave - 0.3 * (1 - wave));
    });
    flagFade(1 - reachOut);
  } };
}
export const SCENES = { 'q-exchange-student': make };
