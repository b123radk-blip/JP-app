// 思う (w1589350) "I think it's going to rain soon": a blazing beach promenade, one bench. An old woman in a raincoat and boots
// looks at one tiny cloud; a thought cloud swells above her with the same bench in pouring rain (0.8-1.8 s). She nods and opens
// her umbrella (2.2-3.0) and sits content in the sunshine while the young man looks at the sky and at her (held to 5.4). The
// tiny cloud drifts over, darkens and rains on the bench (5.8-8.6); she leans the umbrella over him. All runs back by 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { sea, promenade, railing, bench, sun, cloud, thought, puff, umbrella, iceCream, boots, lenses } from './q-i-think-rain-parts.js';

const LOOP = 10, SEAT = 0.14, HER = 0.6, HIM = 1.01, DROPS = 60;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const water = sea(u, 1.3, 0.34); water.position.copy(L(0.92, 0, -0.45)); group.add(water);
  const floor = promenade(u); floor.position.copy(L(0.84, 0, 0.1)); floor.children.forEach((c) => { c.position.z = 0.05 * u; }); floor.rotation.x = 0.13; group.add(floor);
  const rail = railing(u, 1.12); rail.position.copy(L(0.87, 0, -0.34)); group.add(rail);
  const seatW = bench(u, 0.8, SEAT); seatW.position.copy(L(0.82, 0, 0.0)); group.add(seatW);
  const sunny = sun(u); sunny.position.copy(L(1.37, 0.87, -0.42)); group.add(sunny);

  const her = toy(u, { age: 'elder', hair: 'bun', glasses: true, outfit: 'sweater', top: 0xf2c12e, bottom: 0xe0a818, shoes: 0x2f7d5a, skirt: true });
  her.group.add(boots(u, 0.058, 0.125, 0.05)); group.add(her.group);
  her.group.getObjectByName('torso').add(solidButtons(u));
  const him = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'chestnut', skin: 'warm', outfit: 'tee', top: 0x25b3a2, bottom: 0xe9e1cc, shoes: 0x8a5a34, shorts: true, glasses: 0x14141c });
  him.head.add(lenses(u, him.dims.headR / u, him.dims.headY / u)); group.add(him.group);

  const brolly = umbrella(u, 0.46, 0.27); her.group.add(brolly);
  const cone = iceCream(u); him.group.add(cone);
  const idea = thought(u); group.add(idea);
  const dots = [0.018, 0.028, 0.038].map((r, i) => { const d = puff(u, r, `puff-${i}`); group.add(d); return d; });
  const rainCloud = cloud(u, 'rain-cloud'); group.add(rainCloud);
  const rain = many([[G.capsule(0.0035 * u, 0.03 * u, 0, 0, 0), 0xd8efff]], DROPS, 0.9); rain.name = 'rain'; rain.userData.flies = true; group.add(rain);
  const splash = many([[G.torus(0.014 * u, 0.0028 * u, Math.PI, 0, 0, 0), 0xe4f4ff]], 16, 0.9); splash.name = 'splash'; splash.userData.flies = true; group.add(splash);

  const white = new THREE.Color(0xffffff), grey = new THREE.Color(0x56627a), tint = new THREE.Color();
  const hand = new THREE.Vector3(), tip = new THREE.Vector3(), axis = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { think: [0.7, 1.1], raise: [2.2, 0.7], open: [2.6, 0.6], drift: [5.0, 1.3], share: [6.2, 0.8], end: [8.7, 1.1] });
    const raise = T.raise - T.end, open = T.open - between(v, 8.7, 9.4), share = T.share - T.end;
    const drift = T.drift - between(v, 8.6, 9.9), wet = inOut(v, 6.0, 0.4, 8.4, 0.4);

    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 1.3, LOOP);
    her.group.position.copy(L(HER, 0, 0.0)); her.group.rotation.y = 0.06; her.sit(1, SEAT * u);
    him.group.position.copy(L(HIM, 0, 0.0)); him.group.rotation.y = -0.14; him.sit(1, SEAT * u);

    // she: up at the little cloud, a nod, then content
    const peek = inOut(v, 0.05, 0.4, 1.7, 0.4) + inOut(v, 4.8, 0.5, 5.9, 0.5);
    her.look(0.46 * peek, 0.34 * peek - 0.2 * (bump(v, 1.85, 0.3) + bump(v, 2.15, 0.3)), 0);
    her.face(v > 3.0 && v < 9 ? 'smile' : 'thinking', 1); her.blink(bump(v, 1.3, 0.2) + bump(v, 4.3, 0.2) + bump(v, 7.6, 0.2));
    // him: licks, looks at the sky, looks at her and smiles; looks up at the rain
    const skyward = inOut(v, 3.2, 0.4, 3.9, 0.4) + inOut(v, 6.0, 0.3, 6.6, 0.3), atHer = inOut(v, 4.0, 0.5, 5.6, 0.4) + inOut(v, 6.8, 0.4, 8.6, 0.5);
    const lick = inOut(v, 0.9, 0.4, 1.7, 0.4) + inOut(v, 9.2, 0.3, 9.6, 0.3);
    him.look(-0.62 * atHer + 0.2 * skyward, 0.4 * skyward - 0.18 * lick, -0.08 * atHer);
    him.face(atHer > 0.3 ? 'smile' : 'neutral', 1); him.blink(bump(v, 2.4, 0.2) + bump(v, 5.2, 0.2) + bump(v, 8.0, 0.2));
    him.arm('L', [lerp(0.11, 0.035, lick) * u, lerp(0.34, 0.41, lick) * u, lerp(0.19, 0.17, lick) * u], 1);
    cone.position.copy(him.handPos('L')); cone.position.z += 0.042 * u; cone.position.y += 0.008 * u; cone.rotation.z = 0.3 * lick;

    // the umbrella in her left hand: furled and low, then up and open, then leaned over toward him
    hand.set(lerp(lerp(0.15, 0.2, raise), 0.23, share) * u, lerp(0.26, 0.4, raise) * u, lerp(0.17, 0.13, raise) * u);
    her.arm('L', hand, 1); brolly.position.copy(her.handPos('L')); brolly.position.z += 0.022 * u;
    tip.set(lerp(lerp(0.2, 0.07, raise), 0.36, share) * u, lerp(0.7, 0.9, raise) * u + 0.05 * share * u, lerp(0.14, -0.01, raise) * u);
    axis.subVectors(tip, brolly.position).normalize(); brolly.quaternion.setFromUnitVectors(UP, axis); brolly.userData.set(open);

    // the thought: three puffs, then the cloud
    const th = v < 8.9 ? T.think : 1 - between(v, 8.9, 9.6);
    [[0.53, 0.73], [0.49, 0.79], [0.45, 0.85]].forEach(([x, y], i) => {
      const k = v < 8.9 ? between(v, 0.6 + i * 0.22, 0.9 + i * 0.22) : 1 - between(v, 9.2 + (2 - i) * 0.12, 9.5 + (2 - i) * 0.12);
      dots[i].position.copy(L(x, y, 0.13)); dots[i].scale.setScalar(Math.max(1e-4, k));
    });
    const grow = between(th, 0.45, 1);
    idea.position.copy(L(lerp(0.45, 0.35, grow), lerp(0.88, 1.0, grow) + 0.006 * Math.sin((2 * Math.PI * 3 * t) / LOOP), 0.1));
    idea.scale.setScalar(1.14 * Math.max(1e-4, grow * grow * (3 - 2 * grow))); idea.visible = grow > 0.01; idea.userData.rain((v / LOOP) % 1);

    // the real cloud: tiny and white far right, then big, dark and over the bench
    const cx = lerp(1.27, 0.93, drift), cy = lerp(0.99, 1.07, drift), big = lerp(0.27, 1.12, drift);
    rainCloud.position.copy(L(cx, cy, lerp(-0.2, 0.0, drift))); rainCloud.scale.setScalar(big);
    const dark = Math.max(0, drift - 0.3) / 0.7; rainCloud.userData.tint(tint.copy(white).lerp(grey, dark), lerp(0.5, 0.25, dark));

    // rain: it stops on the umbrella, on him, on the bench
    const uxc = HER + tip.x / u, rim = tip.y / u - 0.11, ph = v / LOOP;
    for (let i = 0; i < DROPS; i++) {
      const x = 0.7 + ((i * 0.7549) % 1) * 0.54, z = -0.08 + ((i * 0.5698) % 1) * 0.22, dx = (x - uxc) / 0.27;
      let end = Math.abs(x - HIM) < 0.13 ? 0.7 - 2.5 * (x - HIM) ** 2 : SEAT;
      if (Math.abs(dx) < 1) end = rim + 0.11 * Math.sqrt(1 - dx * dx) + 0.012;
      const f = (ph * 16 + i * 0.381) % 1, y = lerp(1.02, end, f), on = between(v, 6.0 + 0.3 * ((i * 0.31) % 1), 6.5) * (1 - between(v, 8.3, 8.6 + 0.2 * ((i * 0.53) % 1)));
      const p = L(x, y, z); rain.set(i, p.x, p.y, p.z, on, -0.04);
      if (i < 16) { const q = L(x, end + 0.004, z + 0.02); splash.set(i, q.x, q.y, q.z, on * (f > 0.82 || f < 0.12 ? wet : 0)); }
    }
    rain.commit(); splash.commit();
    water.userData.set(ph);
  } };
}
function solidButtons(u) {
  const g = new THREE.Group(); g.name = 'raincoat-trim';
  const m = new THREE.MeshStandardMaterial({ color: 0x5a3a14, roughness: 0.4 });
  for (const y of [0.07, 0.125, 0.18]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012 * u, 12, 8), m); b.name = 'toggle'; b.position.set(0, y * u, 0.078 * u); b.scale.z = 0.5; g.add(b); }
  return g;
}
export const SCENES = { 'q-i-think-rain': make };
