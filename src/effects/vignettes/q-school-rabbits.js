// 小学校 primary school (w1347870): the yard of a primary school on a bright morning. Three small children with yellow hats
// and satchels squat by the rabbit hutch: one sizes up a carrot, one strokes a white rabbit on her lap, one holds out his
// whole lunch. Loop 9 s: 0-2 hold; 2-5 the brown rabbit hops out, past them and in at the school door; 5-7.6 its ears
// travel along the classroom windows left to right; 8-9 it is back at the hutch (soft fade).
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, fader } from './scene-kit.js';
import { gy, WZ, WIN, yard, school, frames, ears, rabbit, carrot, lunch, hutch, playthings, sunflowers } from './q-school-rabbits-parts.js';

const LOOP = 9, HAT = 0xffcf14;
const HOME = [1.3, 0.14], PATH = [HOME, [1.17, 0.28], [0.98, 0.31], [0.78, 0.32], [0.58, 0.3], [0.45, 0.22], [0.42, 0.07], [0.46, -0.13], [0.5, -0.33]];
const HEAD = PATH.slice(1).reduce((h, p, i) => { let a = Math.atan2(PATH[i][1] - p[1], p[0] - PATH[i][0]); const last = h.length ? h[i - 1] : -2.75; while (a - last > Math.PI) a -= 2 * Math.PI; while (last - a > Math.PI) a += 2 * Math.PI; h.push(a); return h; }, []);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'yard-world'; world.position.copy(L(0, 0, 0)); group.add(world);
  const put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); world.add(o); return o; };
  world.add(yard(u), school(u), frames(u), playthings(u), sunflowers(u, [[0.19, 0.22, 0.24], [1.43, 0.06, 0.33], [1.5, 0.2, 0.22]]));
  put(hutch(u), 1.33, gy(-0.03), -0.04);

  const k = u * 0.7;
  const kids = [
    { x: 0.64, z: 0.11, yaw: 0.45, o: { hair: 'short', hairColor: 'black', top: 0x2f9ad8, shorts: true, bottom: 0x33415c, bag: 0xd8262e } },
    { x: 0.9, z: 0.13, yaw: -0.15, o: { hair: 'bob', hairColor: 'chestnut', top: 0xf2708a, skirt: true, bottom: 0x3d5a80, bag: 0x2664c8, skin: 'warm' } },
    { x: 1.14, z: 0.09, yaw: 0.6, o: { hair: 'curly', hairColor: 'brown', top: 0xfaf4e4, shorts: true, bottom: 0x6a4a34, bag: 0x2e9a4c, skin: 'tan' } },
  ].map((c) => {
    const t = toy(k, { age: 'child', outfit: 'sweater', cap: HAT, ...c.o }); put(t.group, c.x, gy(c.z), c.z); t.group.rotation.y = c.yaw;
    const s = shadow(u, { w: 0.2, d: 0.14 }); put(s, c.x, gy(c.z) + 0.004, c.z + 0.02); s.set(0.8, 0);
    return { ...c, t };
  });
  const [ann, bea, cal] = kids;
  const veg = carrot(u); ann.t.group.add(veg);
  const box = lunch(u); cal.t.group.add(box);
  const white = rabbit(u, 0xfbf8f2, 0xffffff, 'white-rabbit'); bea.t.group.add(white);
  const brown = new THREE.Group(); brown.name = 'brown-rabbit'; const body = rabbit(u, 0x9c6436, 0xe6c49a, 'brown-body'); brown.add(body); world.add(brown);
  const sh = shadow(u, { w: 0.18, d: 0.1 }); world.add(sh);
  const fade = fader(brown);
  const inside = ears(u); world.add(inside);
  const fadeEars = fader(inside);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the brown rabbit: hops along PATH, goes in, comes back at home
    const go = between(v, 2.0, 5.0), n = PATH.length - 1, s = Math.min(n - 1e-4, go * n), i = Math.floor(s), f = s - i;
    let x = lerp(PATH[i][0], PATH[i + 1][0], f), z = lerp(PATH[i][1], PATH[i + 1][1], f);
    const hopping = v > 2 && v < 5, air = hopping ? Math.sin(Math.PI * f) : 0;
    const back = v >= 7.9;
    if (back) [x, z] = HOME;
    brown.position.set(x * u, (gy(z) + air * 0.07) * u, z * u);
    const prev = i ? HEAD[i - 1] : -2.75, heading = lerp(prev, HEAD[i], Math.min(1, f * 2));
    brown.rotation.y = v > 2 && !back ? (i ? heading : lerp(-2.75, HEAD[0], between(v, 2, 2.35))) : -2.75;
    body.rotation.z = hopping ? 0.3 * Math.sin(2 * Math.PI * f) : 0;
    body.scale.y = 1 + 0.02 * Math.sin(v * 2 * Math.PI * 1);
    brown.scale.setScalar(1);
    const seen = back ? between(v, 8.0, 8.7) : 1 - between(v, 4.8, 5.05);
    fade(seen); brown.visible = seen > 0.01;
    sh.position.set(x * u, (gy(z) + 0.004) * u, z * u); sh.set(0.8 * seen * (z > -0.3 ? 1 : 0), 0);

    const run = between(v, 5.2, 7.6), ex = lerp(WIN.x0 + 0.05, WIN.x0 + 4 * WIN.pitch + 0.085, run);
    const hopE = Math.abs(Math.sin(run * Math.PI * 8));
    inside.position.set(ex * u, (WIN.rows[0][0] + 0.022 + 0.022 * hopE) * u, (WZ + 0.02) * u);
    const eShow = Math.min(between(v, 5.1, 5.4), 1 - between(v, 7.55, 7.9));
    fadeEars(eShow); inside.visible = eShow > 0.01;

    const watch = inOut(v, 2.5, 0.5, 4.6, 0.6), follow = inOut(v, 5.3, 0.6, 7.6, 0.6);
    for (const [j, c] of kids.entries()) {
      const T = c.t; T.reset(); T.idle(t + j * 1.7, LOOP); T.sit(1, 0.045 * k); T.lean(0.1, 0);
      T.face('smile', 1); T.blink(bump(v, 1.2 + j * 0.9, 0.2) + bump(v, 6.4 + j * 0.6, 0.2));
    }
    // reading the carrot's size: turns it level and upright, then measures with a look
    const turn = inOut(v, 0.6, 0.6, 1.8, 0.6) + inOut(v, 7.4, 0.6, 8.3, 0.6);
    ann.t.arm('R', [-0.035 * u, (0.15 + 0.02 * turn) * u, 0.13 * u], 1);
    ann.t.arm('L', [0.075 * u, (0.165 - 0.01 * turn) * u, 0.12 * u], 1);
    veg.position.copy(ann.t.handPos('R')).add(ann.t.handPos('L')).multiplyScalar(0.5); veg.position.z += 0.028 * u; veg.position.y += 0.015 * u * (1 - turn);
    veg.rotation.set(0, -0.2, 1.25 - 0.95 * turn); veg.scale.setScalar(1.0);
    ann.t.look(lerp(0.1, 0.5, watch) - 0.55 * between(v, 3.2, 4.4) * watch + 0.25 * follow, -0.28 * (1 - watch) * (1 - follow) + 0.22 * follow, 0.1 * turn);
    // strokes the white rabbit on her lap
    const lapY = 0.04, lapZ = 0.14;
    white.position.set(-0.025 * u, lapY * u, lapZ * u); white.rotation.y = -0.25; white.scale.setScalar(0.82);
    const stroke = 0.5 - 0.5 * Math.cos(2 * Math.PI * v / 1.5);
    bea.t.arm('R', [-0.075 * u, (lapY + 0.04) * u, lapZ * u], 1);
    bea.t.arm('L', [lerp(0.05, -0.035, stroke) * u, (lapY + 0.14 - 0.03 * stroke) * u, (lapZ + 0.035) * u], 1);
    bea.t.look(0.05 - 0.3 * watch + 0.2 * follow, -0.3 * (1 - follow) + 0.15 * follow, -0.08);
    // holds out the whole lunch toward the hutch
    const offer = 0.5 - 0.5 * Math.cos(2 * Math.PI * v / 3);
    const lx = 0.01 * u, ly = (0.135 + 0.025 * offer) * u, lz = (0.17 + 0.025 * offer) * u;
    cal.t.arm('R', [lx - 0.085 * u, ly, lz], 1); cal.t.arm('L', [lx + 0.085 * u, ly, lz], 1);
    box.position.copy(cal.t.handPos('R')).add(cal.t.handPos('L')).multiplyScalar(0.5); box.position.z += 0.01 * u; box.rotation.set(0.55, 0, 0);
    cal.t.look(0.2 - 1.0 * watch - 0.3 * follow, -0.1 + 0.2 * follow, 0.06);
  } };
}
export const SCENES = { 'q-school-rabbits': make };
