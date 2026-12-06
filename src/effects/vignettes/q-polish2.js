// 磨く (plan 076): a magic cloth hovers over a dusty brown shoe on a little wooden stool. Beats (loop 6 s):
// 0.0-0.8 hover bob (y 0.47 -> 0.45 -> 0.47); 0.8-1.1 settles down onto the shoe top (y 0.415, x 0.68, a hair above it);
// 1.1-3.4 the scrub: three back-and-forth strokes along the shoe (x 0.68 <-> 0.82 <-> 0.62, y steady 0.415),
// ending x 0.72; 3.4-4.4 the lift and happy flip: y 0.60-0.62 while it turns a full 360° (pitch, = unturned);
// 3.5-4.1 the shoe's colours lerp to glossy (#241608 / #3a2412 / #4a3018) with a small emissive, 3.6-4.6 a golden
// sparkle burst pops over it; 4.4-5.3 the cloth settles back to hover (0.62 -> 0.50 -> 0.47); 5.3-5.9 the gloss
// lerps back to dusty brown; 5.9-6.0 one last bob so the loop ends exactly where it started.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { smooth } from '../pieces/util.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';
import { lerp, pop } from './q-common.js';

const KEYS = [[0, 0.72, 0.47], [0.4, 0.72, 0.45], [0.8, 0.72, 0.47], [1.1, 0.68, 0.415],
  [1.5, 0.82, 0.415], [1.9, 0.62, 0.415], [2.3, 0.82, 0.415], [2.7, 0.62, 0.415],
  [3.1, 0.82, 0.415], [3.4, 0.72, 0.415], [3.9, 0.72, 0.60], [4.4, 0.72, 0.62],
  [4.9, 0.72, 0.50], [5.3, 0.72, 0.47], [5.65, 0.72, 0.45], [6, 0.72, 0.47]];
// walk the keys piecewise, easing each leg with smooth (its speed is 0 at both ends, so every corner is continuous)
function walk(keys, v) {
  if (v <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i], f = smooth((v - t0) / (t1 - t0));
    return [lerp(x0, x1, f), lerp(y0, y1, f)];
  }
  const L = keys[keys.length - 1];
  return [L[1], L[2]];
}

function qPolish2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, floor = B.minY, group = new THREE.Group();
  const stool = solidProp([[G.box(0.48 * u, 0.26 * u, 0.28 * u, 0, 0.13 * u, 0), 0xb08050]]);
  stool.name = 'stool'; stool.position.set(B.maxX + 0.72 * u, floor, 0.02 * u);
  const shoe = solidProp([[G.box(0.40 * u, 0.04 * u, 0.14 * u, 0, 0.02 * u, 0), 0x3a2a1e],
    [G.box(0.24 * u, 0.09 * u, 0.13 * u, -0.065 * u, 0.085 * u, 0), 0x6a4a30],
    [G.box(0.13 * u, 0.05 * u, 0.125 * u, 0.12 * u, 0.065 * u, 0), 0x6a4a30]]);
  shoe.name = 'shoe'; shoe.position.set(B.maxX + 0.72 * u, floor + 0.25 * u, 0.02 * u);   // never moves
  const cloth = solidProp([[G.box(0.17 * u, 0.03 * u, 0.13 * u, 0, 0, 0), 0xe8f0f4],
    [G.box(0.13 * u, 0.026 * u, 0.10 * u, 0.012 * u, 0.028 * u, 0.005 * u), 0xc9dcea]]);
  cloth.name = 'cloth'; cloth.userData.flies = true;                                       // magic: hovers and scrubs by itself
  const spark = burst(u, { s: 0.06, color: 0xffe060 });                                    // the payoff's golden star burst
  group.add(stool, shoe, cloth, spark);
  // the gloss: each box keeps 24 vertices of the merged colour attribute, lerped dusty -> glossy by the shoe's material glow
  const colA = shoe.geometry.attributes.color, arr = colA.array,
    dusty = [0x3a2a1e, 0x6a4a30, 0x6a4a30].map((c) => new THREE.Color(c)), glossy = [0x241608, 0x3a2412, 0x4a3018].map((c) => new THREE.Color(c));
  const loop = 6;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;                                  // pre: the strokes are still drawing
    const [cx, cy] = walk(KEYS, v);
    cloth.position.set(B.maxX + cx * u, floor + cy * u, 0.02 * u);
    cloth.rotation.x = 2 * Math.PI * smooth(between(v, 3.4, 4.4));                         // one full flip, 360° = unturned
    const gloss = inOut(v, 3.5, 0.6, 5.3, 0.6);                                            // 0 dusty -> 1 glossy -> 0
    for (let b = 0; b < 3; b++) { const c = dusty[b], g = glossy[b];
      for (let i = 0; i < 24; i++) { const o = (b * 24 + i) * 3;
        arr[o] = lerp(c.r, g.r, gloss); arr[o + 1] = lerp(c.g, g.g, gloss); arr[o + 2] = lerp(c.b, g.b, gloss); } }
    colA.needsUpdate = true;
    shoe.material.userData.glow.value = 0.32 + 0.3 * gloss;                                // a small emissive over the shine
    pop(spark, bump(v, 3.6, 1.0), B.maxX + 0.72 * u, floor + 0.46 * u, 0.02 * u);          // the sparkle burst, 3.6-4.6
  } };
}
export const SCENES = { 'q-polish2': qPolish2 };