// 売り場 selling area (w1588550): the bed department, five made-up beds with price tags, a counter, an escalator and a
// sales assistant. Loop 10 s: 0-1.0 a man with shopping bags tests the first bed with a finger; 1.0-1.8 walks to the
// middle one; 1.8-3.0 sits, bounces twice, nods; 3.0-3.9 lies down for a moment, shoes over the end; 4.2 his eyes
// close; 4.2-5.6 she waits, looks at the ceiling, coughs; 5.0-6.6 the next customer presses the mattress beside him;
// 6.2-7.0 lamps go off one by one; 6.4-7.4 she covers him and hangs a price tag on his toe; 7.4-9.5 hold; fade, again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { beam, fader, joined } from './scene-kit.js';
import { bed, priceTag, counter, escalator, pendant, bulb, floorLamp, bag, blanket, floor, wall, plinth } from './q-bed-department-parts.js';
const LOOP = 10, S = 0.74, TOP = 0.17, TILT = 0.3;
const fy = (z) => (0.35 - z) * TILT;
const sm = EASE.smooth;
function make(ctx, spec, stage) {
  const u = stage.u, s = u * S, group = new THREE.Group(), { L } = places(stage, group);
  const F = (x, y, z) => L(x, y + fy(z), z);          // a point y above the sloping floor
  const still = new THREE.Group();                    // what never moves: joined into one mesh below
  const add = (o, x, y, z, ry = 0, into = group) => { o.position.copy(F(x, y, z)); o.rotation.y = ry; into.add(o); return o; };
  const fl = add(floor(u), 0.8, 0, -0.02, 0, still); fl.rotation.x = Math.atan(TILT);

  // the goods: five beds in two staggered rows, each with its own colour and a tag
  const beds = [[0.28, 0.11, 0.27, 0xc8485a], [0.81, 0.1, 0.58, 0x3d6fc4], [1.36, 0.13, 0.22, 0x5a9a48], [0.66, -0.29, 0.32, 0xd98a2a], [1.08, -0.29, 0.32, 0x8a58b0]];
  const B = beds.map(([x, z, w, c], i) => {
    const up = i > 2 ? 0.135 : 0;
    if (up) add(plinth(u), x, 0, z, 0, still);
    const b = add(bed(u, w, c), x, up, z, 0, i < 2 ? group : still); b.rotation.x = 0.16;
    const tag = priceTag(u, i < 3 ? 0.9 : 0.8); tag.position.set((i === 1 ? -0.2 : w * 0.2) * u, 0.135 * u, 0.115 * u); b.add(tag);
    if (i < 2) { b.updateMatrixWorld(true); const own = b.children[0]; tag.material = own.material; joined(b); }
    return { b };
  });
  add(wall(u), 0.93, 0, -0.41, 0, still);
  const dusk = add(new THREE.Mesh(new THREE.PlaneGeometry(1.12 * u, 0.93 * u), new THREE.MeshBasicMaterial({ color: 0x0c1024, transparent: true, opacity: 0, depthWrite: false })), 0.93, 0.465, -0.405);
  dusk.name = 'dusk';
  add(counter(u), 0.34, 0, -0.29, 0, still);
  add(escalator(u), 1.22, 0, -0.33, 0, still);
  add(floorLamp(u), 0.51, 0, -0.14, 0, still);
  const lamps = [0.42, 0.87, 1.3].map((x, i) => {
    const y = 0.86 - fy(-0.22); add(pendant(u), x, y, -0.22, 0, still);
    const b = add(bulb(u), x, y - 0.005, -0.22); const c = add(beam(u, { len: 0.55, r0: 0.04, r1: 0.19, color: 0xffe6b0 }), x, y - 0.02, -0.22); c.rotation.z = -Math.PI / 2;
    return { b, c };
  });

  still.updateMatrixWorld(true);
  const flat = []; still.traverse((o) => { if (o.isMesh && o.name !== 'shade') flat.push(o); });
  const one = flat[0].material; for (const m of flat) { still.attach(m); m.material = one; }
  group.add(joined(still));

  const man = toy(s, { age: 'adult', hair: 'bald-with-sides', hairColor: 'brown', outfit: 'suit', top: 0x4a5262, bottom: 0x3a4050, tie: 0xb03038, mustache: true });
  const lady = toy(s, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'suit', top: 0x8c1f45, bottom: 0x2a2030, skirt: true });
  const next = toy(s, { age: 'elder', hair: 'curly', hairColor: 'grey', outfit: 'sweater', top: 0x4f9a86, bottom: 0x6a5a48, skirt: true, glasses: true, skin: 'tan' });
  group.add(man.group, lady.group, next.group);
  const bags = [bag(u, 0xe0662a), bag(u, 0x2f7ac0)]; group.add(...bags);
  const cover = blanket(u), toe = priceTag(u, 1.15); group.add(cover, toe);
  const fMan = fader(man.group), fCov = fader(cover), fToe = fader(toe), fNext = fader(next.group), fBags = bags.map(fader);

  const Z = 0.11;
  const walkTo = (keys, v) => { let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], f = sm(between(v, a[0], b[0])); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), Math.hypot(b[1] - a[1], b[2] - a[2]), Math.sin(Math.PI * between(v, a[0], b[0]))]; };
  const set = (t, x, y, z, ry) => { t.group.position.copy(F(x, y, z)); t.group.rotation.set(0, ry, 0); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { sit: [1.85, 0.4], lie: [3.15, 0.7], cov: [6.3, 0.6], tag: [6.9, 0.55] });
    const there = 1 - between(v, 9.45, 9.75) + between(v, 9.75, 9.76) * 0;
    const vis = v < 9.75 ? there : 0, fresh = v < 0.35 ? v / 0.35 : vis;
    man.reset(); man.idle(t, LOOP);
    const w = walkTo([[0, 0.5, 0.24], [0.95, 0.5, 0.24], [1.85, 0.74, 0.27], [LOOP, 0.74, 0.27]], v);
    const sit = T.sit, lie = T.lie;
    const bounce = bump(v, 2.3, 0.3) + bump(v, 2.65, 0.3);
    // standing -> sitting on the front edge -> swung over sideways until he lies along the bed
    const sx = w[0], sz = lerp(w[1], Z + 0.075, sit);
    set(man, sx, bounce * 0.035, sz, v < 0.95 ? -2.0 : v < 1.85 ? lerp(-2.0, 1.4, sm(between(v, 0.95, 1.15))) * (1 - sm(between(v, 1.6, 1.85))) : 0);
    if (v > 0.95 && v < 1.85) { man.legs((v - 0.95) * 1.6, w[3]); }
    man.sit(sit * (1 - lie), TOP * u);
    if (lie > 0) {
      const to = F(1.14, TOP + 0.055, Z + 0.02), from = man.group.position.clone();
      man.group.position.lerpVectors(from, to, lie); man.group.position.y += Math.sin(Math.PI * lie) * 0.14 * u;
      man.group.rotation.z = lie * Math.PI / 2;
    }
    const nod = bump(v, 2.75, 0.3) * 0.3;
    man.face(v > 4.2 && v < 9.8 ? 'asleep' : v > 2.2 && v < 3 ? 'smile' : 'neutral', 1);
    man.look(v < 0.95 ? -0.1 : 0, v < 0.95 ? -0.25 : -nod, 0);
    const poke = inOut(v, 0.15, 0.3, 0.75, 0.2), press = bump(v, 0.45, 0.25);
    if (poke > 0.01) man.arm('R', [-0.06 * s, (0.43 - press * 0.04) * s, 0.24 * s], poke);
    if (lie > 0.5) for (const [side, x] of [['R', -0.025], ['L', 0.025]]) man.arm(side, [x * s, 0.47 * s, 0.14 * s], sm(between(lie, 0.5, 1)));
    B[0].b.scale.y = 1 - press * 0.1;
    B[1].b.scale.y = 1 - bounce * 0.12 - bump(v, 5.75, 0.45) * 0.07;
    fMan(fresh);

    // the bags: in his hands while he shops, then left on the floor before the bed
    bags.forEach((b, i) => {
      const side = i ? 'L' : 'R', down = sm(between(v, 1.75, 2.05));
      const held = man.handPos(side).applyEuler(man.group.rotation).add(man.group.position);
      b.position.lerpVectors(v < 2.05 ? held : F(0, 0, 0), F(0.455 + i * 0.09, 0.14, 0.3 + i * 0.01), v < 2.05 ? down : 1);
      if (i === 0 && poke > 0) b.visible = false;
      fBags[i](i === 0 && v < 0.9 ? 0 : fresh);
    });

    // the assistant waits, looks up, coughs, serves round him, covers him, tags him
    lady.reset(); lady.idle(t, LOOP);
    const lw = walkTo([[0, 1.2, -0.06], [5.0, 1.2, -0.06], [5.5, 1.27, -0.06], [6.0, 1.27, -0.06], [6.5, 0.98, -0.07], [8.9, 0.98, -0.07], [9.6, 1.2, -0.06], [LOOP, 1.2, -0.06]], v);
    set(lady, lw[0], 0, lw[1], -0.25);
    if (lw[2] > 0.01 && lw[3] > 0.01) lady.legs(v * 1.7, lw[3]);
    const up = inOut(v, 4.3, 0.3, 4.75, 0.25), cough = bump(v, 4.95, 0.22) + bump(v, 5.2, 0.22);
    lady.face(v > 4.3 && v < 6.4 ? 'thinking' : 'smile', 1); lady.look(-0.35 * (1 - up), up * 0.45 - (1 - up) * 0.12 - cough * 0.2, 0);
    lady.lean(cough * 0.16 + inOut(v, 6.35, 0.35, 7.35, 0.3) * 0.22, 0);
    lady.arm('L', [0.02 * s, 0.6 * s, 0.17 * s], inOut(v, 4.85, 0.2, 5.35, 0.2));
    const give = inOut(v, 6.35, 0.35, 7.4, 0.35);
    if (give > 0.01) { lady.arm('R', [(-0.2 + 0.12 * T.tag) * s, (0.46 - T.tag * 0.02) * s, 0.24 * s], give); lady.arm('L', [(0.02 + 0.16 * T.tag) * s, 0.44 * s, 0.24 * s], give); }

    // the next customer comes along behind the bed and presses it too
    next.reset(); next.idle(t, LOOP);
    const nw = walkTo([[0, 1.42, -0.1], [4.9, 1.42, -0.1], [5.6, 0.99, -0.06], [6.1, 0.99, -0.06], [6.8, 0.55, -0.12], [LOOP, 0.55, -0.12]], v);
    set(next, nw[0], 0, nw[1], lerp(-1.2, -0.2, sm(between(v, 5.45, 5.75)) - sm(between(v, 6.0, 6.45))) );
    if (nw[3] > 0.01 && nw[2] > 0.01) next.legs(v * 1.8, nw[3]);
    const feel = inOut(v, 5.6, 0.2, 6.0, 0.2);
    next.lean(feel * 0.3, 0); next.look(0, -feel * 0.4, 0); next.face('thinking', 1);
    next.arm('R', [-0.08 * s, (0.36 - bump(v, 5.8, 0.3) * 0.04) * s, 0.27 * s], feel);
    fNext(between(v, 4.9, 5.15) * (1 - between(v, 6.55, 6.85)));

    // lamps out one by one, and back for the next round
    const dim = (at) => 1 - sm(between(v, at, at + 0.2)) + sm(between(v, 9.55, 9.95));
    lamps.forEach((l, i) => { const k = dim(6.2 + [2, 1, 0][i] * 0.35); l.b.material.color.setHex(0x55565c).lerp(new THREE.Color(0xfff2c4), k); l.c.set(k * 0.2, 0); });
    dusk.material.opacity = 0.62 * (1 - (dim(6.2) + dim(6.55) + dim(6.9)) / 3);

    // blanket down over him, then the tag on his toe
    const c = T.cov, gone = v < 9.75 ? vis : 0;
    cover.position.copy(F(lerp(1.02, 0.87, c), TOP + lerp(0.3, -0.012, c), lerp(-0.08, Z + 0.035, c)));
    cover.scale.set(lerp(0.35, 1.05, c), lerp(1.2, 1, c), lerp(0.4, 1, c));
    fCov(between(v, 6.3, 6.45) * gone);
    const hand = lady.handPos('R').applyEuler(lady.group.rotation).add(lady.group.position);
    toe.position.lerpVectors(hand, F(1.085, TOP + 0.085, Z + 0.15), T.tag);
    toe.rotation.z = Math.sin(v * 9) * 0.35 * bump(v, 7.45, 1.1);
    fToe(between(v, 6.55, 6.7) * gone);
  } };
}
export const SCENES = { 'q-bed-department': make };
