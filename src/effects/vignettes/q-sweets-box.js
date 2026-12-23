// お菓子 sweets (w1001710): a black and red lacquer box of nine compartments on a silk cloth. The lid floats off
// (0.5..1.4), nine sweets pop up one after another (1.2..3.5), sugar drifts in the light, the pink blossom rises, turns
// once before us and sinks back (3.8..6.0), the full box holds (6.0..8.7), the lid closes (8.7..9.6). Loop 10 s.
import * as THREE from 'three';
import { acts, EASE, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, fader } from './scene-kit.js';
import { SWEETS, CELL, box, lid, silk } from './q-sweets-box-parts.js';

const LOOP = 10, TILT = 0.92, ORDER = [6, 0, 8, 2, 3, 5, 1, 7, 4];   // which pops when (the blossom last)

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const lamp = glow(u, { color: 0xffe6c0, w: 1.45, h: 1.25 }); lamp.position.copy(L(0.79, 0.62, -0.45)); group.add(lamp);
  const top = new THREE.Group(); top.name = 'table'; top.position.copy(L(0.76, 0.455, -0.02)); top.scale.setScalar(u * 1.06); top.rotation.x = TILT; group.add(top);
  top.add(silk(), box());
  const cover = lid(); top.add(cover); const fade = fader(cover);
  const sweets = SWEETS.map((build, i) => { const g = build(); g.name = `sweet${i}`; top.add(g); return { g, x: ((i % 3) - 1) * CELL, z: (Math.floor(i / 3) - 1) * CELL }; });
  const dust = many([[G.sphere(0.0048 * u), 0xffffff]], 44, 1); dust.userData.flies = true; dust.name = 'sugar'; group.add(dust);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const off = EASE.smooth(between(v, 0.5, 1.5)), on = EASE.smooth(between(v, 8.65, 9.65)), away = off - on;
    // the lid lifts straight up, floats off to the right and behind, and is gone; it returns the same way
    const up = EASE.smooth(Math.min(1, away * 2)), side = EASE.smooth(between(away, 0.3, 1));
    cover.position.set(side * 0.62, 0.235 + up * 0.24 - side * 0.14, -side * 0.34);
    cover.rotation.set(-0.12 * up, side * 0.35, -side * 0.55);
    fade(1 - between(away, 0.62, 0.98)); cover.visible = away < 0.98;

    const rise = EASE.smooth(between(v, 3.8, 4.6)) - EASE.smooth(between(v, 5.3, 6.1)), spin = EASE.smooth(between(v, 3.9, 6.0));
    sweets.forEach((s, i) => {
      const at = 1.2 + ORDER.indexOf(i) * 0.24, f = between(v, at, at + 0.45), k = v > 9.7 ? 0 : f <= 0 ? 0 : EASE.back(f);
      s.g.visible = k > 0.01;
      s.g.position.set(s.x, 0.012 + Math.sin(Math.PI * f) * 0.13, s.z);
      s.g.scale.setScalar(Math.max(0.001, k) * 1.04);
      s.g.rotation.set(0, (1 - f) * 0.8, 0);
      if (i === 4) {
        s.g.position.set(s.x, 0.012 + Math.sin(Math.PI * f) * 0.13 + rise * 0.42, s.z + rise * 0.16);
        s.g.scale.setScalar(Math.max(0.001, k) * (1.04 + rise * 1.35));
        s.g.rotation.set(rise * 0.74, spin * Math.PI * 2, 0, 'XYZ');
      }
    });

    const air = between(v, 1.4, 2.2) * (1 - between(v, 8.4, 9.0));
    for (let i = 0; i < dust.count; i++) {
      const f = (rand(i, 1) + (v / LOOP) * (2 + (i % 2))) % 1;
      const p = L(0.4 + rand(i, 2) * 0.76 + Math.sin(f * 7 + i) * 0.025, 1.08 - f * 0.8, 0.12 + rand(i, 3) * 0.2);
      const twinkle = 0.6 + 0.4 * Math.sin((v / LOOP) * Math.PI * 2 * (6 + (i % 4)) + i * 2);
      dust.set(i, p.x, p.y, p.z, Math.max(0.001, air * twinkle * Math.min(1, f * 6, (1 - f) * 6)) * (0.6 + rand(i, 4) * 0.7), 0);
    }
    dust.commit(); dust.visible = air > 0.01;
    lamp.set(lerp(0.22, 0.36, between(v, 0.6, 1.6) * (1 - between(v, 8.7, 9.6))) + 0.08 * bump(v, 4, 2), v / LOOP);
  } };
}
export const SCENES = { 'q-sweets-box': make };
