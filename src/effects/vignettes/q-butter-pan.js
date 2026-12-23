// バター butter (w1098620): a dark kitchen, a lit gas ring under a cast-iron pan, the block of butter in its foil beside it.
// Loop 10 s: the cut slab lies ready (0-0.7), hops into the pan and lands softly (0.7-1.9), slides, rounds and melts into a
// golden pool with foam and steam (1.9-4.4), swims half-melted while the pan tilts left and right (4.4-8.2, the long hold),
// the pool draws back (8.2-9.3) and a new slab is cut from the block (8.8-9.8).
import * as THREE from 'three';
import { acts, timeline, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { steam, glow, shadow } from './scene-kit.js';
import { cooker, flames, pan, board, block, slab, pool, butterMat } from './q-butter-pan-parts.js';

const LOOP = 10;
const PAN = { x: -0.12 }, READY = [0.41, 0.028, 0.215], CUT = [0.45, 0.06, -0.05];
const S = { w: 0.23, h: 0.09, d: 0.17 };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const rig = new THREE.Group(); rig.name = 'rig'; rig.position.copy(L(0.78, 0.43, 0)); rig.rotation.x = 0.66; rig.scale.setScalar(1.07); group.add(rig);
  const fire = flames(u), hob = cooker(u);
  rig.add(hob, board(u), fire);
  const blk = block(u); blk.position.set(0.47 * u, 0.058 * u, -0.13 * u); blk.rotation.y = 0.42; blk.scale.setScalar(1.1); rig.add(blk);

  const tilt = new THREE.Group(); tilt.name = 'tilt'; tilt.position.set(PAN.x * u, 0.058 * u, 0); rig.add(tilt);
  tilt.add(pan(u));
  const gold = pool(u); tilt.add(gold);
  const butter = butterMat();
  const lump = slab(u, butter); tilt.add(lump);
  const next = slab(u, butter); next.name = 'next'; rig.add(next);

  const foam = many([[new THREE.SphereGeometry(0.0085 * u, 8, 6), 0xfff3c4]], 130, 0.5); tilt.add(foam);
  const vap = steam(u, { w: 0.34, h: 0.42, n: 6 }); vap.position.copy(L(0.65, 0.54, -0.02)); group.add(vap);
  const blue = glow(u, { color: 0x2a62ff, w: 0.9, h: 0.22 }); blue.position.copy(L(0.65, 0.24, 0.3)); group.add(blue);
  const warm = glow(u, { color: 0xffb340, w: 1.3, h: 1.0 }); warm.position.copy(L(0.8, 0.45, -0.55)); group.add(warm);
  const sh = shadow(u, { w: 0.34, d: 0.28 }); sh.position.set(0, 0.0155 * u, 0); tilt.add(sh);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { fly: [0.7, 0.85, 'linear'], melt: [2.0, 3.2], more: [5.2, 3.0, 'linear'], gone: [8.2, 1.1], cut: [8.9, 0.8] });
    fire.userData.set(v, LOOP);
    // the pan: one gentle rock to the right, to the left and back
    const rockK = between(v, 3.9, 8.3), lean = Math.sin(rockK * Math.PI * 4) * Math.sin(rockK * Math.PI) ** 0.5 || 0;
    tilt.rotation.z = -0.075 * lean;
    const m = T.melt * 0.46 + T.more * 0.14;                       // 0 = a fresh slab, about 0.6 = the last soft piece
    const slide = EASE.smooth(between(v, 1.9, 3.6)) * (1 - T.gone);
    const px = 0.055 * lean * T.melt, sx = 0.03 * slide + 0.075 * lean * T.melt, sz = 0.025 * slide;

    // the slab: on the board, then an arc into the pan, then melting where it lies
    const f = T.fly, down = v >= 1.55;
    const bounce = bump(v, 1.55, 0.35) * 0.035 + bump(v, 1.9, 0.22) * 0.012, squash = bump(v, 1.5, 0.18) * 0.18;
    const w = lerp(S.w, 0.2, m) * (1 - 0.85 * T.gone) * (1 + squash * 0.5), h = lerp(S.h, 0.035, m) * (1 - 0.8 * T.gone) * (1 - squash), d = lerp(S.d, 0.155, m) * (1 - 0.85 * T.gone) * (1 + squash * 0.5);
    lump.userData.shape(w, h, d, lerp(0.18, 0.75, m), lerp(0.16, 0.55, m), Math.min(1, m * 1.2));
    lump.visible = v < 9.25 && v >= 0.7;
    const floor = 0.018 + h / 2 - 0.012 * m;
    if (!down) {
      const k = EASE.smooth(f);
      lump.position.set(lerp(READY[0] - PAN.x, 0, k) * u, (lerp(READY[1] - 0.012, floor, f) + Math.sin(f * Math.PI) * 0.3) * u, lerp(READY[2], 0, k) * u);
      lump.rotation.set(Math.sin(f * Math.PI) * 0.45, 0, Math.sin(f * Math.PI) * 0.3);
    } else {
      lump.position.set(sx * u, (floor + bounce) * u, sz * u);
      lump.rotation.set(0, -0.5 * slide - 0.12 * lean, 0);
    }
    // the next slab: comes off the block's cut end at the end of the loop, lies ready at the start
    const c = v < 0.7 ? 1 : T.cut;
    next.visible = v < 0.7 || v >= 8.9;
    next.userData.shape(S.w * (v >= 8.9 ? lerp(0.25, 1, c) : 1), S.h, S.d, 0.18, 0.16);
    next.position.set(lerp(CUT[0] - 0.1, READY[0], c) * u, lerp(CUT[1], READY[1], c) * u + Math.sin(c * Math.PI) * 0.03 * u, lerp(CUT[2], READY[2], c) * u);
    next.rotation.y = lerp(0.42, 0, c);
    sh.visible = v >= 1.3 && v < 8.6; sh.set(0.45 * between(v, 1.3, 1.55));
    sh.position.set(lump.position.x, 0.031 * u, lump.position.z);

    // the pool
    const grow = EASE.smooth(between(v, 1.8, 5.2)), R = (0.235 * Math.pow(grow, 0.7)) * (1 - T.gone);
    gold.userData.set(sx * 0.35 + px * 0.65, sz * 0.4, R, lean, v / LOOP * Math.PI * 2);

    // foam and bubbles: round the slab and along the edge of the pool, each swells and pops
    const heat = between(v, 1.6, 2.2) * (1 - between(v, 8.3, 9.2));
    for (let i = 0; i < 130; i++) {
      const a = rand(i, 1) * Math.PI * 2, age = (v * (8 + (i % 7)) / LOOP + rand(i, 2)) % 1;
      const size = heat * (age < 0.85 ? Math.sin(age / 0.85 * Math.PI / 2) : 0) * (0.35 + rand(i, 3) ** 2 * 0.85);
      let x, z;
      if (i % 5 < 2) { const k = 0.98 + rand(i, 4) * 0.2; x = sx + Math.cos(a) * w * 0.55 * k; z = sz + Math.sin(a) * d * 0.58 * k; }
      else { const k = (i % 5 === 4 ? 0.55 + rand(i, 4) * 0.35 : 0.88 + rand(i, 4) * 0.13) * R * gold.userData.edge(a, v / LOOP * Math.PI * 2); x = sx * 0.35 + px * 0.65 + Math.cos(a) * k; z = sz * 0.4 + Math.sin(a) * k; }
      const on = Math.hypot(x, z) < 0.285 && R > 0.04;
      foam.set(i, x * u, 0.029 * u, z * u, on ? size : 0, 0);
    }
    foam.commit();
    vap.set(0.85 * between(v, 1.7, 3) * (1 - between(v, 8.6, 9.5)), v / LOOP);
    blue.set(0.35, 0); warm.set(0.1, 0);
  } };
}
export const SCENES = { 'q-butter-pan': make };
