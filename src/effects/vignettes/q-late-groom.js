// 遅れる (w1589040) [characters]: a garden chapel, everything ready for far too long, loop 10 s. 0-4.4 (the key picture) the
// bride taps her foot under the flower arch, the registrar turns his book round and reads it from the back, her mother waits, an
// uncle sleeps, the candles are stumps; beside the bride an empty place in a ring of light, and the groom is still far to the
// right, running, one shoe in his hand. 4.4-5.8 he sprints up, brakes, 6.0 bows deeply in the empty place, 7.2-8.8 she picks a
// leaf from his hair. 9.4 he fades and is far off again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, beam, fader, joined } from './scene-kit.js';
import { floor, lawn, arch, chair, candles, book, robe, bouquet, hat, shoe, dressShoe, sock, clip, leaf, lighten, dais } from './q-late-groom-parts.js';

const LOOP = 10, P = 0.86, SPOT = [1.07, 0.05];                        // P: the people's size; SPOT: the groom's empty place

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const S = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  root.add(...lawn(u), arch(u, 0.92, -0.25, 0.28, 0.74), dais(u, 0.93, -0.19, 0.1));
  const lights = candles(u, [[0.64, 0.22, 0.18], [0.33, 0.25, 0.14]]); root.add(lights.group);
  const person = (opts, x, z, ry) => { const t = toy(u, opts); t.group.scale.setScalar(opts.size ?? P); t.group.position.copy(S(x, floor(z), z)); t.group.rotation.y = ry; root.add(t.group); return t; };
  const bride = person({ age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'weddingDress' }, 0.78, 0.04, 0.3);
  const priest = person({ age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'suit', top: 0x2b2333, bottom: 0x2b2333, tie: 0xf4f0e8, glasses: true }, 0.93, -0.19, 0);
  priest.group.position.y += 0.1 * u;
  const mum = person({ age: 'elder', hair: 'curly', hairColor: 'grey', size: 0.76, outfit: 'dress', top: 0x8d5aa8 }, 0.22, 0.02, 0.6);
  const uncle = person({ age: 'adult', hair: 'bald-with-sides', hairColor: 'brown', size: 0.76, outfit: 'suit', top: 0x8a6a48, bottom: 0x6a5038, tie: 0x2f7d80, mustache: 0x5a3a24 }, 0.47, 0.17, 0.4);
  const groom = person({ age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'weddingSuit', tie: 0xc8303a, shoes: 0xa8581e }, 1.42, -0.1, -1.4);
  const SEAT = 0.17;
  for (const t of [mum, uncle, bride, priest, groom]) t.head.traverse((o) => { if (o.name === 'toy-head') lighten(o, 0.0106 * u); if (o.name === 'toy-torso') lighten(o, 0.008 * u); });
  for (const [t, seat] of [[mum, SEAT], [uncle, SEAT + 0.01]]) { const c = chair(u, seat); c.position.copy(t.group.position); c.rotation.y = t.group.rotation.y; c.scale.setScalar(0.76); root.add(c); }
  // what never moves is one mesh (one draw call)
  const still = new THREE.Group(), stands = lights.group.getObjectByName('candle-stands'); still.name = 'set';
  const fixed = [stands, ...root.children.filter((o) => ['petals', 'arch', 'step', 'garden-chair'].includes(o.name))];
  for (const m of fixed) { m.material = fixed[1].material; still.add(m); }
  root.add(joined(still));
  priest.group.add(robe(u));
  const tome = book(u); priest.group.add(tome);
  const posy = bouquet(u); bride.group.add(posy);
  mum.head.add(hat(u, mum.dims.headR / u, mum.dims.headY / u + mum.dims.headR / u * 0.72));
  const tap = shoe(u); tap.name = 'bride-toe'; tap.scale.set(0.8, 0.8, 0.85); tap.geometry.attributes.color.array.fill(0.85); root.add(tap);
  const held = dressShoe(u), foot = sock(u), band = clip(u); held.scale.setScalar(1.3); groom.group.add(held, foot, band);
  const fadeGroom = fader(groom.group);
  const hy = groom.dims.headY / u, hr = groom.dims.headR / u;
  const tuft = [[-0.07, hy + hr * 0.98, 0.02, -0.5, 0x6da03a], [0.035, hy + hr * 1.04, 0.0, 0.6, 0xe08a1e]].map(([x, y, z, rz, c]) => { const l = leaf(u, c); l.position.set(x * u, y * u, z * u); l.rotation.z = rz; groom.head.add(l); return l; });
  const picked = leaf(u, 0xd4701a); root.add(picked); const fadePicked = fader(picked);
  // the empty place: a ring on the petals and a shaft of light on it
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13 * u, 0.016 * u, 10, 56), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true }));
  ring.name = 'light-ring'; ring.rotation.x = -Math.PI / 2 + 0.55; ring.position.copy(S(SPOT[0], floor(SPOT[1]) + 0.04, SPOT[1])); root.add(ring);
  const pool = glow(u, { color: 0xffe9a0, w: 0.34 }); pool.rotation.x = ring.rotation.x; pool.position.copy(ring.position); root.add(pool);
  const shaft = beam(u, { len: 0.85, r0: 0.03, r1: 0.11, color: 0xfff0b8 }); shaft.rotation.z = -Math.PI / 2; shaft.position.copy(S(SPOT[0], 0.95, SPOT[1])); root.add(shaft);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { far: [0, 4.4, 'linear'], dash: [4.4, 1.3, 'out'], turn: [5.6, 0.45], flip: [1.5, 0.7], back: [6.4, 0.7], out: [9.45, 0.45] });
    const see = inOut(v, 4.4, 0.5, 9.0, 0.7);                        // they see him coming
    // ---- the groom: far away, then up the petals into his place
    const x = lerp(lerp(1.52, 1.4, T.far), SPOT[0], T.dash), z = lerp(lerp(-0.31, -0.24, T.far), SPOT[1], T.dash), size = lerp(lerp(0.68, 0.74, T.far), P, T.dash);
    groom.group.scale.setScalar(size);
    groom.reset(); groom.idle(t, LOOP);
    groom.group.position.copy(S(x, floor(z), z)); groom.group.rotation.y = lerp(-1.35, -0.3, T.turn);
    const run = 1 - between(v, 5.35, 5.75), phase = v < 4.4 ? v * 1.7 : 4.4 * 1.7 + T.dash * 2.2;
    groom.legs(phase, run);
    const skid = bump(v, 5.45, 0.55), bow = inOut(v, 6.0, 0.45, 6.65, 0.45), stoop = inOut(v, 7.1, 0.35, 8.55, 0.4);
    groom.lean(0.2 * run - 0.28 * skid + 0.95 * bow + 0.22 * stoop, 0.12 * stoop);
    groom.hop(0.035 * u * Math.abs(Math.sin(phase * Math.PI * 2)) * run);
    groom.face(v > 6.9 ? 'smile' : 'neutral', 1); groom.blink(bump(v, 2.6, 0.2) + bump(v, 8.0, 0.2));
    groom.look(0.1 * run, 0.05 - 0.35 * bow - 0.2 * stoop, -0.12 * stoop);
    const sw = Math.sin(phase * Math.PI * 2) * run;
    groom.arm('L', [0.27 * u, (0.45 + 0.05 * sw) * u, (0.12 + 0.1 * sw) * u], 1);
    groom.arm('R', [-0.15 * u, (0.42 - 0.04 * sw) * u, (0.08 - 0.13 * sw) * u], run);
    const hl = groom.handPos('L'); held.position.set(hl.x + 0.012 * u, hl.y + 0.01 * u, hl.z + 0.04 * u); held.rotation.set(0.25 + 0.3 * sw, 1.3, 0);
    // his ankles (as legs() puts them): the sock and the clip on the near leg
    const f = 2 * Math.PI * phase, ankle = S(0.053, 0.033 + run * 0.047 * Math.max(0, Math.cos(f)) + 0.02 * Math.abs(Math.sin(phase * Math.PI * 2)) * run, run * 0.085 * Math.sin(f));
    foot.position.copy(ankle); band.position.copy(ankle).y += 0.07 * u;
    const there = between(v, 0, 0.45) * (1 - T.out);
    fadeGroom(there);
    tuft.forEach((l, i) => { l.visible = there > 0.5 && !(i === 1 && v > 7.75); });
    // ---- the bride: taps her foot, looks at the empty place, then picks the leaf
    bride.reset(); bride.idle(t, LOOP);
    const pick = inOut(v, 7.2, 0.5, 8.35, 0.6), got = between(v, 7.75, 7.8);
    bride.lean(0, 0.18 * inOut(v, 7.2, 0.5, 8.0, 0.5));
    bride.look(lerp(0.55, 0.85, see) - 0.25 * T.turn * see, lerp(-0.3, 0.05, see), 0.1 * inOut(v, 2.6, 0.5, 4.0, 0.4));
    bride.face(v > 7.7 && v < 9.6 ? 'smile' : 'neutral', 1); bride.blink(bump(v, 1.2, 0.2) + bump(v, 3.4, 0.2) + bump(v, 6.6, 0.2));
    bride.arm('R', [0.0, 0.36 * u, 0.17 * u], 1);
    bride.arm('L', [lerp(0.07, lerp(0.24, 0.16, between(v, 7.8, 8.3)), pick) * u, lerp(0.37, 0.66, pick) * u, lerp(0.17, 0.1, pick) * u], 1);
    const br = bride.handPos('R'); posy.position.set(br.x + 0.03 * u, br.y + 0.01 * u, br.z + 0.04 * u);
    const tapping = (1 - T.dash) * between(v, 0.3, 0.6);
    tap.position.copy(S(0.735, floor(0.17) + 0.022 + 0.022 * Math.max(0, Math.sin(v * Math.PI * 4)) * tapping, 0.175)); tap.rotation.x = -0.55 * Math.max(0, Math.sin(v * Math.PI * 4)) * tapping;
    bride.group.updateMatrix(); const hand = bride.handPos('L').add(S(0, 0.035, 0.035)).applyMatrix4(bride.group.matrix);
    picked.position.copy(hand); picked.rotation.z = 0.4; fadePicked(got * (1 - T.out));
    // ---- registrar: turns the book over and reads it from the back
    priest.reset(); priest.idle(t, LOOP);
    const over = T.flip - T.back;
    priest.arm('L', [0.085 * u, 0.4 * u, 0.2 * u], 1); priest.arm('R', [-0.085 * u, 0.4 * u, 0.2 * u], 1);
    const pl = priest.handPos('L'), pr = priest.handPos('R');
    tome.position.set((pl.x + pr.x) / 2, pl.y + 0.035 * u + 0.05 * u * bump(v, 1.5, 0.7), pl.z + 0.02 * u);
    tome.rotation.set(-0.25, Math.PI * over, 0);
    priest.look(0.75 * inOut(v, 4.6, 0.4, 6.2, 0.4), -0.32 + 0.3 * inOut(v, 4.6, 0.4, 6.2, 0.4), 0.14 * inOut(v, 2.5, 0.4, 3.8, 0.4)); priest.face(over > 0.5 && v < 4.6 ? 'thinking' : 'neutral', 1); priest.blink(bump(v, 3.0, 0.2));
    // ---- mother waits, uncle sleeps
    mum.reset(); mum.idle(t, LOOP); mum.sit(1, SEAT * u);
    mum.look(lerp(0.55, 0.8, see), lerp(-0.08, 0.04, see), 0); mum.face(v > 7.8 && v < 9.6 ? 'smile' : 'neutral', 1); mum.blink(bump(v, 2.1, 0.2) + bump(v, 5.2, 0.2));
    const breathe = Math.sin(t * Math.PI * 2 / 3.333);
    uncle.reset(); uncle.sit(1, (SEAT + 0.01) * u); uncle.face('asleep', 1); uncle.blink(1);
    uncle.lean(0.06 + 0.03 * breathe, -0.06); uncle.look(-0.15, -0.3 - 0.07 * breathe, 0.3);
    // ---- the light on his place, the candle stumps
    const empty = 1 - 0.75 * between(v, 5.4, 6.0) * (1 - between(v, 9.5, 9.95));
    ring.material.opacity = 0.35 + 0.65 * empty; pool.set(0.55 * empty, 0); shaft.set(0.8 * empty, 0);
    lights.flames.forEach((m, i) => { const k = 1 + 0.18 * Math.sin(t * Math.PI * 2 * (i + 3) / 2.5 + i); m.scale.set(1, k, 1); });
  } };
}
export const SCENES = { 'q-late-groom': make };
