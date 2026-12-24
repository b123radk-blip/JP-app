// 気持ち feeling; sensation (w1591430): macaques in a hot spring in deep snow at dusk; how it feels is in their faces.
// 10 s loop: 0-2.4 a fourth macaque comes shivering through the snow, face tight; 1.2-3.6 the big one in the middle
// lifts its face, shuts its eyes, lets out a long white breath and sinks; 2.6-3.6 the newcomer dips a toe;
// 3.6-4.8 slides in and its face melts too; 4.8-9 HOLD: all blissful above the steam while it snows, a yuzu bobs by;
// 9-10 the eyes reopen and the newcomer fades into the steam, to arrive again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, steam, mist, fader } from './scene-kit.js';
import { makeMonkey, makeLimb, makeWater, makePlace, makeLantern, makeYuzu, waterY } from './q-monkey-bath-parts.js';

const LOOP = 10, PI = Math.PI;
const DOWN = new THREE.Vector3(0, -1, 0), d = new THREE.Vector3();
const aim = (limb, x, y, z) => { d.set(x, y, z).sub(limb.position).normalize(); limb.quaternion.setFromUnitVectors(DOWN, d); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'snow bath'; world.position.copy(L(0, 0, 0)); world.scale.setScalar(u); group.add(world);
  const water = makeWater(), place = makePlace(), lantern = makeLantern(), yuzu = makeYuzu();
  lantern.position.set(0.27, 0.03, -0.24); lantern.scale.setScalar(1.15); world.add(place, water.mesh, lantern, yuzu);
  const flame = glow(1, { color: 0xffa648, w: 0.4 }); flame.position.set(0.28, 0.4, -0.16); world.add(flame);
  const big = makeMonkey(1, 'big'), left = makeMonkey(2, 'happy'), groom = makeMonkey(3, 'calm'), newer = makeMonkey(4, 'cold');
  const put = (m, r, x, y, z) => { m.group.scale.setScalar(r); m.group.position.set(x, y, z); world.add(m.group); };
  put(big, 0.17, 0.88, 0.43, 0.03); put(left, 0.108, 0.4, 0.34, 0.02); put(groom, 0.104, 0.62, 0.43, -0.11); put(newer, 0.115, 1.22, 0.34, 0.03);
  // the left one's hand, held out of the water, and the two that pick through it
  const held = makeLimb(0.14, 0.025, 'held arm'), picks = [0, 1].map((i) => makeLimb(0.13, 0.021, 'picking arm ' + i)); world.add(held, ...picks);
  held.position.set(0.45, 0.19, 0.1); picks[0].position.set(0.63, 0.24, 0.0); picks[1].position.set(0.67, 0.24, 0.02);
  // the newcomer's legs; the near one tries the water
  const still2 = makeLimb(1.3, 0.3, 'standing leg', false), toeLeg = makeLimb(1.3, 0.3, 'toe leg', false), legs = [toeLeg, still2];
  newer.group.add(still2, toeLeg);
  const hug = [-1, 1].map((s) => makeLimb(1.2, 0.24, 'hugging arm ' + s)); newer.group.add(...hug);
  for (const [i, a] of hug.entries()) { const side = i ? 1 : -1; a.position.set(side * 0.9, -1.15, 0.2); aim(a, -side * 0.35, -1.6 + side * 0.14, 0.95); }
  const fade = fader(newer.group);
  const smokes = [[0.55, -0.18, 0.5], [1.08, -0.18, 0.52]].map(([x, z, h]) => { const s = steam(1, { w: 0.55, h, n: 6, color: 0xdfeaf8 }); s.position.set(x, waterY(z), z); world.add(s); return s; });
  const veil = mist(1, { color: 0xbcd4ec, w: 1.1, h: 0.14 }); veil.position.set(0.8, 0.26, -0.2); world.add(veil);
  const breath = [0, 1, 2].map((i) => { const b = glow(1, { color: 0xdfeeff, w: 0.23, h: 0.18, power: 1.0 }); b.material.blending = THREE.NormalBlending; b.renderOrder = 4; world.add(b); return b; });
  const flakes = many([[new THREE.IcosahedronGeometry(0.0085, 1), 0xffffff]], 130, 0.9); flakes.userData.flies = true; world.add(flakes);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, loop = v / LOOP;
    const T = timeline(v, { walk: [0, 2.4, 'linear'], dip: [2.6, 0.5], slide: [3.6, 1.2], up: [1.2, 0.7], sink: [2.4, 1.2], back: [9.0, 0.9] });
    // the big one
    const bliss = v > 1.75 && v < 9.35;
    big.show(bliss ? 'bliss' : 'open');
    const face = T.up - T.back, breathe = inOut(v, 2.1, 0.3, 3.2, 0.5);
    big.head.rotation.set(-0.3 * face + 0.12 * T.sink * (1 - T.back) + Math.sin(loop * PI * 4) * 0.015, Math.sin(loop * PI * 2) * 0.04, Math.sin(loop * PI * 2 + 1) * 0.03 + 0.07 * T.sink * (1 - T.back));
    const by = 0.43 + 0.018 * bump(v, 1.3, 1.2) - 0.034 * (T.sink - T.back) + Math.sin(loop * PI * 6) * 0.002;
    big.group.position.y = by;
    for (const [i, b] of breath.entries()) {
      const k = (v - 2.2 - i * 0.3) / 1.7, on = k > 0 && k < 1;
      b.position.set(0.92 + k * (0.13 + i * 0.04), by - 0.08 + k * (0.13 + i * 0.03), 0.25 + k * 0.03); b.scale.setScalar(0.45 + k * 1.5); b.set(on ? Math.min(1, k * 6) * (1 - k) * 1.4 : 0);
    }
    // the two on the left: one is groomed, both content
    left.head.rotation.set(-0.08 + Math.sin(loop * PI * 4) * 0.03, 0.22, -0.14);
    groom.head.rotation.set(0.33 + Math.sin(loop * PI * 8) * 0.03, -0.5, 0.05);
    left.group.position.y = 0.34 + Math.sin(loop * PI * 4) * 0.003; groom.group.position.y = 0.43 + Math.sin(loop * PI * 4 + 2) * 0.003;
    aim(held, 0.56, 0.262, 0.19);
    for (const [i, p] of picks.entries()) aim(p, 0.555 + i * 0.02 + Math.sin(loop * PI * 2 * 9 + i * 3) * 0.01, 0.284 + Math.max(0, Math.sin(loop * PI * 2 * 9 + i * 3)) * 0.02, 0.17 - i * 0.015);
    // the newcomer: through the snow, a toe, then in
    const s = T.slide, walking = 1 - Math.min(1, Math.max(0, (v - 2.1) / 0.35)), shiver = (1 - s) * (v < 9.5 ? 1 : 0), jit = Math.sin(v * PI * 2 * 7) * shiver;
    let x = lerp(1.48, 1.35, T.walk), y = 0.56 + Math.abs(Math.sin(T.walk * PI * 5)) * 0.018 * walking, z = 0.09;
    x = lerp(x, 1.22, s); y = lerp(y, 0.335, s) + bump(v, 3.6, 1.2) * 0.05; z = lerp(z, 0.04, s);
    newer.group.position.set(x + jit * 0.0035, y, z); newer.group.rotation.y = lerp(-0.55, -0.12, s);
    newer.show(v < 4.4 ? 'tense' : 'bliss');
    newer.head.rotation.set(0.16 * (1 - s) - 0.2 * bump(v, 4.6, 1.6) + jit * 0.025, jit * 0.05, jit * 0.03 - 0.1 * inOut(v, 4.8, 0.8, 9.0, 0.6));
    for (const a of hug) a.visible = s < 0.8;
    for (const [i, g] of legs.entries()) {
      const side = i ? 1 : -1, step = Math.sin(T.walk * PI * 5 + i * PI) * walking, toe = i === 0 ? T.dip * (1 - s) : 0;
      g.position.set(side * 0.55, -2.05, -0.1);
      aim(g, side * 0.65 - toe * 0.9, -3.4 + Math.max(0, step) * 0.3 + toe * 0.45, 0.1 + step * 0.4 + toe * 1.0);
      g.visible = s < 0.75;
    }
    fade(Math.min(1, v / 0.4) * (1 - Math.min(1, Math.max(0, (v - 9.25) / 0.6))));
    // water: rings round everyone, the toe's ripple bright
    water.set(loop);
    water.ring(0, 0.88, 0.05, 0.24, 0.45 + 0.4 * bump(v, 2.6, 1.4)); water.ring(1, 0.41, 0.03, 0.15, 0.3); water.ring(2, 0.62, -0.1, 0.11, 0.25);
    water.ring(3, x - 0.04, z + 0.05, 0.13 + 0.06 * bump(v, 2.9, 1.2), Math.min(1, inOut(v, 2.95, 0.2, 9.0, 0.6)) * (0.4 + bump(v, 3.0, 1.0) + bump(v, 3.9, 1.4)));
    water.ring(4, 0, 0, 0.1, 0);
    // the yuzu drifts across the front
    const yk = (loop + 0.72) % 1, yx = 1.25 - yk * 0.85, yz = 0.175 + Math.sin(yk * 7) * 0.012 - Math.abs(yx - 0.87) * 0.1;
    yuzu.position.set(yx, waterY(yz) + 0.016 + Math.sin(loop * PI * 12) * 0.004, yz); yuzu.rotation.set(Math.sin(loop * PI * 6) * 0.15, loop * PI * 4, 0.2); yuzu.scale.setScalar(1.15 * Math.min(1, Math.min(yk, 1 - yk) * 12));
    for (const [i, sm] of smokes.entries()) sm.set(0.8, (loop * 2 + i * 0.27) % 1);
    veil.set(0.5, loop); flame.set(0.75 + 0.06 * Math.sin(loop * PI * 14) + 0.04 * Math.sin(loop * PI * 26));
    for (let i = 0; i < 130; i++) {
      const k = (rand(i, 1) + loop * (1 + (i % 2))) % 1, x0 = 0.15 + rand(i, 2) * 1.42, z0 = -0.38 + rand(i, 3) * 0.66;
      flakes.set(i, x0 + Math.sin(k * 9 + i) * 0.025, 1.14 - k * 1.14, z0, (0.55 + rand(i, 4) * 0.7) * Math.min(1, Math.min(k, 1 - k) * 14), 0);
    }
    flakes.commit();
  } };
}
export const SCENES = { 'q-monkey-bath': make };
