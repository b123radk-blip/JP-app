// どの which (w1920240): four hats of equal size, in the same light, stand in a row on the counter. He opens his hand
// along the row: which one? Her finger wanders over the first, second, third, fourth, back to the second, stops; she lays
// the finger on her chin and tilts her head; he lifts his shoulders, smiling. No hat is touched. Loop 10 s: 0.3 he offers,
// 1.2..5 the finger, 5.2 chin, 5.9 shrug, hold to 9, 9..10 back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, pillow, ball, lathe } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { shop, counter, hat, woman, keeper, inLocal, forefinger, BRASS } from './q-hat-this-parts.js';

const LOOP = 10, XS = [0.52, 0.74, 0.96, 1.18], TOP = 0.31, LIFT = 0.075;
const HATS = [['bowler', 0x58c05c, 1.26, 1.2], ['beret', 0xf5821c, 1.24, 1.3], ['sun', 0xf6f1e2, 1.24, 1.35], ['top', 0x201c26, 1.24, 1.1]];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  group.add(shop(u, L, { panels: 4 }), counter(u, L, 0.3, 1.45, { z: 0.0, h: TOP }));
  // the display wall behind the row, and two hanging lamps
  const cloth = still(u, [[pillow(0.9, 0.32, 0.02, 0.12), 0xc89c5c], [pillow(0.93, 0.02, 0.03, 0.2).translate(0, 0.156, 0.006), 0x3a1c10], [pillow(0.93, 0.008, 0.034, 0.3).translate(0, 0.142, 0.008), BRASS]], 'display', { glow: 0.2 });
  cloth.position.copy(L(0.86, 0.45, -0.41)); group.add(cloth);
  for (const x of [0.65, 1.07]) {
    const l = still(u, [[pillow(0.008, 0.14, 0.008, 0.4).translate(0, 0.11, 0), BRASS], [lathe([[0.075, -0.012], [0.068, 0.016], [0.04, 0.042], [0.012, 0.052], [0.001, 0.054]]), 0x2e6a54], [lathe([[0.073, -0.014], [0.078, -0.006], [0.073, -0.002]]), BRASS], [ball(0.028, 0, -0.008, 0, 1, 0.7, 1), 0xfff0c8]], 'pendant', { glow: 0.55, roughness: 0.4 });
    l.material.side = THREE.DoubleSide; l.position.copy(L(x, 0.98, -0.32)); group.add(l);
    const g = glow(u, { color: 0xffb050, w: 0.36, power: 2.2 }); g.position.copy(L(x, 0.95, -0.3)); g.set(0.55); group.add(g);
  }
  XS.forEach((x, i) => {
    const [kind, c, s, tall] = HATS[i], h = hat(u, kind, c, { glowK: kind === 'sun' ? 0.24 : 0.34 });
    h.scale.set(s, s * tall, s); h.position.copy(L(x, TOP + LIFT, 0.0)); h.rotation.set(0.1, -0.15, 0); group.add(h);
    const stand = still(u, [[lathe([[0.001, 0], [0.052, 0], [0.054, 0.01], [0.014, 0.024], [0.011, LIFT - 0.012], [0.04, LIFT - 0.002], [0.04, LIFT + 0.006], [0.001, LIFT + 0.008]]), BRASS]], 'hat-stand', { glow: 0.22, roughness: 0.35 });
    stand.position.copy(L(x, TOP, 0.0)); group.add(stand);
  });

  const her = woman(u), him = keeper(u); group.add(her.group, him.group);
  const tip = forefinger(u, her, 'L');
  // where her finger is: [time, hat]
  const WAY = [[1.1, 0], [2.0, 0], [2.6, 1], [2.9, 1], [3.5, 2], [3.7, 2], [4.3, 3], [4.5, 3], [5.2, 1]];
  const at = (v) => { let x = XS[WAY[0][1]]; for (let i = 1; i < WAY.length; i++) x = lerp(x, XS[WAY[i][1]], EASE.smooth(between(v, WAY[i - 1][0], WAY[i][0]))); return x; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const raise = inOut(v, 0.9, 0.7, 9.1, 0.8), chin = inOut(v, 5.55, 0.7, 9.1, 0.8), offer = inOut(v, 0.15, 0.55, 1.7, 0.6), shrug = inOut(v, 6.2, 0.6, 8.6, 0.7);
    const back = EASE.smooth(between(v, 9.0, 9.95)), x = lerp(at(v), XS[0], back);
    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 2.4, LOOP);
    her.group.position.copy(L(x - 0.23, 0, -0.17)); her.group.rotation.y = lerp(0.3, 0.12, chin);
    him.group.position.copy(L(1.33, 0, -0.23)); him.group.rotation.y = -0.4;

    const step = bump(v, 2.0, 0.6) + bump(v, 2.9, 0.6) + bump(v, 3.7, 0.6) + bump(v, 4.5, 0.7) + bump(v, 9.0, 0.95);
    her.legs(v * 2.2, Math.min(1, step) * 0.5);
    her.face(chin > 0.5 ? 'thinking' : 'smile', chin > 0.5 ? (chin - 0.5) * 1.4 : 1 - 2 * chin); her.blink(bump(v, 0.6, 0.2) + bump(v, 6.0, 0.2) + bump(v, 8.0, 0.2));
    const eyes = raise * (1 - chin);
    her.look(0.18 * eyes + 0.45 * offer * (1 - raise) - 0.08 * chin + 0.14 * Math.sin((v - 6.6) * 2.2) * inOut(v, 6.6, 0.5, 8.4, 0.5), -0.3 * eyes - 0.2 * chin, 0.2 * chin);

    const over = L(x, 0.63, 0.05).lerp(L(x, 0.59, 0.05), 0.5 * bump(v, 5.2, 0.4)), hatTop = L(x + 0.01, 0.47, 0.03);
    const atHat = inLocal(her, over), atChin = V(0.04, 0.585, 0.16);
    const hand = atHat.lerp(atChin, chin);
    if (raise > 0) her.arm('L', hand, raise);
    const aim = chin < 0.5 ? inLocal(her, hatTop) : V(-0.015, 0.655, 0.12), swap = Math.min(1, Math.abs(chin - 0.5) * 5);   // shrinks away while it turns round
    tip((raise > 0.92 ? (raise - 0.92) / 0.08 : 0) * swap, aim);

    // him: an open hand swept along the row, later both palms out: who knows
    him.face('smile', 1); him.blink(bump(v, 3.1, 0.2) + bump(v, 7.4, 0.2));
    const sweep = EASE.smooth(between(v, 0.6, 1.6));
    him.look(-0.35 - 0.1 * shrug, -0.26 * (1 - shrug) - 0.02, 0.17 * shrug);
    him.lean(0.05 * offer, 0);
    if (offer > 0) him.arm('R', inLocal(him, L(lerp(0.85, 1.1, sweep), lerp(0.6, 0.57, sweep), lerp(-0.14, -0.04, sweep))), offer);
    if (shrug > 0) { him.arm('R', V(-0.25, 0.575, 0.1), shrug); him.arm('L', V(0.21, 0.575, 0.11), shrug); him.hop(0.012 * u * shrug); }
  } };
}
export const SCENES = { 'q-hat-which': make };
