// 安心 peace of mind; relief (w1153890): an old fisherman lost in fog sees the lighthouse, and everything in him lets go.
// 10 s loop: 0-3.2 grey fog, heavy swell, dark rocks loom: he grips the wheel, collar up to his ears, looks left and
// right; 3.2-4.3 a soft glow far behind on the right, then its beam; 4.3-5.8 the fog thins, lighthouse and harbour
// stand there, the sea calms, his shoulders sink, a long breath, he pushes back his hat and smiles; 5.9-6.7 pats the
// boat; 6.8-8.9 pours tea; he stays easy in the warm light; 9.1-10 the fog rolls back.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places } from './helpers.js';
import { glow, mist, steam, beam, fader } from './scene-kit.js';
import { toy } from './toy-people.js';
import { makeBoat, makeHat, beard, collar, flask, cup, makeSea, wave, SEA, SLOPE, makeRocks, makeLighthouse, own } from './q-lighthouse-relief-parts.js';

const LOOP = 10, PI = Math.PI;
const clamp = (x) => Math.min(1, Math.max(0, x)), ramp = (v, a, d) => EASE.smooth(clamp((v - a) / d));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'foggy sea'; world.position.copy(L(0, 0, 0)); world.scale.setScalar(u); group.add(world);
  const sea = makeSea(), boat = makeBoat(), house = makeLighthouse(); house.group.position.set(-0.03, 0.06, 0); house.at.add(house.group.position); world.add(house.group, sea.mesh, boat.group);
  const man = toy(1, { age: 'elder', hair: 'short', hairColor: 'white', skin: 'light', outfit: 'sweater', top: 0xf2b818, bottom: 0x33404a, shoes: 0x22262a, mustache: 0xf4f4f0 });
  const skipper = new THREE.Group(); skipper.name = 'fisherman'; skipper.position.set(0.035, 0.05, 0.0); skipper.rotation.y = 0.12; skipper.scale.setScalar(1.08); boat.group.add(skipper); skipper.add(man.group);
  const hat = makeHat(); man.head.add(hat); man.head.add(beard(man.dims.headY));
  const neckline = collar(); man.group.add(neckline);
  const pot = flask(), mug = cup(); man.group.add(pot, mug);
  const rest = V(0.19, 0.335, 0.1), mugRest = V(0.14, 0.303, 0.11);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0035, 1, 8).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: 0xc8802c })); pour.name = 'tea stream'; pour.userData.flies = true; man.group.add(pour);
  const cupSteam = steam(1, { w: 0.07, h: 0.14, n: 2 }); man.group.add(cupSteam);
  const rocksL = makeRocks([[0.34, 0.36, -0.2, 0.1, 0.23, 2], [0.46, 0.3, -0.16, 0.08, 0.13, 5]], 'rocks to port'), rocksR = makeRocks([[1.19, 0.37, -0.1, 0.095, 0.23, 7], [1.31, 0.27, -0.03, 0.075, 0.12, 4]], 'rocks to starboard');
  world.add(rocksL, rocksR);
  const fadeL = fader(rocksL), fadeR = fader(rocksR), fadeHouse = fader(house.group);
  const fog = [[0.85, 0.42, -0.42, 1.5, 0.95, 1], [1.0, 0.6, -0.27, 1.2, 0.6, 3], [0.8, 0.2, 0.24, 1.3, 0.2, 4]].map(([x, y, z, w, h, seed]) => { const m = mist(1, { color: 0x7d9a8c, w, h, seed }); m.material.blending = THREE.NormalBlending; m.position.set(x, y, z); world.add(m); return m; });
  const bank = [[0.55, 0.45, -0.24, 0.7, 0.8], [1.12, 0.5, -0.23, 0.75, 0.9], [0.85, 0.3, -0.44, 1.3, 1.0]].map(([x, y, z, w, h]) => { const g = glow(1, { color: 0x87a094, w, h, power: 1.1 }); g.material.blending = THREE.NormalBlending; g.renderOrder = 1; g.position.set(x, y, z); world.add(g); return g; });
  const far = glow(1, { color: 0xffd27a, w: 0.55, power: 2.2 }), core = glow(1, { color: 0xfff0c4, w: 0.14 }); far.position.copy(house.at); core.position.copy(house.at); core.position.z += 0.05; far.position.z += 0.02; world.add(far, core);
  const warm = glow(1, { color: 0xffb648, w: 0.95, h: 0.8, power: 1.6 }); warm.position.set(0.68, 0.58, -0.09); world.add(warm);
  const lamp = glow(1, { color: 0xffb860, w: 0.24 }); boat.group.add(lamp); lamp.position.set(-0.29, 0.545, -0.04);
  const sheen = glow(1, { color: 0xff9c30, w: 0.6, h: 0.7, power: 1.4 }); sheen.position.set(0.7, 0.55, 0.3); world.add(sheen);
  const rays = [0].map((i) => { const b = beam(1, { len: 0.95, r0: 0.02, r1: 0.14, color: 0xffdc90 }); b.rotation.order = 'YZX'; b.position.copy(house.at); world.add(b); return b; });
  const breath = [0, 1].map(() => { const b = glow(1, { color: 0xe8f0ee, w: 0.14, h: 0.11, power: 1.1 }); b.material.blending = THREE.NormalBlending; b.renderOrder = 4; world.add(b); return b; });

  const hands = V(0, 0, 0), aim = V(0, 0, 0), tip = V(0, 0, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, loop = v / LOOP;
    const seen = ramp(v, 3.2, 1.0) * (1 - ramp(v, 9.3, 0.7)), clear = ramp(v, 4.1, 1.4) * (1 - ramp(v, 9.05, 0.9)), easy = ramp(v, 4.5, 1.1) * (1 - ramp(v, 9.2, 0.7)), tense = 1 - easy;
    // the sea and the boat on it
    const amp = lerp(0.042, 0.011, clear), x = 0.66, z = 0.05;
    sea.U.ph.value = loop; sea.U.amp.value = amp; sea.U.warm.value = clear;
    boat.group.position.set(x, SEA - SLOPE * z + wave(x, z, loop, amp) - 0.075, z);
    boat.group.rotation.set(Math.sin(loop * PI * 2 * 5) * amp * 1.2, 0, (wave(x + 0.2, z, loop, amp) - wave(x - 0.2, z, loop, amp)) * 1.5);
    boat.wheel.rotation.z = (Math.sin(v * PI * 1.6) * 0.3 + Math.sin(v * PI * 3.4) * 0.12) * (1 - ramp(v, 3.4, 1));
    // the man
    man.reset(); man.idle(t, LOOP);
    const lookL = inOut(v, 0.55, 0.3, 1.4, 0.35), lookR = inOut(v, 1.75, 0.3, 2.65, 0.35), found = inOut(v, 3.45, 0.5, 9.1, 0.6), sigh = inOut(v, 4.8, 0.4, 5.3, 0.6), tea = inOut(v, 6.75, 0.5, 8.6, 0.5);
    man.lean(0.24 * tense - 0.07 * sigh - 0.02 * easy, 0);
    man.look(-lookL * 0.85 + lookR * 0.85 + found * lerp(0.6, 0.38, ramp(v, 6.4, 0.6)) * (1 - tea * 0.6), -0.2 * tense + 0.14 * found + 0.14 * sigh - 0.28 * tea, 0.05 * easy);
    man.face(v < 3.7 || v > 9.55 ? 'worried' : v < 4.7 ? 'neutral' : 'smile', 1);
    man.blink(Math.max(inOut(v, 4.9, 0.25, 5.45, 0.25), bump(v, 1.55, 0.18), bump(v, 8.9, 0.2)));
    skipper.position.y = 0.055 - 0.045 * tense - 0.012 * sigh;
    // collar up to the ears when he is afraid
    neckline.position.set(0, man.dims.neck + lerp(-0.035, 0.04, tense), lerp(-0.005, 0.025, tense)); neckline.scale.setScalar(lerp(0.85, 1.08, tense));
    // hands: the wheel, then the hat, the rail, the flask and cup
    const grip = 1 - ramp(v, 4.6, 0.5) + ramp(v, 9.3, 0.5), push = inOut(v, 5.15, 0.4, 5.6, 0.45), pat = inOut(v, 5.95, 0.3, 6.6, 0.3), patting = Math.max(0, Math.sin((v - 6.2) * PI * 4)) * (v > 6.15 && v < 6.75 ? 1 : 0);
    const wr = boat.wheel.rotation.z;
    const at = (side, a, k) => { man.arm(side, [a.x, a.y, a.z], k); };
    // left hand (+x): wheel -> hat -> flask
    aim.set(0.063 * Math.cos(wr), 0.318 + 0.063 * Math.sin(wr), 0.158);
    const free = V(0.15, 0.3, 0.07);
    hands.copy(free).lerp(aim, clamp(grip));
    hands.lerp(tip.set(0.1, 0.69, 0.1), push);
    const potUp = ramp(v, 6.95, 0.55) * (1 - ramp(v, 8.3, 0.55)), holdPot = inOut(v, 6.7, 0.3, 8.85, 0.3);
    const potAt = rest.clone().lerp(V(0.075, 0.475, 0.19), potUp);
    hands.lerp(tip.copy(potAt).add(V(0.032, 0, -0.012)), holdPot);
    at('L', hands, 1);
    // right hand (-x): wheel -> rail -> cup
    aim.set(-0.063 * Math.cos(wr), 0.318 - 0.063 * Math.sin(wr), 0.158);
    hands.copy(free).setX(-0.14).lerp(aim, clamp(grip));
    hands.lerp(tip.set(-0.17, 0.3 + patting * 0.04, 0.1), pat);
    const holdCup = inOut(v, 6.6, 0.4, 9.0, 0.4), mugUp = ramp(v, 7.0, 0.45) * (1 - ramp(v, 8.5, 0.45));
    const sip = V(-0.035, 0.405, 0.2);
    hands.lerp(tip.copy(sip).add(V(-0.04, -0.006, -0.01)), holdCup * mugUp);
    hands.lerp(tip.copy(mugRest).add(V(-0.03, 0.01, 0)), holdCup * (1 - mugUp) * 0);
    at('R', hands, 1);
    mug.position.copy(mugRest).lerp(sip, mugUp);
    pot.position.copy(potAt); const tilt = ramp(v, 7.45, 0.35) * (1 - ramp(v, 8.1, 0.35)); pot.rotation.z = tilt * 1.35;
    // the stream from the spout into the cup
    tip.set(-Math.sin(pot.rotation.z) * 0.082, Math.cos(pot.rotation.z) * 0.082, 0).add(pot.position);
    pour.visible = tilt > 0.75; pour.position.copy(tip);
    aim.copy(mug.position).add(V(0, 0.02, 0)).sub(tip); const len = aim.length(); pour.scale.set(1, len, 1); pour.quaternion.setFromUnitVectors(V(0, -1, 0), aim.normalize());
    cupSteam.position.copy(mug.position).y += 0.028; cupSteam.set(ramp(v, 7.7, 0.5) * (1 - ramp(v, 9.0, 0.6)), (loop * 3) % 1);
    hat.position.set(0, man.dims.headY + 0.058 + push * 0.008, -0.004 - easy * 0.03 * ramp(v, 5.3, 0.4)); hat.rotation.x = -0.08 - 0.34 * ramp(v, 5.3, 0.45) * easy;
    // the long breath
    for (const [i, b] of breath.entries()) {
      const k = (v - 4.95 - i * 0.3) / 1.2; b.position.set(0.79 + k * 0.13 + i * 0.01, boat.group.position.y + 0.65 + k * (0.03 + i * 0.025), 0.23); b.scale.setScalar(0.45 + k * 1.3);
      b.set(k > 0 && k < 1 ? Math.min(1, k * 5) * (1 - k) * 1.2 : 0);
    }
    // rocks loom and vanish; fog thins; the lighthouse comes through
    fadeL(inOut(v, 0.4, 0.7, 1.9, 0.9) + ramp(v, 9.4, 0.6) * 0); fadeR(inOut(v, 1.6, 0.7, 3.1, 0.9));
    fadeHouse(clear);
    for (const [i, f] of fog.entries()) f.set(lerp([2.4, 1.8, 1.0][i], [1.1, 0.2, 0.25][i], clear), (loop + i * 0.27) % 1);
    for (const [i, g] of bank.entries()) g.set(lerp(1.15, i === 2 ? 0.4 : 0.1, clear) * (0.92 + 0.08 * Math.sin(loop * PI * 2 + i * 2)));
    // the light: a glow first, then the beam sweeping round over him
    const turn = ((v - 4.45) / 2.5) * PI * 2, hit = Math.pow(Math.max(0, Math.cos(turn)), 8);
    for (const [i, b] of rays.entries()) { b.rotation.set(0, 3.82 + turn + i * PI, -0.2); b.set(seen * (1 + hit)); }
    far.set(seen * (0.5 + 0.2 * hit + 0.2 * (1 - clear))); core.set(seen * 0.9);
    warm.set(clear * (0.55 + 0.25 * hit)); sheen.set(clear * (0.07 + 0.11 * hit)); lamp.set(0.8 + 0.08 * Math.sin(loop * PI * 2 * 13));
  } };
}
export const SCENES = { 'q-lighthouse-relief': make };
