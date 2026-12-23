// まずい bad-tasting (w1495000): a dog's corner on a checked kitchen floor. A clean plate left, a grey-green heap right,
// a fly over it. The dog trots in (0.2-1.3), licks the last crumb off the left plate (1.3-2.1), sniffs across (2.1-3),
// takes one careful lick (3-3.7), freezes; a shudder runs nose to tail, ears flat (3.9-4.9), tongue out, a look at us;
// it turns its back and scrapes (5.3-6.3), noses a napkin over the plate (6.3-7.2), sits with its back to it. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toyDog } from './toy-people.js';
import { steam, shadow, glow, fader } from './scene-kit.js';
import { kitchen, plates, stew, napkin, fly, tongue, flatEars } from './q-awful-dish-parts.js';

const LOOP = 10, CLEAN = [0.4, 0.13], FOUL = [1.08, 0.11], SIZE = 1.4;
// where the dog is: [second, x, z, heading]
const TRACK = [[0, 0.38, -0.32, 0.7], [0.3, 0.38, -0.32, 0.7], [1.3, 0.56, -0.12, -0.55], [2.15, 0.56, -0.12, -0.55], [2.95, 0.91, -0.135, 0.6],
  [5.3, 0.91, -0.135, 0.6], [5.85, 0.66, 0.05, -1.35], [6.25, 0.66, 0.05, -1.35], [6.5, 0.35, 0.09, 1.5], [7.15, 0.61, 0.1, 1.55], [7.6, 0.68, 0.02, -0.75], [LOOP, 0.68, 0.02, -0.75]];
