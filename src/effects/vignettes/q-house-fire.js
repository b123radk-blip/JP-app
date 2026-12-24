// 火事 "fire" (w1193950): night, the house next door is on fire. The family stands safe in blankets (the cat in father's
// arms) looking up at the two-storey wooden house. Beats of the 10 s loop: 0-0.9 orange light flickers in the windows;
// 0.9-2 flames lick out of the upper two, smoke and sparks climb; 1.2-2.7 the red fire engine rolls in; 2.4-3.4 its ladder
// rises with a fire-fighter on top; 3.4 two arcs of water; 3.8-6.4 HOLD: burning house, ladder, both jets; 6.4-8.4 the
// flames shrink, flare once, sink; 8.4-9.3 black wet windows and white steam; 9.3-10 steam fades, the engine fades out,
// the glow comes back.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { tube, still } from './toy-people-kit.js';
import { glow, steam, fader } from './scene-kit.js';
import { WIN, house, street, engine, ladder, helmet, cat, blanket, flame, smoke, jet, both } from './q-house-fire-parts.js';
const LOOP = 10, HX = 0.77, HZ = -0.25, K = 1.14, ground = (z) => (0.35 - z) * 0.12;
const k01 = (v, a, b) => EASE.smooth(between(v, a, b));
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), HY = ground(HZ);
  const add = (o, x, y, z, s) => { o.position.copy(L(x, y, z)); if (s) o.scale.setScalar(s); group.add(o); return o; };
  const road = add(street(u, [0.31 - 0.8, ground(-0.37), -0.37], 1.25, 0.119), 0.8, 0.042, 0); road.rotation.x = 0.119;
  const home = add(house(u), HX, HY, HZ, K);
  // the reflection along the neighbour's roof
  const rim = new THREE.MeshBasicMaterial({ color: 0xff6a20, transparent: true, depthWrite: false, toneMapped: false });
  const edge = new THREE.Mesh(tube([[0.005, 0.54, 0], [0.08, 0.455, 0], [0.165, 0.37, 0]], 0.006).scale(u, u, u), rim); edge.name = 'reflection'; add(edge, 0.31, ground(-0.37), -0.29, 1.25);
  const halo = add(glow(u, { color: 0xff5a14, w: 1.25, h: 1.15, power: 1.4 }), HX + 0.04, 0.55, -0.38);
  const wet = add(glow(u, { color: 0xff6a18, w: 0.9, h: 0.5 }), HX, ground(0.05) + 0.012, 0.05); wet.rotation.x = -Math.PI / 2 + 0.119;
  const red = add(glow(u, { color: 0xff1808, w: 0.7, h: 0.6 }), 0.6, 0.1, 0.2);
  const blue = add(glow(u, { color: 0x3858d8, w: 1.1, h: 0.9, power: 1.4 }), HX + 0.02, 0.45, -0.37);
  // flames: two windows, the gable vent, and two more along the roof at the height of the fire
  const F = [[-WIN.x, 0.365, 0.22, 0.34, 0, 1], [WIN.x, 0.365, 0.22, 0.32, 1, 1], [0, 0.66, 0.4, 0.31, 2, 2.6]]
    .map(([x, y, w, h, i, n]) => add(flame(u, w * K, h * K, i * 3.7, n), HX + x * K, HY + y * K, HZ + 0.06 + (i === 2 ? 0.045 : i * 0.002)));
  const plume = add(smoke(u, 0.9, 0.62), HX + 0.02, HY + 0.6, HZ - 0.08);
  const sparks = many([[new THREE.SphereGeometry(0.008 * u, 6, 4), 0xffb030]], 46, 1); sparks.userData.flies = true; sparks.name = 'sparks'; group.add(sparks);

  // ---- the engine, its ladder and two fire-fighters (all fade in and out together) ----
  const rig = new THREE.Group(); group.add(rig);
  const truck = engine(u); rig.add(truck);
  const PIV = [0.11, 0.218], base = new THREE.Group(); base.position.set(PIV[0] * u, PIV[1] * u, 0); base.add(ladder(u, 0.27, 0.034, 'ladder-base')); truck.add(base);
  const ext = ladder(u, 0.25, 0.024, 'ladder-top'); ext.position.y = 0.012 * u; base.add(ext);
  const fighter = () => toy(u, { age: 'adult', hair: 'short', outfit: 'uniform', top: 0x303a58, bottom: 0x222838, shoes: 0x14141a, trim: 0xe8e060, cap: false });
  const high = fighter(), low = fighter();
  for (const f of [high, low]) { f.head.add(helmet(u, f.dims.headR / u)); f.head.children[f.head.children.length - 1].position.y = f.dims.headY; rig.add(f.group); }
  const nozzle = () => still(u, [[G.cyl(0.018, 0.03, 0.11, 0, 0, 0, Math.PI / 2, 0, 0, 14), 0xc8ced6], [G.torus(0.028, 0.009, Math.PI * 2, 0, 0, -0.05), 0x303238]], 'nozzle', { glow: 0.4, roughness: 0.35 });
  const n1 = nozzle(), n2 = nozzle(); high.group.add(n1); low.group.add(n2);
  const TX = 1.19, TZ = 0.14, ANG = 2.2, LEN = 0.45;
  const tip = [TX + PIV[0] + Math.cos(ANG) * LEN, ground(TZ) + PIV[1] + Math.sin(ANG) * LEN];
  const hi = [tip[0], tip[1] - 0.015, TZ + 0.02], lo = [0.99, ground(0.3), 0.3];
  const j1 = jet(u, L(hi[0] - 0.08, hi[1] + 0.165, hi[2] + 0.02), L(0.99, 0.89, -0.02), L(HX + WIN.x * K + 0.01, HY + 0.45 * K, HZ + 0.08));
  const j2 = jet(u, L(lo[0] - 0.09, lo[1] + 0.2, lo[2] - 0.08), L(0.7, 0.74, 0.06), L(HX - WIN.x * K + 0.01, HY + 0.44 * K, HZ + 0.08));
  j2.material = j1.material; j1.geometry = both(j1.geometry, j2.geometry); group.add(j1);
  const spray = many([[new THREE.SphereGeometry(0.01 * u, 6, 4), 0xe6f4ff]], 44, 0.8); spray.userData.flies = true; spray.name = 'spray'; group.add(spray);
  const hiss = add(steam(u, { w: 0.6, h: 0.42, n: 4, color: 0xe8eef8 }), HX, HY + 0.4 * K, HZ + 0.09);

  // ---- the family ----
  const fam = [
    { o: { age: 'adult', hair: 'sidepart', hairColor: 'black', mustache: true, outfit: 'pyjamas', top: 0x5a7088, bottom: 0x40506a }, at: [0.395, 0.22], s: 0.5, turn: 0.75, c: [0x8a7a60, 0x5a4a38] },
    { o: { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0x8a5a70, bottom: 0x3a3448 }, at: [0.22, 0.27], s: 0.47, turn: 0.95, c: [0x4a7a72, 0xd8d0b8] },
    { o: { age: 'child', hair: 'bob', hairColor: 'black', outfit: 'pyjamas', top: 0xd8a840, bottom: 0x6a5a80 }, at: [0.62, 0.32], s: 0.48, turn: 1.0, c: [0xa04a40, 0xe8d8b8] },
  ].map((d) => {
    const p = toy(u, d.o); add(p.group, d.at[0], ground(d.at[1]), d.at[1], d.s); p.group.rotation.y = d.turn;
    p.group.add(blanket(u, p.dims.neck / u, d.c[0], d.c[1])); return { ...d, p };
  });
  const puss = cat(u); puss.scale.setScalar(1.5); fam[0].p.group.add(puss);
  rig.traverse((o) => { if (o.material) o.material = o.material.clone(); });
  const fade = fader(rig), dim = new THREE.Color();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, T = Math.PI * 2;
    // how big the fire is
    let f = k01(v, 0.8, 2.3) * (1 - 0.55 * k01(v, 6.4, 7.0)) + 0.5 * k01(v, 7.1, 7.55);
    f *= 1 - k01(v, 7.75, 8.5);
    const inside = Math.max(1 - k01(v, 8.2, 8.7), k01(v, 9.35, 9.95));       // the glow behind the windows
    const flick = 0.82 + 0.1 * Math.sin(T * ph * 17) + 0.08 * Math.sin(T * ph * 29 + 1);
    home.userData.glass.color.setRGB(0.012 + 0.95 * inside * flick, 0.014 + 0.3 * inside * flick * flick, 0.022 + 0.015 * inside);
    F.forEach((m, i) => {
      const k = i < 2 ? f : Math.max(0, f - 0.3) / 0.7;
      m.U.ph.value = ph; m.U.k.value = Math.min(1, k * 3); m.visible = k > 0.01; m.scale.set(0.75 + 0.25 * k, 0.25 + 0.75 * k, 1);
    });
    const white = k01(v, 7.9, 8.6);
    plume.U.ph.value = ph; plume.U.w.value = white; plume.U.k.value = k01(v, 1.1, 2.8) * (1 - 0.35 * white) * (1 - k01(v, 9.2, 9.9));
    halo.set(Math.max(0.9 * f * flick, 0.14 * inside)); wet.set(Math.max(0.55 * f * flick, 0.15 * inside));
    rim.opacity = Math.min(1, 0.9 * f * flick + 0.15 * inside);
    for (let i = 0; i < 46; i++) {
      const c = (ph * (5 + (i % 3)) + rand(i, 1)) % 1;
      sparks.set(i, ...L(HX + (rand(i, 2) - 0.5) * 0.4 + 0.2 * c * c + 0.03 * Math.sin(c * 12 + i), HY + 0.65 + 0.5 * c, HZ + 0.08).toArray(), f * Math.sin(Math.PI * c) * (0.5 + rand(i, 3)), 0);
    }
    sparks.commit();

    // the engine rolls in, lights turning
    const come = k01(v, 1.2, 2.7), here = k01(v, 1.2, 1.8) * (1 - k01(v, 9.2, 9.8));
    const tx = TX + (1 - EASE.out(between(v, 1.2, 2.7))) * 0.3;
    fade(here);
    truck.position.copy(L(tx, ground(TZ), TZ));
    const raise = k01(v, 2.35, 3.0) - k01(v, 8.6, 9.2), out = k01(v, 2.85, 3.4) - k01(v, 8.6, 9.0);
    base.rotation.z = lerp(Math.PI - 0.04, ANG, raise); ext.position.x = lerp(0.0, LEN - 0.25, out) * u;
    const sweep = Math.sin(T * ph * 9);
    truck.userData.lamp.color.setRGB(0.75 + 0.25 * sweep, 0.06, 0.04);
    red.position.copy(L(0.72 + 0.42 * sweep, 0.16, 0.22)); red.set(0.55 * here);
    blue.set(0.55 * white * (1 - k01(v, 9.2, 9.9)));

    // the fire-fighter on the ladder rides its tip
    const bx = tx + PIV[0] + Math.cos(base.rotation.z) * (0.27 + ext.position.x / u - 0.02), by = ground(TZ) + PIV[1] + Math.sin(base.rotation.z) * (0.27 + ext.position.x / u - 0.02);
    high.reset(); high.idle(t, LOOP); high.group.position.copy(L(bx + 0.005, Math.max(by - 0.015, 0.23), TZ + 0.02)); high.group.scale.setScalar(0.36); high.group.rotation.y = -1.15;
    low.reset(); low.idle(t, LOOP); low.group.position.copy(L(lo[0] + tx - TX, lo[1], lo[2])); low.group.scale.setScalar(0.43); low.group.rotation.y = -2.35;
    for (const [p, n, y] of [[high, n1, 0.46], [low, n2, 0.47]]) {
      p.face('neutral', 1); p.look(0, 0.3);
      p.arm('R', [-0.06 * u, (y - 0.02) * u, 0.17 * u], 1); p.arm('L', [0.05 * u, y * u, 0.2 * u], 1);
      n.position.set(0, y * u, 0.23 * u); n.rotation.x = -0.45;
    }
    // water
    const head = k01(v, 3.35, 3.8), tail = k01(v, 8.0, 8.45);
    j1.U.ph.value = ph; j1.U.k.value = head; j1.U.w.value = tail; j1.visible = head > 0.01 && tail < 0.99;
    const hit = k01(v, 3.7, 4.0) * (1 - k01(v, 8.2, 8.5));
    for (let i = 0; i < 44; i++) {
      const c = (ph * 16 + rand(i, 4)) % 1, s = i % 2 ? 1 : -1, a = rand(i, 5) * T;
      spray.set(i, ...L(HX + s * WIN.x * K + Math.cos(a) * 0.11 * c, HY + 0.45 * K + Math.sin(a) * 0.09 * c - 0.14 * c * c, HZ + 0.11).toArray(), hit * (1 - c), 0);
    }
    spray.commit();
    const puff = Math.max(0.65 * hit, k01(v, 7.9, 8.5) * (1 - k01(v, 9.3, 9.9)));
    hiss.set(puff, ph * 6);

    // the family watches, calm; a slow turn of the heads
    fam.forEach(({ p }, i) => {
      p.reset(); p.idle(t + i, LOOP); p.face('neutral', 1); p.blink(bump(v, 1.6 + i * 2.3, 0.2));
      p.look(0.6 + 0.08 * i, 0.28 + 0.1 * inOut(v, 2.6, 0.8, 8, 0.8) + (i === 2 ? 0.1 : 0));
    });
    const dad = fam[0].p, y = dad.dims.neck / u - 0.15;
    puss.position.set(0, y * u, 0.17 * u); puss.rotation.y = -0.35;
    dad.arm('R', [-0.08 * u, (y - 0.06) * u, 0.18 * u], 1); dad.arm('L', [0.09 * u, (y - 0.035) * u, 0.17 * u], 1);
  } };
}
export const SCENES = { 'q-house-fire': make };
