// 朝 morning (671d): a kitchen window seen from inside. Loop 9.5 s: blue hour over low rooftops (0), the sun comes up
// behind the roofs while the sky goes navy > violet > peach > gold (0.4-5.4) and its light reaches in (beam, a patch
// sliding down the wall); the kettle steams (2.8), two toasts pop (4.8), two birds cross (4.6-8.4), the gold morning
// holds (5.4-8.4), then the sun fades out where it is and the blue hour returns (8.4-9.5).
import * as THREE from 'three';
import { acts, bump, wobble, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { SUN, WIN, lit, mesh, room, sky, roofs, toaster, kettle, cup, bird, steam, light } from './q-morning-window-parts.js';

const LOOP = 9.5, smooth = (x) => x * x * (3 - 2 * x);
const tint = (stops, k, out) => { const s = k * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)); return out.copy(stops[i]).lerp(stops[i + 1], s - i); };
const C = (...a) => a.map((h) => new THREE.Color(h));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'kitchen'; set.position.copy(L(0, 0, 0)); set.scale.setScalar(u); group.add(set);

  const wallMat = lit(0.7), mat = lit(0.45), chrome = lit(0.24, 0.55), roofMat = lit(0.9), lampMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
  const S = sky(), R = roofs(), T = toaster(mat, chrome), K = kettle(mat, chrome), Cp = cup(mat);
  set.add(room(wallMat), S.mesh, mesh(R.parts, roofMat, 'rooftops'), mesh(R.lamps, lampMat, 'roof-lamps'));
  T.group.position.set(0.4, 0.212, 0.03); T.group.scale.setScalar(1.14); set.add(T.group);
  K.position.set(0.76, 0.212, -0.01); K.scale.setScalar(1.08); set.add(K);
  Cp.position.set(1.17, 0.222, 0.09); Cp.scale.setScalar(1.3); Cp.rotation.x = 0.3; set.add(Cp);
  const birds = [bird('bird-a'), bird('bird-b')]; birds.forEach((b) => set.add(b.group));
  const vapour = steam(20); set.add(vapour);

  const patch = light('wall-light', [[0.15, -0.25, -0.205], [0.4, -0.17, -0.205], [0.4, 0.29, -0.205], [0.15, 0.21, -0.205]], 0.85);
  const beam = light('sunbeam', [[0.2, 0.215, 0.2], [0.78, 0.215, 0.2], [1.12, 0.74, -0.17], [0.86, 0.74, -0.17]], 0);
  const top = light('counter-light', [[0.17, 0.2145, 0.23], [0.82, 0.2145, 0.23], [1.3, 0.2145, -0.13], [0.65, 0.2145, -0.13]], 0.6);
  set.add(patch.mesh, beam.mesh, top.mesh);

  const wallTint = C(0x3c4a80, 0x6a5590, 0xd9a08a, 0xffe6bc), propTint = C(0x5a6aa8, 0x8a74ac, 0xf0b8a0, 0xfff0d4);
  const roofTint = C(0x8890d0, 0x9a80b0, 0xd8a8a8, 0xf0c8a0), rimTint = C(0x0a1230, 0x3a2050, 0xb05830, 0xc08030);
  const glowTint = C(0x000000, 0x000000, 0x1c0e08, 0x2a1c0c);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const rise = between(v, 0.4, 5.4), fade = smooth(between(v, 8.4, LOOP - 0.05));
    const k = smooth(rise) * (1 - fade), day = 1 - fade;
    const sunY = lerp(SUN.low, SUN.high, EASE.smooth(between(v, 0.9, 5.6)));
    S.uniforms.k.value = k; S.uniforms.sun.value.set(SUN.x, sunY); const shine = 1 - smooth(between(v, 8.4, 8.85));                          // the sun is gone before the sky cools
    S.uniforms.alpha.value = shine;
    tint(wallTint, k, wallMat.color); tint(propTint, k, mat.color); chrome.color.copy(mat.color); tint(roofTint, k, roofMat.color);
    for (const m of [mat, chrome]) { tint(rimTint, k, m.userData.rim).multiplyScalar(1.3); tint(glowTint, k, m.emissive); }
    tint(rimTint, k, wallMat.userData.rim).multiplyScalar(0.5); tint(rimTint, k, roofMat.userData.rim).multiplyScalar(0.7);
    chrome.emissive.addScalar(0.012);
    lampMat.opacity = 1 - smooth(between(k, 0.35, 0.75));

    const up = smooth(between(sunY, 0.55, SUN.high)) * shine;            // only a sun above the roofs shines in
    patch.mesh.position.y = lerp(0.82, 0.5, up); patch.uniforms.k.value = 0.5 * up;
    beam.uniforms.k.value = 0.07 * up; top.uniforms.k.value = 0.22 * up;

    // toast: down in the slots, up with a small jump at 4.8, back down while the light is gone
    const pop = between(v, 4.8, 5.25), down = smooth(between(v, 8.6, 9.3));
    const h = (pop <= 0 ? 0 : EASE.back(pop)) * (1 - down) + 0.28 * bump(v, 4.8, 0.5);
    T.slices.forEach((s, i) => { s.position.y = lerp(0.1, 0.2, h) + 0.004 * wobble(v, 5.25 + i * 0.05, 0.5, 6); s.rotation.z = (i ? -0.05 : 0.05) * h; });
    T.lever.position.set(0.155, lerp(0.065, 0.125, (pop > 0 ? EASE.out(pop) : 0) * (1 - down)), 0.01);
    T.group.position.y = 0.212 + 0.008 * bump(v, 4.82, 0.2);

    // steam: from the spout and the cup, growing as the morning comes
    const hot = smooth(between(v, 2.4, 3.8)) * day, sip = smooth(between(v, 0.8, 3)) * day;
    for (let i = 0; i < 20; i++) {
      const spout = i < 12, n = spout ? 12 : 8, j = spout ? i : i - 12, f = (((v / (spout ? 1.9 : 2.375)) + j / n) % 1 + 1) % 1;
      const x = spout ? 0.952 + 0.07 * f : 1.17, y = spout ? 0.4 + 0.26 * f : 0.385 + 0.19 * f, on = spout ? hot : sip * 0.7;
      vapour.set(i, x + 0.022 * Math.sin(f * 8 + j * 1.7) * f, y, spout ? 0 : 0.09, (0.035 + 0.065 * f) * (0.8 + 0.4 * rand(i, 1)), 0.6 * on * Math.sin(Math.PI * f));
    }
    vapour.commit();

    birds.forEach((b, i) => {
      const f = between(v, 4.6 + i * 0.45, 7.9 + i * 0.45), flap = Math.sin(v * 2 * Math.PI * 2.2 + i * 2);
      b.group.position.set(lerp(1.3, 0.48, f), 0.9 - 0.2 * i * 0.3 + 0.03 * Math.sin(f * 5 + i), -0.292);
      b.group.scale.setScalar(f > 0 && f < 1 ? (i ? 0.75 : 1) * Math.min(1, f * 8, (1 - f) * 8) : 1e-3);
      b.wings.forEach((w, s) => { w.rotation.z = (s ? 1 : -1) * 0.5 * flap; });
    });
  } };
}
export const SCENES = { 'q-morning-window': make };
