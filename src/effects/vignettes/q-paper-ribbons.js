// 出発 departure (w1340000): golden evening. An old passenger ship lies at the stone quay, tied to it by sixteen paper
// ribbons. The gangway is drawn in (0.5 s), the rope lifts off the bollard and drops with a splash (1.1 s), the funnel
// puffs (1.8 s), then the ship slides out toward the low sun (2.2-7.8 s): the gap of dark water opens, the ribbons rise,
// pull tight and snap one by one. Held far off with its wake until 8.8 s, then it melts into the glare and the next
// ship stands at the quay again (loop 10 s).
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still } from './toy-people-kit.js';
import { glow, fader, solid } from './scene-kit.js';
import { ship, crowd, quay, gangway, ribbons, water } from './q-paper-ribbons-parts.js';

const LOOP = 10, N = 16, YAW = 0.2, TALL = 1.22;
const COLORS = [[0.95, 0.24, 0.27], [1, 0.76, 0.16], [0.22, 0.66, 0.95], [0.32, 0.8, 0.45], [0.97, 0.45, 0.72], [0.98, 0.95, 0.88], [0.62, 0.45, 0.92], [1, 0.52, 0.14]];
const sail = (v) => EASE.smooth(between(v, 2.2, 8.6));
// where the ship is at second v: middle of its waterline, and its size
function berth(v) {
  const k = sail(v), z = lerp(-0.02, -0.2, k), s = lerp(1.06, 0.84, k);
  return { x: lerp(0.83, 1.15, k), y: 0.02 + (0.3 - z) * 0.277, z, s };
}
function onShip(b, p) {
  const c = Math.cos(YAW), n = Math.sin(YAW);
  return [b.x + b.s * (p[0] * c + p[2] * n), b.y + b.s * TALL * p[1], b.z + b.s * (p[2] * c - p[0] * n)];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function makeScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const plan = new THREE.Group(); plan.name = 'harbour'; plan.position.copy(L(0, 0, 0)); plan.scale.setScalar(u); group.add(plan);
  const sea = water(); plan.add(sea);
  plan.add(quay());
  const vessel = ship(); plan.add(vessel);
  const sun = still(1, [[G.sphere(0.075, 0, 0, 0, 1, 1, 0.1), 0xffd98a]], 'sun', { glow: 1 }); sun.position.set(1.33, 0.46, -0.42); plan.add(sun);
  const halo = glow(1, { color: 0xffa844, w: 0.9, h: 0.55 }); halo.position.set(1.33, 0.44, -0.4); plan.add(halo);
  const glare = glow(1, { color: 0xffc46a, w: 0.9, h: 0.62 }); glare.position.set(1.17, 0.34, 0.02); plan.add(glare);

  // people: five on the quay, six along the rail
  const coats = [0x8c2f39, 0x2f5573, 0xc9a25a, 0x4d6b4a, 0x6d4a78, 0xd9d2c2], hairs = [0x1d1712, 0x3a2618, 0x8a8a8e, 0x241a14];
  const spots = [[0.16, 0.152, 0.19], [0.215, 0.152, 0.09], [0.265, 0.152, 0.22], [0.31, 0.152, 0.06], [0.35, 0.152, 0.25]];
  const ashore = crowd(spots, coats, hairs, 1.2); plan.add(ashore.group);
  const decks = [-0.34, -0.27, -0.16, -0.04, 0.09, 0.22].map((x, i) => [x, i === 2 || i === 3 ? 0.248 : 0.176, i === 2 || i === 3 ? 0.062 : i === 4 ? 0.078 : 0.074]);
  const aboard = crowd(decks, [...coats.slice(2), ...coats.slice(0, 2)], hairs, 0.85); vessel.add(aboard.group);
  // ribbons: ashore hand -> ship rail; each tears when the distance passes its length
  const line = Array.from({ length: N }, (_, i) => {
    const f = spots[i % 5];
    const a = [f[0] + 0.028 + (rand(i, 1) - 0.5) * 0.02, f[1] + 0.115 + rand(i, 2) * 0.025, f[2] + 0.01];
    const upper = i % 3 === 2, x = upper ? -0.27 + 0.4 * (i / N) : -0.39 + 0.66 * (((i * 7) % N) / N);
    const p = [x, upper ? 0.278 : 0.208, upper ? 0.074 : 0.098], d0 = dist(a, onShip(berth(0), p));
    const len = d0 + 0.02 + 0.25 * rand(i, 4);
    let cut = 3; while (cut < 7.6 && dist(a, onShip(berth(cut), p)) < len) cut += 0.04;
    cut = Math.min(cut, 5.6 + rand(i, 5) * 1.2);
    return { a, p, len, cut, color: COLORS[(i * 3) % 8] };
  });
  const tape = ribbons(N * 2 + 1); plan.add(tape.mesh);

  const ramp = gangway(); plan.add(ramp);
  const drops = many([[G.sphere(0.007), 0xeef4ff]], 22, 0.6); drops.userData.flies = true; plan.add(drops);
  const puff = new THREE.Group(); puff.name = 'puff'; plan.add(puff);
  const cloud = new THREE.MeshStandardMaterial({ color: 0xfffaf2, emissive: 0xa8968a, roughness: 1, transparent: true, depthWrite: false });
  puff.add(solid(1, cloud, 'puff-ball', ...[[0, 0, 0.048], [0.034, -0.004, 0.032], [-0.035, -0.006, 0.033], [0.012, 0.024, 0.032], [-0.018, 0.02, 0.031], [0.004, -0.02, 0.034]].map(([x, y, r]) => new THREE.SphereGeometry(r, 20, 14).translate(x, y, 0))));
  const fade = fader(vessel);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { out: [8.8, 0.6], back: [9.4, 0.6], ramp: [0.5, 0.8], lift: [1.1, 0.35], fall: [1.45, 0.4], haul: [2.1, 0.9] });
    const alpha = 1 - T.out + T.back, w = v >= 9.4 ? 0 : v;           // w: the ship's own clock (home again once unseen)
    const b = berth(w), ph = v / LOOP * Math.PI * 2;
    const bob = Math.sin(ph * 4) * 0.0025;
    vessel.position.set(b.x, b.y + bob, b.z); vessel.scale.set(b.s, b.s * TALL, b.s); vessel.rotation.set(0, YAW, Math.sin(ph * 3) * 0.006);
    fade(alpha);
    sea.material.uniforms.uPh.value = v / LOOP;
    const stern = onShip(b, [-0.4, 0, 0]); sea.material.uniforms.uStern.value.set(stern[0], stern[2]);
    sea.material.uniforms.uWake.value = between(w, 2.3, 3.4) * alpha;
    halo.set(1, v / LOOP); glare.set(0.95 * (v < 9.4 ? T.out : 1 - T.back), 0);

    spots.forEach((p, i) => ashore.wave(i, 0.35 + 0.45 * Math.sin(ph * (11 + (i % 3)) + i * 2.3), -1.1));
    decks.forEach((p, i) => aboard.wave(i, 0.5 + 0.45 * Math.sin(ph * (11 + (i % 3)) + i * 2.9), -0.55 - 0.4 * Math.sin(ph * 9 + i * 1.7)));
    ashore.arms.commit(); aboard.arms.commit();

    line.forEach((r, i) => {
      const s = onShip(b, r.p); s[1] += bob;
      const d = dist(r.a, s), torn = w >= r.cut;
      const k = torn ? EASE.out(between(w, r.cut, r.cut + 0.9)) : 0;
      if (!torn) {
        const sag = Math.min(0.11, Math.sqrt(Math.max(r.len * r.len - d * d, 0)) * 0.42);
        tape.set(i, r.a, s, r.color, sag, 0.004 + 0.006 * Math.min(1, sag * 14), 0, i);
        tape.set(N + i, r.a, r.a, [-1, -1, -1], 0, 0, 0, 0);
      } else {
        const mid = [(r.a[0] + s[0]) / 2, (r.a[1] + s[1]) / 2, (r.a[2] + s[2]) / 2], half = Math.min(0.2, r.len / 2);
        const low = [r.a[0] + 0.05 + 0.1 * rand(i, 6), r.a[1] - 0.09 - 0.14 * rand(i, 7), 0.31];
        const far = i % 2 === 0;   // every other end streams back over the open water
        const tail = [far ? stern[0] - 0.05 - 0.22 * rand(i, 8) : s[0] - 0.05 - 0.05 * rand(i, 8), far ? 0.13 + 0.24 * rand(i, 9) : s[1] - 0.03 + 0.09 * rand(i, 9), far ? 0.1 : s[2] + 0.02];
        const mix = (p, q) => p.map((x, j) => lerp(x, q[j], k));
        tape.set(i, r.a, mix(mid, low), r.color, 0.03 * k, 0.012 * k, 1, i);
        tape.set(N + i, s, mix(mid, tail), r.color, 0.018 * k, 0.009 * k + 0.003, 1, i + 2);
      }
    });
    // the mooring rope: off the bollard, into the water, hauled aboard
    const hawse = onShip(b, [-0.38, 0.14, 0.055]), post = [0.37, 0.195, 0.2];
    let end = [post[0] + 0.02 * T.lift, post[1] + 0.06 * T.lift, post[2]];
    if (T.fall > 0) end = [lerp(end[0], 0.45, T.fall), lerp(end[1], 0.06, T.fall * T.fall), end[2]];
    if (T.haul > 0) end = end.map((x, j) => lerp(x, hawse[j], T.haul));
    tape.set(N * 2, hawse, end, w < 3 ? [0.82, 0.68, 0.46] : [-1, -1, -1], 0.035 * (1 - T.haul), 0.002, 0, 10.5);
    tape.commit();
    tape.mesh.material.uniforms.uPh.value = v / LOOP * 6.2831853 * (7 / 9);
    tape.mesh.material.uniforms.uK.value = alpha;

    const g = between(v, 0.5, 1.3), home = v < 9.4;
    ramp.position.set(0.43 - 0.17 * EASE.smooth(home ? g : 0), 0.172 - 0.014 * T.ramp * (home ? 1 : 0), 0.135);
    ramp.rotation.z = 0.2 * (1 - (home ? T.ramp : 0));
    ramp.scale.setScalar(home ? 1 - 0.999 * between(v, 1.0, 1.4) : Math.max(0.001, T.back));

    const sp = v - 1.85;
    for (let i = 0; i < 22; i++) {
      const life = sp - rand(i, 11) * 0.1, on = life > 0 && life < 0.6;
      drops.set(i, 0.45 + (rand(i, 12) - 0.5) * 0.2 * life * 2, 0.07 + (0.3 + 0.35 * rand(i, 13)) * life - 0.9 * life * life, 0.2 + (rand(i, 14) - 0.5) * 0.06, on ? 1 - life : 0.001, 0);
    }
    drops.commit();
    const q = between(v, 2.0, 5.2), mouth = onShip(berth(Math.min(v, 2.6)), [-0.11, 0.47, 0]);
    puff.visible = q > 0 && q < 1;
    puff.position.set(mouth[0] - 0.16 * q, mouth[1] + 0.17 * EASE.out(q), mouth[2]);
    puff.scale.setScalar(0.25 + 1.3 * EASE.out(q));
    cloud.opacity = 0.85 * (1 - EASE.in(q));
  } };
}
export const SCENES = { 'q-paper-ribbons': makeScene };
