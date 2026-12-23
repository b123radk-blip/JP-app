// 机 desk (w1220210): an old pedestal desk stands bare in a dim study. Its top left drawer slides open (0.7 s), a banker's
// lamp (1.25), a notebook (2.1) and a pencil cup (2.75) rise out of it and settle on the leather, the drawer shuts (3.8), a
// chair glides up (3.3), the lamp clicks on (4.6) and the ready desk is held to 7.5. Lamp off, the things go back. 10 s loop.
import * as THREE from 'three';
import { acts, timeline, bump, wobble, lerp, EASE } from './timeline.js';
import { places } from './helpers.js';
import { materials, light, desk, drawer, chair, lamp, notebook, pencilCup, parquet, patch, beam, DESK } from './q-desk-lamp-parts.js';

const LOOP = 10, YAW = -0.46, OUT = 0.28;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), M = materials();
  const room = new THREE.Group(); room.name = 'study'; room.position.copy(L(0.76, 0.15, -0.04)); room.rotation.x = 0.4; room.scale.setScalar(u); group.add(room);
  const floor = parquet(M); room.add(floor);
  const table = new THREE.Group(); table.name = 'table'; table.position.x = -0.09; table.rotation.y = YAW; room.add(table);
  const body = desk(M), dr = drawer(M); table.add(body, dr);
  const under = patch(M, 1.15, 0.68, 0x000000, 0.65); under.position.y = 0.002; table.add(under);
  const seat = chair(M); room.add(seat);
  const shade = patch(M, 0.4, 0.38, 0x000000, 0.6); shade.position.y = 0.003; seat.add(shade);

  const top = DESK.top + 0.004, lp = lamp(M), book = notebook(M), cup = pencilCup(M);
  // each thing: where it ends up on the top, its turn there, and its own slot inside the drawer
  const things = [
    { g: lp.g, size: 1.16, to: V(-0.19, top, -0.08), yaw: 0.22, in: V(-0.3, 0.365, 0.33), up: [1.25, 1.4], down: [8.3, 1.05] },
    { g: book, size: 1.1, to: V(0.06, top, 0.06), yaw: -0.14, in: V(-0.3, 0.365, 0.36), up: [2.1, 1.15], down: [8.05, 1.0] },
    { g: cup, size: 1.08, to: V(0.3, top, -0.07), yaw: 0.4, in: V(-0.3, 0.365, 0.32), up: [2.75, 1.1], down: [7.8, 1.0] },
  ];
  for (const th of things) table.add(th.g);
  const pool = patch(M, 0.62, 0.36, 0xffb45a, 0, true); pool.position.set(-0.13, top + 0.004, 0.015); table.add(pool);
  const halo = patch(M, 0.34, 0.16, 0xffd58a, 0, true); halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.195, 0.075); lp.g.add(halo);
  const cone = beam(); cone.position.set(0, 0.2, 0); lp.g.add(cone);

  const bez = (a, b, c, d, k) => { const m = 1 - k; return a * m * m * m + 3 * b * m * m * k + 3 * c * m * k * k + d * k * k * k; };
  const at = V(0, 0, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [0.7, 0.75], shut: [3.8, 0.65], again: [7.55, 0.55], close: [9.35, 0.6], come: [3.3, 1.2], go: [8.5, 1.35] });
    const open = T.open - T.shut + T.again - T.close;
    dr.position.z = OUT * open + 0.006 * (wobble(v, 1.45, 0.35, 5) - wobble(v, 4.25, 0.3, 6));
    for (const th of things) {
      const k = EASE.smooth(Math.max(0, Math.min(1, (v - th.up[0]) / th.up[1]))) - EASE.smooth(Math.max(0, Math.min(1, (v - th.down[0]) / th.down[1])));
      th.g.visible = k > 0.001;
      const a = th.in, b = th.to;
      th.g.position.set(bez(a.x, a.x, b.x, b.x, k), bez(a.y, 0.65, 0.69, b.y, k), bez(a.z, a.z + 0.05, b.z + 0.08, b.z, k));
      const s = EASE.smooth(Math.min(1, k / 0.22)) * lerp(0.55, th.size, EASE.smooth(Math.max(0, Math.min(1, (k - 0.2) / 0.5))));
      th.g.scale.setScalar(Math.max(0.001, s));
      th.g.rotation.y = lerp(0, th.yaw, EASE.smooth(k));
    }
    const c = T.come - T.go;
    seat.position.set(lerp(0.55, 0.47, c), 0, lerp(0.24, -0.02, c));
    seat.rotation.y = lerp(-0.45, -1.2, c);
    // the pull of the chain, then the light: on at 4.6, off at 7.5
    const on = EASE.smooth(Math.max(0, Math.min(1, (v - 4.65) / 0.22))) - EASE.smooth(Math.max(0, Math.min(1, (v - 7.45) / 0.35)));
    lp.chain.position.y = 0.202 - 0.018 * (bump(v, 4.5, 0.3) + bump(v, 7.3, 0.3));
    lp.chain.rotation.z = 0.35 * (wobble(v, 4.7, 1.2, 2) + wobble(v, 7.55, 0.9, 2));
    light.uK.value = on;
    group.updateWorldMatrix(true, false);
    at.set(things[0].to.x + 0.02, top + 0.2, things[0].to.z + 0.09); table.updateWorldMatrix(true, false); table.localToWorld(at); light.uPos.value.copy(at);
    light.uR.value = 0.34 * u * group.getWorldScale(at).x;
    pool.material.opacity = 0.62 * on; halo.material.opacity = 0.42 * on;
    lp.bulbMat.color.setRGB(lerp(0.04, 1, on), lerp(0.035, 0.84, on), lerp(0.025, 0.5, on));
    M.glass.emissiveIntensity = lerp(0.16, 0.85, on);
  } };
}
export const SCENES = { 'q-desk-lamp': make };
