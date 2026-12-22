// 海 sea (w1201190): a block of deep blue sea, rounded at its cut edge, rolls toward the viewer in long swells with white caps.
// A small sailing boat rocks over them, a dolphin leaps (0-1 s and every 4 s) and a wide wall of water curls over, crashes into a patch of
// foam (1.0-2.8 s), sinks flat, and swells up into a curl again (4.3-7.3 s), so the loop starts and ends on the curled wave. Loop 8 s.
import * as THREE from 'three';
import { acts, timeline, bump, rand } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { sea, swell, breaker, boat, dolphin } from './q-sea-open-parts.js';

const LOOP = 8, LEAP = 4, AIR = 1.7;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const water = sea(u, LOOP), wave = breaker(u, water.water), ship = boat(u), fish = dolphin(u);
  const origin = L(0, 0, 0); water.group.position.copy(origin); wave.mesh.position.copy(origin); group.add(water.group, wave.mesh, ship, fish);
  const foam = many([[G.sphere(0.033 * u), 0xffffff]], 176, 0.55); foam.name = 'foam'; foam.userData.flies = true; group.add(foam);
  let n = 0;
  const drop = (x, y, z, k) => { const p = L(x, y, z); foam.set(n++, p.x, p.y, p.z, k); };
  const surf = (x, z, v) => swell(x, z, v, LOOP).h;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { fall: [1.0, 0.9, 'in'], sink: [1.9, 1.6], swell: [4.3, 1.5], curl: [5.7, 1.6] });
    water.step(v);
    wave.step(T, v, LOOP);
    n = 0;
    // thick ragged foam all along the edge of the crest, while it stands and as it falls
    const lip = v < 4 ? 1 - T.sink : T.curl;
    for (let i = 0; i < 84; i++) {
      const s = -0.9 + 1.8 * (i % 42 + 0.6 * rand(i, 1)) / 42, k = i < 42 ? 7 + 0.25 * rand(i, 2) : 6.1 + 0.8 * rand(i, 2);
      const [x, y, z, taper] = wave.at(s, k), pulse = 0.85 + 0.2 * Math.sin(Math.PI * 2 * (3 * v / LOOP + rand(i, 3)));
      drop(x, surf(x, z, v) + y - 0.008 - (i < 42 ? 0.015 * rand(i, 4) : 0), z, lip * pulse * taper * (i < 42 ? 0.35 + 0.95 * rand(i, 6) ** 2 : 0.2 + 0.3 * rand(i, 6)));
    }
    // the crash: spray thrown up where the lip lands, then low lumps of froth over the white patch
    for (let i = 0; i < 40; i++) {
      const f = (v - 1.65 - 0.3 * rand(i, 7)) / 1.1;
      const x = 0.72 + (rand(i, 8) - 0.6) * 0.3 * f, z = -0.06 + (rand(i, 9) - 0.5) * (0.4 + 0.2 * f);
      drop(x, surf(x, z, v) + (0.03 + 0.17 * rand(i, 10)) * 4 * f * (1 - f), z, f > 0 && f < 1 ? Math.sin(Math.PI * Math.min(1, f * 1.3 + 0.1)) * (0.25 + 0.75 * rand(i, 11)) * (f < 0.75 ? 1 : (1 - f) * 4) : 0);
    }
    for (let i = 0; i < 30; i++) {
      const f = (v - 1.8 - 0.25 * rand(i, 14)) / 2.4, a = rand(i, 15) * Math.PI * 2, r = (0.4 + 0.6 * Math.min(1, f * 1.8)) * Math.sqrt(rand(i, 16));
      const x = 0.7 + 0.22 * r * Math.cos(a), z = -0.03 + 0.24 * r * Math.sin(a);
      drop(x, surf(x, z, v), z, f > 0 && f < 1 ? Math.sin(Math.PI * Math.sqrt(f)) * (0.6 + 0.7 * rand(i, 17)) : 0);
    }
    // the boat rides the water
    const bx = 0.38 + 0.025 * Math.sin(Math.PI * 2 * v / LOOP), bz = -0.04;
    ship.position.copy(L(bx, surf(bx, bz, v) + 0.064, bz));
    ship.rotation.set(0.07 * Math.sin(Math.PI * 2 * 3 * v / LOOP + 1), -0.15, Math.atan((surf(bx - 0.1, bz, v) - surf(bx + 0.1, bz, v)) / -0.2) * 0.9 + 0.09 * Math.sin(Math.PI * 2 * 3 * v / LOOP));
    // the dolphin: out, over and in again
    const q = ((v + 0.85) % LEAP) / AIR, z = 0.19, x = 0.54 + 0.36 * q, dive = surf(x, z, v) - 0.035, H = 0.45;
    fish.visible = q <= 1;
    fish.scale.setScalar(0.92 * (0.15 + 0.85 * Math.min(1, Math.sin(Math.PI * Math.min(1, q)) * 2.2)));   // small while under, never out below the block
    const qq = Math.min(1, q), y = dive + H * 4 * qq * (1 - qq);
    fish.position.copy(L(0.54 + 0.36 * qq, y, z)); fish.rotation.set(0, 0, Math.atan2(H * 4 * (1 - 2 * qq), 0.5) * 0.85);
    // its splashes, leaving and landing
    for (let k = 0; k < 2; k++) {
      const f = (((v + 0.85 - (k ? 0.86 : 0.08) * AIR) % LEAP + LEAP) % LEAP) / 0.7, sx = 0.54 + 0.36 * (k ? 0.91 : 0.09);
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * Math.PI * 2, r = 0.02 + 0.09 * f;
        drop(sx + r * Math.cos(a), surf(sx, z, v) + (0.05 + 0.08 * rand(i, 12)) * 4 * f * (1 - f), z + r * Math.sin(a) * 0.7, f < 1 ? Math.sin(Math.PI * f) * (0.35 + 0.35 * rand(i, 13)) : 0);
      }
    }
    while (n < 176) drop(0.5, 0.05, 0, 0);
    foam.commit();
  } };
}
export const SCENES = { 'q-sea-open': make };
