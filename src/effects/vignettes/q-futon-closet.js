// 押し入れ closet (w1589110): a mother slides the closet door open, folds the mattress in three, puts it and the quilt on
// the upper shelf and pushes them in with her shoulder (held 2 s), shuts the door. A small hand slips out of a crack and
// takes the comic; one pull, and her son lies on the fresh bedding with a torch and a cat. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, fader, shadow } from './scene-kit.js';
import { tatami, walls, shoji, door, junk, spare, panel, quilt, comic, cat, torch, boyArm, apron, floorY, X0, BASE, SHELF, DW } from './q-futon-closet-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(tatami(u), 0, 0, 0).position.y += 0.07 * u;
  for (const o of [walls(u), shoji(u), junk(u), spare(u)]) put(o, 0, 0, 0);
  const left = put(door(u, 0), X0, 0, -0.066), right = put(door(u, 1), X0 + DW, 0, -0.094);
  // mattress: the middle third, the outer two hinged on it
  const mattress = new THREE.Group(); mattress.name = 'futon';
  const mid = panel(u, 0), lh = new THREE.Group(), rh = new THREE.Group();
  lh.position.x = -0.12 * u; rh.position.x = 0.12 * u; lh.add(panel(u, -0.12)); rh.add(panel(u, 0.12)); mattress.add(mid, lh, rh); group.add(mattress);
  const kake = quilt(u); group.add(kake);
  const book = comic(u); group.add(book);
  const mum = toy(u, { age: 'adult', hair: 'ponytail', outfit: 'sweater', top: 0xd9824a, bottom: 0x47506a, hairColor: 'black', shoes: 0xe8d8c0 });
  mum.group.getObjectByName('torso').add(apron(u)); group.add(mum.group);
  const boy = toy(u, { age: 'child', hair: 'short', outfit: 'pyjamas', top: 0x4f9ad0, bottom: 0x4f9ad0, hairColor: 'black' });
  const lie = new THREE.Group(); lie.name = 'son'; boy.group.rotation.z = -Math.PI / 2; lie.add(boy.group); lie.scale.setScalar(0.74); group.add(lie);
  const puss = put(cat(u), 0.27, SHELF + 0.17, -0.17); puss.scale.setScalar(1.25);
  const lamp = torch(u); group.add(lamp);
  const shine = glow(u, { color: 0xffe9a0, w: 0.12 }); group.add(shine);
  const arm = boyArm(u); group.add(arm.sleeve, arm.hand); arm.hand.scale.setScalar(1.25);
  const sh = shadow(u, { w: 0.3, d: 0.18 }); group.add(sh);
  const fades = [fader(mattress), fader(kake), fader(book)];
  const Y = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), d = new THREE.Vector3();
  const local = (p) => p.sub(mum.group.position).applyAxisAngle(Y, -mum.group.rotation.y);
  const reachTo = (side, x, y, z, k) => mum.arm(side, local(v3.copy(L(x, y, z))), k);
  const mix = (a, b, k) => a.map((n, i) => lerp(n, b[i], k));
  const path = (v, keys) => {                                     // [time, [x, y, z]] keys, eased between
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    return mix(a, b, EASE.smooth(between(v, t0, t1)));
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [0.25, 0.55], fl: [0.95, 0.4, 'in'], fr: [1.4, 0.4, 'in'], up: [1.9, 0.8], qu: [2.75, 0.75],
      shut: [5.0, 0.5], crack: [5.75, 0.3], uncrack: [6.92, 0.22], pull: [7.3, 0.35, 'out'], close: [9.35, 0.55] });
    const reset = v > 9.6;                                        // behind the shut door everything goes back
    const open = Math.max(T.open - T.shut, 0) + 0.3 * (T.crack - T.uncrack) + T.pull - T.close;
    left.position.x = L(X0 + open * (DW - 0.015), 0, 0).x;
    const fz = 0.2, fy = floorY(fz) + 0.03;
    // mattress: flat on the floor, folded in three, up onto the shelf
    const fl = reset ? 0 : T.fl, fr = reset ? 0 : T.fr, up = reset ? 0 : T.up;
    lh.rotation.z = -Math.PI * fl; rh.rotation.z = Math.PI * fr;
    lh.position.y = 0.05 * u * fl; rh.position.y = 0.1 * u * fr;
    const shove = inOut(v, 3.75, 0.3, 4.05, 0.3) + inOut(v, 4.4, 0.3, 4.7, 0.3);
    const mp = [lerp(0.62, 0.44, up), lerp(fy, SHELF + 0.03, up) + 0.14 * u * 0 + Math.sin(Math.PI * up) * 0.14, lerp(fz, -0.2, up) - 0.025 * shove * up];
    mattress.position.copy(L(...mp));
    // quilt: from the floor at the right onto the mattress
    const qu = reset ? 0 : T.qu;
    const qp = [lerp(1.22, 0.45, qu), lerp(floorY(0.14) + 0.045, SHELF + 0.195, qu) + Math.sin(Math.PI * qu) * 0.07, lerp(0.14, -0.21, qu) - 0.03 * shove];
    kake.position.copy(L(...qp)); kake.scale.set(1 + 0.3 * qu, 1.15 - 0.15 * shove * qu, 1);
    const fadeIn = reset ? between(v, 9.6, 9.95) : 1;
    fades[0](fadeIn); fades[1](fadeIn);
    mattress.visible = kake.visible = !(v > 9.55 && v < 9.68);

    // the little hand through the crack
    const comicAt = [0.42, floorY(0.08) + 0.012, 0.08], inside = [0.21, 0.2, -0.2], gapAt = [0.27, 0.2, 0.0];
    const out = inOut(v, 6.0, 0.35, 6.45, 0.4);
    const hp = path(v, [[6.0, inside], [6.2, gapAt], [6.42, [comicAt[0] - 0.05, comicAt[1] + 0.045, 0.08]], [6.5, [comicAt[0] - 0.05, comicAt[1] + 0.045, 0.08]], [6.76, gapAt], [6.95, inside]]);
    const shown = v > 6.0 && v < 6.95;
    arm.sleeve.visible = arm.hand.visible = shown;
    arm.hand.position.copy(L(...hp));
    const sFrom = L(0.21, 0.24, -0.16); d.copy(arm.hand.position).sub(sFrom);
    arm.sleeve.position.copy(sFrom); arm.sleeve.scale.set(1.3, Math.max(0.01, d.length() / u - 0.02), 1.3); arm.sleeve.quaternion.setFromUnitVectors(Y, d.normalize());
    const taken = between(v, 6.46, 6.95);
    book.visible = v < 6.95 || v > 9.68;
    book.position.copy(L(...(v < 6.46 ? comicAt : v < 7.2 ? [hp[0] + 0.05 * (1 - taken), hp[1] - 0.02, hp[2]] : mix([inside[0], inside[1] - 0.02, inside[2]], comicAt, between(v, 7.2, 9.2))))); book.rotation.set(0.25, 0.3, 0);
    fades[2](fadeIn);

    // the son and the cat: on the bedding, only seen once she pulls the door open
    const there = v > 7.25 && v < 9.95;
    lie.visible = puss.visible = lamp.visible = shine.visible = there;
    boy.reset(); boy.idle(t, LOOP); boy.face('smile', 1); boy.look(0, 0, 0.75); boy.blink(bump(v, 8.5, 0.2));
    boy.legs(v * 1.2, 0.25 * inOut(v, 7.9, 0.3, 8.6, 0.3));
    boy.arm('R', [-0.06 * u, 0.33 * u, 0.22 * u], 1); boy.arm('L', [0.1 * u, 0.42 * u, 0.16 * u], 1);
    lie.position.copy(L(0.2, SHELF + 0.315, -0.2));
    lamp.position.copy(L(0.58, SHELF + 0.26, -0.09)); lamp.rotation.z = 0.5;
    shine.position.copy(L(0.64, SHELF + 0.34, -0.115)); shine.set(there ? 0.45 : 0, 0);

    // the mother
    const mx = path(v, [[0, [0.86, 0, 0]], [0.7, [0.98, 0, 0]], [1.0, [0.66, 0, 0]], [1.75, [0.7, 0, 0]], [2.6, [0.8, 0, 0]], [2.9, [0.98, 0, 0]], [3.55, [0.8, 0, 0]],
      [4.95, [0.82, 0, 0]], [5.5, [0.78, 0, 0]], [6.0, [0.92, 0, 0]], [7.0, [0.92, 0, 0]], [7.3, [0.8, 0, 0]], [7.8, [0.96, 0, 0]], [9.3, [0.96, 0, 0]], [9.55, [0.8, 0, 0]], [10, [0.86, 0, 0]]])[0];
    const mz = 0.06;
    mum.reset(); mum.idle(t, LOOP);
    mum.group.position.copy(L(mx, floorY(mz), mz));
    const away = inOut(v, 5.6, 0.4, 6.95, 0.25);
    mum.group.rotation.y = lerp(-1.05, 0.35, away) + 0.55 * inOut(v, 7.7, 0.4, 9.1, 0.3);
    const walking = inOut(v, 0.72, 0.1, 0.95, 0.1) + inOut(v, 1.8, 0.2, 2.55, 0.2) + inOut(v, 2.65, 0.1, 3.5, 0.1) + inOut(v, 5.6, 0.1, 5.9, 0.1) + inOut(v, 7.65, 0.1, 7.75, 0.1);
    mum.legs(mx / 0.36, Math.min(1, walking));
    const bend = inOut(v, 0.8, 0.25, 1.75, 0.35) + 0.6 * inOut(v, 2.7, 0.2, 2.95, 0.3);
    mum.lean(0.75 * bend + 0.1 * inOut(v, 2.0, 0.4, 5.0, 0.3) + 0.42 * shove, 0.0);
    mum.face(v > 7.6 && v < 9.4 ? 'neutral' : 'smile', 1); mum.blink(bump(v, 4.2, 0.18) + bump(v, 8.2, 0.2)); 
    mum.look(0.55 * inOut(v, 7.75, 0.4, 9.1, 0.3) * 0, -0.3 * bend - 0.15 * inOut(v, 5.9, 0.4, 6.9, 0.2) * 0 + 0.05);
    const pullX = X0 + open * (DW - 0.015) + DW - 0.06;
    const door1 = inOut(v, 0.0, 0.25, 0.75, 0.2) + inOut(v, 4.85, 0.2, 5.5, 0.2) + inOut(v, 7.05, 0.2, 7.65, 0.2) + inOut(v, 9.15, 0.2, 9.9, 0.1);
    if (door1 > 0) reachTo('R', pullX, 0.52, -0.04, Math.min(1, door1));
    const fold = inOut(v, 0.8, 0.2, 1.75, 0.15);
    if (fold > 0) {
      const tip = (sgn, k) => [mp[0] + sgn * (0.12 + 0.2 * Math.cos(Math.PI * k)), fy + 0.2 * Math.sin(Math.PI * k) + 0.06, fz];
      const p = v < 1.38 ? tip(-1, T.fl) : tip(1, T.fr);
      reachTo('R', p[0], p[1], p[2] - 0.05, fold); reachTo('L', p[0], p[1], p[2] + 0.07, fold);
    }
    const carry = inOut(v, 1.75, 0.2, 2.55, 0.2), carryQ = inOut(v, 2.7, 0.2, 3.4, 0.2), press = inOut(v, 3.45, 0.25, 4.75, 0.25);
    if (carry > 0) { reachTo('R', mp[0] + 0.13, mp[1] + 0.02, mp[2] - 0.08, carry); reachTo('L', mp[0] + 0.13, mp[1] + 0.02, mp[2] + 0.1, carry); }
    if (carryQ > 0) { reachTo('R', qp[0] + 0.17, qp[1] - 0.02, qp[2] - 0.08, carryQ); reachTo('L', qp[0] + 0.17, qp[1] - 0.02, qp[2] + 0.1, carryQ); }
    if (press > 0) { reachTo('R', 0.64 - 0.06 * shove, SHELF + 0.2, -0.16, press); reachTo('L', 0.66 - 0.06 * shove, SHELF + 0.07, -0.07, press); }
    sh.position.copy(L(mx, floorY(mz) + 0.004, mz)); sh.set(0.5, 0);
  } };
}
export const SCENES = { 'q-futon-closet': make };
