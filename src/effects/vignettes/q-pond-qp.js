// 池 "pond" (plans/qwen/queue/047-ike-qplan.md): a round pond of still blue water tilted toward the learner, a stone rim,
// reeds at its right edge and a duck floating at its back left, while three rings of ripples run across the water and an
// orange fish leaps clean out of it and flips over. Loop 6 s, nothing moving while the strokes draw:
//   0.0        calm: the duck breathes on the water (a 3 s period), ripple1 already spreading, the fish hidden
//   0.68-0.85  the fish grows out of the water at x 0.84, nose up 50°, its middle 0.16 above the surface
//   0.85-1.8   its arc across the pond to the left, level at the apex (0.72, 0.63) at 1.25, nose down 40° by 1.8
//   1.8-2.0    it dives nose first into the water at (0.47, 0.25) and shrinks away; hidden the rest of the loop
//   1.8-2.6    the splash: 12 drops fly out of the landing, up and back to the water
//   1.8-3.7    the two landing rings spread from where the fish went in
//   2.0-2.6    the duck startles: a 0.015 lift and a 10° rock on top of the breath
//   2.6-6.0    calm again; 6.0 is 0.0 (the breath is back at its phase, the ring lives have handed over)
import * as THREE from 'three';
import { acts, bump, rand } from './timeline.js';
import { createModel } from '../models.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { DROP, many } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { pop } from './q-common.js';

