// もし if (w1012500): on the savannah an ostrich watches swallows cross the sky (0..1.6), looks at its own small wings, beats them once
// (2.2) and closes its eyes (2.8). Then the IF: out of its body rises a second ostrich drawn only in light (3..3.8), unfolds enormous
// wings, runs three steps and flies round the tree and up between the clouds, while a sea, a beach and a palm draw themselves in light.
// Hold 6.3..8.4: the solid bird below, its see-through self in full flight above. It dives, laughs and sinks back in like a sigh. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { shadow, glow } from './scene-kit.js';
import { ostrich, savannah, acacia, clouds, swallowShape, drawnSea } from './q-if-i-had-wings-parts.js';

const LOOP = 10, AT = [0.37, 0, 0.07];
const ease = (v, a, b) => EASE.smooth(between(v, a, b));
// a smooth path through timed points (Catmull-Rom)
function path(keys, v) {
  let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
  const p = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(keys.length - 1, i + 2)]], t = between(v, p[1][0], p[2][0]), t2 = t * t, t3 = t2 * t;
  return [1, 2, 3].map((d) => 0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t2 + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t3));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  at(savannah(u), 0, 0, 0); at(acacia(u), 1.27, 0, -0.27).scale.setScalar(0.82);
  const sky = at(clouds(u, [[0.45, 1.04, -0.35, 0.95], [1.0, 1.08, -0.3, 0.8], [1.33, 0.76, -0.32, 1]]), 0, 0, 0), skyAt = sky.position.x;
  const real = ostrich(u), dream = ostrich(u, true); group.add(real.group, dream.group);
  dream.group.traverse((o) => { o.renderOrder = 5; o.userData.flies = true; });
  const birds = many(swallowShape(u), 5, 0.2); birds.userData.flies = true; at(birds, 0, 0, -0.1);
  const sea = drawnSea(u); at(sea.group, 0, 0, 0);
  const water = glow(u, { color: 0x3aa8e8, w: 0.8, h: 0.4, power: 1.3 }); at(water, 1.02, 0.19, -0.08);
  const halo = glow(u, { color: 0x9fd8ff, w: 0.6, h: 0.45 }); group.add(halo);
  const sh = shadow(u, { w: 0.34, d: 0.18 }); at(sh, AT[0] + 0.01, 0.004, AT[2]);

  // the drawn one: [second, x, y (its feet), z]
  const FLY = [[3.0, AT[0], 0, AT[2]], [3.8, AT[0] + 0.06, 0.1, 0.16], [4.2, 0.55, 0.0, 0.18], [4.75, 0.8, 0.02, 0.16], [5.25, 1.13, 0.23, -0.12], [5.7, 1.18, 0.5, -0.2], [6.05, 1.08, 0.6, 0.02], [6.5, 0.98, 0.52, 0.1],
    [7.4, 1.01, 0.55, 0.1], [8.3, 0.98, 0.52, 0.1], [8.75, 1.06, 0.28, 0.16], [9.15, 0.72, 0.3, 0.14], [9.65, AT[0], 0, AT[2]], [LOOP, AT[0], 0, AT[2]]];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, breath = Math.sin(v / LOOP * Math.PI * 8);
    // ---- the swallows: a line across the sky ----
    for (let i = 0; i < 5; i++) {
      const k = (v - i * 0.17) / 2.2, on = k > 0 && k < 1, x = 0.24 + k * 1.14, y = 0.93 + 0.08 * Math.sin(k * Math.PI) - i * 0.012 + (i % 2) * 0.035;
      birds.set(i, x * u, y * u, 0, on ? Math.min(1, k * 7, (1 - k) * 7) * 0.9 : 0, 0.15 - k * 0.3, 0, 0.55 + 0.6 * Math.sin(v * 14 + i * 1.7));
    }
    birds.commit();
    sky.position.x = skyAt + 0.018 * u * Math.sin(v / LOOP * Math.PI * 2);
    // ---- the real ostrich: watches, looks at its wing, tries it once, shuts its eyes; opens them when the other comes home ----
    const watch = ease(v, 0.2, 0.6) - ease(v, 1.5, 1.9), wingLook = ease(v, 1.55, 2.0) - ease(v, 2.55, 2.85), sigh = bump(v, 9.55, 0.45);
    const follow = lerp(-0.09, 0.05, between(v, 0.3, 1.7));
    const hx = 0.19 + follow * watch - 0.09 * wingLook, hy = 0.71 + 0.035 * watch - 0.13 * wingLook - 0.035 * sigh + 0.004 * breath, hz = 0.1 * wingLook;
    const shut = ease(v, 2.7, 2.95) - ease(v, 9.6, 9.95), flap = inOut(v, 2.15, 0.2, 2.4, 0.25);
    real.group.position.copy(L(...AT)); real.group.rotation.y = -0.4;
    real.pose({ by: 0.37 - 0.012 * sigh + 0.003 * breath, head: [hx, hy, hz], yaw: -2.2 * wingLook - 0.2 * (1 - watch) * (1 - wingLook), pitch: 0.55 * watch - 0.5 * wingLook - 0.12 * shut * (1 - wingLook), shut,
      wing: -0.1 + 1.25 * flap, wingSize: 1 + 0.25 * flap, beak: 0 });
    // ---- the drawn one ----
    const born = ease(v, 3.0, 3.5), home = ease(v, 9.35, 9.7), k = born * (1 - home);
    const here = path(FLY, v), next = path(FLY, v + 0.12);
    const run = between(v, 4.2, 4.85), air = ease(v, 4.75, 5.15) * (1 - ease(v, 9.15, 9.6)), open = ease(v, 3.45, 4.05) * (1 - ease(v, 9.15, 9.55));
    dream.group.visible = k > 0.01; dream.mats.forEach((m) => { if (m.uniforms) { if (m.uniforms.k && !m.uniforms.a) m.uniforms.k.value = k; if (m.uniforms.a) m.uniforms.a.value = k; } else m.opacity = 0.34 * k; });
    dream.group.position.copy(L(here[0], here[1], here[2]));
    const climb = Math.max(-0.45, Math.min(0.45, (next[1] - here[1]) * 2.6)) * air;
    dream.group.rotation.set(0.22 * open + 0.2 * air, -0.4 - 0.1 * air, climb, 'YXZ');
    const stride = (p) => { const f = (run * 1.5 + p) % 1, on = run > 0 && run < 1 ? 1 : 0; return [0.01 + 0.11 * Math.cos(f * Math.PI * 2) * on, Math.max(0, Math.sin(f * Math.PI * 2)) * 0.1 * on]; };
    const feet = [0, 1].map((i) => { const s = stride(i * 0.5), g = [i ? 0.045 : -0.035, 0], a = [lerp(g[0], s[0], between(v, 4.15, 4.3)), s[1]]; return [lerp(a[0], -0.35 - i * 0.02, air), lerp(a[1], 0.31 + i * 0.045, air)]; });
    const beat = Math.sin((v - 4.05) * 6.6), laugh = inOut(v, 8.45, 0.2, 9.0, 0.2);
    dream.pose({ by: 0.37, head: [lerp(hx * born + 0.19 * (1 - born), 0.33, air), lerp(0.71, 0.58, air) + 0.012 * beat * air + 0.05 * laugh, 0], pitch: 0.05 + 0.3 * laugh, yaw: -0.15,
      beak: laugh * (0.6 + 0.4 * Math.sin(v * 24)), shut: air > 0.5 ? 1 : 0, wing: lerp(-0.2, 0.55 + 0.42 * beat, Math.min(1, open)), wingSize: lerp(0.18, 0.95, open), feet });
    halo.position.copy(L(here[0] + 0.02, here[1] + 0.42, here[2] - 0.06)); halo.set(0.22 * k);
    const seaK = ease(v, 4.9, 6.2), seaA = 1 - ease(v, 8.8, 9.45);
    sea.set(seaK, seaA); sea.group.position.y = L(0, 0, 0).y + 0.006 * u * Math.sin(v * 2.5);
    water.set(0.5 * ease(v, 5.3, 6.3) * seaA);
    sh.set(1);
  } };
}
export const SCENES = { 'q-if-i-had-wings': make };