function where(v) {
  let i = 0; while (i < TRACK.length - 2 && v >= TRACK[i + 1][0]) i++;
  const a = TRACK[i], b = TRACK[i + 1], k = between(v, a[0], b[0]), s = EASE.smooth(k);
  const moving = Math.hypot(b[1] - a[1], b[2] - a[2]) + 0.15 * Math.abs(b[3] - a[3]) > 0.01;
  return { x: lerp(a[1], b[1], s), z: lerp(a[2], b[2], s), h: lerp(a[3], b[3], s), walk: moving ? Math.min(1, 3 * Math.sin(Math.PI * k)) : 0 };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(0, 0.11, 0)); world.rotation.x = 0.29; group.add(world);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  world.add(kitchen(u), plates(u, [CLEAN, FOUL]));
  const food = stew(u); food.group.position.copy(P(FOUL[0], 0.012, FOUL[1])); world.add(food.group);
  const cloth = napkin(u, FOUL); world.add(cloth.mesh);
  const crumb = many([[G.sphere(0.02 * u, 0, 0, 0, 1.2, 0.7, 1), 0xc8913c]], 1, 0.5); world.add(crumb);
  const shine = glow(u, { color: 0xffffff, w: 0.2, h: 0.09 }); shine.rotation.x = -0.6; world.add(shine);

  const dog = toyDog(u); dog.group.scale.setScalar(SIZE); world.add(dog.group);
  const lick = tongue(u); dog.head.add(lick);
  const ears = flatEars(u, dog.head), dogFade = fader(dog.group);
  const under = shadow(u, { w: 0.34, d: 0.3 }); world.add(under);

  const bug = fly(u); bug.group.scale.setScalar(1.25); world.add(bug.group);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.03 * u, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xc4d48a, roughness: 0.08, transparent: true, opacity: 0.7, clearcoat: 1, emissive: 0x66703a }));
  bubble.name = 'bubble'; bubble.userData.flies = true; world.add(bubble);
  const reek = [[-0.07, 1], [0.08, 0]].map(([dx]) => { const s = steam(u, { w: 0.19, h: 0.34, n: 2, color: 0xc4e058 }); s.position.copy(P(FOUL[0] + dx, 0.08, FOUL[1] + 0.02)); world.add(s); return s; });
  const dust = many([[G.sphere(0.022 * u), 0xd8ccb0]], 12, 0.5); dust.userData.flies = true; world.add(dust);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const here = between(v, 0, 0.45) * (1 - between(v, 9.65, 9.98)), reset = between(v, 9.65, 10);
    // the dog
    const at = where(v), W = at.walk;
    const down1 = inOut(v, 1.15, 0.3, 1.85, 0.25), sniff = inOut(v, 2.15, 0.35, 2.85, 0.25), down2 = inOut(v, 2.95, 0.55, 4.0, 0.3), push = inOut(v, 6.4, 0.25, 7.1, 0.25);
    const d = Math.max(down1, sniff * 0.6, down2 * (1 - 0.12 * between(v, 3.75, 3.9)), push * 0.95);
    const sit = EASE.smooth(between(v, 7.5, 7.95)), gag = inOut(v, 4.55, 0.3, 9.7, 0.3), ashamed = between(v, 4.6, 5.0);
    dog.reset(); dog.idle(t, LOOP);
    const scrape = inOut(v, 5.8, 0.15, 6.25, 0.12);
    dog.group.position.copy(P(at.x, 0, at.z));
    dog.group.rotation.set(0.05 * scrape * Math.sin(v * 22), at.h, wobble(v, 4.3, 0.75, 7) * 0.09);
    dog.walk(v * 2.7, Math.max(W, scrape)); dog.sit(sit);
    const happy = v < 1.2 || (v > 1.9 && v < 2.15);
    dog.face(v > 3.75 && v < 4.55 ? 'surprised' : ashamed > 0 ? 'sad' : happy ? 'happy' : 'neutral', 1);
    dog.wag(v * 3.2 + 6 * between(v, 4.6, 5.15), 0.9 * (1 - between(v, 3.0, 3.6)) + bump(v, 4.6, 0.55));
    dog.blink(Math.max(bump(v, 3.3, 0.18), bump(v, 5.15, 0.2), bump(v, 8.8, 0.18)));
    dog.head.position.set(0, (0.07 - 0.085 * d) * u, (0.135 + 0.04 * d) * u);
    const us = inOut(v, 4.85, 0.35, 5.35, 0.25), after = between(v, 7.6, 8.05);
    const yaw = -0.6 * us + 0.62 * after + 0.1 * sniff * Math.sin(v * 9) + wobble(v, 4.0, 0.8, 5) * 0.22;
    dog.look(yaw, -1.0 * d + 0.08 * bump(v, 4.0, 0.5) + 0.06 * sniff * Math.sin(v * 17) + 0.05 * after, wobble(v, 3.95, 0.8, 5) * 0.18);
    if (sit > 0) dog.head.rotation.x += 0.62 * 0.55 * sit;
    ears.value = inOut(v, 3.95, 0.25, 9.7, 0.3);
    // the tongue: quick laps on the plates, then hanging out in disgust
    const lap = Math.max(down1 * Math.abs(Math.sin((v - 1.45) * 9)) * between(v, 1.4, 1.5) * (1 - between(v, 2.0, 2.1)), bump(v, 3.45, 0.45));
    const hang = gag * between(v, 4.55, 4.9);
    lick.visible = lap > 0.05 || hang > 0.05;
    lick.scale.set(1 + 0.25 * hang, 1, Math.max(0.05, lap, hang)); lick.rotation.x = lerp(0.55, 1.15, hang);
    dogFade(here);
    under.position.set(at.x * u, 0.004 * u, at.z * u); under.rotation.y = at.h + Math.PI / 2; under.set(here * 0.8, ph);

    // the clean plate and its last crumb
    crumb.set(0, (CLEAN[0] + 0.025) * u, 0.027 * u, (CLEAN[1] + 0.035) * u, v < 1.75 ? 1 : reset, 0); crumb.commit();
    shine.position.set((CLEAN[0] - 0.08 + 0.02 * Math.sin(2 * Math.PI * ph * 2)) * u, 0.055 * u, (CLEAN[1] + 0.02) * u);
    shine.set(0.35 + 0.65 * Math.max(bump(v, 0.3, 1), bump(v, 2.4, 1.2), bump(v, 8.0, 1.4)), ph);

    // the napkin goes over the heap, and is gone again in the soft reset
    const cover = EASE.smooth(between(v, 6.5, 7.15)) * (1 - reset);
    cloth.set(lerp(0.73, FOUL[0], cover), lerp(0.19, FOUL[1], cover));
    food.extra.scale.set(1, 1 - 0.55 * between(cover, 0.3, 0.9), 1);
    food.group.scale.y = 1 + 0.025 * Math.sin(2 * Math.PI * ph * 6) * (1 - cover);
    // bubbles swell on the heap and pop
    const b = [0.4, 1.9, 4.2, 5.4].reduce((n, s) => Math.max(n, v > s && v < s + 1 ? v - s : 0), 0);
    bubble.visible = b > 0 && cover < 0.1; bubble.position.set((FOUL[0] - 0.035) * u, (0.1 + 0.035 * b) * u, (FOUL[1] + 0.07) * u); bubble.scale.setScalar(b < 0.92 ? 0.25 + 0.85 * b : 1.2 * (1 + (b - 0.92) * 4));
    reek.forEach((s, i) => { s.position.y = lerp(0.085, 0.125, cover) * u; s.position.x = (FOUL[0] + (i ? 1 : -1) * lerp(0.05, 0.15, cover)) * u; s.set(1.7, (ph * 2 + i * 0.37) % 1); });
    // the fly circles, tilts and drops on its back
    const fall = EASE.in(between(v, 2.7, 3.35)), a = 2 * Math.PI * v / 1.25;
    const circle = P(FOUL[0] + 0.14 * Math.cos(a), 0.27 + 0.03 * Math.sin(2 * a), FOUL[1] + 0.1 * Math.sin(a));
    const landed = P(FOUL[0] + 0.14, 0.042, FOUL[1] + 0.24);
    bug.group.position.lerpVectors(circle, landed, fall).lerp(circle, between(v, 9.6, 10));
    const onBack = between(v, 2.6, 3.3) * (1 - between(v, 9.6, 10));
    bug.group.rotation.set(0.5 * onBack, lerp(-a, 0.4, onBack), Math.PI * onBack + wobble(v, 3.35, 0.7, 6) * 0.4);
    bug.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (onBack < 0.9 ? 0.35 + 0.35 * Math.sin(v * 40) : 0.1); });

    // hind legs throwing nothing at the plate
    for (let i = 0; i < 12; i++) {
      const k = between(v, 5.82 + i * 0.035, 6.27 + i * 0.035), s = k > 0 && k < 1 ? 1 - k * 0.6 : 0;
      dust.set(i, (0.76 + k * (0.14 + 0.2 * rand(i, 1))) * u, (0.02 + Math.sin(Math.PI * k) * (0.08 + 0.1 * rand(i, 2))) * u, (0.06 + (rand(i, 3) - 0.5) * 0.16) * u, s, 0);
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-awful-dish': make };