const D = Math.PI / 180, TILT = 30 * D;                   // the pond's tilt toward the learner
const ARC = [[0.7, 0.84, 0.25], [1.1, 0.82, 0.6], [1.25, 0.72, 0.63], [1.45, 0.58, 0.56], [1.7, 0.49, 0.42], [1.8, 0.48, 0.385]];   // the fish's middle: [at, x, y]
function pond(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, x0 = B.maxX;
  const water = (z) => floor + u * (0.276 - 0.577 * (z - 0.035));            // the tilted top face: 0.365 at the duck (z -0.12), 0.25 at the landing (0.08)
  const lane = (v) => { let i = 0; while (i < ARC.length - 2 && v > ARC[i + 1][0]) i++; const f = Math.min(1, Math.max(0, (v - ARC[i][0]) / (ARC[i + 1][0] - ARC[i][0]))); return [ARC[i][1] + (ARC[i + 1][1] - ARC[i][1]) * f, ARC[i][2] + (ARC[i + 1][2] - ARC[i][2]) * f]; };
  const pondMesh = solidProp([                                               // a basin, not a blue table top: dark water under a bright surface, a stone rim round it
    [G.cyl(0.42 * u, 0.42 * u, 0.02 * u, 0, 0.06 * u, 0, 0, 0, 0, 40), 0x2f6fa8],
    [G.cyl(0.42 * u, 0.42 * u, 0.05 * u, 0, 0.025 * u, 0, 0, 0, 0, 40), 0x1d3f5e],
    [G.torus(0.42 * u, 0.022 * u).rotateX(Math.PI / 2).translate(0, 0.07 * u, 0), 0x8d8577],
  ], 0.35);
  pondMesh.name = 'pond'; pondMesh.position.set(x0 + 0.62 * u, floor + 0.215 * u, 0); pondMesh.rotation.x = TILT;
  const duck = createModel('duck', { height: 0.22 * u });
  duck.group.name = 'duck'; duck.group.position.set(x0 + 0.45 * u, floor + 0.355 * u, -0.12 * u); duck.group.rotation.y = 20 * D;
  const fish = createModel('fishOrange', { height: 0.14 * u });
  fish.group.position.y = -0.07 * u;                                         // the pivot is the fish's body centre, so the pitch turns it about its middle
  const pitch = new THREE.Group(), leap = new THREE.Group();                 // leap: the position and the heading, pitch: nose up and down about the pivot
  pitch.add(fish.group); leap.add(pitch); leap.rotation.y = -90 * D;         // its nose leads to the left (its long axis is z at yaw 0)
  const reeds = solidProp([[0.3, 0.012, 0, 8, 0x5f8f3a], [0.36, 0.012, 0.02, 12, 0x4e7a30], [0.26, 0.012, -0.02, 5, 0x6fa648]].map(([h, r, dx, a, c]) =>
    [G.capsule(r * u, (h - 2 * r) * u).rotateZ(a * D).translate(dx * u, h * u / 2 * Math.cos(a * D) + r * u, 0), c]), 0.4);
  reeds.name = 'reeds'; reeds.position.set(x0 + 1.14 * u, floor, 0.02 * u);
  // a ring: a torus in its own group turned with the water, grown by its scale (so the band keeps its width) and faded
  const ring = (name, x, z) => {
    const g = new THREE.Group(), m = solidProp([[G.torus(0.3 * u, 0.012 * u), 0xcfe9f5]], 0.9);
    m.name = name; m.rotation.x = Math.PI / 2; m.material.transparent = true; m.userData.flies = true;
    g.position.set(x0 + x * u, water(z * u), z * u); g.rotation.x = TILT; g.add(m); group.add(g); return m;
  };
  const rings = [ring('ripple1', 0.62, 0.035), ring('ripple2', 0.62, 0.035), ring('ripple3', 0.62, 0.035), ring('splashRing1', 0.48, 0.08), ring('splashRing2', 0.48, 0.08)];
  const splash = many(DROP(u, 0x9fd8f0), 12, 0.8); splash.userData.flies = true;
  group.add(pondMesh, duck.group, leap, reeds, splash);
  const loop = 6, seam = 0.41 - lane(0.85)[1];                               // where the pop's lift meets the arc: it eases into the curve so nothing jumps at 0.85
  const spread = (m, v, at, life, r0, r1) => {
    const a = v - at, on = a >= 0 && a < life, k = (r0 + (r1 - r0) * Math.max(0, a / life)) / 0.3;
    m.visible = on; m.scale.set(k, k, 1); m.material.opacity = 0.85 * Math.min(1, a / 0.15) * Math.min(1, (life - a) / 0.4);
  };
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.v < 0 ? 0 : A.v;
      // the duck: the breath (a 3 s period, so 6 s is its phase), and the startle on top of it; its feet stay a hair in the water
      const startle = bump(v, 2.0, 0.6), breath = 0.5 - 0.5 * Math.cos(v * 2 * Math.PI / 3);
      duck.group.position.y = floor + 0.355 * u + (0.01 * breath + 0.015 * startle) * u;
      duck.group.rotation.z = 0.05 * Math.sin(v * 2 * Math.PI / 3 + 1) + 0.175 * startle;
      // the fish: it grows out of the water, runs the arc, dives back in, and is hidden in between
      const up = between(v, 0.68, 0.85), gone = 1 - between(v, 1.8, 2), [ax, ay] = lane(v);   // the dive's fade is 0.2 s, not the nose's 0.1: a 3-frame shrink reads as a pop
      const x = v < 0.85 ? 0.84 : v < 1.8 ? ax : 0.47 + 0.01 * gone, y = v < 0.85 ? 0.25 + 0.16 * up : v < 1.8 ? ay + seam * (1 - between(v, 0.85, 1)) : 0.25 + 0.135 * gone;
      fish.group.userData.flies = v >= 0.68 && v <= 2;
      pop(leap, up * gone, x0 + x * u, floor + y * u, 0.08 * u);
      pitch.rotation.x = v < 1.25 ? -50 * D * (1 - between(v, 0.7, 1.25)) : 40 * D * between(v, 1.25, 1.8);
      // the splash: 12 drops out of the landing, up and back on a parabola
      const f = between(v, 1.8, 2.6); splash.visible = f > 0 && f < 1;
      if (splash.visible) {
        for (let i = 0; i < 12; i++) {
          const a = rand(i, 0) * 6.283, hh = (0.08 + 0.08 * rand(i, 1)) * u, rr = (0.04 + 0.1 * rand(i, 2)) * u * f;
          splash.set(i, x0 + 0.48 * u + rr * Math.cos(a), floor + 0.28 * u + hh * 4 * f * (1 - f), 0.08 * u + rr * Math.sin(a), 1.3 * Math.sin(Math.PI * f));
        }
        splash.commit();
      }
      // the rings: one life of 2 s each, so the three always-on lives hand over exactly at 6 s; the two at the landing behind them.
      // They stop at R 0.22 / 0.20, short of the plan's 0.36 / 0.30: a band sweeping past the duck's feet is the nearest surface
      // under it, and the inspection then reads the ripple, not the pond, as what the duck floats on
      spread(rings[0], v, 0, 2, 0.08, 0.22); spread(rings[1], v, 2, 2, 0.08, 0.22); spread(rings[2], v, 4, 2, 0.08, 0.22);
      spread(rings[3], v, 1.8, 1.6, 0.05, 0.2); spread(rings[4], v, 2.1, 1.6, 0.05, 0.2);
    },
  };
}

export const SCENES = { 'q-pond-qp': pond };