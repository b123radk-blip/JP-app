// 終わり (w1589590) [landscape]: the end of a little railway by the sea in late golden light, loop 10 s. The rails come from the
// right through grass and poppies and stop at a red and white buffer; behind it sand and open sea. 0-3.6 a one-carriage train
// rattles in, slower and slower; 3.6-4.0 it touches the buffer: clack. 4.3 its lamp goes out with a sigh of steam. 4.4 the old
// driver steps down, 4.6-6.0 walks past the end of the rails with a folding chair, 5.2 a gull settles on the buffer, 6.0 he
// sits and pours tea. Held to 9.2; then everything fades softly and the train is out on the line again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, steam, shadow, fader } from './scene-kit.js';
import { ground, TRACK, shore, sea, rails, buffer, train, plants, gull, chair, flask, cup } from './q-end-of-the-line-parts.js';

const LOOP = 10, K = 0.58;                                            // K: the driver's size (a small train, a small man)

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const S = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const water = sea(u); root.add(water.mesh, shore(u));
  const put = (m, x, y, z) => { m.position.copy(S(x, y, z)); root.add(m); return m; };
  const evening = put(glow(u, { color: 0xff9a2a, w: 1.5, h: 0.5, power: 1.1 }), 0.95, 0.52, -0.47);
  const sun = put(glow(u, { color: 0xffb050, w: 0.56, power: 1.6 }), 0.55, 0.6, -0.45);
  put(new THREE.Mesh(new THREE.CircleGeometry(0.066 * u, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a })), 0.55, 0.615, -0.44).name = 'sun';
  // the track: its own frame, x along the rails toward the buffer
  const A = new THREE.Vector3(TRACK.a[0], ground(...TRACK.a), TRACK.a[1]), B = new THREE.Vector3(TRACK.b[0], ground(...TRACK.b), TRACK.b[1]);
  const X = B.clone().sub(A), LEN = X.length(); X.normalize();
  const Z = X.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), Y = Z.clone().cross(X);
  const track = new THREE.Group(); track.name = 'track'; track.position.copy(A).multiplyScalar(u); track.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); root.add(track);
  track.add(rails(u, LEN + 0.02));
  const stop = buffer(u); stop.group.position.set(LEN * u, 0, 0); stop.group.rotation.y = -1.08; stop.group.scale.setScalar(1.28); track.add(stop.group);
  const car = train(u); track.add(car.group); const fadeCar = fader(car.group);
  const lampGlow = glow(u, { color: 0xfff0b0, w: 0.2 }); lampGlow.position.set((car.front + 0.03) * u, 0.17 * u, 0); car.group.add(lampGlow);
  const sigh = steam(u, { w: 0.14, h: 0.2, n: 2 }); root.add(sigh);
  const green = plants(u); root.add(green.grass, green.poppy);
  const bird = gull(u); root.add(bird.group); const fadeBird = fader(bird.group);

  const man = toy(u, { age: 'elder', hair: 'short', hairColor: 'white', outfit: 'uniform', top: 0x27426e, bottom: 0x22304c, cap: 0x27426e, mustache: 0xf0ede8 });
  man.group.scale.setScalar(K); root.add(man.group); const fadeMan = fader(man.group);
  const seat = chair(u); seat.scale.setScalar(K); root.add(seat); const fadeSeat = fader(seat);
  const pot = flask(u), mug = cup(u); man.group.add(pot, mug);
  const tea = steam(u, { w: 0.09, h: 0.14, n: 1 }); man.group.add(tea);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.01 * u, 0.008 * u, 1, 10).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: 0xf0b050 })); pour.name = 'tea-stream'; man.group.add(pour);
  const shade = shadow(u, { w: 0.2, d: 0.12 }); root.add(shade);

  const CHAIR = [0.33, 0.275], DOOR = [0.89, 0.33], touch = LEN - 0.143 - car.front;

  return { group, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v, ph = t * Math.PI * 2 / 2.5;
    const T = timeline(v, { walk: [4.75, 1.25], put: [6.0, 0.35], sit: [6.3, 0.55], out: [9.25, 0.6] });
    const here = 1 - T.out;
    // ---- the train
    const run = between(v, 0, 3.55), x0 = touch - 0.56, gap = 0.016;
    const clack = between(v, 3.62, 3.82), x = lerp(x0, touch - gap, 1 - (1 - run) ** 2.2) + gap * clack;
    const speed = v < 3.55 ? (1 - run) : 0;
    const jolt = wobble(v, 3.82, 0.5, 5);
    car.group.position.set((x - 0.004 * jolt) * u, (0.0045 * Math.abs(Math.sin(x * 120)) * Math.min(1, speed * 3)) * u, 0);
    car.group.rotation.x = 0.012 * Math.sin(x * 60) * speed;
    stop.heads.position.x = 0.01 * bump(v, 3.78, 0.35) * u;
    fadeCar(between(v, 0, 0.5) * here);
    const lit = 1 - between(v, 4.25, 4.55);
    car.lamp.material.color.setRGB(lerp(0.12, 1, lit), lerp(0.1, 0.95, lit), lerp(0.08, 0.6, lit));
    lampGlow.set(lit * between(v, 0, 0.5), 0);
    sigh.position.copy(S(1.12, ground(1.0, 0.1) + 0.37, 0.09)); sigh.set(bump(v, 4.1, 1.5) * 0.9, t / LOOP);
    water.U.uT.value = ph; green.sway(ph); sun.set(0.85, 0); evening.set(0.85, 0);
    // ---- the gull
    const fly = 1 - between(v, 5.1, 6.1), e = fly * fly, top = B.clone().addScaledVector(Y, 0.322);
    bird.group.position.copy(S(top.x + 0.3 * e, top.y + 0.26 * e + 0.002, top.z - 0.02));
    bird.group.rotation.y = Math.PI + 0.4 + 0.3 * inOut(v, 7.6, 0.3, 8.4, 0.3);
    const fold = between(v, 5.95, 6.3), flap = Math.sin(v * 14) * 0.75 * (1 - between(v, 5.7, 6.15));
    bird.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.x = -s * flap; w.rotation.y = -s * 1.25 * fold; w.position.z = s * lerp(0.026, 0.03, fold) * u; });
    fadeBird(between(v, 5.1, 5.4) * here);
    // ---- the driver
    man.reset(); man.idle(t, LOOP);
    const w = T.walk, px = lerp(DOOR[0], CHAIR[0], w), pz = lerp(DOOR[1], CHAIR[1], w) + 0.06 * Math.sin(Math.PI * w);
    const gy = ground(px, pz), stepDown = 1 - between(v, 4.45, 4.75);
    man.group.position.copy(S(px, gy + 0.06 * stepDown - 0.004, pz));
    man.group.rotation.y = v < 4.75 ? lerp(0, -1.4, between(v, 4.45, 4.75)) : lerp(-1.4, -0.55, between(v, 5.9, 6.35));
    man.legs(w * 2.6, bump(v, 4.75, 1.25) > 0.05 ? Math.min(1, bump(v, 4.75, 1.25) * 3) : 0);
    man.sit(T.sit, 0.235 * u);
    man.face('smile', 1); man.blink(bump(v, 5.5, 0.2) + bump(v, 8.3, 0.2));
    man.look(0.9 * inOut(v, 5.0, 0.25, 5.45, 0.25) - 0.6 * inOut(v, 5.5, 0.25, 5.9, 0.25) - 0.5 * inOut(v, 8.0, 0.5, 9.0, 0.4), -0.3 * inOut(v, 6.9, 0.4, 7.8, 0.4));
    fadeMan(between(v, 4.35, 4.65) * here);
    // the chair: carried folded, stood down, opened
    const open = between(v, 6.05, 6.35), carried = 1 - between(v, 5.95, 6.15);
    seat.position.copy(S(lerp(CHAIR[0], px - 0.07, carried), lerp(ground(...CHAIR) - 0.006, gy + 0.05, carried), lerp(CHAIR[1], pz + 0.04, carried)));
    seat.rotation.y = lerp(-0.55, man.group.rotation.y, carried); seat.scale.set(K, K, K * lerp(0.2, 1, open));
    fadeSeat(between(v, 4.45, 4.75) * here);
    if (v < 6.0) man.arm('R', [-0.14 * u, 0.28 * u, 0.1 * u], 1);
    shade.position.copy(S(CHAIR[0], ground(...CHAIR) + 0.004, CHAIR[1])); shade.set(open * here, 0);
    // tea
    const have = between(v, 6.7, 7.0), pouring = inOut(v, 7.15, 0.35, 8.0, 0.35);
    pot.visible = mug.visible = have * here > 0.5;
    const R = [-0.11 * u, lerp(0.3, 0.45, pouring) * u, 0.22 * u], Lh = [0.1 * u, 0.3 * u, 0.24 * u];
    if (have > 0) { man.arm('R', R, have); man.arm('L', Lh, have); }
    const hr = man.handPos('R'), hl = man.handPos('L'), tip = 1.35 * pouring;
    pot.position.set(hr.x - 0.02 * u + 0.05 * u * pouring, hr.y - 0.07 * u + 0.03 * u * pouring, hr.z + 0.04 * u); pot.rotation.z = -tip;
    mug.position.set(hl.x, hl.y - 0.02 * u, hl.z + 0.045 * u);
    const lip = new THREE.Vector3(0, 0.167 * u, 0).applyEuler(pot.rotation).add(pot.position);
    const flow = between(pouring, 0.85, 1);
    pour.visible = flow > 0.05 && pot.visible; pour.position.copy(lip); pour.scale.set(flow, Math.max(0.01 * u, lip.y - mug.position.y - 0.04 * u), flow);
    pour.rotation.z = Math.atan2(mug.position.x - lip.x, lip.y - mug.position.y);
    tea.position.set(mug.position.x, mug.position.y + 0.06 * u, mug.position.z); tea.set(between(v, 7.6, 8.1) * here, t / 2.5);
  } };
}
export const SCENES = { 'q-end-of-the-line': make };
