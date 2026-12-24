// 止む to stop (w1310640): a cobbled street, one big puddle. 0-1.5 rain pours (rings, spout, umbrellas hurry); 1.5-3.7 it
// thins; 3.7-4.6 the last three; 3.9-5.25 one drop swells on the chair's edge and falls; 5.25-7 its one ring widens; 5.5 an open
// palm comes out from under the awning and stays dry; 5.9-7 the puddle's sky tears open to blue and sun; 7-9.15 hold,
// mirror smooth; 9.2-10 the clouds close and the rain comes back.
import * as THREE from 'three';
import { acts, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader } from './scene-kit.js';
import * as P from './q-rain-stops-parts.js';

const LOOP = 10, DROP = [0.563, 0.17];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (obj, x, y, z) => { obj.position.copy(L(x, y, z)); group.add(obj); return obj; };
  const street = at(P.cobbles(u), 0, 0, 0), pud = at(P.puddle(u), 0, 0, 0), town = at(P.houses(u), 0, 0, 0);
  const chair = at(P.chair(u), 0.45, P.gy(0.15) - 0.005, 0.15); chair.rotation.y = 0.55; chair.scale.setScalar(1.18);
  at(P.lamp(u), 0.99, P.gy(-0.19) - 0.01, -0.19);
  const gut = P.gutter(u); at(gut.pipe, 0.585, P.gy(-0.22) - 0.02, -0.21); at(gut.water, 0.62, P.gy(-0.22) + 0.064, -0.165);
  const awn = at(P.awning(u), 1.1, 0.74, 0.1);
  const rain = at(P.rain(u), 0, 0, 0);
  const walkers = [P.walker(u, 0x263a5c, 0x3a3f4c), P.walker(u, 0x8c2f3a, 0x2e3b46)]; for (const w of walkers) group.add(w.group);
  const fades = walkers.map((w) => fader(w.group));
  const edge = at(P.drop(u, 'last-drop'), DROP[0], 0.3, DROP[1]);
  const drips = [[1.12, 0.73, 0.235], [1.27, 0.73, 0.235], [0.43, 0.6, 0.11], [1.1, 0.73, 0.235], [0.99, 0.72, -0.17]].map((p, i) => ({ p, m: at(P.drop(u, 'drip' + i), ...p) }));
  const h = realHand(u, { side: 'L', size: 0.29, skin: 'light', sleeve: 0x39485e, cuff: 0xf2f2ee, arm: 0.34 }); group.add(h.group);
  const fadeH = fader(h.group);
  const tinted = [street, town, chair, awn].map((m) => m.material), wet = new THREE.Color(0x6f86ad), dry = new THREE.Color(0xfff4e4);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const back = EASE.smooth(between(v, 9.15, 9.95));
    // share of the threads falling: pour, thin, three, one, none
    let r = v < 1.5 ? 1 : lerp(1, 0.05, EASE.out(between(v, 1.5, 3.7)));
    if (v > 3.7) r = v < 4.15 ? 0.014 : v < 4.6 ? 0.006 : 0;
    r = Math.max(r, back);
    const clear = EASE.smooth(between(v, 5.85, 6.95)) * (1 - back), light = EASE.smooth(between(v, 5.4, 7.1)) * (1 - back);

    for (const m of tinted) m.color.lerpColors(wet, dry, light);
    rain.userData.uni.uPh.value = ph; rain.userData.uni.uRain.value = r;
    const U = pud.userData.uni; U.uPh.value = ph; U.uRain.value = r; U.uClear.value = clear; U.uDrop.value.set(DROP[0] + 0.04, DROP[1]);
    U.uRing.value = v > 5.25 && v < 7.0 ? between(v, 5.25, 7.0) : -1;

    const flow = EASE.smooth(Math.max(1 - between(v, 1.9, 3.6), back));
    gut.water.visible = flow > 0.03; gut.water.scale.set(flow, flow * (1 + 0.08 * Math.sin(ph * 6.2832 * 37)), flow);

    walkers.forEach((w, i) => {                                   // they cross while it rains
      const q = between(v, i ? 1.0 : 0.0, i ? 4.0 : 3.0), ret = i ? 0 : between(v, 9.2, 10);
      const x = v > 9.2 ? 1.3 : lerp(1.3, 0.52, q), show = v > 9.2 ? ret : Math.min(1, (1 - q) * 6) * (i ? Math.min(1, q * 6) : 1);
      const step = (v > 9.2 ? 0 : q) * 30 + i;
      w.group.position.copy(L(x, P.gy(-0.19) + 0.006 * Math.abs(Math.sin(step)), -0.19 + i * 0.015)); w.group.rotation.z = 0.09;
      w.legs[0].rotation.z = 0.55 * Math.sin(step); w.legs[1].rotation.z = -0.55 * Math.sin(step);
      fades[i](show);
    });

    // the last drop: swells at the chair's edge, falls into the puddle
    const grow = EASE.smooth(between(v, 3.9, 4.85)), fall = between(v, 4.95, 5.25), y0 = P.gy(0.15) + 0.195, y1 = P.gy(DROP[1]) + 0.02;
    edge.visible = grow > 0.02 && fall < 1;
    edge.position.copy(L(DROP[0] + 0.04 * fall, lerp(y0 - 0.014 * grow, y1, fall * fall), DROP[1]));
    edge.scale.set(grow * 1.9, 1.6 * grow * (1.1 + 0.35 * between(v, 4.5, 4.95) + 0.5 * fall), grow * 1.9);
    // everything goes on dripping and gleaming after the rain
    drips.forEach((d, i) => {
      const c = (v - 5.7 - i * 0.37) / 1.3, k = c - Math.floor(c), on = c > 0 && v < 9.2 && i > 0;
      d.m.visible = on;
      if (!on) return;
      const f = between(k, 0.6, 1);
      d.m.position.copy(L(d.p[0], d.p[1] - 0.012 - 0.2 * f * f, d.p[2])); d.m.scale.setScalar(0.6 * Math.min(1, k * 1.8) * (1 - between(k, 0.9, 1)));
    });

    const out = EASE.smooth(between(v, 5.45, 6.35)) * (1 - EASE.smooth(between(v, 9.15, 9.7)));
    h.pose('open', 'relaxed', 0.3);
    h.place({ at: L(lerp(1.34, 1.12, out), 0.5 + 0.006 * Math.sin(ph * 6.2832 * 3), 0.24), by: 'palm', fingers: [-0.95, 0.04, 0.25], palm: [0.02, 0.6, 0.8], elbow: L(1.55, 0.48, 0.14) });
    fadeH(Math.min(1, out * 2));
  } };
}
export const SCENES = { 'q-rain-stops': make };
