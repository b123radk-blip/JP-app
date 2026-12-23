// うち one's home (w1191740): "I went home early." Rain and wind on a dark blue street: a man hurries along it, his
// briefcase over his head, to the one small house with light (0-2 s), up the step, the door opens on gold light (2-2.6),
// he steps in and the front of the house fades away (2.6-3.3). He hangs up the wet coat, steps into his slippers, the dog
// jumps round him, she turns from the stove (3.4-5.2), he sinks into his chair and breathes out (5.2-7). Held 6.3-9 with
// the rain outside. 9-10 the front comes back and he is out on the street again.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, toyDog } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { still, pillow } from './toy-people-kit.js';
import { glow, steam, fader } from './scene-kit.js';
import { HOUSE, street, shell, front, lantern, furniture, coat, pairOf, briefcase, rand } from './q-coming-home-parts.js';

const LOOP = 10, S = 0.66, DROPS = 110, PANE = 26, DRIPS = 4;

function make(ctx, spec, stage) {
  const u = stage.u, us = u * S, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  root.add(street(u), shell(u), furniture(u));
  const F = front(u); root.add(F.group);
  const lamp = lantern(u); lamp.position.copy(V(0.875, 0.45, 0.115)); F.group.add(lamp);
  const fadeFront = fader(F.group);
  const spill = glow(u, { color: 0xffbe58, w: 0.55, h: 0.75 }); spill.position.copy(V(0.685, 0.27, 0.13)); root.add(spill);
  const warm = glow(u, { color: 0xffa848, w: 0.95, h: 0.75 }); warm.position.copy(V(0.96, 0.36, -0.262)); root.add(warm);
  const smoke = [0, 1, 2, 3].map(() => { const g = glow(u, { color: 0x8894b4, w: 0.13, h: 0.11 }); root.add(g); return g; });
  const vapour = steam(u, { w: 0.09, h: 0.17, n: 3 }); vapour.position.copy(V(1.32, 0.32, -0.19)); root.add(vapour);

  const look = { age: 'adult', hair: 'sidepart', hairColor: 'black', glasses: true };
  const wet = toy(us, { ...look, outfit: 'suit', top: 0xa8875a, bottom: 0x2e3040, shoes: 0x241a16 });
  const home = toy(us, { ...look, outfit: 'sweater', top: 0x4f8a72, bottom: 0x2e3040, shoes: 0xd86048 });
  const collar = still(us, [[pillow(0.075, 0.07, 0.022, 0.4).rotateZ(0.5).translate(-0.06, 0, 0.035), 0x86683f], [pillow(0.075, 0.07, 0.022, 0.4).rotateZ(-0.5).translate(0.06, 0, 0.035), 0x86683f]], 'collar');
  collar.position.y = (AGES.adult.neck - AGES.adult.hip - 0.002) * us; wet.group.getObjectByName('torso').add(collar);
  const her = toy(us, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'dress', top: 0xb05a70, shoes: 0x7a4030 });
  const apron = still(us, [[pillow(0.12, 0.17, 0.02, 0.3), 0xf2ead8], [pillow(0.135, 0.02, 0.028, 0.4).translate(0, 0.085, -0.004), 0xd8c8a8]], 'apron');
  apron.position.set(0, 0.035 * us, 0.09 * us); her.group.getObjectByName('torso').add(apron);
  const dog = toyDog(u * 0.5);
  const bag = briefcase(u * 0.82);
  root.add(wet.group, home.group, her.group, dog.group, bag);
  const fadeWet = fader(wet.group), fadeBag = fader(bag);
  const hung = coat(u); root.add(hung);
  const slippers = pairOf(u, 0xd86048, 'slippers'), shoes = pairOf(u, 0x2a1c18, 'shoes'); root.add(slippers, shoes);
  slippers.position.copy(V(0.73, 0.016, -0.015)); shoes.position.copy(V(0.605, 0.016, 0.0)); shoes.rotation.y = 0.3;

  const rain = many([[G.cyl(0.0022 * u, 0.0022 * u, 0.045 * u, 0, 0, 0, 0, 0, 0, 5), 0x9cc4ee]], DROPS, 0.9); rain.userData.flies = true; rain.name = 'rain';
  const runs = many([[G.cyl(0.0022 * u, 0.0022 * u, 0.022 * u, 0, 0, 0, 0, 0, 0, 5), 0x9cc4ee]], PANE + DRIPS, 0.9); runs.userData.flies = true; runs.name = 'window-rain'; root.add(rain, runs);
  const inv = new THREE.Matrix4(), toToy = (t, x, y, z) => { t.group.updateMatrix(); inv.copy(t.group.matrix).invert(); return V(x, y, z).applyMatrix4(inv); };

  return { group, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v;
    const back = EASE.smooth(between(v, 9.0, 9.55)), again = between(v, 9.5, 9.95);
    const open = EASE.smooth(between(v, 2.55, 3.1)) * (1 - back);
    const swing = EASE.smooth(between(v, 1.95, 2.35)) * (1 - back);
    F.door.rotation.y = 1.75 * swing; fadeFront(1 - open);
    spill.set(0.95 * swing * (1 - between(v, 2.5, 3.0)), 0); warm.set(0.3 + 0.12 * open, 0);
    smoke.forEach((g, i) => { const f = (v / LOOP * 4 + i / 4) % 1; g.position.copy(V(1.22 + 0.1 * f * f, 0.98 + 0.17 * f, -0.05)); g.scale.setScalar(0.6 + 0.8 * f); g.set(0.7 * Math.sin(Math.PI * f), 0); });
    vapour.set(0.9 * open, v / LOOP * 5);

    // the man outside: along the street, up the step, through the door
    const out = v < 3.7 || v >= 9.5, ov = v >= 9.5 ? 0 : v;
    const run = between(ov, 0, 2.0), inside = EASE.smooth(between(ov, 2.35, 2.95));
    const wx = lerp(lerp(0.235, 0.685, run), 0.75, inside), wz = lerp(lerp(0.23, 0.17, between(ov, 1.5, 2)), -0.075, inside);
    wet.reset(); wet.group.position.copy(V(wx, 0.018 * bump(ov, 1.8, 0.9), wz));
    wet.group.rotation.y = lerp(lerp(1.05, 2.9, EASE.smooth(between(ov, 1.8, 2.25))), 3.5, between(ov, 2.95, 3.35));
    const going = Math.max(1 - between(ov, 1.8, 2.05), inOut(ov, 2.3, 0.15, 2.8, 0.15));
    wet.legs(ov * 2.3, going); wet.lean(0.2 * (1 - between(ov, 1.8, 2.2)));
    wet.face('neutral', 1); wet.look(0, -0.1); wet.blink(bump(ov, 0.9, 0.18));
    const cover = 1 - EASE.smooth(between(ov, 2.15, 2.6));
    const hold = 1 - EASE.smooth(between(ov, 2.55, 2.95));
    for (const [side, k] of [['L', 1], ['R', -1]]) wet.arm(side, [k * lerp(0.11, 0.165, cover) * us, lerp(0.46, 0.83, cover) * us, lerp(0.17, 0.05, cover) * us], hold);
    const reachUp = inOut(ov, 3.0, 0.35, 3.75, 0.2);
    if (reachUp > 0) wet.arm('L', toToy(wet, 0.66, 0.43, -0.2), reachUp);
    fadeWet(v >= 9.5 ? again : 1 - between(v, 3.66, 3.7)); wet.group.visible = out && wet.group.visible;
    wet.group.updateMatrix();
    const onHead = V(0, 0, 0).set(0, 0.93 * us, 0.05 * us).applyMatrix4(wet.group.matrix);
    bag.position.lerpVectors(V(0.56, 0.045, -0.14), onHead, cover); bag.rotation.set(0.6 * cover, wet.group.rotation.y * cover, -0.1 * cover + 0.03 * Math.sin(v * 13) * cover);
    fadeBag(v >= 9.5 ? again : 1 - back);

    // at home: slippers on, to the chair, sinking into it
    const here = v >= 3.69 && v < 9.5;
    const walk = EASE.smooth(between(v, 4.55, 5.35)), down = EASE.smooth(between(v, 5.4, 6.1));
    home.reset(); home.idle(t, LOOP);
    home.group.position.copy(V(lerp(0.75, 0.84, walk), 0, lerp(-0.075, -0.065, walk) + 0.07 * Math.sin(Math.PI * walk)));
    home.group.rotation.y = lerp(lerp(lerp(-2.78, 0.25, EASE.smooth(between(v, 4.1, 4.45))), 1.35, between(v, 4.45, 4.65)), 0.3, EASE.smooth(between(v, 5.05, 5.55)));
    home.legs(v * 1.9, inOut(v, 4.55, 0.2, 5.15, 0.2)); home.sit(down, AGES.adult.seat * us);
    const sigh = EASE.smooth(between(v, 6.35, 7.2));
    home.lean(0.12 * bump(v, 5.45, 0.7) - 0.14 * sigh + 0.09 * bump(v, 6.25, 0.6), 0); home.hop(-0.012 * us * sigh);
    home.face(v > 3.7 ? 'smile' : 'neutral', 1); home.blink(inOut(v, 6.45, 0.25, 7.3, 0.3) + bump(v, 4.0, 0.18) + bump(v, 8.4, 0.2));
    const toStove = inOut(v, 7.6, 0.5, 8.9, 0.4);
    home.look(0.5 * inOut(v, 3.9, 0.3, 4.8, 0.3) + 0.35 * toStove, -0.2 * inOut(v, 3.6, 0.25, 4.2, 0.3) + 0.16 * sigh * (1 - between(v, 7.3, 7.8)), 0.1 * sigh);
    home.group.visible = here;
    // the coat goes from his hand onto the hook
    const onHook = EASE.smooth(between(v, 3.75, 4.12)), reach = 1 - EASE.smooth(between(v, 4.1, 4.45));
    if (here && reach > 0) home.arm('L', toToy(home, lerp(0.62, 0.64, onHook), lerp(0.3, 0.46, onHook), -0.17), reach);
    home.group.updateMatrix(); hung.position.copy(home.handPos('L')).applyMatrix4(home.group.matrix).lerp(V(0.625, 0.465, -0.222), onHook);
    hung.scale.setScalar(lerp(0.85, 1, onHook));

    // she turns from the stove
    const turn = EASE.smooth(between(v, 3.7, 4.4)) * (1 - back);
    her.reset(); her.idle(t + 1.1, LOOP); her.group.position.copy(V(1.165, 0, -0.1)); her.group.rotation.y = lerp(2.2, -0.65, turn);
    her.face('smile', 1); her.blink(bump(v, 1.3, 0.2) + bump(v, 5.9, 0.2) + bump(v, 8.0, 0.2)); her.look(0, -0.3 * (1 - turn), 0.08 * turn);
    const stir = 1 - turn;
    her.arm('R', toToy(her, 1.27 + 0.02 * Math.cos(v * Math.PI * 1.6), 0.34, -0.17 + 0.02 * Math.sin(v * Math.PI * 1.6)), stir);

    // the dog: waits, jumps round him, settles by the chair
    const greet = EASE.smooth(between(v, 3.0, 3.6)), settle = EASE.smooth(between(v, 5.0, 5.9));
    const hop = inOut(v, 3.3, 0.2, 5.2, 0.3) * Math.abs(Math.sin((v - 3.3) * Math.PI * 1.9));
    dog.reset(); dog.idle(t, LOOP);
    const dx = lerp(lerp(0.9, 0.74, greet) + 0.05 * Math.sin(v * 3.3) * inOut(v, 3.4, 0.4, 4.8, 0.4), 0.7, settle);
    dog.group.position.copy(V(lerp(dx, 0.9, back), 0.008 + 0.075 * hop, lerp(lerp(lerp(0.0, 0.05, greet), 0.04, settle), 0.0, back)));
    dog.group.rotation.y = lerp(lerp(-1.25, 0.35, settle), -1.25, back);
    dog.wag(v * 2.6, inOut(v, 2.6, 0.4, 8.6, 0.4)); dog.sit(Math.max(settle, 1 - greet, back)); dog.face(v > 3.3 && v < 8.8 ? 'happy' : 'neutral', 1); dog.look(0.2 * settle * (1 - back), 0.25);

    hung.visible = v >= 3.69 && v < 9.5; shoes.visible = hung.visible; slippers.visible = !hung.visible;

    // rain: outside only, not through the open house; it runs down the back window
    for (let i = 0; i < DROPS; i++) {
      const f = (rand(i, 1) + v / LOOP * (10 + (i % 3) * 2)) % 1;
      const y = (1 - f) * 1.14, x = 0.15 + rand(i, 2) * 1.24 + 0.09 * (y - 0.57), z = -0.2 + rand(i, 3) * 0.55;
      const roof = HOUSE.top + 0.02 - Math.abs(x - 0.96) * 0.54, indoors = x > HOUSE.x0 - 0.03 && y < roof;
      rain.set(i, x * u, y * u, (indoors ? Math.max(z, 0.13) : z) * u, indoors ? (1 - open) * 0.9 : 1, -0.2);
    }
    rain.commit();
    for (let i = 0; i < PANE; i++) {
      const f = (rand(i, 4) + v / LOOP * (6 + (i % 4) * 3)) % 1;
      runs.set(i, (0.885 + rand(i, 5) * 0.23) * u, (0.505 - f * 0.215) * u, -0.268 * u, Math.min(1, 5 * f, 5 * (1 - f)), -0.06);
    }
    for (let i = 0; i < DRIPS; i++) {                             // the hung coat drips
      const f = (v * 1.4 + i / DRIPS) % 1, x = 0.575 + 0.033 * i;
      runs.set(PANE + i, x * u, (0.235 - 0.21 * f * f) * u, -0.2 * u, hung.visible && v > 4.1 ? 1 - 0.4 * f : 0, 0);
    }
    runs.commit();
  } };
}
export const SCENES = { 'q-coming-home': make };
