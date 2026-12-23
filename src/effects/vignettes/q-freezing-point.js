// 零 zero degrees (w1557630), "外は零度です": outside a window on a winter morning an old thermometer with one blue line in
// the middle. Loop 10 s: 0-1 the red stands well above the line; 1-4.3 the light goes cold and the column sinks; at 4.3 it
// stops exactly on the line and in that moment a needle of ice shoots across the tub, feathers follow from the rim, the
// waves stand still, the leaf is locked in, frost climbs the window, the drop at the tap freezes. Held to 8.3. Then sun:
// the ice goes, the drop falls, the column climbs back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow } from './scene-kit.js';
import { house, thermometer, tub, water, windowFrost, tap, drop, leaf } from './q-freezing-point-parts.js';

const LOOP = 10, BASE = 0.2, LINE = 0.64, HIGH = 0.9, TOP = 0.97, HIT = 4.3;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const origin = L(0, 0, 0), world = new THREE.Group(); world.position.copy(origin); group.add(world);   // parts are built in plan units
  const home = house(u, 0.78, 1.39, 0.51, 1.1); world.add(home.group);
  const frost = windowFrost(u, 0.61, 0.59); frost.mesh.position.set(1.085 * u, 0.805 * u, 0.004 * u); world.add(frost.mesh);
  const th = thermometer(u, { base: BASE, line: LINE, top: TOP }); th.group.position.set(0.55 * u, 0, 0.03 * u); world.add(th.group);
  const R = 0.31, bowl = new THREE.Group(); bowl.name = 'bowl'; bowl.position.set(1.02 * u, 0.15 * u, 0.15 * u); bowl.rotation.x = 0.5; world.add(bowl);
  const oval = new THREE.Group(); oval.scale.z = 0.72; bowl.add(oval); oval.add(tub(u, R));
  const w = water(u, R * 0.975); w.mesh.rotation.x = -Math.PI / 2; oval.add(w.mesh);
  const rose = leaf(u); rose.scale.setScalar(1.15); bowl.add(rose);
  world.add(tap(u, 1.19, 0.37, 0.17));
  const dr = drop(u); world.add(dr);
  const sun = glow(u, { color: 0xffb060, w: 0.8, h: 0.8 }); sun.position.set(1.18 * u, 0.9 * u, 0.02 * u); world.add(sun);
  const flakes = many([[G.sphere(0.007 * u), 0xffffff]], 26, 0.8); flakes.userData.flies = true; world.add(flakes);
  const blueBase = 0.35;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const sink = EASE.smooth(between(v, 1.0, HIT)), rise = EASE.smooth(between(v, 8.6, 9.8));
    const level = v < 8.5 ? lerp(HIGH, LINE, sink) : lerp(LINE, HIGH, rise);
    th.set(level);
    const cold = sink - between(v, 8.3, 9.3);
    const freeze = between(v, HIT, HIT + 2.0), melt = between(v, 8.4, 9.5);
    const g = v < 8.4 ? freeze : 1 - melt;
    w.uniforms.g.value = g;
    w.uniforms.amp.value = 1 - between(v, HIT + 0.1, HIT + 1.0) + between(v, 8.7, 9.6);
    // whole turns over the loop, so the waves meet themselves; they stand while frozen
    const moving = v < HIT ? v : v < 8.5 ? HIT : HIT + (v - 8.5);
    w.uniforms.ph.value = moving / (HIT + LOOP - 8.5) * Math.PI * 2 * 3;
    w.uniforms.warm.value = 1 - cold;
    const fall = between(v, 8.8, 9.15);
    w.uniforms.drop.value = v > 9.15 && v < 9.95 ? between(v, 9.15, 9.95) : -1;
    frost.set(EASE.out(between(v, HIT + 0.1, HIT + 2.6)), 1 - between(v, 8.3, 9.3));
    home.pane.material.emissiveIntensity = 0.7 * (1 - cold) + 0.05;
    home.pane.material.color.setRGB(0.012, 0.022 + 0.008 * cold, 0.05 + 0.04 * cold);
    sun.set(0.55 * inOut(v, 8.3, 0.8, 9.4, 0.6) + 0.14 * (1 - cold), 0);
    th.blue.emissiveIntensity = blueBase + 0.9 * inOut(v, HIT - 0.1, 0.3, 8.0, 0.6);
    // the drop: hangs and swells, freezes into a little icicle, falls when the sun is back, a new one gathers
    const iced = between(v, HIT, HIT + 0.45) - between(v, 8.4, 8.8);
    const grow = v > 9.15 ? between(v, 9.3, 9.9) : 1;
    const stretch = 1 + 0.9 * iced;
    dr.scale.set(grow, grow * stretch, grow);
    dr.position.set(1.19 * u, (0.37 - 0.03 * stretch * grow - (v <= 9.15 ? 0.2 * fall * fall : 0)) * u, 0.17 * u);
    dr.visible = grow > 0.02 && !(fall >= 1 && v <= 9.15);
    dr.material.color.setRGB(0.35 + 0.55 * iced, 0.62 + 0.33 * iced, 1);
    // the leaf drifts, then is held
    const s = w.uniforms.amp.value, a = moving / (HIT + LOOP - 8.5) * Math.PI * 2;
    rose.position.set((-0.06 + 0.035 * Math.sin(a * 2)) * u, (0.009 + 0.006 * Math.sin(a * 5) * s) * u, (0.03 + 0.012 * Math.cos(a * 2)) * u);
    rose.rotation.y = 0.5 + 0.25 * Math.sin(a * 2 + 1);
    for (let i = 0; i < 26; i++) {
      const k = (v / LOOP + rand(i, 1)) % 1;
      flakes.set(i, (0.35 + 1.05 * rand(i, 2) + 0.03 * Math.sin(k * 12 + i)) * u, (1.18 - 1.18 * k) * u, (-0.02 + 0.2 * rand(i, 3)) * u, (0.5 + 0.6 * rand(i, 4)) * Math.sin(Math.PI * k) ** 0.3, 0);
    }
    flakes.commit();
  } };
}
export const SCENES = { 'q-freezing-point': make };
