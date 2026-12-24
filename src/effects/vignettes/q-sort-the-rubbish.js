// ごみ rubbish (w1369900): a Japanese side street in the early morning, four bins with a picture each. A man in a bathrobe
// shuffles up with a bulging clear bag (0-1.5) and heaves it over the first bin (1.5-2.1); a small old lady with a broom is
// suddenly there (1.7). He sets it down and opens it (2.4-3.2): bottle (3.2), can (3.95), tied newspaper (4.7), banana peel
// under the crow net (5.5). A rubber duck: both think (6.3-7.3); she takes it (7.7), pockets it, nods. Hold, fade. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, fader } from './scene-kit.js';
import * as P from './q-sort-the-rubbish-parts.js';

const LOOP = 10, BINZ = -0.1, BOT = 0.955, CAN = 0.787, PAP = 0.619, FOOD = 0.451, BS = 1.1, K = 1.3;
const sm = (v, a, b) => EASE.smooth(between(v, a, b));
const mix = (a, b, k, hop = 0) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + hop * 4 * k * (1 - k), lerp(a[2], b[2], k)];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(P.street());
  const bins = [[FOOD, 0x8a6a44, 'apple'], [PAP, 0x3a78c8, 'paper'], [CAN, 0xf0ae20, 'can'], [BOT, 0xcc4a3c, 'bottle']].map(([x, c, k]) => {
    const b = P.bin(c, k); b.position.set(x, 0, BINZ); b.scale.setScalar(BS); root.add(b);
    return b;
  });
  const sh = shadow(1, { w: 0.86, d: 0.24 }); sh.position.set((FOOD + BOT) / 2, 0.012, BINZ + 0.02); sh.set(1); root.add(sh);
  const net = P.net(); net.position.set(FOOD, 0.343, BINZ - 0.075); net.scale.setScalar(BS); root.add(net);
  const man = toy(u, { age: 'adult', hair: 'curly', hairColor: 'black', outfit: 'dress', top: 0x2f6a6e, bottom: 0x2f6a6e, shoes: 0x8a5a3a, trim: 0xf2e6c8, mustache: true });
  const lady = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'dress', top: 0x7a5a9a, bottom: 0x7a5a9a, shoes: 0x3a2a30, glasses: true });
  group.add(man.group, lady.group);
  const scaled = (parent, m, k = 1) => { m.scale.setScalar(u * k); parent.add(m); return m; };
  scaled(man.group.getObjectByName('torso'), P.robe()); scaled(lady.group.getObjectByName('torso'), P.apron());
  scaled(man.head, P.tufts(0x241a18, man.dims.headR / u, man.dims.headY / u));
  const bag = P.bag(); root.add(bag.group);
  const items = { bottle: P.bottle(), can: P.can(), paper: P.paper(), banana: P.banana(), duck: P.duck() };
  for (const m of Object.values(items)) { root.add(m); m.scale.setScalar(K); }
  const broom = P.broom(); root.add(broom);
  const fm = fader(man.group), fl = fader(lady.group), fb = fader(bag.group), fi = Object.values(items).map((m) => fader(m)), fr = fader(broom);
  // a plan point in a person's own frame
  const own = (who, p) => { const g = who.group, q = L(...p).sub(g.position), c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y); return [(q.x * c - q.z * s) / g.scale.x, q.y / g.scale.x, (q.x * s + q.z * c) / g.scale.x]; };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const out = 1 - between(v, 9.45, 9.95), inMan = between(v, 0, 0.45) * out, inLady = between(v, 1.65, 1.95) * out;
    fm(inMan); fb(inMan); fl(inLady); fr(inLady);
    // ---- the man ----
    man.reset(); man.idle(t, LOOP);
    const walk = sm(v, 0, 1.5), mx = lerp(1.45, 1.33, walk);
    man.group.position.copy(L(mx, -0.008, 0.07)); man.group.rotation.y = lerp(-0.9, -0.3, sm(v, 1.3, 1.8));
    man.legs(v * 1.4, inOut(v, 0, 0.3, 1.2, 0.3));
    // ---- the bag: carried, heaved toward the first bin, set down ----
    const heave = sm(v, 1.5, 2.05), down = sm(v, 2.45, 2.95), open = sm(v, 2.95, 3.25);
    const carried = [mx - 0.21, 0.09 + 0.012 * Math.abs(Math.sin(v * 9)) * (1 - walk), 0.17], high = [1.08, 0.36, 0.08], floor = [1.16, 0.0, 0.21];
    const at = mix(mix(carried, high, heave), floor, down);
    bag.group.position.set(...at); bag.group.rotation.z = 0.45 * heave * (1 - down) + 0.05 * wobble(v, 2.95, 0.6, 3);
    bag.group.scale.set(1.22 + 0.07 * bump(v, 2.9, 0.3), 1.22 - 0.1 * bump(v, 2.9, 0.3), 1.22);
    bag.flaps.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * 1.5 * open; });
    const neck = [at[0] + 0.02 - 0.1 * heave * (1 - down), at[1] + 0.3, at[2]];
    // ---- taking things out, one by one ----
    const up = [1.14, 0.47, 0.22], inBag = (dx, dy, dz) => [at[0] + dx, at[1] + dy, at[2] + dz];
    let hand = neck, holding = 1 - sm(v, 3.0, 3.2);
    const sort = (m, s, from, to, spin, lift = 0.09) => {
      const take = sm(v, s, s + 0.33), fly = between(v, s + 0.33, s + 0.75), inside = inBag(...from);
      const p = fly > 0 ? mix(up, to, EASE.smooth(fly), lift) : mix(inside, up, take);
      m.position.set(...p); m.rotation.set(0, 0, lerp(spin[0], spin[1], EASE.smooth(fly)) + 0.08 * wobble(v, s + 0.75, 0.5, 4));
      const k = sm(v, s - 0.2, s) * (1 - sm(v, s + 0.4, s + 0.6));
      if (k > 0) { hand = mix(neck, take < 1 ? p : up, k); holding = Math.max(holding, k); }
    };
    sort(items.bottle, 3.2, [-0.055, 0.17, 0.03], [BOT, 0.43, BINZ + 0.02], [0.7, -0.12]);
    sort(items.can, 3.95, [0.065, 0.18, 0.04], [CAN, 0.395, BINZ + 0.03], [-0.6, 6.5]);
    sort(items.paper, 4.7, [0.0, 0.17, -0.03], [PAP, 0.4, BINZ + 0.02], [0.4, -0.2], 0.11);
    sort(items.banana, 5.45, [-0.012, 0.23, 0.04], [FOOD, 0.385, BINZ + 0.035], [1.2, 0]);
    // the duck: held up, thought about, tossed to her, into the apron pocket
    const show = sm(v, 6.3, 6.8), toss = between(v, 7.35, 7.8), pocket = sm(v, 8.0, 8.35);
    const held = [1.1, 0.65, 0.2], hers = [0.4, 0.47, 0.17], inPocket = [0.262, 0.275, 0.2];
    const duck = pocket > 0 ? mix(hers, inPocket, pocket) : toss > 0 ? mix(held, hers, EASE.smooth(toss), 0.14) : mix(inBag(0.035, 0.215, 0.05), held, show);
    items.duck.position.set(...duck); items.duck.rotation.set(0, 0.25 * (1 - pocket), 0.12 * bump(v, 6.8, 0.6) - 0.1 * pocket);
    items.duck.scale.setScalar(K + 0.05 - 0.3 * pocket);
    const kd = sm(v, 6.1, 6.3) * (1 - sm(v, 7.5, 7.9));
    if (kd > 0) { hand = mix(neck, show < 1 || toss > 0 ? mix(duck, held, toss) : duck, kd); holding = Math.max(holding, kd); }
    fi.forEach((f) => f(inMan));
    // ---- his arm, head and face ----
    const reach = Math.max(0, (0.45 - hand[1]) * 2.2) * holding;
    man.lean(0.3 * reach + 0.05 * (1 - walk), 0.06 * holding);
    man.arm('R', own(man, [hand[0] + 0.012, hand[1], hand[2] - 0.02]), Math.max(holding, 1 - sm(v, 3.0, 3.2)));
    const think = inOut(v, 6.6, 0.3, 7.25, 0.2);
    man.face(think > 0.5 ? 'thinking' : v > 8 ? 'smile' : 'neutral', 1); man.blink(bump(v, 1.1, 0.2) + bump(v, 4.4, 0.2) + bump(v, 8.9, 0.2));
    man.look(v < 1.7 ? -0.3 : -0.5 + 0.15 * think, -0.22 * holding * (1 - show) - 0.1 + 0.15 * think, 0.14 * think);
    // ---- the old lady ----
    lady.reset(); lady.idle(t + 1.3, LOOP);
    lady.group.scale.setScalar(0.92);
    lady.group.position.copy(L(0.255, -0.008 + 0.06 * bump(v, 1.65, 0.45), 0.07)); lady.group.rotation.y = 0.3;
    const stop = inOut(v, 2.05, 0.3, 2.9, 0.3), lift = inOut(v, 5.35, 0.45, 6.2, 0.4), take = sm(v, 7.4, 7.75) * (1 - sm(v, 8.35, 8.7));
    net.rotation.x = -1.15 * lift;
    let lh = [0.4, 0.4, 0.14];
    if (lift > 0) lh = [FOOD - 0.06, 0.33 + 0.14 * lift, BINZ + 0.08 - 0.06 * lift];
    if (take > 0) lh = mix(hers, [inPocket[0] + 0.03, inPocket[1] + 0.03, inPocket[2]], pocket);
    lady.arm('L', own(lady, lh), Math.max(stop, lift, take));
    const tap = bump(v, 2.05, 0.35);
    broom.position.set(0.158, 0.0 + 0.03 * tap + 0.06 * bump(v, 1.65, 0.45), 0.13); broom.rotation.z = -0.04 - 0.03 * tap;
    lady.arm('R', own(lady, [0.152, 0.4 + 0.03 * tap + 0.06 * bump(v, 1.65, 0.45), 0.13]), 1);
    lady.face(think > 0.5 ? 'thinking' : v > 7.8 ? 'smile' : 'neutral', 1); lady.blink(bump(v, 3.3, 0.2) + bump(v, 7.0, 0.2) + bump(v, 9.1, 0.2));
    const nod = bump(v, 8.45, 0.35) + bump(v, 8.85, 0.35);
    lady.look(0.45 - 0.15 * take, -0.25 * nod - 0.2 * lift - 0.25 * pocket * take + 0.1 * think, -0.14 * think);
  } };
}
export const SCENES = { 'q-sort-the-rubbish': make };
