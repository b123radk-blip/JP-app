// ストーブ heater, stove (w1070790), "I warm my hands in front of the stove": a dark cabin in a snowstorm and a squat
// cast-iron stove. 10 s loop: 0.5-1.4 a split log flies in; 1.5-1.8 the door shuts; 1.8-3.4 the fire comes up and warms
// the room; the kettle steams, the frost melts from the window's middle; 3.0-4.2 two cold hands come up, palms to the
// fire; 5.6-7.0 they rub; held to 8.6; then they leave, the fire sinks, the frost returns and the door opens.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, steam } from './scene-kit.js';
import { SX, stove, fire, embers, kettle, logGeo, cabin, windowGlass, sleeve } from './q-wood-stove-parts.js';

const LOOP = 10, HAND = 0.31, SC = 1.1;
const sm = (x) => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = cabin(u); room.group.position.copy(L(0, 0, 0)); group.add(room.group);
  const win = windowGlass(u); win.storm.position.add(L(0, 0, 0)); win.frost.position.add(L(0, 0, 0)); group.add(win.storm, win.frost);
  const S = stove(u); S.group.position.copy(L(SX, 0.005, 0)); S.group.scale.setScalar(SC); group.add(S.group);
  const F = fire(u), E = embers(u); S.group.add(F.mesh, E.mesh);
  const K = kettle(u); K.group.position.copy(L(SX + 0.08, 0.585, 0.01)); group.add(K.group);
  const puff = steam(u, { w: 0.18, h: 0.34, color: 0xf4f6ff }); puff.position.copy(L(SX + 0.23, 0.71, 0.01)); group.add(puff);
  // the wood pile, ends toward the viewer; the top one is the log that flies
  const spots = [[0.235, 0.04], [0.322, 0.04], [0.409, 0.04], [0.278, 0.116], [0.365, 0.116], [0.322, 0.192]];
  const logs = spots.map(([x, y], i) => { const l = logGeo(u); l.position.copy(L(x, y, -0.02 + 0.02 * rand(i, 1))); l.rotation.z = rand(i, 2) * 3; group.add(l); return l; });
  const flyer = logs[5], from = flyer.position.clone(), into = L(SX, 0.32, 0.12);

  const halo = glow(u, { color: 0xff7a20, w: 0.62, h: 0.54, power: 1.8 }); halo.position.copy(L(SX, 0.34, 0.19));
  const wall = glow(u, { color: 0xb04810, w: 1.15, h: 1.0, power: 1.3 }); wall.position.copy(L(SX + 0.06, 0.45, -0.37));
  const pool = glow(u, { color: 0xc05814, w: 0.95, h: 0.5, power: 1.4 }); pool.rotation.x = -Math.PI / 2 + 0.17; pool.position.copy(L(SX + 0.05, 0.02, 0.1));
  group.add(halo, wall, pool);
  const sparks = many([[G.sphere(0.0045 * u), 0xffc050]], 10, 1); sparks.userData.flies = true; group.add(sparks);

  const hands = ['L', 'R'].map((side) => {
    const h = realHand(u, { side, size: HAND, skin: 'light', sleeve: null }), s = sleeve(u, HAND); group.add(h.group, s);
    return { h, s, side };
  });
  // the hands and their sleeves take the colour of the fire
  const skins = [], tint = new THREE.Color();
  for (const { h, s } of hands) for (const o of [h.group, s]) o.traverse((x) => { if (x.material?.emissive && !skins.some(([m]) => m === x.material)) skins.push([x.material, x.material.emissive.clone(), o === s ? 0.35 : 1]); });
  const Y = new THREE.Vector3(0, 1, 0), mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP, w = p * Math.PI * 2;
    const heat = ramp(v, 1.8, 3.4) * (1 - ramp(v, 8.7, 9.9)), warm = ramp(v, 2.0, 4.2) * (1 - ramp(v, 8.8, 9.95));
    const flick = 1 + 0.06 * Math.sin(w * 17) + 0.045 * Math.sin(w * 29 + 2);
    F.un.p.value = p; F.un.k.value = 0.07 + 0.93 * heat; E.m.emissiveIntensity = 0.1 + 0.32 * heat * flick;
    room.warm.value = warm * flick;
    for (const [m, base, k] of skins) m.emissive.copy(base).add(tint.setRGB(0.16, 0.05, 0.005).multiplyScalar(k * warm * flick));
    halo.set((0.04 + 0.38 * heat) * flick); wall.set(0.55 * warm * flick); pool.set(0.65 * warm * flick);
    S.iron.emissive.setRGB(0.012 * warm, 0.002 * warm, 0);
    // the door: open for the log, shut, and open again at the end
    S.door.rotation.y = -1.9 * ((1 - ramp(v, 1.45, 1.8)) + ramp(v, 9.4, 9.95)) - 0.04 * bump(v, 1.8, 0.2);
    const f = between(v, 0.35, 1.4), back = ramp(v, 9.0, 9.7);
    if (v < 1.42) {
      flyer.position.lerpVectors(from, into, f); flyer.position.y += 0.3 * u * Math.sin(Math.PI * f); flyer.position.z += 0.13 * u * Math.sin(Math.PI * f);
      flyer.rotation.set(0, f * Math.PI / 2, spots[5][0] * 9 + f * 2); flyer.scale.setScalar(1.15 - 0.55 * ramp(v, 1.2, 1.4)); flyer.visible = true;
    } else { flyer.position.copy(from); flyer.rotation.set(0, 0, spots[5][0] * 9); flyer.scale.setScalar(Math.max(0.001, back)); flyer.visible = back > 0; }
    const boil = ramp(v, 3.6, 4.6) * (1 - ramp(v, 8.9, 9.8));
    puff.set(1.5 * boil, (v * 3 / LOOP) % 1); puff.visible = boil > 0.01;
    K.lid.position.y = (0.108 + 0.012 * boil * Math.abs(Math.sin(w * 22))) * u; K.lid.rotation.z = 0.12 * boil * Math.sin(w * 33);
    win.un.p.value = p; win.un.m.value = ramp(v, 3.0, 6.8) * (1 - ramp(v, 8.8, 10));
    for (let i = 0; i < 10; i++) {                                  // sparks going up inside the chamber
      const q = (p * 12 + rand(i, 1)) % 1, at = L(SX - 0.075 + 0.15 * rand(i, 2) + 0.012 * Math.sin(q * 9 + i), 0.285 + 0.13 * q, 0.151);
      sparks.set(i, at.x, at.y, at.z, v > 1.8 ? heat * Math.sin(Math.PI * q) : 0, 0);
    }
    sparks.commit();
    // hands: up, palms to the fire; rubbed together; open again
    const come = ramp(v, 3.0, 4.2) * (1 - ramp(v, 8.5, 9.4)), rub = inOut(v, 5.4, 0.6, 6.9, 0.6), rubbing = Math.sin((v - 5.6) * 13) * rub;
    for (const { h, s, side } of hands) {
      const L0 = side === 'L', d = L0 ? 1 : -1;
      h.group.visible = s.visible = come > 0.004;
      h.pose('flat', 'open', 0.95 - 0.75 * rub + 0.05 * Math.sin(w * 5 + d) * (1 - rub));
      const openAt = L0 ? [1.08, 0.2, 0.3] : [1.29, 0.24, 0.15], rubAt = L0 ? [1.14, 0.22, 0.27] : [1.185, 0.22, 0.225];
      const at = mix(openAt, rubAt, rub); at[1] += d * 0.022 * rubbing;
      at[0] += (1 - come) * 0.34; at[1] -= (1 - come) * 0.26; at[2] += (1 - come) * 0.06;
      const wrist = L(...at), elbow = wrist.clone().add(new THREE.Vector3(0.2, -0.27, 0.13).multiplyScalar(u));
      const palm = mix([-0.5, 0.05, -0.87], [0.7 * d, 0.05, -0.7 * d], rub);
      h.place({ at: wrist, by: 'wrist', fingers: mix([-0.55, 0.82, -0.12], [-0.55, 0.82, -0.15], rub), palm, elbow });
      s.position.copy(h.point('wrist')); s.quaternion.setFromUnitVectors(Y, elbow.sub(s.position).normalize());
    }
  } };
}
export const SCENES = { 'q-wood-stove': make };
