// つまらない boring (w1008190): a small old cinema. On the screen only a snail crawling along an empty grey wall. In the front
// row one man sleeps with his head back (all loop), a woman props her cheek on her hand with sinking eyelids, slips off it
// (5.2), starts up (5.6) and sinks back, and a second man solemnly stacks popcorn (four pieces 0.6-6.4) until the tower
// falls (7.3) and nobody looks. A moth crosses the projector beam. The screen dips dim at the seam. 9.6 s loop.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { beam } from './scene-kit.js';
import { toy } from './toy-people.js';
import { screen, seats, popcorn, bucket, cobweb, moth, room } from './q-boring-film-parts.js';

const LOOP = 9.6, S = 0.82, FRONT = [0.5, 0.88, 1.25];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = room(u); set.position.copy(L(0, 0, 0)); group.add(set);
  const film = screen(u); film.group.position.copy(L(0.4, 0.89, -0.06)); film.group.rotation.y = 0.45; group.add(film.group);
  const sleeper = toy(u, { age: 'adult', hair: 'bald-with-sides', hairColor: 'grey', outfit: 'sweater', top: 0x54723f, bottom: 0x3b3a42, mustache: true });
  const bored = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xd39a2f, bottom: 0x2f3c5c });
  const stacker = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x4a6a90, bottom: 0x33333a, glasses: true });
  const people = [sleeper, bored, stacker];
  const seat = sleeper.dims.seat / u * S;
  people.forEach((p, i) => { p.group.scale.setScalar(S); p.group.position.copy(L(FRONT[i], 0, 0.08)); p.group.rotation.y = [-0.22, -0.28, -0.2][i]; group.add(p.group); });
  group.add(seats(u, L, [...FRONT.map((x) => [x, 0, 0.08, seat]),
    [0.69, 0.22, -0.22, seat], [1.06, 0.22, -0.22, seat], [1.41, 0.22, -0.22, seat], [0.72, 0.42, -0.47, seat], [1.1, 0.42, -0.47, seat], [1.45, 0.42, -0.47, seat]]));
  const web = cobweb(u); web.position.copy(L(0.91, 0.42 + seat + 0.24, -0.56)); group.add(web);

  // popcorn tower on a little board on his knee, below every face
  const base = [1.15, seat + 0.03, 0.32];
  const flat = new THREE.Mesh(new THREE.BoxGeometry(0.1 * u, 0.012 * u, 0.09 * u), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.6 }));
  flat.name = 'tray'; flat.position.copy(L(base[0], base[1] - 0.004, base[2])); group.add(flat);
  const pile = popcorn(u); group.add(pile);
  const corn = Array.from({ length: 7 }, () => new THREE.Object3D());
  const tub = bucket(u); tub.scale.setScalar(0.95); group.add(tub);
  const spot = (i) => L(base[0] + (rand(i, 1) - 0.5) * 0.008, base[1] + 0.022 + i * 0.025, base[2]);

  const ray = beam(u, { len: 1.15, r0: 0.025, r1: 0.22, color: 0xbfd0ff });
  const from = L(1.45, 1.17, -0.5), dir = L(0.42, 0.9, -0.08).sub(from).normalize();
  ray.position.copy(from); ray.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); group.add(ray);
  const dust = many([[G.sphere(0.0032 * u), 0xdfe8ff]], 34, 0.9); dust.userData.flies = true; group.add(dust);
  const bug = moth(u); group.add(bug);

  const v3 = new THREE.Vector3(), cheek = new THREE.Vector3();
  const toGroup = (p, v) => p.group.localToWorld(v);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    for (const p of people) { p.reset(); p.idle(t, LOOP); p.sit(1); }

    // asleep, head back, slow breathing
    const br = Math.sin(v / LOOP * Math.PI * 4);
    sleeper.lean(-0.13 - 0.02 * br, -0.05); sleeper.face('asleep', 1); sleeper.look(0.12, 0.5 + 0.05 * br, 0.3);

    // cheek on her hand; slips off, starts up, sinks back
    const slip = EASE.in(between(v, 5.1, 5.45)) * (1 - EASE.out(between(v, 5.55, 5.9)));
    const up = EASE.out(between(v, 5.55, 5.85)) * (1 - EASE.smooth(between(v, 6.5, 7.5)));
    const rest = 1 - Math.max(slip, up);
    bored.lean(0.04 + 0.2 * slip - 0.05 * up, 0.15 * rest);
    bored.face(up > 0.5 ? 'neutral' : 'thinking', 1);
    const lids = up > 0 ? 0.55 * (1 - up) : lerp(0.45, 0.82, between(v, 0.6, 5.0) - between(v, 6.6, 7.6) * 0.0);
    bored.blink(v < 5 ? lids : v < 6.5 ? (1 - up) * 0.9 : lerp(0.05, 0.45, between(v, 6.5, 9.2)));
    bored.look(-0.12, -0.08 - 0.38 * slip + 0.1 * up, 0.34 * rest + 0.12 * slip);
    bored.handPos('L'); bored.group.updateWorldMatrix(true, false); bored.head.updateWorldMatrix(true, false);
    const R = bored.dims.headR;
    cheek.set(R * 0.72, bored.dims.headY - R * 0.72, R * 0.62);
    bored.head.localToWorld(cheek); bored.group.worldToLocal(cheek);
    const home = v3.set(0.15 * u, bored.dims.seat + 0.29 * u, 0.1 * u);
    cheek.lerp(home, Math.max(slip, up));
    bored.arm('L', cheek, 1);

    // the tower
    const n = 3 + [0.6, 2.1, 3.7, 5.3].filter((s) => v >= s + 0.9).length;
    const fall = between(v, 7.3, 8.0), renew = between(v, 8.7, 9.3);
    stacker.lean(0.12, -0.1); stacker.face('thinking', 1); stacker.blink(0.45 + bump(v, 4.6, 0.3) * 0.55);
    let reach = 0, carry = -1;
    [0.6, 2.1, 3.7, 5.3].forEach((s, i) => {
      const go = EASE.smooth(between(v, s + 0.25, s + 0.9));
      if (v >= s && v < s + 1.35) { reach = v < s + 0.25 ? 0 : v < s + 0.9 ? go : 1 - EASE.smooth(between(v, s + 0.95, s + 1.35)); if (v >= s + 0.25 && v < s + 0.9) carry = i + 3; }
    });
    stacker.look(-0.42, -0.42 - 0.06 * reach, 0);
    stacker.group.updateWorldMatrix(true, false); group.updateWorldMatrix(true, false);
    const pick = L(1.32, seat + 0.16, 0.27), top = spot(Math.max(3, Math.min(6, n - (carry < 0 ? 1 : 0)))).add(v3.set(0.028 * u, 0.012 * u, 0));
    const hand = pick.clone().lerp(top, reach); hand.y += Math.sin(Math.PI * reach) * 0.06 * u;
    const local = stacker.group.worldToLocal(group.localToWorld(hand.clone()));
    stacker.arm('R', local, 1);
    const palm = group.worldToLocal(toGroup(stacker, stacker.handPos('R')));
    stacker.arm('L', [0.14 * u, stacker.dims.seat / u * u + 0.14 * u, 0.2 * u], 1);
    const lap = group.worldToLocal(toGroup(stacker, stacker.handPos('L')));
    tub.position.copy(lap); tub.position.y -= 0.075 * u; tub.position.z += 0.05 * u;
    corn.forEach((c, i) => {
      c.visible = true; c.rotation.set(rand(i, 2) * 0.5, rand(i, 3) * 6, rand(i, 4) * 0.5); c.scale.setScalar(1);
      if (i === carry) { c.position.copy(palm); c.position.x -= 0.02 * u; c.position.z += 0.035 * u; return; }
      if (i >= n) { c.visible = false; return; }
      c.position.copy(spot(i));
      if (fall > 0) {
        const f = EASE.in(Math.min(1, fall * (1.3 - i * 0.04))), side = (rand(i, 5) - 0.6) * 0.3;
        const floor = L(base[0] + side, 0.022, base[2] + 0.1 + rand(i, 6) * 0.14);
        c.position.x = lerp(c.position.x, floor.x, f); c.position.z = lerp(c.position.z, floor.z, f); c.position.y = lerp(c.position.y, floor.y, f * f);
        c.rotation.z += f * 5 * (rand(i, 7) - 0.5);
        c.scale.setScalar(1 - between(v, 8.35, 8.65));
        if (renew > 0 && i < 3) { c.position.copy(spot(i)); c.scale.setScalar(renew); c.rotation.set(rand(i, 2) * 0.5, rand(i, 3) * 6, rand(i, 4) * 0.5); }
        c.visible = c.scale.x > 0.01;
      }
    });

    corn.forEach((c, i) => { if (!c.visible) c.scale.setScalar(0.001); c.updateMatrix(); pile.setMatrixAt(i, c.matrix); });
    pile.instanceMatrix.needsUpdate = true;

    // screen: the snail creeps; the picture dims for the seam, where it jumps back
    const p = v / LOOP;
    film.snail.position.x = (-0.075 + 0.15 * p) * u;
    film.snail.scale.x = 1 + 0.035 * Math.sin(v * Math.PI * 2 / 1.6);
    const lit = EASE.smooth(Math.min(1, v / 0.45, (LOOP - v) / 0.45));
    film.shade(0.3 + 0.7 * lit, lit);
    ray.set(0.6 + 0.25 * lit, p);
    for (let i = 0; i < 34; i++) {
      const k = (rand(i, 1) + p) % 1, r = (0.02 + 0.14 * k) * u, a = rand(i, 2) * 6.3 + p * Math.PI * 2;
      v3.copy(from).addScaledVector(dir, k * 1.1 * u);
      dust.set(i, v3.x + Math.cos(a) * r * 0.4, v3.y + Math.sin(a) * r * 0.7, v3.z + Math.cos(a * 2) * r * 0.3, 0.5 + rand(i, 3) * 0.8, 0);
    }
    dust.commit();
    const w = p * Math.PI * 2;
    bug.position.copy(L(0.9 + 0.3 * Math.sin(w) + 0.04 * Math.sin(w * 7), 0.95 + 0.07 * Math.sin(w * 3) + 0.02 * Math.sin(w * 11), 0.02 + 0.08 * Math.cos(w * 2)));
    bug.rotation.set(0.4, Math.cos(w) * 1.2, 0.1);
    bug.userData.wings.forEach((m, i) => { m.rotation.x = (i ? -1 : 1) * (0.2 + 0.6 * Math.abs(Math.sin(v * Math.PI * 24 / LOOP))); });
  } };
}
export const SCENES = { 'q-boring-film': make };
