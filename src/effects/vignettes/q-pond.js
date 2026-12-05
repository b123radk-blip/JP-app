// 池 "pond" (plans/qwen/queue/036-ike-pond.md, card w1421700): a little round pond, tilted 37° toward the learner so you see
// its water (the plan's 35° measured 24° from the seat, under the goal's 25°), ringed with grey stones and two lily pads;
// an orange fish swims a circle in it, leaps out of the water and splashes back in, and rings of ripples spread over the
// water while a duck bobs on them.
//   loop 8 s, nothing moves while the strokes draw: 0-4 and 4-8 the fish's two laps (one every 4 s, flat on the water, its
//   nose along the way it swims); 4.0-4.8 it leaps 0.35u up in an arc, its nose up as it rises and down as it falls; 4.8-5.2
//   twelve drops burst out and up from where it lands; 4.8-6.4 and 5.1-6.7 two ripple rings spread 0.03 -> 0.3u from the
//   landing spot (fast at first) and fade out; the duck bobs all loop (0.015u, rocking ±6°) and rocks a little more from
//   5.4 to 6.2 as the ripples pass it.
import * as THREE from 'three';
import { acts, bump, rand } from './timeline.js';
import { createModel } from '../models.js';
import { many, DROP } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';

const TILT = 0.6458, TAN = 0.7536, LOOP = 8, R = 0.45, WAY = 0.2, LAP = 4;   // the pond's tilt, its tangent, the loop, the pond's radius, the fish's circle and its lap
const PADS = [[-0.2, 0.305], [0.2, 0.244]], LAND = (2 * Math.PI * 4.8) / LAP;   // the lily pads in the pond's own frame, and the fish's angle when it lands

function pond(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;   // floor: the ground line, where the plan's y is measured from
  const surf = (z) => floor + 0.30 * u - (z - 0.10 * u) * TAN;                // the water's height at a world z (its plane through (0.75, 0.30, 0.10))
  const disc = new THREE.Group();                                             // the tilted frame: everything flat lies in its x-z plane, its top on the water
  disc.position.set(B.maxX + 0.75 * u, floor + 0.30 * u, 0.10 * u); disc.rotation.x = TILT;
  const water = solidProp([[G.cyl(R * u, R * u, 0.03 * u, 0, -0.015 * u, 0, 0, 0, 0, 44), 0x3a7bd5]], 0.5);
  water.name = 'pond'; water.material.transparent = true; water.material.opacity = 0.8; water.material.depthWrite = false;
  const stones = many([[G.sphere(0.03 * u, 0, 0, 0, 1, 0.75, 1), 0x8a8a8a]], 10, 0.5); stones.name = 'stones';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; stones.set(i, Math.cos(a) * R * u, -0.006 * u, Math.sin(a) * R * u, 0.85 + 0.3 * rand(i, 3)); }
  stones.commit();
  const lilies = new THREE.Group(); lilies.name = 'lilies';
  PADS.forEach(([lx, lz], i) => {
    const pad = solidProp([[G.cyl(0.06 * u, 0.06 * u, 0.008 * u, 0, 0.004 * u, 0, 0, 0, 0, 20), 0x3c9a40]], 0.5);
    pad.position.set(lx * u, 0, lz * u);
    if (i) pad.add(solidProp([[G.sphere(0.02 * u, 0, 0.022 * u, 0, 1, 0.7, 1), 0xff9ec4]], 0.6));
    lilies.add(pad);
  });
  const rings = [0, 1].map(() => {
    const r = solidProp([[G.torus(1, 0.05), 0xe8f4ff]], 0.9);
    r.rotation.x = -Math.PI / 2; r.position.y = 0.006 * u; r.material.transparent = true; r.material.opacity = 0; r.material.depthWrite = false; return r;
  });
  const ripple = new THREE.Group(); ripple.name = 'ripple'; ripple.add(...rings);
  disc.add(water, stones, lilies, ripple);
  const fish = createModel('fishOrange', { height: 0.12 * u });
  fish.group.name = 'fishorange'; fish.group.rotation.order = 'YXZ';           // the yaw first, then the nose tips about the fish's own side
  const duck = createModel('duck', { height: 0.16 * u });
  duck.group.name = 'duck'; duck.group.rotation.y = -0.4;                      // facing the learner, turned a little toward the kanji
  const splash = many(DROP(u, 0xf4fbff), 12, 0.9); splash.name = 'splash';
  group.add(disc, fish.group, duck.group, splash);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, LOOP), pre = A.u < 0, v = pre ? 0 : A.v, a = (2 * Math.PI * v) / LAP;
      // the fish: one lap every 4 s round the pond's middle, its middle at the water, its nose along the way (the model
      // swims along +z as it stands, so the yaw is the way it goes); it lies flat while it swims and only tips its nose
      // during the leap - up as it rises, over at the top, down as it drops back in - that curve is zero at both ends of
      // the leap, so nothing snaps as the fish leaves and enters the water
      const fx = (0.75 + WAY * Math.cos(a)) * u, fz = (0.10 + WAY * Math.sin(a)) * u, leap = v >= 4 && v < 4.8 ? (v - 4) / 0.8 : -1;
      fish.pose('Swim', t);
      fish.group.position.set(B.maxX + fx, surf(fz) + 0.02 * u + (leap < 0 ? 0 : 0.35 * u * Math.sin(Math.PI * leap)), fz);
      fish.group.rotation.set(leap < 0 ? 0 : -0.5 * Math.sin(2 * Math.PI * leap), -a, 0);
      // the splash: twelve drops out and up from where it lands at 4.8, back into the water 0.4 s later
      const p = (v - 4.8) / 0.4;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + rand(i, 5) * 0.3, r = 0.03 + 0.11 * p, z = (0.10 + WAY * Math.sin(LAND) + Math.sin(ang) * r) * u;
        splash.set(i, B.maxX + (0.75 + WAY * Math.cos(LAND) + Math.cos(ang) * r) * u, surf(z) + 0.01 * u + 0.12 * u * 4 * p * (1 - p), z, p > 0 && p < 1 ? 0.9 - 0.5 * p : 0);
      }
      splash.commit();
      // the ripples: two thin rings spreading from the landing spot, the second 0.3 s later, each fading as it grows
      rings.forEach((r, i) => {
        const k = between(v, 4.8 + 0.3 * i, 6.4 + 0.3 * i);
        r.visible = k > 0 && k < 1; r.scale.setScalar(Math.max(1e-4, (0.03 + 0.27 * Math.sqrt(k)) * u)); r.material.opacity = 0.9 * (1 - k) ** 1.5;
      });
      // the duck: afloat at (1.05, -0.2), bobbing and rocking slowly, a little more as the ripples pass it
      const bob = 0.015 * u * Math.sin((2 * Math.PI * v) / LAP);
      duck.group.position.set(B.maxX + 1.05 * u, surf(-0.2 * u) - 0.005 * u + bob, -0.2 * u);
      duck.group.rotation.z = 0.09 * Math.sin((2 * Math.PI * v) / LOOP + 0.7) + 0.05 * bump(v, 5.4, 0.8) * Math.sin(((v - 5.4) / 0.8) * Math.PI * 4);
    },
  };
}

export const SCENES = { 'q-pond': pond };