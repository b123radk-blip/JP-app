// 飛行場 airfield (w1485520): a country airfield on a green plateau. Sheep graze on the mown runway. 0.6 s the tower lamp
// blinks, 1.0 s a collie trots out, 1.8 s the sheep file off to the left. 1.3 s a red biplane comes over the hills, wobbles,
// turns, sinks, touches down at 4.8 between the lamps (hop, grass flies), rolls, turns in before the hangar, the propeller
// stops at 8.2; the sheep walk back on. The plane fades at 9.2 and comes again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, wobble, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { shadow, fader } from './scene-kit.js';
import { gy, SLOPE, land, runway, hills, hangar, tower, windsock, biplane, flock, collie } from './q-grass-airfield-parts.js';
const LOOP = 10, N = 8;
// the plane's way: [second, x, height above the ground, z]
const WAY = [[1.2, 1.36, 0.52, -0.34], [2.0, 1.02, 0.5, -0.3], [2.7, 0.62, 0.48, -0.22], [3.25, 0.37, 0.38, -0.04], [3.75, 0.38, 0.26, 0.12], [4.8, 0.66, 0.0, 0.125], [5.5, 0.76, 0.0, 0.125], [6.9, 0.88, 0.0, 0.125], [7.6, 1.01, 0.0, 0.09], [8.2, 1.08, 0.0, 0.02]];
function way(v, i) {
  const n = WAY.length - 1; let k = 0; while (k < n - 1 && v > WAY[k + 1][0]) k++;
  const a = WAY[k], b = WAY[k + 1], h = b[0] - a[0], s = Math.min(1, Math.max(0, (v - a[0]) / h));
  const slope = (j) => { const p = WAY[Math.max(0, j - 1)], q = WAY[Math.min(n, j + 1)]; return j === 0 || j === n || (j === 5 && i === 2) ? 0 : (q[i] - p[i]) / (q[0] - p[0]); };
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a[i] + (s3 - 2 * s2 + s) * h * slope(k) + (-2 * s3 + 3 * s2) * b[i] + (s3 - s2) * h * slope(k + 1);
}
const HOME = [[0.45, 0.17], [0.55, 0.07], [0.63, 0.19], [0.7, 0.1], [0.78, 0.18], [0.85, 0.06], [0.93, 0.15], [1.02, 0.08]];
const AWAY = Array.from({ length: 8 }, (_, i) => [0.23 + i * 0.062, -0.095 - (i % 2) * 0.014]);
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), root = new THREE.Group(); root.name = 'airfield';
  root.position.copy(L(0, 0, 0)); group.add(root);
  const at = (o, x, z, lift = 0) => { o.position.set(x * u, (gy(z) + lift) * u, z * u); root.add(o); return o; };
  root.add(land(u), runway(u), hills(u));
  const shed = hangar(u); shed.scale.setScalar(1.08); at(shed, 1.2, -0.2, 0.012);
  const yellow = biplane(u, 0xf2b824, 0xf7cf4a, 'yellow-plane'); yellow.g.scale.setScalar(0.82); yellow.g.rotation.y = -Math.PI / 2 + 0.55; at(yellow.g, 1.2, -0.18, 0.016); yellow.disc.visible = false;
  const tw = tower(u); at(tw.g, 0.42, -0.23); tw.g.scale.setScalar(1.22);
  const sock = windsock(u); at(sock.g, 0.74, -0.13); sock.g.scale.setScalar(1.3);
  const red = biplane(u, 0xd8261c, 0xe8382a, 'red-plane'); root.add(red.g); red.g.scale.setScalar(1.3);
  const fadeRed = fader(red.g);
  const sh = shadow(u, { w: 0.3, d: 0.13 }); sh.name = 'plane-shadow'; sh.rotation.x = SLOPE; root.add(sh);
  const sheep = flock(u, N); sheep.forEach((m) => root.add(m));
  const dog = collie(u); root.add(dog.g);
  const grass = many([[G.capsule(0.0065 * u, 0.028 * u), 0xc4e85a]], 28, 0.5); grass.userData.flies = true; root.add(grass);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YZX'), P = new THREE.Vector3(), S = new THREE.Vector3(), O = new THREE.Vector3();
  const put = (mesh, i, x, y, z, yaw, pitch, s) => { E.set(0, yaw, pitch); Q.setFromEuler(E); M.compose(P.set(x * u, y * u, z * u), Q, S.setScalar(s)); mesh.setMatrixAt(i, M); };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, w = (v / LOOP) * Math.PI * 2;
    // the tower lamp and the windsock
    const blink = Math.max(bump(v, 0.5, 0.55), bump(v, 1.2, 0.55), bump(v, 1.9, 0.55));
    tw.lamp.material.emissiveIntensity = blink * 1.6; tw.lamp.material.color.setHex(0x4a5a48);
    sock.segs.forEach((j, i) => { j.rotation.z = (i ? -0.06 : -0.1) + 0.09 * Math.sin(w * 7 - i * 1.1); j.rotation.y = 0.12 * Math.sin(w * 4 - i * 0.8); });
    // the red plane
    const tv = Math.min(8.19, Math.max(1.2, v)), x = way(tv, 1), z = way(tv, 3), alt = Math.max(0, way(tv, 2)) + 0.045 * bump(v, 4.95, 0.5) + 0.012 * bump(v, 5.5, 0.3);
    const t0 = Math.max(1.2, tv - 0.04), dx = way(t0 + 0.08, 1) - way(t0, 1), dz = way(t0 + 0.08, 3) - way(t0, 3);
    const yaw = Math.atan2(-dz, dx), flying = 1 - between(v, 4.5, 4.9);
    red.g.position.set(x * u, (gy(z) + alt + 0.008) * u, z * u);
    red.g.rotation.set(0.22 + 0.45 * Math.sin(w * 0 + v * 11) * inOut(v, 1.9, 0.25, 2.7, 0.3) + 0.3 * inOut(v, 2.8, 0.35, 3.45, 0.4), yaw, -0.2 * inOut(v, 3.4, 0.4, 4.4, 0.4) + 0.05 * bump(v, 4.8, 0.35), 'YXZ');
    fadeRed(Math.min(between(v, 1.25, 1.75), 1 - between(v, 9.1, 9.7)));
    const stop = 7.6, T = 0.8, k = Math.min(T, Math.max(0, v - stop)), ang = 26 * (Math.min(v, stop) + k - k * k / (2 * T));
    const spin = 1 - between(v, 7.7, 8.2);
    red.prop.rotation.x = spin > 0.5 ? ang : ang * 0.35; red.prop.visible = red.prop.visible && spin < 0.6; red.disc.visible = red.disc.visible && spin > 0.05; red.disc.material.opacity *= spin * 0.9;
    const near = 1 - Math.min(1, alt / 0.55);
    sh.position.set(x * u, (gy(z) + 0.014) * u, z * u); sh.scale.setScalar(0.5 + 0.6 * near); sh.set((0.3 + 0.7 * near) * Math.min(between(v, 1.6, 2.2), 1 - between(v, 9.1, 9.7)));
    // grass flies where the wheels touch
    for (let i = 0; i < 28; i++) { const t1 = 4.8 + (i % 7) * 0.09, p = (v - t1) / 0.65; if (p <= 0 || p >= 1) { grass.set(i, 0, 0, 0, 0); continue; }
      const bx = way(t1, 1) + 0.02, bz = 0.125 + (i % 2 ? 0.05 : -0.05);
      grass.set(i, (bx - p * (0.04 + rand(i, 1) * 0.09)) * u, (gy(bz) + 0.015 + 4 * p * (1 - p) * (0.04 + rand(i, 2) * 0.07)) * u, (bz + (rand(i, 3) - 0.5) * 0.06) * u, 1 - p * p, p * 7 + i); }
    grass.commit();
    // the sheep: graze, file off to the left, walk back
    for (let i = 0; i < N; i++) {
      const g0 = 1.75 + i * 0.09, b0 = 7.7 + (N - 1 - i) * 0.08, go = EASE.smooth(between(v, g0, g0 + 1.5)), back = EASE.smooth(between(v, b0, b0 + 1.7)), k2 = go - back;
      const [hx, hz] = HOME[i], [ax, az] = AWAY[i], sx = lerp(hx, ax, k2), sz = lerp(hz, az, k2);
      const walk = Math.max(inOut(v, g0 - 0.1, 0.2, g0 + 1.35, 0.25), inOut(v, b0 - 0.1, 0.2, b0 + 1.55, 0.25));
      const rest = (rand(i, 4) - 0.5) * 2.6 + (i % 3 === 0 ? Math.PI : 0);
      let face = turn(rest, Math.atan2(-(az - hz), ax - hx), between(v, g0 - 0.35, g0 + 0.1));
      face = turn(face, Math.atan2(-(hz - az), hx - ax), between(v, b0 - 0.35, b0 + 0.1));
      face = turn(face, rest, between(v, b0 + 1.55, Math.min(LOOP, b0 + 1.9)));
      const step = Math.sin(v * 22 + i * 2) * walk, sc = 1.3, y = gy(sz) + 0.01 + Math.abs(step) * 0.008;
      const graze = (1 - walk) * (0.6 + 0.4 * Math.sin(w * 3 + i * 2.1)) * (1 - inOut(v, 0.7 + i * 0.05, 0.3, g0, 0.2));
      put(sheep[0], i, sx, y, sz, face, 0, sc);
      const fx = Math.cos(face), fz = -Math.sin(face);
      put(sheep[1], i, sx + fx * 0.05 * sc, y + (0.066 - 0.04 * graze) * sc, sz + fz * 0.05 * sc, face, -0.9 * graze, sc);
      for (const [j, s] of [[2, 1], [3, -1]]) put(sheep[j], i, sx, y + 0.033 * sc, sz, face, step * s * 0.45, sc);
    }
    sheep.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    // the collie: out of the tower door, round behind the flock, after them, and home
    const D = [[1.0, 0.43, -0.14], [1.75, 1.1, 0.02], [2.0, 1.12, 0.12], [3.6, 0.66, 0.0], [4.0, 0.72, -0.1], [7.4, 0.72, -0.1], [9.0, 0.43, -0.14]];
    let n = 0; while (n < D.length - 2 && v > D[n + 1][0]) n++;
    const [a, b] = [D[n], D[n + 1]], p = EASE.smooth(between(v, a[0], b[0])), moving = n === 4 ? 0 : bump(v, a[0], b[0] - a[0]) > 0 ? Math.min(1, bump(v, a[0], b[0] - a[0]) * 3) : 0;
    const gx = lerp(a[1], b[1], p), gz = lerp(a[2], b[2], p);
    dog.g.position.set(gx * u, (gy(gz) + 0.008 + moving * Math.abs(Math.sin(v * 11)) * 0.012) * u, gz * u); dog.g.scale.setScalar(1.15);
    const head = (i) => Math.atan2(-(D[i + 1][2] - D[i][2]), D[i + 1][1] - D[i][1]);
    let dy = -1.2; [0, 1, 2, 3].forEach((i) => { dy = turn(dy, head(i), between(v, D[i][0] - 0.12, D[i][0] + 0.18)); });
    dy = turn(dy, 0.1, between(v, 3.9, 4.4)); dy = turn(dy, head(5), between(v, 7.25, 7.6)); dy = turn(dy, -1.2, between(v, 9.0, 9.5));
    dog.g.rotation.y = dy; dog.legs.forEach((j, i) => { j.rotation.z = Math.sin(v * 11 + i * Math.PI) * 0.5 * moving; });
  } };
}
export const SCENES = { 'q-grass-airfield': make };
