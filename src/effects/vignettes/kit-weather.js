// Weather that fills a scene, ready-made: snow, rain, leaves, petals, wind. A handful of white balls is not snow (雪, plan 214:
// a ring of balls round a dog); real weather is many small things over the whole picture. One draw call, plus one for what
// lies on the ground. Pure in v, and closed over the loop (every flake falls a whole number of times).
//   const snow = weather('snow', u, { loop: 8 }); group.add(snow); snow.position.copy(L(0.65, 0, 0));   // middle, on the ground
//   every frame: snow.step(v, { on: 1, cover: inOut(v, 1, 3, 7.2, 0.6) });   // on: how much falls (0..1); cover: how much lies
// Options: w h d (the space it fills, u), amount (1 = 90 flakes), loop (s), wind (sideways drift per fall, u), color.
// In a layout: { "weather": "snow", "name": "snow", "at": [0.65, 0, 0], "cover": [1, 4], "on": [[0, 8]] }.
// It is in the air on purpose (userData.flies) and stays mostly behind the people, so it hides no face.
import * as THREE from 'three';
import { many } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

const leaf = (u, c) => [[G.sphere(0.05 * u, 0, 0, 0, 1, 0.62, 0.12), c]];
export const WEATHER = {
  snow: { n: 90, fall: 3.4, sway: 0.05, wind: 0.08, glow: 0.7, shape: (u, c = 0xffffff) => [[G.sphere(0.017 * u), c]], cover: 0xf4f8ff },
  rain: { n: 80, fall: 0.75, sway: 0, wind: -0.1, glow: 0.6, slant: 0.075, shape: (u, c = 0x8fc8ff) => [[G.box(0.007 * u, 0.12 * u, 0.007 * u, 0, 0, 0), c]], cover: 0x5f9fe0 },
  leaves: { n: 32, fall: 3.6, sway: 0.13, wind: 0.45, glow: 0.4, spin: 1, shape: (u, c = 0xe07a2c) => leaf(u, c), cover: 0xb8622a },
  petals: { n: 48, fall: 4.2, sway: 0.09, wind: 0.3, glow: 0.6, spin: 1, shape: (u, c = 0xffb7cf) => [[G.sphere(0.032 * u, 0, 0, 0, 1, 0.65, 0.15), c]], cover: 0xffcfdf },
  wind: { n: 16, across: 1.5, glow: 0.8, shape: (u, c = 0xffffff) => [[G.box(0.3 * u, 0.008 * u, 0.008 * u, 0, 0, 0), c]] },
};
const frac = (x) => x - Math.floor(x), hash = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

export function weather(kind, u, { w = 1.7, h = 1.35, d = 0.8, amount = 1, loop = 8, wind, color } = {}) {
  const W = WEATHER[kind]; if (!W) throw new Error(`weather '${kind}': one of ${Object.keys(WEATHER).join(', ')}`);
  const g = new THREE.Group(), n = Math.max(1, Math.round(W.n * Math.min(2, amount))), bits = many(W.shape(u, color), n, W.glow), drift = wind ?? W.wind;
  g.name = kind; bits.name = kind; bits.userData.flies = true; g.userData.flies = true; g.add(bits);
  // what lies on the ground: a low uneven blanket, its top at y 0 when nothing lies there
  let bed = null;
  if (W.cover != null) {
    const flat = kind === 'snow' ? 1 : 0.3, lumps = [0, 1, 2, 3, 4, 5, 6].map((i) => [G.sphere(w * u * (0.13 + 0.05 * hash(i, 9)), (i / 6 - 0.5) * w * 0.8 * u, 0, (hash(i, 8) - 0.6) * d * 0.3 * u, 1, 0.3 * flat, 1.1), W.cover]);
    bed = solidProp(lumps, 0.35); bed.name = `${kind} on the ground`; bed.userData.flies = true; bed.userData.weather = true; bed.visible = false; g.add(bed);
  }
  g.step = (v, { on = 1, cover = 0 } = {}) => {
    for (let i = 0; i < n; i++) {
      const a = hash(i, 1), b = hash(i, 2), c = hash(i, 3), e = hash(i, 4), big = 0.65 + 0.7 * hash(i, 5), shown = hash(i, 6) < on ? 1 : 0;
      if (W.across) {                                 // streaks rushing past, each a little curve
        const f = frac(v * Math.max(1, Math.round(loop / (W.across * (0.8 + 0.5 * e)))) / loop + a), edge = Math.min(1, 6 * f, 6 * (1 - f));
        bits.set(i, (f - 0.5) * w * u, (0.12 + 0.8 * b) * h * u + 0.03 * u * Math.sin(6.283 * (f + c)), (c - 0.7) * d * u, shown * edge * big, 0.12 * Math.cos(6.283 * (f + c)));
        continue;
      }
      const f = frac(v * Math.max(1, Math.round(loop / (W.fall * (0.8 + 0.5 * e)))) / loop + a), edge = Math.min(1, 14 * f, 10 * (1 - f));
      const x = (b - 0.5) * w + drift * (f - 0.5) + W.sway * Math.sin(6.283 * (2 * f + e)), z = (c - 0.72) * d, turn = W.spin ? 6.283 * (f * 2 + c) : 0;
      bits.set(i, x * u, (1 - f) * h * u, z * u, shown * edge * big, W.slant ? -W.slant : turn, turn * 0.7, turn * 0.5);
    }
    bits.commit();
    if (bed) { const k = Math.max(0, Math.min(1, cover)); bed.visible = k > 0.01; bed.scale.set(0.6 + 0.4 * k, Math.max(0.01, k), 0.6 + 0.4 * k); }
  };
  g.step(0);
  return g;
}
