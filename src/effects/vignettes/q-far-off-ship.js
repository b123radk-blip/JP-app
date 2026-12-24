// 遠く far away (w1177820): an old captain on a green headland points with his whole arm at a crumb of a steamer on the
// horizon, over band after band of sea that fades into haze. Loop 10 s: 0-6.2 he points; 1-8.4 a gull leaves the bench,
// flies for the ship, smaller and smaller, and is still not there; 6.2-8.8 he puts his eye to the telescope; 8.8-10 he
// points again and the gull is back on the bench.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball } from './toy-people-kit.js';
import { shadow, fader } from './scene-kit.js';
import { HORIZON, TOP, sea, headland, bench, scope, tripod, gullBody, wing, steamer, clouds } from './q-far-off-ship-parts.js';

const LOOP = 10, SHIP = [0.43, HORIZON[0] - 0.004, HORIZON[1] + 0.012], SIZE = 0.92, YAW = -0.25;
const MAN = [1.08, TOP, 0.08], PERCH = [0.76, TOP + 0.07, 0.23];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'headland-world'; world.position.copy(L(0, 0, 0)); group.add(world);
  const put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); world.add(o); return o; };
  const water = sea(u); world.add(water.mesh, headland(u), clouds(u));
  put(bench(u), 1.33, TOP, 0.13);
  const ship = put(steamer(u), ...SHIP); ship.scale.setScalar(1.15);
  const smoke = many([[G.sphere(0.012 * u), 0xf2f2f2]], 9, 0.55); world.add(smoke);

  const k = u * SIZE;
  const man = toy(k, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'suit', top: 0x24365f, bottom: 0x1b2846, tie: 0xb8342c, mustache: 0xf6f4ee, cap: 0x14213f, skin: 'warm' });
  put(man.group, ...MAN);
  const R = man.dims.headR / k, H = man.dims.headY / k;
  const beard = [];
  for (let i = 0; i <= 14; i++) { const a = (i / 14 - 0.5) * 2.5, side = Math.abs(a) / 1.25; beard.push([ball(R * (0.22 - 0.08 * side), Math.sin(a) * R * 0.84, H - R * (0.74 - 0.4 * side * side), Math.cos(a) * R * 0.66), 0xf6f4ee]); }
  for (let i = -2; i <= 2; i++) beard.push([ball(R * 0.17, i * R * 0.16, H - R * (0.9 - 0.02 * i * i), R * 0.55), 0xe9e7e0]);
  beard.push([ball(R * 0.085, 0, H + R * 0.6, R * 0.98, 1, 1, 0.5), 0xe8b93c]);          // cap badge
  man.head.add(still(k, beard, 'beard'));
  const sh = shadow(u, { w: 0.24, d: 0.14 }); put(sh, MAN[0], TOP + 0.012, MAN[2] + 0.02); sh.set(0.8, 0);

  // the telescope stands left of him, aimed at the ship
  const AT = [0.83, TOP, 0.18], EYE = 0.27;
  world.add(tripod(u, AT[0], AT[1], AT[2], EYE));
  const tele = put(scope(u), AT[0], AT[1] + EYE, AT[2]);
  const dir = new THREE.Vector3(SHIP[0] - AT[0], SHIP[1] - AT[1] - EYE, SHIP[2] - AT[2]).normalize();
  tele.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);

  const gull = new THREE.Group(); gull.name = 'gull'; world.add(gull);
  const wings = [1, -1].map((s) => { const w = wing(u, s); w.position.set(0, 0.012 * u, s * 0.022 * u); gull.add(w); return w; });
  gull.add(gullBody(u));
  const fade = fader(gull);

  const shoulder = new THREE.Vector3(), aim = new THREE.Vector3(), inv = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    water.set((t / LOOP) % 1);
    ship.position.y = (SHIP[1] + 0.0015 * Math.sin(2 * Math.PI * 3 * t / LOOP)) * u;
    for (let i = 0; i < 9; i++) {                                    // a thread of smoke, trailing back and up
      const p = ((i / 9) + 3 * t / LOOP) % 1;
      smoke.set(i, (SHIP[0] + 0.002 + p * 0.1) * u, (SHIP[1] + 0.052 + p * 0.05 + 0.006 * Math.sin(p * 9)) * u, SHIP[2] * u, (0.28 + 0.75 * p) * (1 - p * p * 0.7), 0);
    }
    smoke.commit();

    // the captain: points, then bends to the telescope, then points again
    const peer = inOut(v, 6.2, 0.9, 8.5, 0.9), point = 1 - inOut(v, 6.0, 0.8, 8.8, 0.8);
    man.reset(); man.idle(t, LOOP);
    man.group.rotation.y = lerp(YAW, -1.3, peer);
    man.group.position.set((MAN[0] + 0.07 * peer) * u, MAN[1] * u, MAN[2] * u);
    man.lean(0.55 * peer, -0.1 * point); man.hop(-0.05 * u * peer);
    man.face('smile', 0.6 * point); man.blink(bump(v, 1.4, 0.2) + bump(v, 4.6, 0.2));
    inv.setFromAxisAngle(Y, -man.group.rotation.y);
    shoulder.set(-0.09, 0.45 * SIZE, 0).applyAxisAngle(Y, man.group.rotation.y).add(man.group.position.clone().divideScalar(u));
    aim.set(SHIP[0] - shoulder.x, SHIP[1] + 0.03 - shoulder.y, 0.02).normalize();
    aim.applyQuaternion(inv).multiplyScalar(0.6);
    aim.x += -0.09; aim.y += 0.45 + 0.01 * Math.sin(2 * Math.PI * 4 * t / LOOP);
    man.arm('R', [aim.x * k, aim.y * k, aim.z * k], point);
    man.arm('L', [0.05 * k, 0.28 * k, 0.2 * k], peer);
    man.look(lerp(lerp(0.15, -0.55, inOut(v, 2.4, 0.5, 4.2, 0.6)), -0.1, peer), 0.04 - 0.2 * peer, 0.06 * peer);

    // the gull: a long way, and never there
    const go = between(v, 1.0, 8.4), far = 1 - (1 - go) ** 1.9, home = v > 8.9;
    const to = [SHIP[0] + 0.11, SHIP[1] + 0.075, SHIP[2] + 0.02];
    const lift = Math.sin(Math.PI * Math.min(1, far * 1.6)) * 0.1;
    let x = lerp(PERCH[0], to[0], far), y = lerp(PERCH[1], to[1], far) + lift + 0.006 * Math.sin(v * 9) * go, z = lerp(PERCH[2], to[2], far ** 2);
    if (home) [x, y, z] = PERCH;
    const flying = home ? 0 : EASE.smooth(between(v, 1.0, 1.5));
    gull.position.set(x * u, y * u, z * u);
    gull.scale.setScalar(home ? 1.25 : lerp(1.25, 0.16, far ** 0.8));
    gull.rotation.z = -0.12 * flying * (1 - far);
    const beat = Math.sin(2 * Math.PI * 2.4 * v);
    for (const [i, w] of wings.entries()) {
      const s = i ? -1 : 1;
      w.rotation.x = -s * lerp(-0.1, 0.25 + 0.65 * beat, flying);
      w.rotation.y = s * (1 - flying) * 1.35;                        // folded back along the body
      w.scale.z = lerp(0.6, 1, flying);
    }
    const seen = home ? between(v, 9.0, 9.6) : 1 - between(v, 8.0, 8.6);
    fade(seen); gull.visible = seen > 0.01;
  } };
}
export const SCENES = { 'q-far-off-ship': make };
