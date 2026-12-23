// テーブル table (w1078630): テーブルの上に料理が並んでいます, played straight. In a kitchen a whole dinner for four hangs level
// at table height over an empty floor (0 to 1.0 s). A solid oak table walks in from the right on its own four legs (0.6),
// turns square, squats (2.3), shuffles in under everything (2.8 to 4.4) and straightens up: one clink at 4.9, the things
// sit, the candle flames jump, the shadows under them close up. The laid table stands (4.9 to 7.8, the key picture), then
// it bows down (7.8) and tiptoes out again (8.3 to 9.6) while everything stays where it is and starts to bob again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader } from './scene-kit.js';
import { TOP, LEG, FLOOR, makeTable, makeDinner, makePaw, makeRoom, makeShadows } from './q-table-slides-in-parts.js';

const LOOP = 10, CX = 0.74, H = 0.51, TILT = 0.3, OUT = 1.05;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'kitchen-root'; root.position.copy(L(0, 0, 0)); group.add(root);
  const room = makeRoom(u); root.add(room.group);
  const tbl = makeTable(u), table = new THREE.Group(), body = new THREE.Group(); table.name = 'table'; body.name = 'table-body';
  body.add(tbl.top); tbl.top.rotation.x = TILT; table.add(body, ...tbl.legs); root.add(table);
  const fade = fader(table);
  const laid = new THREE.Group(); laid.name = 'dinner'; laid.position.set(CX * u, H * u, 0); laid.rotation.x = TILT; root.add(laid);
  const dinner = makeDinner(u); for (const it of dinner.items) { laid.add(it.obj); it.obj.scale.setScalar(1.1); }
  const paw = makePaw(u); laid.add(paw);
  const air = makeShadows(u, dinner.items.map((it) => [CX + it.x, it.z, it.r * 2.5, it.r * 1.7])); root.add(air);
  const under = makeShadows(u, [[0, 0, 1.24, 0.6]]); root.add(under);
  const C = Math.cos(TILT), S = Math.sin(TILT);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const e = (a, d, k = 'smooth') => EASE[k](between(v, a, a + d));
    // where the table is: walking in, shuffling under, tiptoeing out
    const come = e(0.5, 1.7, 'linear'), slide = e(2.9, 1.5), leave = e(8.3, 1.35);
    const dx = lerp(lerp(lerp(OUT, 0.66, come), 0, slide), OUT, leave);
    const yaw = v < 7 ? 0.75 * (1 - e(1.9, 0.7)) : 0.12 * inOut(v, 8.25, 0.4, 9.6, 0.3);
    const squat = 0.75 + 0.25 * e(2.1, 0.6) - e(4.4, 0.5, 'back') + e(7.75, 0.55);      // it comes in ducked, under the plates
    const walking = inOut(v, 0.5, 0.2, 2.0, 0.3), shuffle = inOut(v, 2.9, 0.2, 4.2, 0.2), tiptoe = inOut(v, 8.3, 0.2, 9.5, 0.2);
    const settle = bump(v, 5.3, 0.25) + bump(v, 5.65, 0.25);
    const gait = v < 2.6 ? v * 1.9 : v < 7 ? v * 2.8 : v * 3.6, amp = walking + 0.55 * shuffle + 0.75 * tiptoe;
    const step = Math.abs(Math.sin(gait * Math.PI * 2));
    const y = H - 0.13 * squat + walking * 0.018 * step + tiptoe * (0.012 * step) - 0.012 * bump(v, 4.92, 0.3);
    table.position.set((CX + dx) * u, 0, 0); table.rotation.y = yaw;
    body.position.y = y * u; body.rotation.z = walking * 0.022 * Math.sin(gait * Math.PI * 2);
    tbl.legs.forEach((leg, i) => {
      const sx = i & 1 ? 1 : -1, sz = i < 2 ? 1 : -1, x0 = sx * 0.455, z0 = sz * 0.168, y0 = -TOP.t + 0.008;
      const hy = y + y0 * C - z0 * S, hz = y0 * S + z0 * C;
      const p = gait * Math.PI * 2 + ((i === 0 || i === 3) ? 0 : Math.PI);
      const lift = amp * Math.max(0, Math.sin(p)) * (tiptoe > 0.3 ? 0.06 : 0.045) + (i === 1 || i === 0 ? settle * 0.022 * (i === 0 ? bump(v, 5.3, 0.25) : bump(v, 5.65, 0.25)) / (settle || 1) : 0);
      const swing = amp * 0.24 * Math.cos(p), splay = squat * 0.2 * sx;
      const floor = FLOOR(hz * Math.cos(yaw) - x0 * Math.sin(yaw)) + lift;
      leg.position.set(x0 * u, hy * u, hz * u); leg.rotation.z = swing + splay;
      leg.scale.y = Math.max(0.3, (hy - floor) / (LEG * Math.cos(swing + splay)));
    });
    const here = 1 - between(dx, 0.82, OUT - 0.02); fade(here);
    // the dinner: hangs and bobs, uncertain, until the table is under it
    const loose = 1 - e(4.6, 0.3) + e(8.0, 0.5);
    const clink = v - 4.92;
    dinner.items.forEach((it, i) => {
      const w = Math.PI * 2 * ph, f = 5 + (i % 3);
      const hang = loose * (0.022 + 0.017 * Math.sin(w * f + i * 2.1));
      const hop = clink > 0 && clink < 0.5 ? 0.016 * Math.abs(Math.sin(clink * 15 + i * 0.3)) * (1 - clink / 0.5) * (clink > 0.2 ? 1 : 0) : 0;
      it.obj.position.set(it.x * u, (hang + hop) * u, it.z * u);
      it.obj.rotation.z = loose * 0.05 * Math.sin(w * (f - 2) + i * 4.3);
      it.obj.rotation.y = loose * 0.09 * Math.sin(w * 3 + i);
    });
    const jump = bump(v, 4.9, 0.6);
    dinner.flames.forEach((c, i) => {
      const fl = Math.sin(Math.PI * 2 * ph * (23 + i * 4)) * 0.1;
      c.f.scale.set(1 - 0.12 * jump, 1 + fl + 0.9 * jump, 1 - 0.12 * jump); c.f.rotation.z = fl * 0.5 + wobble(v, 4.95, 0.9, 4) * 0.25;
      c.g.set(0.55 + fl * 0.3 + 0.25 * jump);
    });
    dinner.st.set(1.5, (ph * 3) % 1);
    paw.position.set(0.3 * u, (0.24 + 0.012 * Math.sin(Math.PI * 2 * ph * 4) - 0.085 * inOut(v, 5.9, 0.45, 6.7, 0.45) + 0.015 * jump) * u, 0.0);
    paw.rotation.z = 0.05 * Math.sin(Math.PI * 2 * ph * 3) + wobble(v, 4.95, 0.8, 3) * 0.12;
    // shadows on the empty floor close up as the table comes over them
    const covered = slide * (1 - leave);
    air.set(1 - 0.92 * covered);
    under.position.x = (CX + dx) * u; under.set(here * 0.9);
    room.lampGlow.set(0.5 + 0.04 * Math.sin(Math.PI * 2 * ph * 2));
  } };
}
export const SCENES = { 'q-table-slides-in': make };
