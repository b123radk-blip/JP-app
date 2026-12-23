// いつ "when" (w1188760): a country halt in yellow fields, one track running dead straight to the horizon. A man with a
// suitcase and flowers waits while the sky turns. Loop 10 s: noon, he leans out and looks along the line 0.2-1.4;
// evening red, he walks to the bench and sits 1.5-2.8; night, stars and the lamp, a bird builds in the nest on his
// suitcase 2.8-4.8; he gets up and walks back 4.6-5.9; pale morning, the long hold: leaning out, hand over his eyes,
// sun and moon both up 6.1-9.1; back to noon 9.1-10. No train comes.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { keys, ease, reachTo, handAt, blinks } from './q-how-much-coins-parts.js';
import { land, skyPanel, sun, moon, platform, bench, lamp, suitcase, bouquet, snail, bird, nest } from './q-when-train-parts.js';

const LOOP = 10, TOP = 0.11, S = 0.85;
// second: noon, noon, evening, night, night, morning, morning, noon
const AT = [0, 0.9, 2.1, 3.3, 4.6, 6.1, 9.0, 10];
const SKY = [0x3f8fe0, 0x3f8fe0, 0x5a3f80, 0x0a1232, 0x0a1232, 0x6d9ccc, 0x6d9ccc, 0x3f8fe0];
const LOW = [0xc4e6f8, 0xc4e6f8, 0xf4683a, 0x26386a, 0x26386a, 0xf8cdb0, 0xf8cdb0, 0xc4e6f8];
const TINT = [0xffffff, 0xffffff, 0xe89a70, 0x45589a, 0x45589a, 0xe8dcd4, 0xe8dcd4, 0xffffff];
const colors = (list) => list.map((c) => new THREE.Color(c));
const mix = (out, v, list) => {
  let i = 0; while (i < AT.length - 2 && v > AT[i + 1]) i++;
  return out.copy(list[i]).lerp(list[i + 1], ease(between(v, AT[i], AT[i + 1])));
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const sky = skyPanel(u); put(sky.mesh, ...sky.mid); sky.mesh.renderOrder = -1;
  const day = put(sun(u), 0.6, 1, -0.37), night = put(moon(u), 1.2, 0.3, -0.37);
  const country = put(land(u), 0, 0, 0);
  put(platform(u), 0.6, TOP, 0.06);
  put(bench(u), 1.1, TOP, -0.03).rotation.y = -0.25;
  const post = lamp(u); put(post.g, 1.34, TOP, -0.05);
  const shine = put(glow(u, { color: 0xffd27a, w: 0.45 }), 1.25, TOP + 0.74, 0);
  const pool = put(glow(u, { color: 0xffc060, w: 0.6, h: 0.14 }), 1.15, TOP, 0.12);
  const box = put(suitcase(u), 0.91, TOP, 0.14);
  const home = put(nest(u), 0.91, TOP + 0.14, 0.14);
  const tweet = bird(u); put(tweet.g, 1.0, TOP + 0.17, 0.14);
  const slug = put(snail(u), 1.3, TOP, 0.23);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x34508a, bottom: 0x2e3a5c, tie: 0xc4352e, glasses: true });
  group.add(man.group); man.group.scale.setScalar(S);
  const posy = bouquet(u); group.add(posy.g);
  const cast = put(shadow(u, { w: 0.3, d: 0.09 }), 0.7, TOP + 0.004, 0.08);
  const skys = colors(SKY), lows = colors(LOW), tints = colors(TINT), tint = new THREE.Color();
  const lit = []; country.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); lit.push([o.material, o.material.color.clone(), o.material.emissive?.clone()]); } });

  const EDGE = 0.7, SEAT = 1.1;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    man.reset(); man.idle(t, LOOP);

    // the sky turns, the land takes its colour
    mix(sky.uni.top.value, v, skys); mix(sky.uni.low.value, v, lows); mix(tint, v, tints);
    const dark = keys(v, [[0, 0], [2.2, 0], [3.3, 1], [4.8, 1], [6, 0], [10, 0]]);
    sky.uni.stars.value = dark;
    for (const [m, c, e] of lit) { m.color.copy(c).multiply(tint); if (e) m.emissive.copy(e).multiplyScalar(1 - 0.8 * dark); }
    const s = keys(v, [[0, [0.55, 1.0]], [0.9, [0.62, 1.01]], [2.1, [0.98, 0.62]], [2.9, [1.02, 0.3]], [3.3, [0.8, 0.25]], [4.6, [0.55, 0.25]], [5.2, [0.46, 0.36]], [6.3, [0.44, 0.84]], [9.0, [0.47, 0.97]], [10, [0.55, 1.0]]]);
    day.position.copy(L(s[0], s[1], -0.37)); day.visible = s[1] > 0.4;
    day.material.color.set(0xfff09a).lerp(new THREE.Color(0xff7a30), inOut(v, 1.2, 0.9, 3.0, 0.3));
    const n = keys(v, [[0, [1.3, 0.25]], [1.3, [1.3, 0.3]], [2.8, [0.78, 0.82]], [4.6, [0.98, 1.01]], [6.3, [1.17, 0.9]], [9.0, [1.23, 0.8]], [9.9, [1.3, 0.25]]]);
    night.position.copy(L(n[0], n[1], -0.37)); night.visible = n[1] > 0.4;
    post.bulb.material.color.set(0x77746a).lerp(new THREE.Color(0xfff2c0), dark);
    shine.set(dark * 0.9, 0); pool.set(dark * 0.55, 0);

    // the man: at the edge, on the bench, at the edge again
    const x = keys(v, [[0, EDGE], [1.45, EDGE], [2.45, SEAT], [4.85, SEAT], [5.85, EDGE]]);
    const sit = keys(v, [[0, 0], [2.45, 0], [2.85, 1], [4.35, 1], [4.8, 0]]);
    const yaw = keys(v, [[0, -0.95], [1.3, -0.95], [1.55, 1.45], [2.3, 1.45], [2.55, -0.2], [4.65, -0.2], [4.9, -1.45], [5.75, -1.45], [6.1, -0.95]]);
    const walk = Math.max(inOut(v, 1.45, 0.2, 2.25, 0.2), inOut(v, 4.85, 0.2, 5.65, 0.2));
    const lean = Math.max(keys(v, [[0, 0], [0.2, 0], [0.6, 1], [1.05, 1], [1.4, 0]]), keys(v, [[0, 0], [5.95, 0], [6.5, 1], [9.0, 1], [9.55, 0]]));
    man.group.position.copy(L(x, TOP, 0.04 - 0.02 * sit)); man.group.rotation.y = yaw;
    man.legs(x / 0.28, walk);
    man.sit(sit, 0.19 * u / S);
    man.lean(0.36 * lean - 0.04 * sit + 0.12 * inOut(v, 3.6, 0.5, 4.2, 0.4), 0);
    man.look(0.28 * lean + 0.06 * Math.sin((v - 6.5) * 2.2) * inOut(v, 6.6, 0.4, 8.5, 0.4), -0.05 * lean - 0.25 * inOut(v, 3.1, 0.6, 4.1, 0.4), 0);
    man.face(v > 3.3 && v < 4.3 ? 'sleepy' : 'neutral', 0.7);
    blinks(man, v, [1.8, 5.2, 7.6, 9.4]);

    // hand over his eyes (the far one); the flowers in the near one
    const at = man.group.position, fx = Math.sin(yaw), fz = Math.cos(yaw);   // fx, fz: the way he faces
    if (lean > 0) {
      const brow = new THREE.Vector3(at.x + (fx * 0.21 + fz * 0.14) * S * u, at.y + 0.755 * S * u, at.z + (fz * 0.21 - fx * 0.14) * S * u);
      reachTo(man, 'L', brow, ease(lean));
    }
    const hold = new THREE.Vector3(at.x + (-fz * 0.07 + fx * 0.2) * S * u, at.y + (0.43 - 0.08 * sit) * S * u, at.z + (fx * 0.07 + fz * 0.2) * S * u);
    reachTo(man, 'R', hold, 1);
    const h = handAt(man, 'R');
    posy.g.position.set(h.x, h.y + 0.01 * u, h.z + 0.04 * u);
    const droop = keys(v, [[0, 0], [1.6, 0], [4.2, 1], [9.2, 1], [9.9, 0]]);
    posy.flowers.forEach((f, i) => { const side = f.x < 0 || i === 1 ? 1 : -1; f.stem.rotation.z = side * droop * (1.75 + 0.2 * (i % 3)); f.stem.rotation.x = droop * 0.5; });
    cast.position.copy(L(x + 0.11 * Math.sin((v / LOOP) * Math.PI * 2), TOP + 0.004, 0.06));
    cast.set(0.55 - 0.25 * dark, 0);

    // the snail crosses, the bird nests; both fade away as noon comes back
    const gone = ease(between(v, 9.2, 9.6)), back = ease(between(v, 9.6, 9.95));
    slug.position.copy(L(1.33 - 0.62 * between(v, 0, 9.2) * (1 - (v > 9.5 ? 1 : 0)), TOP, 0.23));
    slug.scale.setScalar(Math.max(0.001, 1.4 * (v > 9.5 ? back : 1 - gone)));
    const fly = keys(v, [[0, [1.5, 0.75]], [2.2, [1.5, 0.75]], [3.0, [0.93, 0.29]], [3.3, [0.93, 0.29]], [3.75, [1.25, 0.55]], [4.15, [0.93, 0.29]], [9.2, [0.93, 0.29]], [9.8, [1.5, 0.75]]]);
    tweet.g.position.copy(L(fly[0], fly[1], 0.14)); tweet.g.position.y += 0.012 * u * bump(v, 7.6, 0.3);
    tweet.g.visible = v > 2.2 && v < 9.75;
    const flying = (v > 2.2 && v < 3.0) || (v > 3.3 && v < 4.15) || v > 9.2;
    tweet.wings.scale.y = flying ? 1 + 0.6 * Math.sin(v * 38) : 1;
    tweet.wings.position.y = (0.038 + (flying ? 0.014 * Math.sin(v * 38) : 0)) * u;
    const built = Math.max(0.001, (0.55 * ease(between(v, 3.0, 3.2)) + 0.45 * ease(between(v, 4.15, 4.4))) * (1 - gone));
    home.scale.setScalar(1.35 * built); home.visible = built > 0.01;
  } };
}

export const SCENES = { 'q-when-train': make };
