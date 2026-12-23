// たばこ tobacco, cigarette (w1597150): film-noir still life: a lit cigarette on a heavy glass ashtray, a young plant beside
// it. 0-4.4 the ember creeps back, a long ash grows and bends, the blue thread of smoke curls round the plant and leaf by
// leaf goes limp and brown, the head sinks. Held 4.4-7.0. 7.0 the ash falls, the ember goes out; 8.0 the window opens, the
// smoke is blown out, the plant stands up green; 9.2-10 the cigarette is lit and whole again.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, shadow, beam } from './scene-kit.js';
import { tabletop, ashtray, cigarette, plant, casement, smoke } from './q-cigarette-ash-parts.js';

const LOOP = 10, TILT = 0.36, YAW = 0.14;
const GREEN = new THREE.Color(0x4fb032), BROWN = new THREE.Color(0xa8701c), STEM = new THREE.Color(0x5b9a34), DRY = new THREE.Color(0x8a7030);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const top = new THREE.Group(); top.name = 'still-life'; top.position.copy(L(0.79, 0.14, 0)); top.rotation.x = TILT; group.add(top);
  const put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); top.add(o); return o; };
  const onTop = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u).applyEuler(top.rotation).add(top.position);
  top.add(tabletop(u));
  const lamp = glow(u, { color: 0x8a5a2a, w: 1.1, h: 0.56 }); lamp.rotation.x = -Math.PI / 2; put(lamp, -0.05, 0.003, 0);
  put(shadow(u, { w: 0.6, d: 0.42 }), -0.11, 0.005, 0);
  put(shadow(u, { w: 0.34, d: 0.24 }), 0.38, 0.006, -0.02);
  put(ashtray(u, 0.25), -0.11, 0, 0);
  const cig = cigarette(u); put(cig, -0.47, 0.136, 0.075); cig.rotation.y = YAW;
  const pl = plant(u); put(pl, 0.38, 0, -0.04); pl.scale.setScalar(1.08);
  const win = casement(u); win.position.copy(L(1.22, 0.62, -0.38)); group.add(win);
  const air = glow(u, { color: 0x4a86a8, w: 0.9, h: 0.85 }); air.position.copy(L(1.12, 0.6, -0.34)); group.add(air);
  const shaft = beam(u, { len: 0.95, r0: 0.14, r1: 0.26, color: 0x86c6e0 }); shaft.position.copy(L(1.3, 0.68, -0.12)); shaft.rotation.z = Math.PI + 0.4; group.add(shaft);
  const sm = smoke(u); group.add(sm);
  const down = new THREE.Vector3(), dir = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const haze = mist(u, { color: 0x5a6e98, w: 0.6, h: 0.45 }); haze.position.copy(L(1.12, 0.6, 0.05)); group.add(haze);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, TAU = Math.PI * 2;
    const back = EASE.smooth(between(v, 9.0, 9.9)), burn = EASE.smooth(between(v, 0, 5.2)) * 0.75 + between(v, 5.2, 7.0) * 0.25;
    const C = cig.userData, fell = between(v, 7.0, 7.4), heat = 1 - EASE.smooth(between(v, 7.35, 8.0)) + EASE.smooth(between(v, 9.0, 9.6));
    // the cigarette: where it burns, and its ash
    const at = lerp(0.47, 0.37, burn * (1 - back));
    C.paper.scale.x = (at - 0.13) * u; C.char.position.x = (at - 0.012) * u; C.ember.position.x = (at - 0.002) * u;
    const long = lerp(0.025, 0.19, burn), bend = 0.06 * burn ** 2;
    const len = v < 7.0 ? long : lerp(0.014, 0.025, back);
    const a = C.ash.userData.u; C.ash.position.x = (at + 0.014) * u; a.len.value = len * u; a.bend.value = (v < 7.0 ? bend : 0) * u; a.hot.value = heat * 0.6;
    const f = C.fallen, b = f.userData.u, d = fell * fell;
    f.visible = v > 7.0 && v < 9.3;
    f.position.set((0.37 + 0.03 + 0.012 * fell) * u, (-0.098 * d + 0.006 * bump(v, 7.4, 0.25)) * u, 0.008 * fell * u); f.rotation.set(0, -0.35 * fell, -0.16 * bump(v, 7.0, 0.4));
    b.len.value = 0.168 * u; b.bend.value = 0.06 * (1 - fell) * u; b.hot.value = 0; b.fade.value = 1 - between(v, 8.7, 9.3);
    C.u.heat.value = heat; C.u.ph.value = ph;
    C.halo.position.set((at + 0.008) * u, 0.004 * u, 0.045 * u); C.halo.set(heat * (0.75 + 0.15 * Math.sin(ph * TAU * 7)), ph);
    // smoke: from the ember to the plant; cut loose when it goes out, then blown away
    const S = sm.userData.u;
    S.E.value.copy(onTop(-0.47 + at * Math.cos(YAW), 0.165, 0.075 - at * Math.sin(YAW)));
    S.C.value.copy(onTop(0.38, 0.43, -0.04));
    S.reach.value = v < 9.3 ? lerp(0.4, 1.12, EASE.smooth(between(v, 0.2, 3.2))) : lerp(0, 0.4, between(v, 9.3, 10));
    S.from.value = v < 9.0 ? 1.05 * between(v, 7.4, 8.9) : 0;
    S.wind.value = v < 9.0 ? EASE.in(between(v, 8.0, 8.95)) : 0;
    S.ph.value = ph; S.k.value = 1 - between(v, 8.55, 8.95) * (v < 9.0 ? 1 : 0);
    // the plant: leaf after leaf, then the head; up again in the fresh air
    const P = pl.userData, up = EASE.smooth(between(v, 8.25, 9.6));
    let all = 0;
    const sag = EASE.smooth(between(v, 2.4, 4.6)) * (1 - up);
    P.joints[0].rotation.z = 0.1 * sag; P.joints[1].rotation.z = 0.04 + 0.42 * sag; P.joints[2].rotation.z = -0.04 + 1.2 * sag;
    P.leaves.forEach(({ pivot, leaf, rise }, i) => {
      const w = EASE.smooth(between(v, 1.3 + i * 0.3, 2.3 + i * 0.3)) * (1 - up); all += w / P.leaves.length;
      // limp = hanging: straight down as the world sees it, however far the stem has bent
      const yaw = pivot.parent; q.identity();
      for (let o = yaw; o !== pl; o = o.parent) q.premultiply(q2.setFromEuler(o.rotation));
      down.set(Math.cos(yaw.rotation.y) * 0.42, -1, -Math.sin(yaw.rotation.y) * 0.42 + 0.12).normalize().applyQuaternion(q.invert());
      const r = rise + 0.025 * Math.sin(ph * TAU * 2 + i) * (1 - w) + 0.12 * wobble(v, 8.3 + i * 0.05, 1.2, 2);
      dir.set(Math.cos(r), Math.sin(r), 0).lerp(down, w).normalize(); pivot.quaternion.setFromUnitVectors(X, dir);
      leaf.material.color.copy(GREEN).lerp(BROWN, w); leaf.material.emissive.copy(leaf.material.color); leaf.scale.z = 1 - 0.3 * w;
    });
    P.stemMat.color.copy(STEM).lerp(DRY, all); P.stemMat.emissive.copy(P.stemMat.color);
    haze.set(0.32 * all * (1 - between(v, 8.0, 8.8)), ph);
    // the window
    const open = inOut(v, 7.9, 0.8, 9.3, 0.7), W = win.userData;
    W.u.open.value = open; W.sashes[0].rotation.y = -1.9 * open; W.sashes[1].rotation.y = 1.9 * open;
    air.set(0.5 * open, ph); shaft.set(0.55 * open, ph);
    lamp.set(0.75, ph);
  } };
}
export const SCENES = { 'q-cigarette-ash': make };
