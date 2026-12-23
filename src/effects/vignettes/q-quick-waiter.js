// すぐに right away (w1430620): two cafe tables. LEFT a woman raises her finger to order and before her arm is up a
// waiter shoots in on a smooth line, the steaming plate is down (1.4 s) and he bows; she still has the finger up,
// looks at it, at us, takes the fork. RIGHT a man raised his finger long ago: cobwebs, dust on his hat, a snail on
// his empty plate, a vine up his chair; he only blinks. Hold to 7.2 s, then the plate is whisked away. Loop 9 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { steam } from './scene-kit.js';
import { table, chair, ground, awning, plate, fork, tray, finger, apron, hat, webs, snail, vine, streaks, TOP, TILT } from './q-quick-waiter-parts.js';

const LOOP = 9, WX = 0.38, MX = 1.23, GZ = -0.11, TZ = 0.13;
const UP = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); set.add(o); return o; };
  set.add(ground(u), awning(u));
  for (const x of [WX, MX]) { at(chair(u), x, 0, GZ); at(table(u).g, x, 0, TZ); }
  const onTop = (o, x, dx, dz, lift = 0) => { at(o, x + dx, TOP + lift - dz * TILT, TZ + dz); o.rotation.x = TILT; return o; };

  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'dress', top: 0xd9624c }); set.add(woman.group);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'sweater', top: 0x8c8a5a, bottom: 0x4a4038, mustache: 'grey' }); set.add(man.group);
  const boy = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x23252c, bottom: 0x1c1e24, tie: 0x14151a }); set.add(boy.group);
  boy.group.add(apron(u));
  const local = (t, x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(u).sub(t.group.position).applyAxisAngle(UP, -t.group.rotation.y);
  const world = (t, p) => p.applyAxisAngle(UP, t.group.rotation.y).add(t.group.position);
  woman.group.position.set(WX * u, 0, GZ * u); woman.group.rotation.y = 0.12;
  man.group.position.set(MX * u, 0, GZ * u); man.group.rotation.y = -0.12;
  man.head.add(hat(u));
  const fW = finger(u), fM = finger(u), fk = fork(u); set.add(fW, fM, fk);

  // the man, as he has been for hours
  const manPose = () => { man.reset(); man.sit(1, 0.2 * u); man.arm('L', [0.215 * u, 0.63 * u, 0.07 * u], 1); man.face('neutral', 1); man.look(-0.12, 0.02); };
  manPose();
  const hand = world(man, man.handPos('L')).divideScalar(u); fM.position.copy(hand).multiplyScalar(u);
  const elbow = [hand.x - 0.05, hand.y - 0.13, hand.z];
  set.add(webs(u, [
    [[hand.x + 0.01, hand.y - 0.02, hand.z], elbow, [MX + 0.17, TOP, TZ - 0.02], [MX + 0.08, TOP + 0.01, TZ - 0.13], 4],
    [[hand.x, hand.y + 0.03, hand.z], [hand.x + 0.01, hand.y - 0.04, hand.z], [MX + 0.15, 0.82, GZ], [MX + 0.155, 0.55, GZ - 0.1], 3],
    [[MX - 0.15, 0.745, GZ + 0.03], [MX - 0.1, 0.77, GZ + 0.02], [MX - 0.165, 0.42, GZ - 0.1], [MX - 0.155, 0.53, GZ - 0.1], 3],
  ]));
  at(vine(u), MX, 0, GZ);
  onTop(plate(u, false), MX, -0.03, 0.03);
  const crawler = snail(u); crawler.scale.setScalar(1.25); set.add(crawler);

  const meal = plate(u, true); set.add(meal); meal.scale.setScalar(1.18);
  const hot = steam(u, { w: 0.19, h: 0.19, n: 3, color: 0xffffff }), hot2 = steam(u, { w: 0.13, h: 0.15, n: 2, color: 0xffffff }); set.add(hot, hot2);
  const salver = tray(u); set.add(salver);
  const lines = streaks(u); set.add(lines.mesh);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const come = EASE.out(between(v, 0.75, 1.4)), go = EASE.in(between(v, 7.85, 8.45));
    const near = come - go;                                   // 0 far off right, 1 at her side
    const serve = inOut(v, 1.35, 0.4, 7.35, 0.4);              // the plate from the tray to the table and back
    const bow = inOut(v, 1.65, 0.45, 7.2, 0.35);
    // the woman
    const raise = inOut(v, 0.4, 0.95, 3.9, 0.6), take = inOut(v, 4.1, 0.55, 6.8, 0.55), lift = inOut(v, 4.7, 0.6, 6.2, 0.6);
    woman.reset(); woman.idle(t, LOOP); woman.sit(1, 0.2 * u);
    woman.arm('R', [-0.215 * u, 0.63 * u, 0.07 * u], raise);
    const seen = inOut(v, 1.8, 0.4, 2.8, 0.3), us = inOut(v, 2.9, 0.35, 3.7, 0.3), down = inOut(v, 3.7, 0.4, 7.0, 0.5);
    woman.look(0.28 * seen + 0.06 * down - 0.55 * raise * inOut(v, 2.45, 0.25, 2.75, 0.2) + 0.25 * inOut(v, 0.9, 0.3, 1.6, 0.3), -0.38 * seen - 0.3 * down + 0.02 * us, 0);
    woman.face(v > 3.0 && v < 7.6 ? 'smile' : 'neutral', 1); woman.blink(Math.max(bump(v, 2.45, 0.25), bump(v, 3.4, 0.2), bump(v, 8.6, 0.2)));
    // her left hand takes the fork from beside the plate
    const rest = [WX + 0.12, TOP + 0.015, TZ - 0.02], held = [WX + 0.12, 0.44 + 0.02 * Math.sin(v * 3) * lift, 0.07];
    const h = rest.map((r, i) => lerp(r, held[i], lift));
    woman.arm('L', local(woman, h[0], h[1], h[2] - 0.01).toArray(), take);
    fk.position.set(h[0] * u, h[1] * u, (h[2] + 0.025 * lift) * u); fk.rotation.set(TILT + lift * 1.15, 0, -0.15 * lift);
    fW.position.copy(world(woman, woman.handPos('R'))); fW.scale.setScalar(Math.max(0.001, between(raise, 0.35, 0.8)));
    // the man: only breath and blinks
    manPose(); man.blink(Math.max(bump(v, 2.6, 0.45), bump(v, 5.6, 0.45), bump(v, 6.3, 0.3)));
    const c = (v / LOOP) * Math.PI * 2, cx = MX - 0.03 + 0.052 * Math.cos(c), cz = TZ + 0.03 + 0.048 * Math.sin(c);
    crawler.position.set(cx * u, (TOP + 0.016 - (cz - TZ) * TILT) * u, cz * u); crawler.rotation.set(TILT, -c - Math.PI / 2, 0, 'XYZ');
    // the waiter
    const bx = lerp(2.0, 0.805, near), bz = lerp(-0.34, -0.05, EASE.smooth(between(near, 0.55, 1)));
    boy.reset(); boy.idle(t, LOOP);
    boy.group.position.set(bx * u, 0.02 * u, bz * u); boy.group.rotation.y = lerp(-1.1, -0.68, EASE.smooth(between(near, 0.7, 1)));
    const run = inOut(v, 0.75, 0.15, 1.2, 0.25) + inOut(v, 7.85, 0.2, 8.3, 0.2);
    boy.legs(v * 3.2, Math.min(1, run) * 0.7);
    boy.lean(0.34 * bow + 0.12 * run, 0); boy.look(-0.1 * bow, -0.28 * bow); boy.face('smile', 1); boy.blink(bump(v, 4.6, 0.2));
    const tx = bx + 0.155, ty = 0.72 - 0.15 * bow, tz = bz - 0.02;
    boy.arm('L', local(boy, tx, ty - 0.03, tz).toArray(), 1);
    const palm = world(boy, boy.handPos('L'));
    salver.position.set(palm.x, palm.y + 0.03 * u, palm.z); salver.rotation.x = 0.14;
    const table0 = [WX - 0.005, TOP + 0.004 - 0.04 * TILT, TZ + 0.04], on = [palm.x / u, palm.y / u + 0.042, palm.z / u];
    const p = on.map((q, i) => lerp(q, table0[i], EASE.smooth(serve)));
    p[1] += Math.sin(Math.PI * serve) * 0.08; p[2] += Math.sin(Math.PI * serve) * 0.14;
    meal.position.set(p[0] * u, p[1] * u, p[2] * u); meal.rotation.x = lerp(0.14, TILT, serve);
    // his other hand sets the plate down, then makes the bow
    const set1 = inOut(v, 1.3, 0.25, 1.85, 0.35) + inOut(v, 7.15, 0.3, 7.65, 0.25);
    if (set1 > 0.001) boy.arm('R', local(boy, p[0] + 0.1, p[1] + 0.03, p[2]).toArray(), Math.min(1, set1));
    else boy.arm('R', local(boy, bx - 0.05, 0.46, bz + 0.16).toArray(), bow);
    hot.position.set(p[0] * u, (p[1] + 0.055) * u, (p[2] + 0.02) * u); hot.set(2.2 * between(v, 0.9, 1.3) * (1 - between(v, 7.9, 8.3)), (v / LOOP * 6) % 1);
    hot2.position.copy(hot.position); hot2.position.z += 0.02 * u; hot2.set(2.2 * between(v, 0.9, 1.3) * (1 - between(v, 7.9, 8.3)), (v / LOOP * 5 + 0.4) % 1);
    lines.mesh.position.set((bx + 0.1) * u, 0, (bz - 0.02) * u);
    lines.uni.uK.value = inOut(v, 0.75, 0.15, 1.7, 0.8);
    lines.mesh.visible = lines.uni.uK.value > 0.01;
    for (const o of [salver, meal, boy.group]) o.visible = v > 0.74 && v < 8.46;
    hot.visible = hot2.visible = boy.group.visible;
  } };
}
export const SCENES = { 'q-quick-waiter': make };
