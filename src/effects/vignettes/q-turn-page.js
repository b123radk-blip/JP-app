// ページ page (w1120410): a huge old book on a slanted lectern, and each turn of one PAGE brings a new paper pop-up.
// Loop 10 s: the mountain village stands (0..1); a page turns (1..2.6) and a sailing ship rises; the next page lifts
// (4..4.9) and STANDS upright in its turn, light through it, the ship behind (4.9..7.1); it falls open (7.1..8) onto a
// forest with deer; a last page turns (8.8..10.2) back to the mountain.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { leaf, book, lectern, mountains, ship, forest, PD, TH } from './q-turn-page-parts.js';

const LOOP = 10, PI = Math.PI, TILT = 0.56, YAW = 0.5;
const io = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = new THREE.Group(); desk.name = 'desk'; desk.rotation.order = 'YXZ'; desk.rotation.set(TILT, YAW, 0);
  desk.position.copy(L(0.82, 0.32, 0)); desk.scale.setScalar(1.1); group.add(desk);
  const B = book(u), lec = lectern(u, 0.26); desk.add(B, lec.board);
  lec.post.position.copy(L(0.82, 0, -0.01)); group.add(lec.post);
  const right = leaf(u), left = leaf(u), turning = leaf(u);
  right.set(0); left.set(PI); turning.lift(0.005); desk.add(right.mesh, left.mesh, turning.mesh);
  const back = new THREE.Vector3(0, TH, -PD / 2 - 0.012).multiplyScalar(1.1 * u).applyEuler(desk.rotation).add(desk.position);
  const pops = [mountains(u), ship(u), forest(u)];
  for (const p of pops) { p.position.copy(back); p.rotation.y = YAW; p.scale.set(1.14, 1.12, 1); group.add(p); }
  const lamp = glow(u, { color: 0xffa850, w: 1.7, h: 1.5 }); lamp.position.copy(L(0.82, 0.55, -0.42)); group.add(lamp);
  const sh = shadow(u, { w: 0.6, d: 0.3 }); sh.position.copy(L(0.8, 0.004, 0)); group.add(sh);
  const motes = many([[G.sphere(0.0045 * u), 0xffd9a0]], 34, 0.9); motes.userData.flies = true; group.add(motes);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, w = v < 4 ? v + LOOP : v;
    // the turning leaf: angle, lag of the free edge, lift of the front corner, light through it
    let a = 0, on = false, corner = 0, bend = 0, through = 0;
    if (v >= 0.6 && v < 2.75) { on = true; a = PI * io(v, 0.95, 2.65); corner = 1.2 * Math.sin(PI * between(v, 0.6, 1.7)); bend = 0.55 * Math.sin(a); through = 0.6 * Math.sin(a) ** 2; }
    else if (v >= 3.7 && v < 8.15) {
      on = true; const breeze = Math.sin(2 * PI * between(v, 4.9, 7.1) * 2) * Math.sin(PI * between(v, 4.9, 7.1));
      a = 1.93 * io(v, 4.0, 5.0) + (PI - 1.93) * io(v, 7.05, 8.05) + 0.07 * breeze;
      corner = 1.2 * Math.sin(PI * between(v, 3.7, 4.7)); bend = 0.42 * Math.sin(a) + 0.08 * breeze; through = Math.min(1, 1.3 * Math.sin(a) ** 2);
    } else if (w >= 8.55 && w < 10.3) { on = true; a = PI * io(w, 8.85, 10.2); corner = 1.2 * Math.sin(PI * between(w, 8.55, 9.6)); bend = 0.55 * Math.sin(a); through = 0.6 * Math.sin(a) ** 2; }
    turning.mesh.visible = on; turning.set(a, bend, corner, through);
    // each pop-up: [rises at, folds at] on the 10 s circle; its layers follow each other
    [[9.55, 1.0], [2.4, 7.15], [7.65, 8.75]].forEach(([up, down], i) => {
      const s = ((v - up) % LOOP + LOOP) % LOOP, stay = (down - up + LOOP) % LOOP;
      let any = false;
      pops[i].hinges.forEach((h, j) => {
        const r = between(s, j * 0.1, 0.75 + j * 0.1), f = io(s, stay + (3 - j) * 0.04, stay + 0.55 + (3 - j) * 0.04);
        const k = (s < stay + 0.8 ? EASE.back(r) : 0) * (1 - f);
        h.rotation.x = lerp(PI / 2 + TILT, 0, k); h.scale.setScalar(Math.max(0.001, Math.min(1, k * 1.5))); h.visible = k > 0.02; any = any || h.visible;
      });
      pops[i].visible = any;
    });
    lamp.set(0.5 + 0.2 * through, v / LOOP); sh.set(1, 0);
    for (let i = 0; i < 34; i++) {
      const f = ((v / LOOP + i * 0.618) % 1 + 1) % 1, x = 0.3 + ((i * 0.377) % 1) * 1.0;
      motes.set(i, ...L(x + 0.04 * Math.sin(f * 2 * PI + i), 0.25 + 0.85 * f, -0.1 + 0.3 * ((i * 0.239) % 1)).toArray(), Math.sin(PI * f) * (0.4 + (i % 3) * 0.3), 0);
    }
    motes.commit();
  } };
}
export const SCENES = { 'q-turn-page': make };
