// おかしい funny (w1190860): a fairground evening, two distorting mirrors. A serious gentleman (grey suit, bowler,
// umbrella) adjusts his tie; his reflection has a pear head, a giraffe neck and tiny legs. He tips his hat, so does a
// wagon-wheel hat. He steps right: now he is a barrel with sail ears; he bends his knees and the belly runs down to his
// shoes. A snort, a try at being serious, then he and his reflection laugh till he holds on to his umbrella. His dog
// admires its own sausage self in the other mirror.
// Loop 10 s: tie 0-0.9, hat 1.0-2.1, twitch 2.2, step 2.7-3.5, knees 4.3-5.5, snort 5.8, laugh 6.7-9.1, back 9.2-10.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import * as P from './q-funny-mirror-parts.js';

const LOOP = 10, A = AGES.adult;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), { floorY } = P;
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(L(x, y, z)); group.add(o); return o; };
  const lamps = add(P.lamps(u, L)); add(P.boardwalk(u, L));
  const MZ = -0.13, Y0 = floorY(MZ);
  const frames = P.MIRRORS.map((m, i) => add(P.mirror(u, m, 'mirror-' + i), m.x, Y0, MZ));

  // the gentleman, and the same gentleman once for each mirror
  const gent = (name, eared = false) => {
    const t = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0x8b919e, bottom: 0x6d7382, tie: 0xb8323c, shoes: 0x241c1c });
    t.group.name = name;
    const hat = P.bowler(u); t.head.add(hat);
    const tash = P.moustache(u, A.R); t.head.add(tash);
    const umb = P.umbrella(u); t.group.add(umb);
    const ears = (eared ? [-1, 1] : []).map((s) => { const e = P.ear(u, 'ear-' + s); t.head.add(e); return e; });
    return { t, hat, tash, umb, ears };
  };
  const man = gent('man'); add(man.t.group);
  const refs = P.MIRRORS.map((m, i) => { const r = gent('reflection-' + i, i === 1); frames[i].add(r.t.group); r.warp = P.warp(r.t.group, frames[i], u, i + 1, m); return r; });
  const dog = toyDog(u); dog.group.scale.setScalar(0.62); add(dog.group);
  const dogRef = toyDog(u); dogRef.group.name = 'dog-reflection'; dogRef.group.scale.setScalar(0.6); frames[0].add(dogRef.group);
  const dogWarp = P.warp(dogRef.group, frames[0], u, 3, P.MIRRORS[0]);

  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const HY = A.neck + A.hc;                                        // the head's middle, standing

  // one gentleman's pose; mirrored: a reflection uses his other hand
  function pose(g, t, v, s, mirrored) {
    const { t: m } = g, E = (a, b, e = EASE.smooth) => e(between(v, a, b));
    const laugh = E(6.6, 7.1) - E(9.1, 9.5), snort = bump(v, 5.75, 0.35) + 0.6 * bump(v, 6.3, 0.3);
    const knees = inOut(v, 4.3, 0.55, 4.85, 0.6), shake = laugh * Math.sin(v * 17) + wobble(v, 5.75, 0.7, 6);
    m.reset(); m.idle(t, LOOP);
    const walk = inOut(v, 2.7, 0.15, 3.3, 0.2) + inOut(v, 9.2, 0.15, 9.75, 0.2);
    m.legs(v * 2, walk);
    m.hop(u * (-0.055 * knees + 0.006 * shake - 0.012 * laugh));
    m.lean(0.05 * snort + 0.2 * laugh + 0.04 * shake, 0.02 * shake);
    m.face(v > 6.6 && v < 9.3 ? 'happy' : v > 5.7 && v < 5.95 ? 'happy' : v > 6.35 && v < 6.6 ? 'smile' : 'neutral', 1);
    m.blink(bump(v, 0.6, 0.18) + bump(v, 3.9, 0.2) + bump(v, 6.05, 0.25));
    m.look(s.head, -0.12 * inOut(v, 0.1, 0.2, 0.7, 0.3) + 0.14 * laugh * (0.6 + 0.4 * Math.sin(v * 5)) - 0.2 * knees, 0.1 * laugh * Math.sin(v * 3.1) + 0.06 * inOut(v, 3.6, 0.3, 4.2, 0.3));
    // arms: umbrella in the right hand, the left for tie, hat and the laughing belly
    const H = mirrored ? 'L' : 'R', F = mirrored ? 'R' : 'L', sx = mirrored ? 1 : -1;
    const lift = E(1.05, 1.45) - E(1.95, 2.35);
    m.arm(H, [sx * 0.2 * u, 0.4 * u, 0.1 * u], 1);
    const tie = inOut(v, 0.05, 0.25, 0.75, 0.3), cover = inOut(v, 5.65, 0.2, 6.05, 0.25);
    const free = V(-sx * 0.16, 0.34, 0.04);
    free.lerp(V(-sx * 0.02, 0.52 + 0.012 * Math.sin(v * 22), 0.14), tie);
    free.lerp(V(-sx * 0.19, 0.775 + 0.07 * E(1.4, 1.65) - 0.07 * E(1.85, 2.05), 0.08), lift);
    free.lerp(V(-sx * 0.04, 0.63, 0.17), cover);
    free.lerp(V(-sx * 0.07, 0.4 + 0.012 * Math.sin(v * 17), 0.14), laugh);
    m.arm(F, free.toArray(), 1);
    // hat, moustache, ears
    const up = Math.max(0, lift) * (0.4 + 0.6 * E(1.3, 1.65)) * (1 - 0.6 * E(1.95, 2.15));
    g.hat.position.set(-sx * 0.035 * up * u, (A.hc + 0.082 + 0.075 * up) * u, 0.012 * u); g.hat.rotation.set(-0.08, 0, sx * 0.32 * up + 0.05 * laugh * Math.sin(v * 9));
    const tw = wobble(v, 2.2, 0.8, 5) + wobble(v, 5.4, 0.5, 6);
    g.tash.position.set(0, (A.hc - 0.038 + 0.008 * tw) * u, (A.R * 1.04) * u); g.tash.rotation.z = 0.2 * tw;
    g.ears.forEach((e, i) => { const k = i ? 1 : -1; e.position.set(k * A.R * 1.01 * u, (A.hc - 0.005) * u, -0.005 * u); e.rotation.y = k * 0.3; e.scale.setScalar(s.ear); });
    // the umbrella stands on the floor under its hand
    const h = m.handPos(H);
    g.umb.position.set(h.x + sx * 0.012 * u, 0, h.z + 0.02 * u); g.umb.rotation.set(0, mirrored ? 0 : Math.PI, 0); g.umb.scale.y = Math.max(0.6, (h.y / u) / 0.415);
  }

  return { group, step(t) {
    const a = acts(ctx, t, LOOP), v = a.u < 0 ? 0 : a.v;
    const E = (x, y, e = EASE.smooth) => e(between(v, x, y));
    lamps.userData.step(v / LOOP);
    const go = E(2.7, 3.5) - E(9.2, 9.95), laugh = E(6.6, 7.1) - E(9.1, 9.5);
    const x = lerp(0.77, 1.37, go), z = 0.03 + 0.1 * laugh;
    pose(man, t, v, { head: lerp(-0.4, 0.3, laugh) - 0.15 * bump(v, 8.2, 0.9), ear: 0.75 }, false);
    man.t.group.position.copy(L(x, floorY(z), z));
    man.t.group.rotation.y = lerp(-0.42, -0.12, laugh) + 1.5 * (inOut(v, 2.65, 0.2, 3.25, 0.3)) - 1.0 * inOut(v, 9.15, 0.2, 9.7, 0.3);
    refs.forEach((r, i) => {
      pose(r, t, v, { head: 0.22 * (1 - laugh) + 0.3 * laugh, ear: i ? 2.3 : 1 }, true);
      const home = i ? 1.37 : 0.77, rx = (x - home) * 1.7;
      r.t.group.position.set(rx * u, 0, 0); r.t.group.rotation.y = 0;
      if (i === 0) r.hat.scale.set(1 + 0.9 * (E(1.0, 1.4) - E(2.0, 2.4)), 1, 1);
      else r.hat.scale.set(0.9, 1, 1);
      r.t.group.visible = Math.abs(rx) < 0.55;
      r.warp.set(0.4 - 0.33 * inOut(v, 4.35, 0.6, 4.95, 0.65) + 0.03 * laugh * Math.sin(v * 17), v * 1.3 * Math.PI * 2 / 10 * 4);
    });
    // the dog trots over to the free mirror and sits down to admire itself
    const dx = lerp(1.16, 0.62, E(3.0, 4.1) - E(8.9, 9.9)), dgo = inOut(v, 3.0, 0.2, 3.9, 0.2), dback = inOut(v, 8.9, 0.2, 9.7, 0.2);
    const arrive = E(4.0, 4.3) - E(8.85, 9.1);
    for (const d of [dog, dogRef]) {
      d.reset(); d.idle(t, LOOP); d.walk(v * 3, Math.min(1, dgo + dback)); d.sit(d === dog ? 1 - Math.min(1, dgo + dback) : 0);
      d.wag(v * 4, 0.3 + 0.7 * E(4.5, 5)); d.face(v > 4.5 && v < 9 ? 'happy' : 'neutral', 1); d.look(0, 0.1 * Math.sin(v * 2.2) * arrive, 0.25 * inOut(v, 4.6, 0.3, 5.6, 0.3) - 0.25 * inOut(v, 7.4, 0.3, 8.4, 0.3));
    }
    dog.group.position.copy(L(dx, floorY(0.19), 0.19));
    dog.group.rotation.y = lerp(-0.3, -2.1, arrive) - 1.3 * dgo + 1.6 * dback;
    dogRef.group.position.set((dx - 0.65) * u, 0.075 * u, 0); dogRef.group.rotation.y = -1.25;
    dogRef.group.visible = v > 3.3 && v < 9.6;
    dogWarp.set();
  } };
}
export const SCENES = { 'q-funny-mirror': make };
