// 廊下 (w1560670), "The hallway lights came on one by one": a long old-hotel hallway behind a wooden frame, dim, only the night window.
// 10 s: 0.7..3.0 the six ceiling lamps come on from the far end toward us; 3.0 a door far down opens and a man in a long coat with a case
// comes out (3.3..4.0), walks across (4.0..5.6), goes in at a door on the other side (5.6..6.4); 6.5..8.6 the lit, empty hallway is held;
// 8.6..9.7 the lamps go out in the same order.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, mat, rbox, solid } from './scene-kit.js';
import { LAMPS, DW, USED, W, H, warp, persp, uniforms, hallMaterial, hallMesh, hallGeometry, door, man } from './q-hallway-lights-parts.js';

const LOOP = 10;
const sm = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const U = uniforms(), M = hallMaterial(U);
  group.add(hallMesh(u, L, M, 'hall', hallGeometry()));
  // the two doors that open: hinged on their far edge, swung into the hallway
  const doors = [[-1, USED.left], [1, USED.right]].map(([side, d]) => {
    const m = hallMesh(u, L, M, side < 0 ? 'door-left' : 'door-right', door(side, d)); group.add(m);
    const hp = m.geometry.attributes.hp, rest = hp.array.slice(); let was = 0;
    return (k) => {
      if (k === was) return; was = k; const a = k * 1.35, c = Math.cos(a), s = Math.sin(a), hx = side * 0.5, hd = d + DW;
      for (let i = 0; i < hp.count; i++) { const x = (rest[i * 3] - hx) * 1.0, z = rest[i * 3 + 2] - hd; hp.setX(i, hx + x * c + side * z * s * 0.55); hp.setZ(i, hd + z * c - side * x * s); }
      m.place();
    };
  });
  const mk = hallMaterial(U); mk.uniforms.local.value = 1;
  const guest = man(mk); group.add(guest.group);
  const under = shadow(u, { w: 0.14, d: 0.07 }); group.add(under);
  const halos = LAMPS.map((d) => { const g = glow(u, { color: 0xffb860, w: 0.5 * persp(d) + 0.04, h: 0.36 * persp(d) + 0.03 }), [x, y, z] = warp(0, 0.92, d); g.position.copy(L(x, y, z + 0.02)); group.add(g); return g; });
  const moon = glow(u, { color: 0x3a62c8, w: 0.34, h: 0.42 }); { const [x, y, z] = warp(0, 0.52, 3.9); moon.position.copy(L(x, y, z + 0.02)); } group.add(moon);

  // the frame: a doorway in dark wood with a brass bead
  const x0 = warp(-0.5, 0, 0)[0], x1 = warp(0.5, 0, 0)[0], y0 = warp(0, 0, 0)[1], y1 = warp(0, 1, 0)[1], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = 0.06, z = 0.125;
  const bar = (w, h, x, y, d = 0.07, dz = 0) => rbox(w, h, d, 0.012).translate(x, y, z + dz);
  const fr = solid(u, mat.wood(u, 0x3a1d10, { along: 'y', gloss: 0.6 }), 'frame', bar(T, y1 - y0 + 0.02, x0 - T / 2 + 0.004, cy), bar(T, y1 - y0 + 0.02, x1 + T / 2 - 0.004, cy), bar(x1 - x0 + 2 * T + 0.02, T, cx, y1 + T / 2 - 0.004, 0.08), bar(x1 - x0 + 2 * T, 0.045, cx, y0 - 0.02, 0.08));
  const bead = solid(u, mat.metal(0x9a7430), 'frame-bead', bar(0.008, y1 - y0, x0 + 0.004, cy, 0.012, 0.038), bar(0.008, y1 - y0, x1 - 0.004, cy, 0.012, 0.038), bar(x1 - x0, 0.008, cx, y1 - 0.004, 0.012, 0.044), bar(x1 - x0, 0.008, cx, y0 + 0.001, 0.012, 0.044));
  fr.position.copy(L(0, 0, 0)); bead.position.copy(L(0, 0, 0)); group.add(fr, bead);

  const P = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    LAMPS.forEach((d, i) => {
      const k = sm(v, 0.7 + i * 0.42, 1.05 + i * 0.42) * (1 - sm(v, 8.6 + i * 0.16, 8.95 + i * 0.16));
      U.on.value[i] = k; halos[i].set(0.55 * k);
    });
    moon.set(0.22);
    const left = sm(v, 3.0, 3.5) * (1 - sm(v, 4.3, 4.9)), right = sm(v, 5.0, 5.5) * (1 - sm(v, 6.25, 6.75));
    doors[0](left); doors[1](right); U.open.value.set(left, right);

    // out of the left door, across and a few steps toward us, in at the right door
    const a = USED.left + DW * 0.45, b = USED.right + DW * 0.5;
    const out = between(v, 3.25, 3.9), walk = between(v, 3.9, 5.6), into = between(v, 5.6, 6.3);
    let X = lerp(-0.68, -0.27, out), D = a, face = Math.PI / 2;
    if (v > 3.9) { X = lerp(-0.27, 0.27, walk); D = lerp(a, b, walk); face = Math.PI / 2 - 1.05 * sm(v, 3.8, 4.3) * (1 - sm(v, 5.25, 5.7)); }
    if (v > 5.6) { X = lerp(0.27, 0.72, into); D = b; }
    const here = v > 3.2 && v < 6.35, s = persp(D), moving = sm(v, 3.2, 3.45) * (1 - sm(v, 6.1, 6.35)), step = (v - 3.25) * 2.0 * Math.PI * 2 / 1.25;
    const [px, py, pz] = warp(X, 0, D), K = 1.0;
    guest.group.visible = here; P.copy(L(px, py + 0.008 * s * Math.abs(Math.sin(step)) * moving, pz)); guest.group.position.copy(P);
    guest.group.scale.set(W * s * u * K, H * s * u * K, W * s * u * K); guest.group.rotation.y = face;
    guest.legs.forEach((leg, i) => { leg.rotation.x = 0.5 * Math.sin(step + i * Math.PI) * moving; });
    mk.uniforms.off.value.set(X, 0, D);
    under.position.copy(L(px, py + 0.004, pz)); under.scale.setScalar(s * 1.6); under.set(here && Math.abs(X) < 0.45 ? 1 : 0);
  } };
}
export const SCENES = { 'q-hallway-lights': make };
