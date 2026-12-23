// 結構 (w1254760): a tea room at evening. The hostess turns a dark, uneven tea bowl and sets it before her guest; he bows,
// takes it in both hands, turns it, drinks in three sips, shuts his eyes for a long quiet moment, then holds the bowl up
// and looks at it from all sides just under his chin (the key picture, 5.6-8.0), sets it down, and both bow: splendid. She draws the bowl back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, steam, shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { floorY, room, mats, scroll, flower, kettle, teaBowl, kimono } from './q-splendid-tea-parts.js';

const LOOP = 10, S = 1.28, HIP = 0.043, Y = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);

function make(ctx, spec, stage) {
  const u = stage.u, w = u * S, group = new THREE.Group(), { L } = places(stage, group);
  const add = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  add(room(u), 0, 0, 0); add(mats(u), 0, 0, 0); add(scroll(u), 0.93, 0.68, -0.345);
  add(flower(u), 1.37, 0.235, -0.32);
  add(kettle(u), 0.25, floorY(0.06), 0.06);
  const vapour = add(steam(u, { w: 0.17, h: 0.36, n: 2 }), 0.362, floorY(0.06) + 0.18, 0.07);
  const dusk = add(glow(u, { color: 0xff9a48, w: 0.8, h: 0.95 }), 0.52, 0.62, -0.3);
  const lit = glow(u, { color: 0xffd090, w: 0.34 }); group.add(lit);
  const spark = glow(u, { color: 0xfff6dc, w: 0.07, power: 2.6 }); group.add(spark);

  const person = (x, z, yaw, opts, cloth) => {
    const p = toy(w, { age: 'adult', outfit: 'sweater', top: cloth.color, bottom: cloth.color, shoes: cloth.color, ...opts });
    const g = new THREE.Group(); g.name = 'kneeler'; add(g, x, floorY(z) - 0.008, z); g.rotation.y = yaw; g.add(p.group);
    const K = kimono(w, cloth), trunk = new THREE.Group(); trunk.name = 'trunk'; trunk.position.y = HIP * w; trunk.add(K.body); g.add(K.lap, trunk, ...K.sleeves.map((s) => s.m));
    const sh = new THREE.Vector3(), hand = new THREE.Vector3(), dir = new THREE.Vector3();
    return { p, g, yaw,
      local: (v) => v.clone().sub(g.position).applyAxisAngle(Y, -yaw),
      begin(t, lean) { p.reset(); p.sit(1, 0); p.lean(lean, 0); p.face('neutral', 1); trunk.rotation.x = lean; trunk.scale.y = 1 + 0.008 * Math.sin(t * Math.PI * 2 * 3 / LOOP); this.lean = lean; },
      sleeves() {                                                  // hang from the forearm
        for (const q of K.sleeves) {
          sh.set(q.s * 0.092 * w, (HIP + 0.2 * Math.cos(this.lean)) * w, 0.2 * Math.sin(this.lean) * w);
          p.handPos(q.s > 0 ? 'L' : 'R', hand); dir.subVectors(hand, sh); const len = dir.length(); dir.z += 0.07 * w;
          q.m.position.copy(sh).addScaledVector(dir, 0.46); q.m.quaternion.setFromUnitVectors(FWD, dir.normalize()); q.m.scale.set(1, 1, (len * 0.66) / w);
        }
      } };
  };
  const host = person(0.46, -0.02, 0.95, { hair: 'bun', hairColor: 'grey', skin: 'light' }, { color: 0x7c8a6c, sash: 0xc49a4a });
  const guest = person(1.15, 0.0, -0.62, { hair: 'sidepart', hairColor: 'black', skin: 'warm' }, { color: 0x2c3a62, sash: 0x8a8478 });

  const { bowl, tea } = teaBowl(u); group.add(bowl);
  bowl.scale.setScalar(1.06);
  const cast = shadow(u, { w: 0.25, d: 0.15 }); group.add(cast);

  const BIG = 1.06, R = 0.092 * BIG, hers = L(0.71, 0.255, 0.18), before = L(0.82, floorY(0.2) + 0.064, 0.2), lap = L(0.93, 0.25, 0.23), eye = L(0.91, 0.355, 0.29);
  const mouth = new THREE.Vector3(), at = new THREE.Vector3(), tmp = new THREE.Vector3();
  // hands: from the knees (or the mat, for a bow: down) toward the sides of the bowl by k
  const hands = (who, k, down, low = 0.012, apart = 0.022) => {
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      at.set(s * lerp(0.075, 0.05, down) * w, lerp(0.14, 0.035, down) * w, lerp(0.12, 0.27, down) * w);
      tmp.copy(who.local(bowl.position)); tmp.x += s * (R + apart) * u; tmp.y -= low * u;
      who.p.arm(side, at.lerp(tmp, k), 1);
    }
  };

  return { group, step(t) {
    const X = acts(ctx, t, LOOP), v = X.u < 0 ? 0 : X.v, ph = v / LOOP;
    const T = timeline(v, { give: [0.45, 0.8], hback: [1.3, 0.85], reach: [1.55, 0.55], take: [2.15, 0.4], sipUp: [2.6, 0.4], down: [4.15, 0.45],
      raise: [5.05, 0.6], lower: [7.95, 0.55], free: [8.5, 0.3], fetch: [9.0, 0.35], home: [9.4, 0.55] });
    const bows = inOut(v, 8.65, 0.45, 9.15, 0.45), hello = inOut(v, 1.05, 0.4, 1.5, 0.45);
    const holding = T.take * (1 - T.free);                          // the bowl is in his hands
    const sips = bump(v, 3.0, 0.34) + bump(v, 3.4, 0.34) + bump(v, 3.8, 0.34), shut = inOut(v, 4.3, 0.35, 5.0, 0.3);
    const admire = T.raise - T.lower;

    const hostLean = 0.06 + 0.42 * (T.give - T.hback) + 0.4 * bows + 0.42 * (T.fetch - T.home);
    const guestLean = 0.05 + 0.55 * hello + 0.42 * (T.reach - T.take) + 0.56 * bows + 0.36 * (T.lower - T.free) - 0.04 * admire;
    host.begin(t, hostLean); guest.begin(t + 2, guestLean);

    // the bowl's way: hers -> before him -> (his hands) lap, mouth, lap, eye level, the mat -> back to her
    guest.g.updateWorldMatrix(true, false); guest.p.head.updateWorldMatrix(true, false);
    group.worldToLocal(guest.p.head.localToWorld(mouth.set(0, guest.p.dims.headY - 0.075 * w, 0.205 * w)));
    bowl.position.copy(hers).lerp(before, T.give);
    bowl.position.y += 0.035 * u * Math.sin(Math.PI * T.give);
    at.copy(lap); at.lerp(mouth, T.sipUp - T.down); bowl.position.lerp(at, T.take);
    bowl.position.lerp(eye, admire); bowl.position.lerp(before, T.lower);
    bowl.position.lerp(hers, T.home);
    const drink = T.sipUp - T.down;
    const turns = Math.PI * 0.55 * (EASE.smooth(between(v, 2.3, 2.55)) + EASE.smooth(between(v, 2.6, 2.85)));
    const around = 2.4 * EASE.smooth(between(v, 5.7, 7.9));
    bowl.rotation.set(0.3 * (1 - drink) - drink * (0.12 + 0.26 * sips) + 0.2 * bump(v, 5.7, 1.1) + 0.22 * bump(v, 6.8, 1.1), 0, -0.2 * bump(v, 6.2, 1.2), 'XYZ');
    bowl.rotateY(0.9 * inOut(v, 0.05, 0.4, 9.45, 0.4) + turns * (1 - T.home) + around * (1 - T.home));
    const full = 1 - between(v, 3.0, 4.1) * (1 - between(v, 9.0, 9.4));
    tea.scale.setScalar(lerp(0.55, 1, full)); tea.position.y = lerp(-0.012, 0.042, full) * u;

    const hostHolds = (1 - T.hback) + T.fetch;
    hands(host, Math.min(1, hostHolds), bows);
    hands(guest, T.reach * (1 - T.free), bows, 0.012 + 0.05 * admire, 0.022 - 0.02 * admire);
    host.p.look(0.15 * (T.give - T.hback), -0.28 * (1 - T.give + T.home) - 0.2 * bows + 0.05 * admire);
    host.p.face('smile', 0.6); host.p.blink(Math.max(bows, bump(v, 4.6, 0.25)));
    const dx = guest.local(bowl.position), head = (HIP + 0.393) * w;
    const gaze = Math.max(admire, T.reach * (1 - T.sipUp) * (1 - hello), T.lower * (1 - T.free));
    guest.p.look(THREE.MathUtils.clamp(Math.atan2(dx.x, Math.max(dx.z, 0.08 * u)), -0.6, 0.6) * gaze + 0.07 * Math.sin((v - 5.7) * 2.6) * admire,
      THREE.MathUtils.clamp(Math.atan2(dx.y - head, 0.22 * u), -0.45, 0.2) * gaze + 0.1 * sips + 0.08 * shut - 0.22 * (bows + hello) + 0.05 * Math.sin((v - 5.7) * 1.9) * admire + 0.03 * admire, 0.09 * Math.sin((v - 5.7) * 2.2) * admire);
    guest.p.face('smile', Math.max(0.35, shut));
    guest.p.blink(Math.max(shut, bows, sips > 0.05 ? 1 : 0));
    host.sleeves(); guest.sleeves();

    cast.position.set(bowl.position.x, L(0, floorY(0.19) + 0.004, 0).y, bowl.position.z); cast.rotation.x = 0.17; cast.set(Math.max(0, 1 - (bowl.position.y - before.y) / (0.14 * u)), ph);
    lit.position.copy(bowl.position); lit.position.z -= 0.1 * u; lit.set(0.18 + 0.5 * admire, ph);
    spark.position.set(bowl.position.x + (-0.045 + 0.05 * between(v, 5.7, 7.9)) * u, bowl.position.y + 0.02 * u, bowl.position.z + 0.11 * u);
    spark.set(admire * (0.5 + 0.4 * Math.sin((v - 5.7) * 3.4)), ph);
    vapour.set(1, ph); dusk.set(0.32 + 0.03 * Math.sin(Math.PI * 2 * ph), ph);
  } };
}
export const SCENES = { 'q-splendid-tea': make };
