// 高校生 senior high school student (w1283510): a gold embankment after school. Three students in uniform (white shirt,
// loose navy tie) sit in a row on the slope with a bat and bag, a guitar case, books and a can; a bicycle at a post; the
// river glitters and a train crosses the bridge against a great orange sun. Loop 9 s: 0.6 the middle boy throws a pebble
// (lands 2.0), 1.6 the first plays chords in the air, 3.0 the girl points at the sunset, 4.6-8.2 all sit still and watch
// it, hair and ties in the wind (the key picture), 8.2-9 they come back to themselves.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, glow, fader, joined } from './scene-kit.js';
import { ball, ring, still } from './toy-people-kit.js';
import { yAt, bank, grass, river, sun, farBank, bridge, train, collarTie, bag, bat, guitarCase, books, bicycle } from './q-riverbank-uniforms-parts.js';

const LOOP = 9, SEAT = 0.118, TAU = Math.PI * 2;
const WHO = [
  { x: 0.39, z: 0.04, ry: 0.82, opts: { hair: 'short', hairColor: 'black' } },
  { x: 0.73, z: 0.06, ry: 0.72, opts: { hair: 'sidepart', hairColor: 'brown', skin: 'warm' } },
  { x: 1.07, z: 0.04, ry: 0.66, opts: { hair: 'long', hairColor: 'black', skirt: true } },
];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const zero = () => add(new THREE.Group(), 0, 0, 0);
  const scenery = zero();
  scenery.add(bank(u));
  const sunMesh = sun(u, 0.27); add(sunMesh, 1.12, 0.68, -0.5);
  const water = river(u, (1.12 - 0.2) / 1.4); add(water, 0.9, 0.27, -0.3); water.scale.y = 1.25; water.rotation.x = -0.55;
  const still0 = [add(farBank(u), 0, 0.075, -0.42), add(bridge(u), 0, 0.075, -0.4)];
  const tr = add(train(u), 1.2, 0, -0.39), trFade = fader(tr);
  const blades = grass(u); group.add(blades);

  const kids = WHO.map((w, i) => {
    const t = toy(u, { age: 'adult', outfit: 'tee', top: 0xf6f4ee, trim: 0xd4d8e4, bottom: i === 2 ? 0x1e2750 : 0x262c44, shoes: 0x3a2620, ...w.opts });
    t.group.scale.set(1.04, 1.1, 1.04); add(t.group, w.x, 0, w.z); t.group.rotation.y = w.ry; t.head.scale.setScalar(0.9);
    const tie = collarTie(u); t.group.getObjectByName('torso').add(tie.group);
    const sh = shadow(u, { w: 0.42, d: 0.16 }); add(sh, w.x - 0.13, yAt(w.z + 0.13) + 0.012, w.z + 0.13); sh.rotation.set(0.42, 0.5, 0);
    return { t, tie, sh, w };
  });
  const prop = (o, x, z, ry = 0, dy = 0) => { add(o, x, yAt(z) + dy, z); o.rotation.y = ry; return o; };
  const bg1 = prop(bag(u), 0.34, 0.24, 0.3, -0.008); bg1.rotation.x = 0.15;
  const bt = prop(bat(u), 0.545, 0.2, 0, -0.005); bt.rotation.set(-0.2, 0, -0.3);
  const gc = prop(guitarCase(u), 0.21, 0.02, 0.3, -0.015); gc.rotation.z = -0.14; gc.scale.setScalar(1.15);
  const bg2 = prop(bag(u), 0.71, 0.27, -0.15, -0.008); bg2.rotation.x = 0.15;
  const bk = prop(books(u), 1.1, 0.27, -0.25, -0.006); bk.rotation.x = 0.12;
  const bg3 = prop(bag(u), 1.32, 0.22, -0.5, -0.01);
  const bike = prop(bicycle(u), 1.41, -0.06, -0.2, 0.02); bike.scale.setScalar(1.12); bike.rotation.z = -0.04;

  // everything that never moves: one material, one mesh
  const fixed = zero();
  for (const m of [...still0, bg1, bt, gc, bg2, bk, bg3, bike]) { m.material = still0[0].material; fixed.add(m); m.position.sub(fixed.position); }
  joined(fixed);
  const pebble = still(u, [[ball(0.017, 0, 0, 0, 1.2, 0.8, 1), 0x6a5a5a]], 'pebble'); group.add(pebble); pebble.userData.flies = true;
  const splash = still(u, [[ring(0.04, 0.005), 0xfff0c0]], 'splash', { glow: 0.8 }); group.add(splash); splash.userData.flies = true;
  const motes = still(u, Array.from({ length: 14 }, (_, i) => [ball(0.0045, rand(i, 1) * 0.9, rand(i, 2) * 0.5, rand(i, 3) * 0.3), 0xffe6a0]), 'motes', { glow: 0.9 });
  group.add(motes); motes.userData.flies = true;
  const warm = glow(u, { color: 0xff9a3c, w: 1.5, h: 0.5, power: 2 }); add(warm, 0.95, 0.42, -0.45);
  const V = new THREE.Vector3(), rel = new THREE.Vector3();

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    water.userData.phase.value = ph; warm.set(0.3 + 0.08 * Math.sin(TAU * ph));
    const calm = inOut(v, 4.4, 0.9, 8.1, 0.85), wind = Math.sin(TAU * ph * 4) * 0.6 + Math.sin(TAU * ph * 9 + 1) * 0.4;
    for (let i = 0; i < 260; i++) {
      const x = 0.19 + rand(i, 5) * 1.31, z = -0.19 + rand(i, 6) * 0.54;
      blades.set(i, L(x, 0, 0).x, L(0, yAt(z) - 0.006, 0).y, L(0, 0, z).z, 0.45 + 0.7 * rand(i, 7), -0.28 - 0.2 * Math.sin(TAU * ph * 4 - x * 6) - 0.3 * (rand(i, 8) - 0.5));
    }
    blades.commit();
    motes.position.copy(L(0.3 + 0.12 * Math.sin(TAU * ph), 0.22 + 0.04 * Math.sin(TAU * ph * 2), 0.1));
    // the train crosses once, right to left, fading in and out at the ends of the bridge
    const x = lerp(1.32, 0.42, between(v, 1.2, 7.6));
    tr.position.copy(L(x, 0.075, -0.385)); trFade(Math.min(between(v, 1.2, 1.9), 1 - between(v, 6.9, 7.6)));

    kids.forEach(({ t, tie }, i) => {
      t.reset(); t.idle(time + i, LOOP); t.sit(1, SEAT * u);
      t.face(calm > 0.5 ? 'smile' : 'neutral', calm > 0.5 ? 0.6 : 0.3); t.blink(bump(v, 1.1 + i * 0.5, 0.2) + bump(v, 6 + i * 0.6, 0.24));
      tie.pivot.rotation.set(-0.12 - 0.1 * Math.abs(wind), 0, 0.16 + 0.2 * Math.sin(TAU * ph * 4 - i * 1.3));
    });
    const [b, a, c] = kids.map((k) => k.t);
    // heads: at their own business first, then all to the sun (their left, up a little)
    a.look(lerp(0.2, 0.42, calm), lerp(0, 0.1, calm), 0.03 * wind);
    b.look(lerp(-0.25 * inOut(v, 1.5, 0.5, 3.2, 0.5), 0.42, calm), lerp(-0.2 * inOut(v, 1.5, 0.4, 3, 0.4), 0.14, calm), 0.05 * Math.sin(TAU * v * 1.6) * inOut(v, 1.8, 0.4, 3.2, 0.4) + 0.03 * wind);
    c.look(lerp(-0.5 * inOut(v, 2.8, 0.4, 3.6, 0.4) + 0.5 * inOut(v, 3.2, 0.5, 8.2, 0.7), 0.1, calm), lerp(0.05, 0.12, calm), 0.03 * wind);
    const P = (x, y, z) => [x * u, y * u, z * u];          // in a person's own frame
    // the throw: hand back over the shoulder, then forward
    const back = EASE.smooth(between(v, 0.4, 1.05)), fling = EASE.smooth(between(v, 1.05, 1.35)), after = EASE.smooth(between(v, 1.7, 2.4));
    const hand = [lerp(-0.25, -0.02, fling), lerp(0.55, 0.45, fling), lerp(-0.08, 0.27, fling)];
    a.arm('R', P(...hand), back * (1 - after)); a.lean(-0.08 * back * (1 - fling) + 0.12 * fling * (1 - after), 0);
    // chords in the air
    const play = inOut(v, 1.5, 0.5, 3.3, 0.5), strum = Math.sin(TAU * v * 2.2);
    b.arm('L', P(0.25, 0.47, 0.12 + 0.012 * Math.sin(TAU * v * 1.1)), play);
    b.arm('R', P(-0.03 + 0.012 * strum, 0.33 + 0.045 * strum, 0.19), play);
    // she shows the sunset
    const pt = inOut(v, 3.0, 0.6, 4.5, 0.6);
    c.arm('L', P(0.35, 0.6, 0.08), pt);
    for (const k of kids) k.t.flush?.();

    // the pebble: in his hand, then a long arc down into the river
    const fly = between(v, 1.22, 2.05);
    a.group.updateMatrix(); V.copy(a.handPos('R')).applyMatrix4(a.group.matrix);
    pebble.visible = v > 0.45 && fly < 1;
    if (fly <= 0) pebble.position.copy(V).add(rel.set(0, 0.02 * u, 0.02 * u));
    else { const to = L(1.3, 0.3, -0.29), from = L(0.9, 0.6, 0.16); pebble.position.lerpVectors(from, to, fly); pebble.position.y += 0.2 * u * 4 * fly * (1 - fly); }
    const s = between(v, 2.05, 2.9);
    splash.visible = s > 0 && s < 1; splash.position.copy(L(1.3, 0.31, -0.27)); splash.scale.setScalar(0.2 + 1.3 * EASE.out(s)); splash.rotation.x = 0.35;
    splash.scale.y *= 1 - 0.8 * s;
  } };
}
export const SCENES = { 'q-riverbank-uniforms': make };
