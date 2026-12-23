// 辺 area, vicinity (w1512070): "is there a bank around here?" A model of a town quarter, leaning to us, pale in the
// early evening. In its middle, larger than life and in colour: a man with a map and a suitcase, a woman with a dog.
// He asks (0.3-1.8 s); she turns and draws a big loose circle with her arm (1.8-4.6) and a soft warm patch grows on the
// town round the two of them, windows lighting, the bank in it. He looks round it and nods (4.6-6.6). Held 4.6-7.9.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { glow } from './scene-kit.js';
import { town, paper, suitcase, BANK } from './q-around-here-parts.js';

const LOOP = 9, TILT = 0.82, MID = [0.8, 0.43, -0.05], S = 0.52;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const T = town(u); T.group.position.copy(V(...MID)); T.group.rotation.x = TILT; root.add(T.group);
  // a point of the model (board units, y out of the board) -> scene
  const on = (x, y, z) => V(MID[0] + x, MID[1] + y * Math.cos(TILT) - z * Math.sin(TILT), MID[2] + y * Math.sin(TILT) + z * Math.cos(TILT));

  const man = toy(u * S, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0xb8782a, bottom: 0x3c3a4a, glasses: true, tie: 0x2c5a6a });
  const woman = toy(u * S, { age: 'adult', hair: 'bob', hairColor: 'black', outfit: 'sweater', top: 0xc9364a, bottom: 0x2e3f66, skirt: true, skin: 'warm' });
  const dog = toyDog(u * S * 1.05); root.add(man.group, woman.group, dog.group);
  const map = paper(u * S * 1.25); man.group.add(map);
  const bag = suitcase(u * S * 1.1); root.add(bag);
  const shine = glow(u, { color: 0xffd080, w: 0.26, h: 0.2 }); shine.position.copy(on(BANK[0], 0.11, BANK[1] + 0.05)); root.add(shine);

  return { group, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v;
    const sweep = EASE.smooth(between(v, 1.9, 4.6)), fade = 1 - EASE.smooth(between(v, 7.9, 8.8));
    const k = EASE.smooth(between(v, 2.0, 2.6)) * fade;
    T.uni.uR.value = lerp(0.55, 1.1, EASE.smooth(between(v, 2.0, 4.6))) * lerp(0.8, 1, fade); T.uni.uA.value = sweep * 7.4; T.uni.uK.value = k;
    shine.set(0.55 * EASE.smooth(between(v, 3.4, 4.6)) * fade * (1 + 0.25 * bump(v, 5.1, 0.9)), 0);

    // the man asks, then looks round the lit place and nods
    man.reset(); man.idle(t, LOOP); man.group.position.copy(on(-0.09, 0.012, -0.005));
    const ask = inOut(v, 0.3, 0.4, 1.9, 0.5), round = inOut(v, 4.7, 0.4, 6.3, 0.4), pan = EASE.smooth(between(v, 4.9, 6.1));
    man.group.rotation.y = 0.55 - 0.3 * round;
    const toHer = 1 - round;
    const nod = bump(v, 6.45, 0.4) + bump(v, 6.9, 0.4), reading = 1 - inOut(v, 0.5, 0.4, 8.2, 0.5);
    man.look(toHer * 0.35 * (1 - reading) + round * lerp(-0.6, 0.6, pan), -0.3 * reading + 0.1 * ask - 0.25 * round - 0.3 * nod, 0.08 * ask);
    man.face(v > 4.6 && v < 8 ? 'smile' : v < 1.9 ? 'thinking' : 'neutral', 1); man.blink(bump(v, 1.4, 0.2) + bump(v, 3.3, 0.2) + bump(v, 7.3, 0.2));
    const up = 1 - 0.45 * round;
    man.arm('L', [0.085 * u * S, (0.36 + 0.06 * up + 0.02 * ask) * u * S, 0.19 * u * S], 1);
    man.arm('R', [-0.17 * u * S, (0.44 + 0.02 * Math.sin(v * 9)) * u * S, 0.17 * u * S], inOut(v, 0.7, 0.35, 1.7, 0.35));
    map.position.copy(man.handPos('L')); map.position.x -= 0.02 * u * S; map.position.y += 0.035 * u * S; map.position.z += 0.05 * u * S;
    map.rotation.set(-0.25, -0.2, 0.1);
    bag.position.copy(on(-0.215, 0.012, 0.045)); bag.rotation.y = 0.2;

    // the woman turns with her arm out: a big loose circle round the two of them
    woman.reset(); woman.idle(t + 0.9, LOOP); woman.group.position.copy(on(0.11, 0.012, 0.075));
    const draw = inOut(v, 1.45, 0.45, 4.65, 0.55);
    woman.group.rotation.y = lerp(-0.55, lerp(0.75, -0.75, sweep), draw);
    const a = lerp(1.55, -0.65, sweep), R = 0.36;                 // her left arm: out to the side, round the front, across
    woman.arm('L', [R * Math.sin(a) * u * S + 0.04 * u * S, (0.47 + 0.035 * Math.sin(sweep * Math.PI * 2)) * u * S, R * Math.cos(a) * u * S], draw);
    woman.look(lerp(-0.45, 0.6 - 0.9 * sweep, draw), -0.14 * draw, 0.05);
    woman.face('smile', 1); woman.blink(bump(v, 0.9, 0.2) + bump(v, 5.6, 0.2));
    if (v > 6.4) woman.look(-0.45, -0.25 * bump(v, 6.95, 0.4), 0.05);

    dog.reset(); dog.idle(t, LOOP); dog.group.position.copy(on(0.245, 0.038, 0.07)); dog.group.rotation.y = -0.35;
    dog.sit(1); dog.wag(v * 2, inOut(v, 2, 0.5, 7.5, 0.5)); dog.look(-0.4 * inOut(v, 2, 0.6, 4.4, 0.6), 0.2);
  } };
}
export const SCENES = { 'q-around-here': make };
