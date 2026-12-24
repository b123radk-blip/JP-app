// 最後 end; last (w1293810): eight penguins queue on an ice shelf above green water. 0.3-4.1 s seven of them hop in one after
// another, the queue shuffling up each time. 4.1-8.0 only the last is left: it walks to the edge, looks down, at us, behind
// (only tracks), takes a step back, tidies a feather while seven heads wait in the water (the key picture). 8.1 it shuts its
// eyes and tips in like a plank. The shelf is empty; 9.2-10 the queue fades back.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow } from './scene-kit.js';
import { merge } from '../pieces/shape-kit.js';
import { penguins, shelf, bergs, water, topY, waterY, BIG } from './q-last-penguin-parts.js';

const LOOP = 10, EDGE = 0.7, GAP = 0.104, PZ = -0.02, N = 8, DROP = 8.1;
const jumpAt = (i) => 0.3 + i * 0.55;
const FACE = -1.05;                                              // toward the edge, the white front half toward us

// one webbed footprint, toes toward -x (the way they went)
const toes = (u) => merge([-0.6, 0, 0.6].map((a) => new THREE.SphereGeometry(u, 8, 5).scale(0.019, 0.006, 0.0065).translate(-0.015, 0, 0).rotateY(-a)));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, at) => { o.position.copy(at); group.add(o); return o; };
  add(bergs(u), L(0, 0, 0)); add(shelf(u), L(0, 0, 0));
  const sea = add(water(u), L(0, 0, 0));
  const sun = add(glow(u, { color: 0xffb860, w: 0.62, h: 0.62, power: 2.6 }), L(1.05, 0.66, -0.62));
  const P = penguins(u, N, 7); group.add(P.group);
  const tracks = many([[toes(u), 0x3f6ea8]], 34, 0.5); group.add(tracks);
  const drops = many([[new THREE.SphereGeometry(0.009 * u, 8, 6), 0xe4fbff]], 48, 0.9); drops.userData.flies = true; group.add(drops);
  const ringGeo = new THREE.TorusGeometry(u, u * 0.05, 8, 40).rotateX(Math.PI / 2 + 0.24);
  const rings = [0, 1, 2].map((i) => { const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xd4f6f0, transparent: true, opacity: 0, depthWrite: false })); r.name = 'ring' + i; r.renderOrder = 3; r.userData.flies = true; group.add(r); return r; });

  // where and when something hits the water
  const hits = [...Array.from({ length: 7 }, (_, i) => ({ at: jumpAt(i) + 0.52, x: 0.38, z: 0.03, big: 1 })), { at: DROP + 0.62, x: 0.46, z: 0.05, big: 1.6 }];
  const heads = Array.from({ length: 7 }, (_, j) => ({ x: 0.27 + j * 0.152 + (j % 2) * 0.008, z: 0.19 + (j % 2) * 0.055, at: 4.55 + j * 0.16 }));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fresh = v > 9.2, back = EASE.smooth(between(v, 9.2, 9.95));
    P.fade(fresh ? back : 1);
    let lidK = 0;
    for (let i = 0; i < N; i++) {
      // the slot it stands in: one forward for every jump ahead of it
      let slot = i, moving = 0;
      if (!fresh) for (let k = 0; k < i; k++) { const f = between(v, jumpAt(k) + 0.12, jumpAt(k) + 0.48); slot -= EASE.smooth(f); moving = Math.max(moving, Math.sin(Math.PI * f)); }
      let x = EDGE + slot * GAP, z = PZ + (i % 2 ? -0.035 : 0.025), y = topY(z), dive = 0, pivot = 0.13;
      const o = { yaw: FACE, rock: 0.13 * moving * Math.sin(slot * 22 + i), step: slot * 4, walk: moving, flapL: 0.38, flapR: 0.38, headYaw: 0.06 * Math.sin(Math.PI * 2 * (2 * v / LOOP) + i * 2.1) };
      if (i < N - 1) {
        const a = v - jumpAt(i);
        if (!fresh && a > 0) {
          const crouch = bump(a, 0, 0.2), f = between(a, 0.14, 0.62);
          o.lean = 0.35 * crouch; o.flapL = o.flapR = 0.38 + 1.3 * between(a, 0, 0.2);
          x = lerp(EDGE, 0.36, f); y = lerp(topY(z), waterY(z) - 0.27, f * f) + 0.62 * f * (1 - f); dive = 2.5 * EASE.smooth(f); o.walk = 0;
          if (a > 0.64) o.hide = true;
        }
      } else if (!fresh) {                                        // the last one
        const up = EASE.smooth(between(v, 4.2, 4.7)), step = EASE.smooth(between(v, 6.75, 7.15));
        x -= 0.035 * up - 0.085 * step; z = lerp(z, 0.02, up); y = topY(z);
        o.walk = Math.max(o.walk, inOut(v, 4.2, 0.1, 4.6, 0.1), inOut(v, 6.75, 0.08, 7.05, 0.1)); if (o.walk) o.step = x * 34;
        const down = inOut(v, 4.75, 0.3, 5.35, 0.3), us = inOut(v, 5.4, 0.3, 6.05, 0.3), behind = inOut(v, 6.1, 0.35, 6.55, 0.3), tidy = inOut(v, 7.2, 0.25, 7.65, 0.2);
        o.yaw = FACE + 0.45 * us;
        o.headYaw = o.headYaw * (1 - us) + 0.55 * us + 2.3 * behind - 1.1 * tidy;
        o.headUp = -0.75 * down - 0.5 * tidy; o.lean = 0.28 * down;
        o.tilt = 0.12 * us; o.flapR = 0.38 + 0.75 * tidy + 0.05 * Math.sin(v * 40) * tidy; o.flapL = 0.38 + 0.4 * inOut(v, 6.75, 0.15, 6.95, 0.25);
        lidK = v > 7.85 && v < 9.2 ? 1 : 0;
        const go = EASE.smooth(between(v, 7.95, DROP));             // a last shuffle back to the edge
        x = lerp(x, EDGE - 0.035, go); if (go > 0 && go < 1) { o.walk = 1; o.step = go * 2; }
        const tip = EASE.in(between(v, DROP + 0.05, DROP + 0.45)), fall = EASE.in(between(v, DROP + 0.33, DROP + 0.75));
        if (v > DROP) { o.yaw = lerp(FACE, -1.5, tip); dive = 1.55 * tip + 0.35 * fall; pivot = 0.13 * fall; x -= 0.12 * fall; y = lerp(y, waterY(z) - 0.16, fall); o.flapL = o.flapR = 0.08; o.walk = 0; }
        if (v > DROP + 0.72) { o.hide = true; lidK = 0; }
      }
      P.set(i, { ...o, at: L(x, y, z), dive, pivot, lid: i === N - 1 ? lidK : 0 });
    }
    P.lids(lidK);
    heads.forEach((h, j) => {
      const rise = EASE.back(between(v, h.at, h.at + 0.4)), sink = EASE.smooth(between(v, 8.95 + j * 0.02, 9.2 + j * 0.02));
      const k = v > h.at ? (1 - sink) : 0;
      const at = L(h.x, waterY(h.z) - 0.085 + 0.095 * rise - 0.07 * sink + 0.004 * Math.sin(Math.PI * 2 * (6 * v / LOOP) + j * 1.9), h.z);
      const follow = EASE.smooth(between(v, DROP, DROP + 0.6));
      const toward = Math.atan2(lerp(EDGE + 0.02, 0.46, follow) - h.x, 0.35);
      P.headOnly(j, at, Math.max(-1, Math.min(1, toward)), 0.55 - 0.45 * follow, k * 1.22);
    });
    P.done();

    let n = 0;                                                     // the tracks of all who went before
    for (let i = 0; i < 34; i++, n++) {
      const x = 0.71 + i * 0.022, z = PZ + 0.07 + (i % 2 ? 0.045 : -0.015) + 0.02 * Math.sin(i * 1.7);
      const made = v > 9.2 ? 0 : between(v, 0.3 + (i % 7) * 0.1 + i * 0.03, 1.3 + i * 0.09);
      const p = L(x, topY(z) + 0.006, z); tracks.set(n, p.x, p.y, p.z, made * (1.1 + 0.3 * rand(i, 1)), 0);
    }
    tracks.commit();
    let d = 0; rings.forEach((r) => { r.material.opacity = 0; });
    hits.forEach((h, i) => {
      const a = v - h.at;
      if (a < 0 || a > 0.9) return;
      const big = h.big, n0 = (i % 2) * 24;
      for (let k = 0; k < 24; k++, d++) {
        const q = a / 0.55, ang = rand(k, 3) * Math.PI * 2, sp = (0.04 + 0.11 * rand(k, 4)) * big, up = (0.1 + 0.2 * rand(k, 5)) * big;
        const p = L(h.x + Math.cos(ang) * sp * q, waterY(h.z) + up * 4 * q * (1 - q) * 0.75, h.z + Math.sin(ang) * sp * q * 0.6);
        drops.set(n0 + k, p.x, p.y, p.z, q < 1 ? (1 - 0.5 * q) * (0.6 + rand(k, 6)) * big : 0, 0);
      }
      const r = rings[i % 3], q = a / 0.9; r.position.copy(L(h.x, waterY(h.z) + 0.012, h.z)); r.scale.setScalar((0.04 + 0.17 * q) * big); r.material.opacity = 0.85 * (1 - q);
    });
    for (let half = 0; half < 2; half++) if (!hits.some((h, i) => i % 2 === half && v >= h.at && v <= h.at + 0.9)) for (let k = 0; k < 24; k++) drops.set(half * 24 + k, 0, 0, 0, 0, 0);
    drops.commit();
    sea.U.ph.value = v / LOOP; sun.set(0.75, v / LOOP);
  } };
}
export const SCENES = { 'q-last-penguin': make };
