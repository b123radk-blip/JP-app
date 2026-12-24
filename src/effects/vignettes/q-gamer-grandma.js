// 楽しみ pleasure (w1207250): Grandma's old-fashioned room at night. The clock strikes (0.6): she sets down her tea
// (1..1.7), puts the knitting aside and there lies a game pad (1.8..2.5), pulls on cat-ear headphones (2.5..3.3),
// cracks her knuckles (3.4), plays, leaning into the bends (4.2..6.7), wins: stars, one small fist in the air (6.8),
// then sits blissful in the coloured light (to 9.1). Everything runs back to the tea by 10.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE, wobble } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { gy, room, chair, clock, sideTable, cup, knitting, pad, headset, screen, cat } from './q-gamer-grandma-parts.js';

const LOOP = 10, S = 1.32;
const ramp = (v, a, b) => EASE.smooth(between(v, a, b));
function tinted(root, list) {
  root.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey;
    o.material = m; list.push([m, m.color.clone()]);
  });
  return root;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), dim = [], lit = [];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const put = (o, x, z, y = 0) => { o.position.copy(L(x, gy(z) + y, z)); group.add(o); return o; };

  const walls = tinted(room(u), dim); walls.position.copy(L(0, 0, 0)); group.add(walls);
  const clk = clock(u); put(tinted(clk.group, dim), 0.47, -0.31);
  const HOME = [0.93, -0.1], YAW = -0.42;
  const seat = put(tinted(chair(u), dim), ...HOME); seat.rotation.y = YAW; seat.scale.setScalar(1.08);
  const table = put(tinted(sideTable(u), dim), 1.28, 0.1);
  const moggy = put(tinted(cat(u), dim), 0.62, 0.24);
  const tv = screen(u); put(tv.group, 0.36, 0.04, 0.36); tv.group.rotation.y = 0.62; tv.group.scale.setScalar(1.18); tinted(tv.group, dim);

  const gran = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', glasses: 0x6a4a2a, outfit: 'sweater', top: 0xb294d8, bottom: 0x4a3450, shoes: 0xd86a82 });
  gran.group.scale.setScalar(S); put(gran.group, ...HOME); gran.group.rotation.y = YAW; tinted(gran.group, lit);
  const R = gran.dims.headR / u, HY = gran.dims.headY / u;
  const set = headset(u, R); group.add(set.group);
  const mug = cup(u), knit = knitting(u), joy = pad(u); group.add(mug, knit, joy);
  // on the head: the screen's light in her glasses, and the tongue between her teeth
  const glint = new THREE.MeshBasicMaterial({ color: 0x70f0e8, transparent: true, opacity: 0, depthWrite: false });
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045 * u, 0.02 * u, 4, 8), glint); g.name = 'glint'; g.position.set((s * R * 0.4 - 0.012) * u, (HY + R * 0.04) * u, R * 1.1 * u); g.rotation.z = -0.7; gran.head.add(g); }
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.015 * u, 14, 10).scale(1.05, 0.55, 0.6), new THREE.MeshStandardMaterial({ color: 0xe87088, emissive: 0x501820, roughness: 0.5 }));
  tongue.name = 'tongue'; tongue.position.set(0.016 * u, (HY - R * 0.47) * u, R * 0.96 * u); gran.head.add(tongue);

  const teal = glow(u, { color: 0x30e8d8, w: 0.75, h: 0.75 }), violet = glow(u, { color: 0x9a58ff, w: 0.7, h: 0.7 }), lamp = glow(u, { color: 0xffb060, w: 0.8, h: 0.9 });
  put(teal, 0.62, -0.3, 0.55); put(violet, 1.12, -0.3, 0.65); put(lamp, 1.15, -0.34, 0.5);
  const stars = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = (i % 2 ? 0.012 : 0.028) * u; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    const d = many([[new THREE.ExtrudeGeometry(s, { depth: 0.004 * u, bevelThickness: 0.003 * u, bevelSize: 0.003 * u, bevelSegments: 2 }), 0xffd040]], 22, 1); d.userData.flies = true; group.add(d); return d; })();

  const M = V(), LYING = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.3, 0)), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), tint = new THREE.Color();
  const [WHITE, WARM, NIGHT, OFF, CYAN, PINK] = [new THREE.Color(1, 1, 1), new THREE.Color(1, 0.96, 0.9), new THREE.Color(0.62, 0.66, 0.92), new THREE.Color(0x55405f), new THREE.Color(0x50fff0), new THREE.Color(0xff70d8)];
  const G = (x, y, z) => V(x * u, y * u, z * u);                              // a point in her own frame
  const toGroup = (p) => group.worldToLocal(gran.group.localToWorld(p.clone()));
  const toGran = (p) => gran.group.worldToLocal(group.localToWorld(p.clone()));
  const TABLE = L(1.25, gy(0.17) + 0.447, 0.17), PHONES = L(1.31, gy(0.06) + 0.48, 0.05), ASIDE = L(1.22, gy(0.2) + 0.09, 0.22);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = ramp(v, 9.15, 9.95);
    const cupDown = inOut(v, 1.0, 0.7, 9.3, 0.65), knitOff = ramp(v, 1.8, 2.45) - back, wear = ramp(v, 2.55, 3.25) - back;
    const up = ramp(v, 3.85, 4.25) - back, play = inOut(v, 4.2, 0.4, 6.5, 0.3), punch = inOut(v, 6.75, 0.35, 7.55, 0.4), joyk = ramp(v, 6.65, 7.0) - back;
    const on = ramp(v, 3.9, 4.3) - back;

    gran.reset(); gran.idle(t, LOOP); gran.sit(1, 0.215 * u);
    const steer = play * (0.75 * Math.sin(v * 2.6) + 0.25 * Math.sin(v * 5.2));
    gran.lean(0.1 * play - 0.06 * joyk, -0.16 * steer);
    const clockLook = inOut(v, 0.55, 0.3, 1.1, 0.3), watch = on;
    gran.look(-0.45 * clockLook - 0.2 * watch * (1 - 0.8 * joyk), 0.12 * clockLook - 0.1 * play + 0.06 * joyk - 0.14 * inOut(v, 1.8, 0.3, 2.3, 0.3), -0.1 * steer + 0.1 * joyk);
    if (joyk > 0.5) gran.face('happy', joyk); else if (play > 0.3) gran.face('thinking', 0.5 * play); else gran.face('smile', 1);
    gran.blink(bump(v, 0.3, 0.2) + bump(v, 3.3, 0.2) + bump(v, 5.3, 0.18));
    tongue.visible = play > 0.5; tongue.scale.setScalar(play);
    group.updateMatrixWorld(true);

    // where things are: her lap, her chest
    const lap = G(0, 0.27, 0.15), chest = G(0.02 * steer, 0.355, 0.2);
    const padAt = lap.clone().lerp(chest, up); padAt.x += 0.006 * u * Math.sin(v * 23) * play;
    joy.position.copy(toGroup(padAt)); joy.rotation.set(lerp(-1.1, -0.25, up), YAW, -0.4 * steer); joy.scale.setScalar(S * 0.98);

    // the headset: from the table onto her head
    gran.head.localToWorld(M.set(0, HY * u, 0)); group.worldToLocal(M);
    group.getWorldQuaternion(Q2).invert(); gran.head.getWorldQuaternion(Q).premultiply(Q2);
    set.group.position.copy(PHONES).lerp(M, wear); set.group.position.y += 0.2 * u * Math.sin(Math.PI * wear);
    set.group.quaternion.copy(LYING).slerp(Q, wear); set.group.scale.setScalar(lerp(0.72, S, wear));

    // arms: rest on the lap; then whatever she is busy with
    const hands = [G(-0.09, 0.27, 0.12), G(0.09, 0.27, 0.12)];                  // R, L
    const go = (i, p, k) => hands[i].lerp(p, k);
    const sip = G(-0.05, 0.37, 0.17);
    go(0, sip, 1 - cupDown);
    go(0, G(0.04, 0.36, 0.14), inOut(v, 1.05, 0.35, 1.5, 0.3));
    const tidy = inOut(v, 1.75, 0.25, 2.3, 0.3); go(1, toGran(knit.position), tidy);
    const don = Math.max(inOut(v, 2.3, 0.3, 3.2, 0.3), inOut(v, 9.0, 0.2, 9.75, 0.25));   // her hands go with the headset
    const ph = toGran(set.group.position); go(0, ph.clone().add(G(-0.17, -0.02, 0.04)), don); go(1, ph.clone().add(G(0.17, -0.02, 0.04)), don);
    const crack = inOut(v, 3.3, 0.25, 3.75, 0.2), push = bump(v, 3.5, 0.3);
    go(0, G(-0.028, 0.38, 0.2 + 0.07 * push), crack); go(1, G(0.028, 0.38, 0.2 + 0.07 * push), crack);
    const hold = ramp(v, 3.75, 3.95) - ramp(v, 9.15, 9.6);
    go(0, padAt.clone().add(G(-0.082, -0.022, -0.005)), hold); go(1, padAt.clone().add(G(0.082, -0.022, -0.005)), hold);
    go(1, G(0.27, 0.56 + 0.03 * wobble(v, 7.05, 0.6, 3), 0.1), punch);
    gran.arm('R', hands[0].toArray(), 1); gran.arm('L', hands[1].toArray(), 1);
    group.updateMatrixWorld(true);

    // the cup: in her right hand, or on the table
    mug.position.copy(toGroup(gran.handPos('R').add(G(0.008, 0.028, 0.036)))).lerp(TABLE, cupDown); mug.position.y += 0.08 * u * Math.sin(Math.PI * cupDown); mug.scale.setScalar(1.12);
    // the knitting: on the lap over the pad, then down beside the chair
    knit.position.copy(toGroup(G(0, 0.305, 0.19))).lerp(ASIDE, knitOff); knit.position.y += 0.14 * u * Math.sin(Math.PI * knitOff);
    knit.rotation.set(-0.7 * (1 - knitOff), YAW * (1 - knitOff), 0.3 * knitOff); knit.scale.setScalar(lerp(1.2, 0.95, knitOff));
    // the light of the game
    const wave = 0.5 + 0.5 * Math.sin((v / LOOP) * Math.PI * 8);
    tint.setRGB(lerp(0.66, 1.08, wave), lerp(1.14, 0.82, wave), 1.28);
    tint.lerp(WHITE, 1 - on);
    for (const [m, c] of lit) m.color.copy(c).multiply(tint);
    tint.copy(WARM).lerp(NIGHT, on * 0.8);
    for (const [m, c] of dim) m.color.copy(c).multiply(tint);
    set.glow.color.copy(OFF).lerp(tint.copy(PINK).lerp(CYAN, wave), on);
    glint.opacity = 0.85 * on * (1 - 0.6 * joyk);
    teal.set(on * (0.2 + 0.2 * wave)); violet.set(on * (0.38 - 0.18 * wave)); lamp.set(0.22 * (1 - on * 0.7));
    tv.set(v, on, joyk);
    clk.pend.rotation.z = 0.22 * Math.sin((v / LOOP) * Math.PI * 14) * (1 + 0.6 * bump(v, 0.5, 0.8));
    clk.group.rotation.z = 0.025 * wobble(v, 0.55, 0.7, 6);
    moggy.scale.y = 1 + 0.04 * Math.sin((v / LOOP) * Math.PI * 6);

    for (let i = 0; i < 22; i++) {
      const q = between(v, 6.75 + (i % 11) * 0.11, 8.5 + (i % 11) * 0.11), side = (i * 0.7549) % 1;
      const x = i % 2 ? 0.45 + side * 0.17 : 1.16 + side * 0.22;                // at both sides: never over her face
      M.copy(L(x + 0.03 * Math.sin(q * 8 + i), 1.12 - q * (0.4 + 0.45 * ((i * 0.5698) % 1)), -0.12 + ((i * 0.3247) % 1) * 0.3));
      stars.set(i, M.x, M.y, M.z, Math.sin(Math.PI * q) * (0.7 + 0.6 * ((i * 0.618) % 1)), q * 3 + i);
    }
    stars.commit();
  } };
}

export const SCENES = { 'q-gamer-grandma': make };
