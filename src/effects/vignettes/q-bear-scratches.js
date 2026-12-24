// 背中 back (of the body) (w1472800): a bear has an itch on its back where no paw reaches, and uses a pine to scratch it.
// 10 s loop: 0-1.5 walks in on all fours; 1.5-2.1 it itches (head turns, the pale fur on the upper back stands up);
// 2.1-4.3 rears up, back to the viewer, left paw over the shoulder, right paw from below, neither reaches; 4.3-5.1
// looks at the pine, turns and backs onto it; 5.1-8.1 HOLD: rubs its whole back up and down, eyes shut, the pine
// shakes, needles and cones rain, a squirrel looks out; 8.1-10 sighs, drops on all fours, trots off (fade).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, mist, beam, shadow, fader } from './scene-kit.js';
import { makeBear, makeTree, makeSquirrel, makeForest, setAt, groundY, trunkR } from './q-bear-scratches-parts.js';

const LOOP = 10, TX = 0.52, TZ = -0.03, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'clearing'; world.position.copy(L(0, 0, 0)); world.scale.setScalar(u); group.add(world);
  const forest = makeForest(), tree = makeTree(), bear = makeBear(), squirrel = makeSquirrel();
  tree.position.set(TX, -0.01, TZ); world.add(forest.group, tree, bear.root); tree.add(squirrel);
  const sh = shadow(1, { w: 0.65, d: 0.3 }); world.add(sh);
  const haze = mist(1, { color: 0xeaf0e4, w: 1.15, h: 0.18 }); haze.position.set(0.92, 0.2, -0.38); world.add(haze);
  const sun = [[1.16, 1.14, 0.62, -2.25], [1.38, 1.04, 0.5, -2.3]].map(([x, y, len, a], i) => { const b = beam(1, { len: len + 0.3, r0: 0.02, r1: 0.11, color: 0xffd890 }); b.position.set(x, y, -0.25 - i * 0.05); b.rotation.z = a; world.add(b); return b; });
  const warm = glow(1, { color: 0xffe2a0, w: 0.6 }); warm.position.set(1.22, 0.9, -0.46); world.add(warm);
  // fur left on the bark
  const tufts = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: 0xd2a46a, roughness: 0.9, emissive: 0x3a2410 }), 70); tufts.name = 'fur on the bark'; tufts.frustumCulled = false; tree.add(tufts);
  const stick = (k) => {
    for (let i = 0; i < 70; i++) {
      const c = i % 14, y = 0.3 + (c % 7) * 0.052 + rand(c, 1) * 0.02 + (rand(i, 2) - 0.5) * 0.02, a = 0.55 + (c < 7 ? 0 : 0.5) + rand(c, 3) * 0.3 + (rand(i, 4) - 0.5) * 0.12, r = trunkR(y) * 1.07;
      const s = k > i / 100 ? 1 : 0;
      setAt(tufts, i, V(Math.sin(a) * r, y, Math.cos(a) * r), V(Math.sin(a) * 0.8 + rand(i, 5) - 0.5, -0.7 + rand(i, 6) * 0.6, Math.cos(a) * 0.8).normalize(), 0.017 * s, 0.0036 * s);
    }
    tufts.instanceMatrix.needsUpdate = true;
  };
  const needles = many([[new THREE.ConeGeometry(0.0035, 0.045, 5), 0x3f6a34]], 70, 0.7); needles.userData.flies = true;
  const cone = new THREE.LatheGeometry([[0, -0.028], [0.013, -0.022], [0.009, -0.014], [0.019, -0.01], [0.012, -0.001], [0.017, 0.004], [0.009, 0.012], [0.011, 0.016], [0, 0.028]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const cones = many([[cone, 0x8a5a30]], 7, 0.5); cones.userData.flies = true; world.add(needles, cones);
  bear.root.scale.setScalar(1.17); const fade = fader(bear.root), shoulder = V(0, 0, 0), target = V(0, 0, 0), pole = V(0, 0, 0), tmp = V(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { come: [0, 1.6, 'linear'], rise: [2.15, 0.55], back: [2.1, 0.65], turn: [4.45, 0.75], down: [8.6, 0.55], off: [9.0, 1.0, 'smooth'] });
    const up = T.rise - T.down;
    const itch = inOut(v, 1.4, 0.3, 5.3, 0.6), rub = inOut(v, 5.05, 0.35, 8.05, 0.35), w = (v - 5.05) * PI * 2;
    const tryL = inOut(v, 2.7, 0.3, 3.35, 0.25), tryR = inOut(v, 3.45, 0.3, 4.05, 0.25), happy = v > 5.15 && v < 8.75;
    // where it stands and which way it faces (yaw: -PI/2 left, -PI its back to us, -3PI/2 right)
    let x = lerp(1.62, 1.04, T.come); x = lerp(x, 0.755, T.turn); x = lerp(x, 0.94, T.down); x = lerp(x, 1.66, T.off);
    const yaw = -PI / 2 - T.back * PI / 2 - T.turn * (PI / 2 + 0.16) + T.down * 0.16;
    const sway = rub * Math.sin(w * 0.75) * 0.04, bob = rub * Math.sin(w * 1.35) * 0.058;
    const walking = (v < 1.6 ? 1 - Math.max(0, (v - 1.35) / 0.25) : 0) + bump(v, 4.45, 0.75) + T.off;
    const phase = v < 2 ? (1.62 - x) / 0.42 : v < 6 ? (1.04 - x) / 0.25 : (x - 0.94) / 0.46;
    bear.root.position.set(x, groundY(x, 0.03) - 0.004, 0.03 + sway); bear.root.rotation.y = yaw;
    const hipZ = lerp(-0.17, 0, up), hipY = lerp(0.27, 0.272, up) + bob - bump(v, 8.15, 0.5) * 0.015;
    bear.torso.position.set(0, hipY + walking * Math.abs(Math.sin(phase * PI * 2)) * 0.012, hipZ);
    bear.torso.rotation.set(lerp(1.38, -0.06, up) - bump(v, 8.1, 0.55) * 0.07 + rub * Math.sin(w * 1.35 + 1) * 0.05, rub * Math.sin(w * 0.75) * 0.34, rub * Math.sin(w * 0.75) * 0.1 + wobble(v, 1.55, 0.5, 6) * 0.08);
    bear.torso.scale.set(1, 1, 1 + bump(v, 8.1, 0.6) * 0.07);
    bear.torso.updateMatrix(); q.copy(bear.torso.quaternion);
    // head, in the bear's own frame: yaw + = toward its left
    const look = inOut(v, 1.5, 0.3, 2.05, 0.3) * 1.25 + inOut(v, 2.75, 0.25, 3.4, 0.25) * 0.85 - inOut(v, 3.45, 0.25, 4.0, 0.2) * 0.85 + inOut(v, 4.15, 0.25, 4.5, 0.4) * 1.15;
    const lift = bump(v, 8.1, 0.7) * -0.25 - rub * 0.12 + bump(v, 1.55, 0.6) * -0.1;
    e.set(lift, look + rub * (-0.7 + Math.sin(w * 0.75 + 0.8) * 0.15) - inOut(v, 8.05, 0.3, 8.55, 0.3) * 0.5, rub * Math.sin(w * 1.35) * 0.14);
    bear.head.quaternion.copy(q).invert().multiply(new THREE.Quaternion().setFromEuler(e));
    bear.eyes(happy);
    bear.bristle(itch, itch * Math.sin(t * PI * 2 * 1.5) * 0.12 * (1 - rub));
    for (const [i, lb] of bear.limbs.entries()) {
      const s = lb.side, ph = (phase + ((i === 0 || i === 3) ? 0 : 0.5)) * PI * 2;
      const step = walking * Math.sin(ph) * 0.065, high = walking * Math.max(0, Math.cos(ph)) * 0.035;
      shoulder.set(s * (lb.arm ? 0.105 : 0.085), lb.arm ? 0.255 : 0.0, lb.arm ? 0.015 : 0).applyMatrix4(bear.torso.matrix);
      if (lb.arm) {
        const k = i === 0 ? tryL : tryR, grope = k * Math.sin((v - 2.7) * PI * 2 * 3) * 0.018;
        target.set(s * 0.1, 0.03 + high, shoulder.z + 0.01 + step);
        tmp.set(s * 0.155, 0.1, 0.16).applyMatrix4(bear.torso.matrix);
        tmp.y += rub * Math.sin(w * 1.35 + s) * 0.02;
        target.lerp(tmp, Math.min(1, up * 1.1)); target.y += bump(v, 2.15, 0.55) * 0.03;
        pole.set(s * 0.5, 0, -1);
        if (i === 0) pole.lerp(tmp.set(1, 0.8, 0.4), k); else pole.lerp(tmp.set(-1, 0, 0), k);
        if (k > 0) {
          if (i === 0) tmp.set(0.085 + grope, 0.385, -0.115); else tmp.set(-0.065 + grope, 0.085, -0.185);
          target.lerp(tmp.applyMatrix4(bear.torso.matrix), k);
        }
        bear.reach(lb, shoulder, target, pole, 1 - up);
      } else {
        target.set(s * 0.105, 0.03 + high, lerp(hipZ, 0.06, up) + step);
        pole.set(s * (0.25 + rub * 0.5), 0, 1);
        bear.reach(lb, shoulder, target, pole, 1);
      }
    }
    fade(Math.min(1, v / 0.45) * (1 - Math.max(0, (v - 9.55) / 0.42)));
    sh.position.set(x, groundY(x, 0.03) + 0.008, 0.03); sh.set(0.9 * Math.min(1, v / 0.45) * (1 - T.off));
    // the pine shakes, sheds, and somebody complains
    const shake = rub * Math.sin(w * 1.35) * 0.012;
    tree.rotation.z = shake; tree.rotation.x = rub * Math.sin(w * 0.75) * 0.006;
    stick(Math.min(1, Math.max(0, (v - 5.4) / 2.2)) * (v < 9.6 ? 1 : 1 - (v - 9.6) / 0.4));
    for (let i = 0; i < 70; i++) {
      const k = (v - 5.25 - rand(i, 1) * 2.7) / (1.1 + rand(i, 2) * 0.5), on = k > 0 && k < 1.5, fall = Math.min(1, k);
      const px = TX + (rand(i, 3) - 0.42) * 0.62, pz = TZ + 0.02 + rand(i, 4) * 0.2, y0 = 0.93 + rand(i, 5) * 0.3;
      needles.set(i, px + Math.sin(k * 6 + i) * 0.025 * (1 - fall), lerp(y0, groundY(px, pz) + 0.012, fall * fall * 0.3 + fall * 0.7), pz, on ? Math.min(1, (1.5 - k) * 3) : 0, k < 1 ? i + k * 7 : PI / 2);
    }
    for (let i = 0; i < 7; i++) {
      const s = v - 5.45 - i * 0.36, px = TX + (i % 2 ? 0.14 + rand(i, 7) * 0.2 : -0.13 - rand(i, 7) * 0.16), pz = TZ + 0.1 + rand(i, 8) * 0.1, floor = groundY(px, pz) + 0.022;
      const y = 1.05 - 1.5 * s * s, hit = Math.sqrt((1.05 - floor) / 1.5);
      cones.set(i, px + Math.max(0, s - hit) * 0.03, s < hit ? y : floor + bump(s, hit, 0.3) * 0.035, pz, s > 0 && v < 9.4 ? 1 : s > 0 ? Math.max(0, (9.8 - v) / 0.4) : 0, s < hit ? s * 6 + i : PI / 2);
    }
    needles.commit(); cones.commit();
    const out = inOut(v, 5.75, 0.3, 8.6, 0.35);
    squirrel.visible = out > 0.02; squirrel.position.set(0.012, 0.975, lerp(0.05, 0.118, out)); squirrel.scale.setScalar(lerp(0.5, 1.12, out));
    squirrel.rotation.set(0.15 * out, 0.15 + Math.sin((v - 6.4) * PI * 4) * inOut(v, 6.4, 0.3, 7.3, 0.4) * 0.3 + inOut(v, 6.9, 0.3, 8.3, 0.3) * 0.35, Math.sin(w * 1.35) * 0.1 * out);
    const loop = v / LOOP;
    forest.water(loop); haze.set(0.7, loop); warm.set(0.5 + 0.08 * Math.sin(loop * PI * 2));
    for (const [i, b] of sun.entries()) b.set(0.55 + 0.12 * Math.sin(loop * PI * 2 + i * 2));
  } };
}
export const SCENES = { 'q-bear-scratches': make };
