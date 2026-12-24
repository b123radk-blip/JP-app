// アクセサリー accessory, jewellery (w1015220): dusk, the crown of a bare tree and a big nest of dark twigs already full of
// jewellery: pearls on a twig, drop earrings on buds, a silver bracelet, a beetle brooch, a green pendant, a comb, a hand
// mirror. A magpie flies in with a gold ring (0-1.4), lays it in the nest (1.5-2.4), steps back, tilts its head, nudges
// it left (2.9-3.6), flies off and back with an earring (3.8-5.4), holds it by its head in the mirror (5.6-6.8), lays it
// down, puts on a pearl collar (7.0-7.5) and is held beside its treasure until 9.3, then leaves. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader, joined } from './scene-kit.js';
import * as P from './q-magpie-jewels-parts.js';

const LOOP = 10, PERCH = [1.07, 0.385, 0.17], AWAY = [1.62, 1.02, 0.12];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(P.crown());
  const hoard = new THREE.Group(); hoard.name = 'hoard'; root.add(hoard);   // what never moves: one mesh per material
  // the violet evening behind the crown
  const dusk = glow(1, { color: 0x8e5cd8, w: 1.3, h: 1.15 }); dusk.position.set(0.85, 0.6, -0.3); root.add(dusk);
  const put = (o, x, y, z, rz = 0, k = 1) => { o.position.set(x, y, z); o.rotation.z = rz; o.scale.setScalar(k); root.add(o); return o; };
  const neck = put(P.necklace(), 0.64, 0.93, -0.02, 0, 1.15);
  const e1 = put(P.earring(), 1.05, 0.86, 0.0, 0.07, 1.65), e2 = put(P.earring(), 1.19, 0.825, -0.04, -0.09, 1.65);
  put(P.bracelet(), 0.55, 0.355, 0.21, 0.15, 1.0).rotation.x = -0.35;
  put(P.brooch(), 0.79, 0.24, 0.235, -0.35, 1.05);
  put(P.pendant(), 0.55, 0.14, 0.22, 0.06);
  put(P.comb(), 0.37, 0.39, 0.13, 0.4, 1.15);
  const mir = P.mirror(); put(mir.g, 0.39, 0.6, 0.02, 0.2, 1.15); mir.g.rotation.y = 0.3;
  mir.g.updateMatrixWorld(true);
  const still = root.children.filter((o) => ['bracelet', 'brooch', 'pendant', 'comb', 'earring'].includes(o.name)), seen = {};
  still.forEach((o) => hoard.add(o));
  for (const name of ['frame', 'glass']) hoard.attach(mir.g.getObjectByName(name));
  hoard.traverse((o) => { if (o.isMesh) o.material = (seen[o.material.color.getHex()] ??= o.material); });
  joined(hoard);
  const ring = put(P.ring(), 0, 0, 0, 0, 1.25), ear = put(P.earring(), 0, 0, 0, 0, 1.4);
  const bird = P.magpie(); root.add(bird.root); bird.root.scale.setScalar(1.28);
  const birdFade = fader(bird.root), ringFade = fader(ring), earFade = fader(ear);
  // soft sparkle: a small warm glow behind each piece, breathing slowly and in turn
  const shine = [[0.64, 0.74, -0.0], [1.06, 0.68, -0.03], [0.55, 0.3, 0.19], [0.39, 0.55, 0.03]].map(([x, y, z], i) => {
    const g = glow(1, { color: i % 2 ? 0xcfe0ff : 0xffe2a0, w: 0.2, h: 0.2 }); g.position.set(x, y, z); root.add(g); return g;
  });
  const tipV = new THREE.Vector3(), a = new THREE.Vector3();
  const tipAt = () => { bird.tip.updateWorldMatrix(true, false); return root.worldToLocal(bird.tip.getWorldPosition(tipV)); };
  const RING = [0.82, 0.39, 0.225], RING2 = [0.7, 0.39, 0.225], EAR = [0.95, 0.475, 0.25];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // where the bird is: in (0-1.4), steps, off (3.8-4.5), back (4.6-5.4), off again (9.3-10)
    const inK = EASE.out(between(v, 0, 1.35)), off = EASE.in(between(v, 3.8, 4.45)), back = EASE.out(between(v, 4.6, 5.4)), leave = EASE.in(between(v, 9.3, 9.95));
    const far = v < 3.8 ? 1 - inK : v < 4.6 ? off : v < 9.3 ? 1 - back : leave;
    const step = -0.05 * inOut(v, 1.45, 0.35, 9, 0.3) + 0.07 * inOut(v, 2.35, 0.3, 2.95, 0.3) - 0.05 * inOut(v, 2.95, 0.4, 3.7, 0.1) - 0.2 * inOut(v, 5.3, 0.35, 6.55, 0.4) - 0.14 * inOut(v, 7.45, 0.45, 9.1, 0.25);
    bird.root.position.set(lerp(PERCH[0] + step, AWAY[0], far), lerp(PERCH[1], AWAY[1], far) + 0.12 * Math.sin(far * Math.PI) + 0.022 * (bump(v, 2.35, 0.3) + bump(v, 2.95, 0.3) + bump(v, 5.3, 0.35) + bump(v, 6.55, 0.4)) + 0.04 * inOut(v, 5.3, 0.35, 6.55, 0.4), lerp(PERCH[2], AWAY[2], far));
    const flying = Math.min(1, far * 4), goingRight = (v > 3.8 && v < 4.6) || v > 9.3;
    const face = -0.12 + 0.22 * inOut(v, 5.55, 0.3, 6.8, 0.3) + 0.4 * between(v, 7.5, 8);
    bird.root.rotation.y = goingRight ? lerp(face, Math.PI, EASE.smooth(between(far, 0, 0.3))) : face;
    const flap = Math.sin(v * 15);
    bird.wings.forEach(({ w, s }) => { w.rotation.set(s * (-0.5 - 0.85 * flap) * flying, -s * 1.15 * flying, 0.1 * flying); w.scale.set(1 + 0.5 * flying, 1 + 0.35 * flying, 1); });
    bird.legs.rotation.z = 0.8 * flying;
    // head and body: dips to lay things down, tilts to judge
    const lay = inOut(v, 1.5, 0.4, 2.1, 0.3), nudge = inOut(v, 3.05, 0.3, 3.5, 0.25), drop = inOut(v, 6.75, 0.25, 7.0, 0.2), don = inOut(v, 7.0, 0.3, 7.35, 0.35);
    const dip = Math.max(lay, nudge, drop, don);
    bird.body.rotation.z = 0.42 * dip + 0.04 * Math.sin(v * 2.5) * (1 - flying) - 0.15 * flying;
    bird.neck.rotation.z = 0.8 * dip - 0.1 * inOut(v, 8, 0.4, 9, 0.3);
    const judge = inOut(v, 2.4, 0.25, 2.9, 0.2), look = inOut(v, 5.55, 0.3, 6.65, 0.2);
    bird.head.rotation.set(0.45 * judge - 0.35 * look * Math.cos((v - 5.6) * 4.5) + 0.18 * inOut(v, 7.9, 0.3, 8.7, 0.3), 0.35 * judge + 0.45 * between(v, 7.6, 8) * (1 - leave) + 0.3 * inOut(v, 5.55, 0.3, 6.8, 0.3), 0.2 * judge - 0.2 * don);
    bird.tail.rotation.z = 0.28 + 0.15 * bump(v, 1.35, 0.5) + 0.12 * bump(v, 5.4, 0.5) - 0.2 * flying - 0.3 * dip;
    bird.worn.visible = v > 7.3;
    birdFade(between(v, 0, 0.25) * (1 - between(v, 9.72, 9.95)) * (1 - inOut(v, 4.3, 0.15, 4.6, 0.15)));
    // the ring: in the beak, then in the nest, then nudged left
    const tip = tipAt(), laid = EASE.smooth(between(v, 1.85, 2.1)), moved = EASE.smooth(between(v, 3.25, 3.55));
    a.set(...RING).lerp(tipV.clone().set(...RING2), moved);
    if (v < 2.1) ring.position.copy(tip).y -= 0.035; if (v < 2.1) ring.position.lerp(a, laid); else ring.position.copy(a);
    ringFade(between(v, 0, 0.25) * (1 - between(v, 9.4, 9.9)));
    // the second earring: in the beak before the mirror, then into the nest
    const t2 = tipAt(), down = EASE.smooth(between(v, 6.9, 7.1));
    if (v < 7.1) { ear.position.copy(t2); ear.position.y += 0.01; ear.position.lerp(a.set(...EAR), down); } else ear.position.set(...EAR);
    ear.rotation.z = 0.25 * Math.sin(v * 6) * inOut(v, 5.3, 0.3, 6.8, 0.3) + 0.3 * down;
    earFade(between(v, 4.6, 4.8) * (1 - between(v, 9.4, 9.9)));
    mir.image.visible = v > 5.6 && v < 7.2; mir.image.scale.setScalar(between(v, 5.6, 5.9) * (1 - between(v, 6.9, 7.2)));
    // pieces hang and swing a little in the evening air
    const w = (2 * Math.PI * v) / LOOP;
    neck.rotation.z = 0.035 * Math.sin(w * 3);
    dusk.set(0.75, v / LOOP);
    shine.forEach((g, i) => g.set(0.14 + 0.3 * Math.pow(Math.max(0, Math.sin(w * 3 + i * 2.4)), 3) + 0.1 * between(v, 7.3, 8), v / LOOP));
  } };
}
export const SCENES = { 'q-magpie-jewels': make };
