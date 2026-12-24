// 急行 express (w1228690): a country station at blue dusk. The old green local waits at its side; a man stands with his
// suitcase, an old woman sits with a hen in a basket. A white light grows (0-1.5), the long red and silver express tears
// through behind the platform without slowing (1.5-5): papers, petals and feathers fly, the man leans into the wind holding
// his hat. Red tail lights, silence, all settles (5-6.3); the signal turns green, the little local rings its bell and
// creeps off a step (6.3-8.2), then eases back. Loop 9 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { LEN, express, local, station, tracks, fields, signal, hat, suitcase, hen } from './q-express-passes-parts.js';
const LOOP = 9, FROM = 1.65, TO = -LEN + 0.1, T0 = 1.4, T1 = 5.0, SIZE = 0.6, TOP = 0.122, LIFT = 0.14;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'place'; set.position.copy(L(0, 0, 0)); group.add(set);
  for (const f of [fields, tracks, station]) set.add(f(u));
  const dusk = glow(u, { color: 0x2f5fb8, w: 2.1, h: 1.45, power: 1.1 }); group.add(dusk); dusk.position.copy(L(0.9, 0.3, -0.65)); dusk.renderOrder = -1;
  const ex = express(u); set.add(ex.mesh); ex.mesh.position.set(0, LIFT * u, -0.21 * u); ex.mesh.scale.y = 1.2;
  const loc = local(u); group.add(loc.group); loc.group.rotation.y = 0.42;
  const sig = signal(u); group.add(sig.group); sig.group.position.copy(L(0.215, 0, 0.19));

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0x56708a, bottom: 0x3a4254, mustache: true });
  const gran = toy(u, { age: 'elder', hair: 'bun', hairColor: 'grey', outfit: 'sweater', top: 0xb0607a, bottom: 0x4c4660 });
  group.add(man.group, gran.group); man.group.scale.setScalar(SIZE); gran.group.scale.setScalar(SIZE);
  const fedora = hat(u, man.dims.headR / u); man.head.add(fedora); fedora.position.y = man.dims.headY + man.dims.headR * 0.55;
  const bag = suitcase(u); group.add(bag); bag.position.copy(L(0.93, TOP, 0.08));
  const bird = hen(u); group.add(bird.group); bird.group.scale.setScalar(0.85);

  const white = glow(u, { color: 0xeaf4ff, w: 0.34, h: 0.34, power: 2.4 }); group.add(white);
  const lampGlow = glow(u, { color: 0xffc56a, w: 0.55, h: 0.5 }); group.add(lampGlow); lampGlow.position.copy(L(0.5, 0.57, 0.0));
  const wake = glow(u, { color: 0xffd9a0, w: 1.3, h: 0.32 }); group.add(wake);
  const tails = [0, 1].map(() => { const d = glow(u, { color: 0xff3020, w: 0.15, h: 0.15, power: 1.2 }); group.add(d); return d; });
  const COLS = [0xf4f1e6, 0xf2b8a0];
  const bits = COLS.map((c, k) => {
    const d = many([[k === 0 ? G.slab(new THREE.Shape([[-1, -0.7], [1, -0.7], [1, 0.7], [-1, 0.7]].map(([x, y]) => new THREE.Vector2(x * 0.032 * u, y * 0.032 * u))), 0.002 * u, 0.001 * u) : G.sphere(0.014 * u, 0, 0, 0, 1.6, 0.55, 0.4), c]], k === 0 ? 7 : 40, 0.7);
    d.userData.flies = true; group.add(d); return d;
  });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = between(v, T0, T1), x = lerp(FROM, TO, k), passing = v > T0 && v < T1;
    ex.set(x); ex.mesh.position.x = x * u; ex.mesh.visible = passing;
    const wind = inOut(v, 1.75, 0.35, 4.7, 0.8);

    // the light coming from far away, the glow of the passing windows, the red tail lights going
    const near = between(v, T0, T0 + 0.25);
    white.position.copy(L(lerp(1.4, Math.max(0.2, x), near), lerp(0.56, 0.19 + LIFT, between(v, 0.9, T0 + 0.25)), -0.16));
    white.set(between(v, 0.2, 1.4) * 0.95 * (v < T0 + 0.3 ? 1 : Math.max(0, 1 - between(v, 1.9, 2.3))), 0);
    white.scale.setScalar(0.25 + 0.75 * EASE.in(between(v, 0.2, 1.5)));
    wake.position.copy(L(0.82, 0.3 + LIFT, -0.1)); wake.set(0.32 * inOut(v, 1.7, 0.4, 4.0, 0.8), 0);
    // the tail lights: they stop looking near and draw away down the line, two small red points, into the dark
    const tx = x + LEN - 0.06, far = EASE.out(between(v, 4.55, 6.0)), lit = v > 3.8 && v < 6.1 && tx < 1.55;
    tails.forEach((d, i) => {
      d.position.copy(L(Math.max(tx, lerp(0.27, 0.16, far)) + (i ? 0.07 : 0) * (1 - 0.6 * far), lerp(0.2, 0.27, far) + LIFT, 0.0));
      d.scale.setScalar(1 - 0.65 * far); d.set(lit ? between(v, 3.9, 4.3) * (1 - between(v, 5.5, 6.05)) : 0, 0);
    });
    lampGlow.set(0.55, 0); dusk.set(0.62, 0);

    // the man: waiting, then leaning into the wind with a hand on his hat
    const lean = wind, hold = inOut(v, 1.65, 0.35, 4.9, 0.6);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(0.77, TOP, 0.06)); man.group.rotation.y = -0.12;
    man.lean(0.05 * lean, 0.22 * lean); man.face('neutral', 1); man.blink(bump(v, 0.5, 0.2) + bump(v, 6.1, 0.2) + wind * 0.55);
    man.look(0.55 * inOut(v, 0.5, 0.4, 1.7, 0.3) - 0.55 * inOut(v, 4.5, 0.4, 5.6, 0.5) + 0.5 * inOut(v, 6.5, 0.5, 8.2, 0.5), 0, 0);
    man.arm('L', [0.2 * u, 0.73 * u, 0.1 * u], hold);
    fedora.rotation.z = 0.05 * wind * Math.sin(v * 17); fedora.rotation.x = -0.12 * wind;

    gran.reset(); gran.idle(t, LOOP);
    gran.group.position.copy(L(0.43, TOP - 0.005, -0.035)); gran.sit(1, 0.19 * u);
    gran.lean(0, -0.13 * wind); gran.face(v > 6.6 && v < 8.4 ? 'smile' : 'neutral', 1); gran.blink(bump(v, 1.0, 0.2) + wind * 0.6 + bump(v, 7.6, 0.2));
    gran.look(0.4 * inOut(v, 0.8, 0.4, 1.8, 0.3) + 0.45 * inOut(v, 6.6, 0.5, 8.3, 0.5), -0.05, 0);
    for (const [s, sx] of [['L', 1], ['R', -1]]) gran.arm(s, [sx * 0.11 * u, 0.33 * u, 0.2 * u], 1);
    bird.group.position.copy(L(0.43, TOP + 0.13, 0.11));
    bird.bird.rotation.z = -0.28 * wind + 0.08 * wind * Math.sin(v * 21); bird.bird.position.y = 0.012 * u * wind * Math.abs(Math.sin(v * 9)) + 0.014 * u * bump(v, 5.7, 0.4);

    // papers, petals and feathers swept along, then lying still out of sight
    bits.forEach((d, c) => {
      const n = c === 0 ? 7 : 40;
      for (let i = 0; i < n; i++) {
        const born = 1.7 + 2.6 * rand(i, c * 7 + 1), life = 1.1 + 0.7 * rand(i, c * 7 + 2), a = (v - born) / life;
        if (a <= 0 || a >= 1) { d.set(i, 0, 0, 0, 0); continue; }
        const sx = 0.62 + 0.85 * rand(i, c * 7 + 3), px = Math.max(0.17, sx - (0.5 + 0.5 * rand(i, c * 7 + 4)) * a);
        const p = L(px, 0.14 + (0.25 + 0.55 * rand(i, c * 7 + 5)) * Math.sin(Math.PI * Math.min(1, a * 0.85)) + 0.04 * Math.sin(a * 14 + i), c === 0 ? -0.1 : -0.06 + 0.3 * rand(i, c * 7 + 6));
        d.set(i, p.x, p.y, p.z, Math.min(1, a * 7, (1 - a) * 5, (px - 0.17) * 12), a * (9 + 5 * rand(i, c)) + i);
      }
      d.commit();
    });

    // the local: lids half down; the signal clears, it opens its eyes, rings and creeps off a step
    const go = inOut(v, 6.9, 1.0, 8.2, 0.75), awake = inOut(v, 6.3, 0.35, 8.2, 0.5);
    loc.group.position.copy(L(1.22 - 0.09 * go, 0.003 * Math.abs(Math.sin(v * 17)) * go, 0.19)); loc.group.rotation.z = -0.035 * wind * Math.sin(v * 13);
    loc.lid.position.y = (0.176 + 0.022 * awake) * u;
    loc.bell.rotation.z = 0.5 * wobble(v, 6.6, 1.6, 2) + 0.25 * wind * Math.sin(v * 15);
    const clear = v > 6.2 && v < 8.5;
    sig.red.material.color.setHex(clear ? 0x2c0c0a : 0xff3b30); sig.green.material.color.setHex(clear ? 0x3dff8a : 0x0c2a18);
  } };
}
export const SCENES = { 'q-express-passes': make };
