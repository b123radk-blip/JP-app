// 他 other (w1203260): "do you have any other colors?" A shoe shop under one lamp. A lady on a stool wears one red court
// shoe: she turns her foot (0.3-1.5 s), looks up at the clerk and moves her open hand away from it (1.5-2.6): the red shoe
// glides off to the left, alone, and dims. The clerk lifts a hand (2.2-2.9), bends, and sets the very same shoe on the
// step in blue, green, yellow, violet (2.9-5.9). She claps and looks along the row. Held 5.9-8.2: red set aside on the
// left, the others glowing on the right. 8.2-9 everything runs back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { shoe, shop, step, lamp, stool, glow, still, pillow, ball } from './q-other-colors-parts.js';

const LOOP = 9, LEN = 0.232, TOP = 0.17, ROW = [0.705, 0.897, 1.089, 1.281], HUES = [0x1f62d0, 0x1f9a52, 0xf0b410, 0x8a3fc4];
const FLOOR = (z) => -z * 0.16;                                  // the floor leans toward the viewer
const AT = [3.18, 3.86, 4.54, 5.22];                               // when each shoe leaves the clerk's hand
const ASIDE = [0.255, 0.2], SEAT = [0.385, -0.08], YAW = 1.0;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  root.add(shop(u));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.22 * u, 0.8 * u).rotateX(-Math.PI / 2 + 0.16).translate(0.86 * u, 0, -0.0 * u),
    new THREE.MeshStandardMaterial({ color: 0x5a3626, roughness: 0.55 })); floor.position.y = -0.004 * u; floor.name = 'floor'; root.add(floor);
  const lm = lamp(u); lm.position.copy(V(0.95, 0.9, -0.2)); root.add(lm);
  const pool = glow(u, { color: 0xffc070, w: 1.0, h: 0.8 }); pool.position.copy(V(0.95, 0.5, -0.385)); root.add(pool);
  const st = step(u); st.position.copy(V(0.995, TOP, 0.14)); st.rotation.x = 0.14; root.add(st);

  const lady = toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'dress', top: 0xcfc3ae, shoes: 0xf1c8ae }); root.add(lady.group);
  const sl = stool(u, AGES.adult.seat); sl.position.copy(V(SEAT[0], FLOOR(SEAT[1]), SEAT[1])); root.add(sl);
  const clerk = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x34333c, bottom: 0x2b2a33, mustache: true, glasses: false }); root.add(clerk.group);
  const bow = still(u, [[pillow(0.036, 0.028, 0.016, 0.6).translate(-0.022, 0, 0), 0xb01e34], [pillow(0.036, 0.028, 0.016, 0.6).translate(0.022, 0, 0), 0xb01e34], [ball(0.011, 0, 0, 0.004), 0x8a1426]], 'bow-tie');
  bow.position.set(0, (AGES.adult.neck - AGES.adult.hip - 0.022) * u, 0.086 * u); clerk.group.getObjectByName('torso').add(bow);

  const red = shoe(u, 0xd01c28, LEN); root.add(red.group);
  const others = HUES.map((c) => { const s = shoe(u, c, LEN); root.add(s.group); return s; });
  const lights = ROW.map((x) => { const g = glow(u, { color: 0xfff0c8, w: 0.24, h: 0.2 }); g.position.copy(V(x, TOP + 0.05, 0.075)); root.add(g); return g; });
  // her right foot, where the shoe is worn
  const A = AGES.adult, fx = -A.hx * 1.15, fz = A.leg[0] * 0.98 + 0.018;
  const FOOT = [SEAT[0] + fx * Math.cos(YAW) + fz * Math.sin(YAW), SEAT[1] - fx * Math.sin(YAW) + fz * Math.cos(YAW)];
  const inv = new THREE.Matrix4(), tmp = new THREE.Vector3();
  const toToy = (t, x, y, z) => { t.group.updateMatrix(); inv.copy(t.group.matrix).invert(); return V(x, y, z).applyMatrix4(inv); };
  const slot = (i) => V(ROW[i], TOP + 0.002, 0.14);

  return { group, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v;
    const home = EASE.smooth(between(v, 8.2, 8.9));                 // everything runs back
    const off = EASE.smooth(between(v, 1.85, 2.75)) * (v < 8.55 ? 1 : 0);
    const fadeOut = 1 - between(v, 8.15, 8.55), lit = EASE.smooth(between(v, 5.9, 6.5)) * fadeOut;

    // the lady
    lady.reset(); lady.idle(t, LOOP);
    lady.group.position.copy(V(SEAT[0], FLOOR(SEAT[1]), SEAT[1])); lady.group.rotation.y = YAW; lady.sit(1);
    const up = inOut(v, 1.3, 0.5, 2.9, 0.5), along = inOut(v, 6.3, 0.6, 7.9, 0.6), sweep = between(v, 6.6, 7.7);
    const watch = inOut(v, 2.9, 0.4, 6.0, 0.4), foot = inOut(v, 0.25, 0.35, 1.4, 0.35);
    lady.look(-0.12 * foot + up * 0.25 + watch * -0.05 + along * lerp(-0.25, 0.25, sweep), -0.45 * foot + 0.3 * up - 0.3 * watch - 0.2 * along, 0.2 * foot);
    lady.face(v > 6 && v < 8.2 ? 'smile' : up > 0.5 ? 'thinking' : 'neutral', 1); lady.blink(bump(v, 1.1, 0.2) + bump(v, 4.4, 0.2) + bump(v, 7.6, 0.2));
    const wave = inOut(v, 1.65, 0.35, 2.75, 0.4), flick = EASE.smooth(between(v, 1.95, 2.45));
    lady.arm('R', toToy(lady, lerp(0.66, 0.24, flick), lerp(0.42, 0.4, flick), lerp(0.14, 0.3, flick)), wave);
    const clap = inOut(v, 5.95, 0.3, 7.2, 0.35), beat = 0.5 - 0.5 * Math.cos((v - 5.95) * Math.PI * 2 * 2.4);
    if (clap > 0) for (const [s, k] of [['L', 1], ['R', -1]]) lady.arm(s, [k * (0.016 + 0.028 * beat) * u, 0.42 * u, 0.2 * u], clap);

    // the red shoe: on her foot, then aside
    const wig = Math.sin(v * Math.PI * 2.2) * foot;
    const onFoot = V(FOOT[0], FLOOR(FOOT[1]) + 0.004 + 0.025 * foot, FOOT[1]), aside = V(ASIDE[0], FLOOR(ASIDE[1]) + 0.003, ASIDE[1]);
    red.group.position.lerpVectors(onFoot, aside, off); red.group.position.y += Math.sin(Math.PI * off) * 0.09 * u;
    red.group.rotation.set(0, lerp(YAW - Math.PI / 2 + 0.4 * wig, -0.5, off), 0.12 * foot);
    const dim = 0.75 * EASE.smooth(between(v, 2.8, 3.6)) * (v < 8.55 ? 1 : 0);
    red.set(dim, v < 8.55 ? 1 - between(v, 8.15, 8.55) : between(v, 8.55, 8.95), 0);

    // the clerk: lifts a hand, then bends and sets them down one by one
    clerk.reset(); clerk.idle(t + 1.3, LOOP);
    const bend = inOut(v, 2.55, 0.45, 5.55, 0.55);
    let cx = 0.8;
    for (let i = 1; i < 4; i++) cx = lerp(cx, ROW[i] + 0.1, EASE.smooth(between(v, AT[i] - 0.45, AT[i])));
    cx = lerp(0.8, cx, bend); cx = lerp(cx, 1.16, EASE.smooth(between(v, 5.55, 6.1)) * (1 - home));
    const cz = -0.15, walking = inOut(v, 3.3, 0.2, 5.3, 0.2) * 0.5 + inOut(v, 5.55, 0.2, 5.9, 0.2) * 0.5 + inOut(v, 8.2, 0.2, 8.7, 0.2);
    clerk.group.position.copy(V(cx, FLOOR(cz), cz)); clerk.group.rotation.y = -0.28;
    clerk.legs(v * 1.6, walking); clerk.lean(0.85 * bend + 0.07 * inOut(v, 6.0, 0.5, 7.9, 0.5));
    clerk.face(v > 5.8 ? 'smile' : 'neutral', 1); clerk.blink(bump(v, 0.8, 0.2) + bump(v, 6.9, 0.2));
    clerk.look(-0.5 * (1 - bend) * (1 - between(v, 5.6, 6) + home) - 0.25 * bend - 0.45 * inOut(v, 6.0, 0.5, 8.0, 0.5), lerp(-0.15, -0.25, bend));
    const lift = inOut(v, 1.85, 0.35, 2.25, 0.35);
    clerk.arm('R', toToy(clerk, cx - 0.2, 0.7, 0.0), lift);

    let n = -1; for (let i = 0; i < 4; i++) if (v > AT[i] - 0.52) n = i;
    let hx = cx - 0.09, hy = 0.32, hz = 0.06;
    if (n >= 0 && v < AT[3] + 0.3) {
      const down = EASE.smooth(between(v, AT[n] - 0.35, AT[n])), back = EASE.smooth(between(v, AT[n], AT[n] + 0.22));
      hx = lerp(cx - 0.09, ROW[n] + 0.01, down * (1 - back)); hy = lerp(0.38, TOP + 0.13, down * (1 - back)); hz = lerp(0.04, 0.11, down * (1 - back));
    }
    clerk.arm('R', toToy(clerk, hx, hy, hz), Math.max(lift, bend));
    if (lift > bend) clerk.arm('R', toToy(clerk, cx - 0.2, 0.7, 0.0), lift);

    others.forEach((s, i) => {
      const appear = EASE.out(between(v, AT[i] - 0.52, AT[i] - 0.34)), set = EASE.smooth(between(v, AT[i] - 0.3, AT[i]));
      tmp.copy(clerk.handPos('R')); clerk.group.updateMatrix(); tmp.applyMatrix4(clerk.group.matrix); tmp.y -= 0.06 * u; tmp.z += 0.04 * u;
      s.group.position.lerpVectors(tmp, slot(i), set);
      s.group.scale.setScalar(Math.max(0.001, appear)); s.group.rotation.set(0, -0.5, 0);
      const hop = bump(v, 6.1 + i * 0.16, 0.45); s.group.position.y += 0.025 * hop * u;
      s.set(0, appear * fadeOut, Math.max(lit * 0.45, hop * 0.8));
      lights[i].set(lit * 0.42, 0);
    });
    pool.set(0.34, 0);
  } };
}
export const SCENES = { 'q-other-colors': make };
