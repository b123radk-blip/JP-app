// 中学校 junior high school (w1423650): after lessons three boys in stand-up collars and kerchiefs kneel at one line on
// their floor cloths (0-1.3), a girl in a sailor uniform drops her broom like a starting flag (1.3), and they race toward us,
// legs running, leaving three shining wet stripes (1.4-6.6, the long beat). The right one brakes too late and slides into
// the buckets (6.6-7.5). Soft fade 8.5-9, loop 9 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many, PUFF } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { fader, shadow } from './scene-kit.js';
import * as P from './q-floor-cloth-race-parts.js';
const LOOP = 9, YAW = 0.62, DIR = [Math.sin(YAW), Math.cos(YAW)], SIZE = 0.9, REACH = 0.27;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (x, z, y = 0) => L(x, P.gy(z) + y, z);
  const fl = P.floor(u); fl.position.add(L(0, 0, 0)); group.add(fl);
  const back = P.wall(u); back.position.copy(at(0, -0.43)); back.position.x = L(0, 0, 0).x; group.add(back);
  const boys = [['short', 'black', 0xffffff, 'light'], ['sidepart', 'brown', 0x7fd0e8, 'warm'], ['short', 'black', 0xf6e08a, 'tan']].map(([hair, hairColor, cloth, skin], i) => {
    const t = toy(u, { age: 'adult', hair, hairColor, skin, outfit: 'uniform', cap: false, top: 0x232a42, bottom: 0x232a42, shoes: [0xf0f0f0, 0xd8e8f8, 0xf4ecd8][i] });
    t.group.scale.setScalar(SIZE); group.add(t.group);
    t.head.scale.setScalar(1.02);
    t.head.add(P.kerchief(u, t.dims.headR / u, t.dims.headY / u, cloth));
    t.group.getObjectByName('torso').add(P.gakuran(u));
    const rag = P.rag(u); group.add(rag);
    const wet = P.stripe(u); fl.add(wet);
    const sh = shadow(u, { w: 0.24, d: 0.16 }); group.add(sh);
    return { t, rag, wet, sh, x: [0.22, 0.53, 0.84][i] };
  });
  const girl = toy(u, { age: 'adult', hair: 'bob', hairColor: 'black', outfit: 'sweater', top: 0xf4f4f8, bottom: 0x27325a, skirt: true, shoes: 0xd8504a });
  girl.group.scale.setScalar(0.84); group.add(girl.group);
  girl.head.add(P.kerchief(u, girl.dims.headR / u, girl.dims.headY / u, 0xf08a9a));
  girl.group.getObjectByName('torso').add(P.sailor(u));
  const broom = P.broom(u); group.add(broom);
  const pails = [0x4f86c6, 0xc8ccd4, 0xd8695a].map((c) => { const b = P.bucket(u, c); group.add(b); return b; });
  const PAIL = [[1.2, 0.25], [1.31, 0.15], [1.3, 0.32]];
  const puffs = many(PUFF(u, 0xf4efe4), 12, 0.6); group.add(puffs);
  const fades = [...boys.flatMap((b) => [b.t.group, b.rag, b.wet]), ...pails].map(fader);
  const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();

  // how far boy i has got along his lane, at v
  const run = (i, v) => {
    const go = between(v, 1.35 + i * 0.03, 2.55), jostle = Math.sin((v - 2.4) * 2.1 + i * 2.2) * 0.028 * inOut(v, 2.4, 0.6, 6.2, 0.5);
    let s = 0.3 * EASE.smooth(go) + [0.0, 0.035, 0.02][i] * go + 0.075 * between(v, 2.4, 6.6) + jostle;
    if (i < 2) return s + 0.01 * EASE.out(between(v, 6.6, 7.2));
    return s + 0.14 * EASE.out(between(v, 6.6, 7.35));
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const ready = inOut(v, 0.45, 0.35, 1.3, 0.15), stop = between(v, 6.7, 7.3);
    boys.forEach((b, i) => {
      const s = run(i, v), moving = inOut(v, 1.35, 0.25, 6.4 + i * 0.1, 0.5), crash = i === 2 ? EASE.out(between(v, 7.05, 7.45)) : 0;
      const x = b.x + DIR[0] * s + (i === 2 ? 0.03 * between(v, 6.6, 7.35) : 0), z = -0.34 + DIR[1] * s;
      const phase = v * 2.5 + i * 0.37, bob = Math.abs(Math.sin(phase * Math.PI * 2)) * moving;
      const c = b.t; c.reset(); c.idle(t + i, LOOP);
      c.group.position.copy(at(x, z)); c.group.rotation.set(0, YAW + (i === 2 ? crash * 0.45 : 0), 0);
      c.legs(phase, moving);
      const up = i === 2 ? 0 : stop;                       // the two others sit back on their heels and look
      c.hop((-0.135 + 0.018 * ready + 0.012 * bob) * u);
      c.lean(lerp(1.48, 0.95, up) + 0.04 * bob + crash * 0.1);
      c.face(i === 2 && v > 7.3 ? 'thinking' : 'smile', 1); c.blink(bump(v, 0.8 + i * 0.3, 0.18));
      c.head.rotation.set(-(lerp(1.38, 0.9, up) + 0.05 * ready) + crash * 0.3, (i === 2 ? -0.3 * crash : 0.35 * up) - 0.12, crash * 0.3 + 0.04 * Math.sin(phase * Math.PI * 2) * moving);
      const hz = REACH * u;
      c.arm('L', [0.042 * u, 0.028 * u, hz], 1); c.arm('R', [-0.042 * u, 0.028 * u, hz], 1);
      // the cloth under both hands
      const mid = c.handPos('L').add(c.handPos('R')).multiplyScalar(0.5 * SIZE).applyAxisAngle(Y, c.group.rotation.y).add(c.group.position);
      const cx = mid.x / u - L(0, 0, 0).x / u + Math.sin(c.group.rotation.y) * 0.015, cz = mid.z / u + Math.cos(c.group.rotation.y) * 0.015, rz = REACH * SIZE;
      b.rag.position.copy(at(cx, cz)); b.rag.position.y = Math.max(b.rag.position.y, mid.y - 0.05 * u);
      // the wet stripe, lying on the floor from the start line to the cloth
      const x0 = b.x + DIR[0] * -0.05 + DIR[0] * rz * 0.2, z0 = -0.34 + DIR[1] * 0.02;
      const len = Math.max(0.001, Math.hypot(cx - x0, (cz - z0) / Math.cos(Math.atan(P.SLOPE))) * between(v, 1.35, 1.8));
      b.wet.position.set(L(0, 0, 0).x * 0 + at(x0, 0).x - fl.position.x, 0.001 * u, z0 * u / Math.cos(Math.atan(P.SLOPE)));
      b.wet.rotation.y = Math.atan2(cx - x0, (cz - z0) / Math.cos(Math.atan(P.SLOPE))); b.wet.scale.z = len;
      b.sh.position.copy(at(x, z + 0.05, 0.004)); b.sh.set(0.45);
      for (let k = 0; k < 4; k++) {
        const q = (v * 2.2 + k / 4 + i * 0.3) % 1, p = at(x - DIR[0] * (0.06 + q * 0.09) + (k % 2 ? 0.05 : -0.05), z - DIR[1] * (0.04 + q * 0.07), 0.02 + q * 0.05);
        puffs.set(i * 4 + k, p.x, p.y, p.z, moving * Math.sin(q * Math.PI) * 0.45);
      }
    });
    puffs.commit();
    // the girl: broom up, down at "go", then she watches
    girl.reset(); girl.idle(t, LOOP);
    girl.group.position.copy(at(1.25, -0.27)); girl.group.rotation.y = -0.65;
    const raise = inOut(v, 0.35, 0.4, 1.3, 0.2), side = -1;
    girl.face('smile', 1); girl.blink(bump(v, 3.5, 0.18)); girl.look(-0.25, -0.2 * between(v, 1.4, 2) * (1 - between(v, 8, 8.5)));
    girl.arm('R', [-0.23 * u, lerp(0.36, 0.56, raise) * u, 0.1 * u], 1);
    girl.arm('L', [0.1 * u, 0.36 * u, 0.12 * u], 0.6);
    const hand = girl.handPos('R').multiplyScalar(0.84).applyAxisAngle(Y, -0.65).add(girl.group.position);
    broom.position.copy(hand).add(tmp.set(0, 0, 0.03 * u));
    broom.rotation.z = lerp(0.12, -0.02, raise) + 1.0 * inOut(v, 1.3, 0.18, 2.0, 0.6) + wobble(v, 1.45, 0.8, 3) * 0.08;
    // the buckets: a neat little pile until he arrives
    const hit = between(v, 7.05, 7.6);
    pails.forEach((p, k) => {
      const [px, pz] = PAIL[k], e = EASE.out(hit);
      p.position.copy(at(px + [0.05, 0.02, 0.06][k] * e, pz + [0.05, -0.04, 0.03][k] * e, k === 2 ? 0 : 0.0));
      p.position.y += bump(v, 7.05 + k * 0.05, 0.5) * [0.22, 0.14, 0.1][k] * u;
      p.rotation.set(0, 0, -[1.45, 1.1, 0.5][k] * e + wobble(v, 7.6, 0.7, 3) * 0.12);
      p.position.y += Math.sin([1.45, 1.1, 0.5][k] * e) * 0.055 * u;
    });
    const f = Math.min(between(v, 0, 0.4), 1 - between(v, 8.55, 9));
    fades.forEach((fd) => fd(f));
  } };
}
export const SCENES = { 'q-floor-cloth-race': make };
