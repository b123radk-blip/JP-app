// キロ "kilo" (w1042610): an old counter balance. A brown parcel drops on the left pan (1.0 s) and sinks it; five equal
// cast-iron weights stomp in from the right like little wrestlers and hop onto the right pan one after another
// (2.1 .. 5.1 s), the beam coming up with each; with the fifth it swings level, trembles and stands still (6 .. 8.6 s,
// parcel against five weights). Then the weights hop off, the parcel is lifted away, the empty scale is level (10 s).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { counter, stand, beamBar, needle, pan, parcel, weight } from './q-five-kilos-parts.js';

const LOOP = 10, ARM = 0.365, PY = 0.27, R = 0.275, TILT = 0.29, STEP = [0.05, 0.05, 0.05, 0.055, 0.085];
const LAND = [2.2, 2.93, 3.66, 4.39, 5.15];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const rig = new THREE.Group(); rig.name = 'rig'; rig.position.copy(L(0.85, 0.11, 0)); rig.rotation.x = 0.16; group.add(rig);
  const beam = beamBar(u, ARM), pin = needle(u), panL = pan(u, R), panR = pan(u, R), box = parcel(u);
  beam.position.set(0, PY * u, 0.012 * u); pin.position.set(0, PY * u, -0.004 * u);
  const top = counter(u), foot = stand(u, PY); rig.add(top, foot, beam, pin, panL, panR, box);
  const ws = LAND.map(() => { const w = weight(u); rig.add(w); return w; });
  const sh = [shadow(u, { w: 0.55, d: 0.26 }), shadow(u, { w: 0.5, d: 0.24 }), shadow(u, { w: 0.5, d: 0.24 })]; sh.forEach((s, i) => { s.position.set([0, -ARM, ARM][i] * u, 0.003 * u, 0); rig.add(s); });
  const back = glow(u, { color: 0xffc478, w: 1.5, h: 1.15, power: 1.6 }); back.position.copy(L(0.6, 0.55, -0.4)); group.add(back);
  const dust = many([[G.sphere(0.016 * u), 0xcdb597]], 14, 0.5); dust.userData.flies = true; rig.add(dust);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the parcel: falls, lands at 1.0, is lifted away 9.15 .. 9.85
    const fall = EASE.in(between(v, 0.45, 1.0)), lift = EASE.smooth(between(v, 9.15, 9.85));
    const on = EASE.back(between(v, 1.0, 1.4)) * (1 - EASE.smooth(between(v, 9.2, 9.65)));
    const off = ws.map((_, i) => between(v, 8.6 + (4 - i) * 0.09, 9.12 + (4 - i) * 0.09));
    let a = TILT * on;
    LAND.forEach((at, i) => { a -= STEP[i] * EASE.back(between(v, at, at + 0.42)) * (1 - EASE.smooth(between(off[i], 0, 0.6))); });
    a += 0.05 * wobble(v, 5.45, 1.0, 2.6) + 0.035 * wobble(v, 1.35, 0.7, 3);
    beam.rotation.z = a; pin.rotation.z = a * 1.25;
    const dx = Math.cos(a) * ARM, dy = Math.sin(a) * ARM, yL = PY + 0.075 - dy, yR = PY + 0.075 + dy;
    panL.position.set(-dx * u, yL * u, 0); panR.position.set(dx * u, yR * u, 0);
    const sq = bump(v, 1.0, 0.28);
    box.visible = v > 0.45 && lift < 0.99;
    box.position.set(-dx * u, (lerp(lerp(1.0, yL, fall), yL + 0.45, lift)) * u, 0);
    const bs = EASE.smooth(between(v, 0.45, 0.65)) * (1 - EASE.smooth(between(v, 9.45, 9.85)));
    box.scale.set(bs * (1 + 0.09 * sq), bs * (1 - 0.14 * sq), bs * (1 + 0.09 * sq)); box.rotation.z = 0.1 * (1 - fall);

    ws.forEach((w, i) => {
      const at = LAND[i], slot = -0.214 + i * 0.107, z = i % 2 ? 0.022 : -0.012;
      const walk = between(v, at - 1.0, at - 0.45), jump = between(v, at - 0.45, at), o = off[i];
      w.visible = v > at - 1.0 && o < 0.995;
      if (!w.visible) return;
      let x = lerp(0.93, 0.7, walk), y = 0.0, rz = 0, s = EASE.smooth(between(walk, 0, 0.3)), sy = 1;
      if (jump <= 0) { const p = walk * 3 * Math.PI; y = Math.abs(Math.sin(p)) * 0.035; rz = Math.cos(p) * 0.2 * (1 - EASE.smooth(between(walk, 0.7, 1))); sy = 1 - 0.12 * bump(walk, 0.9, 0.2); }
      else if (jump < 1) { const k = EASE.smooth(jump); x = lerp(0.7, dx + slot, k); y = lerp(0, yR, k) + 0.2 * 4 * jump * (1 - jump); rz = 0.25 * Math.sin(jump * Math.PI); sy = 1 + 0.08 * Math.sin(jump * Math.PI); }
      else {
        x = dx + slot; y = yR; sy = 1 - 0.2 * bump(v, at, 0.24);
        if (o > 0) { const k = EASE.smooth(o); x = lerp(x, 0.95, k); y = lerp(yR, 0, k) + 0.18 * 4 * o * (1 - o); s = 1 - EASE.smooth(between(o, 0.55, 1)); rz = -0.4 * Math.sin(o * Math.PI); }
      }
      const zz = jump <= 0 ? 0.05 : lerp(0.05, z, jump);
      w.position.set(x * u, y * u, zz * u); w.rotation.z = rz; w.scale.set(s * (2 - sy), s * sy, s * (2 - sy));
    });
    // puffs: under the parcel's thump and each landing
    let n = 0;
    [[1.0, -dx, yL, 8], ...LAND.map((at, i) => [at, dx - 0.214 + i * 0.107, yR, 0])].forEach(([at, x, y, k]) => {
      const p = between(v, at, at + 0.45);
      if (k) for (let j = 0; j < k; j++, n++) { const s = j < k / 2 ? -1 : 1, m = j % (k / 2); dust.set(n, (x + s * (0.15 + 0.11 * p + 0.012 * m)) * u, (y + 0.015 + 0.03 * p * m) * u, 0.1 * u, p > 0 && p < 1 ? Math.sin(p * Math.PI) * (1.3 - m * 0.22) : 0, 0); }
    });
    for (; n < 14; n++) dust.set(n, 0, 0, 0, 0, 0);
    dust.commit();
    back.set(0.3);
  } };
}
export const SCENES = { 'q-five-kilos': make };
