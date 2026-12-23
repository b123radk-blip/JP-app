// おととし the year before last (w1576060): three snow globes on a shelf, the same town square in three years. Right: this
// year, in full colour, the man in the yellow jacket waving from his red-roofed house. Middle: the house half built.
// Left: almost empty, asleep. 10 s: 0-1.5 a warm light sits on the right globe; 1.6 it hops to the middle one (short
// stop), 3.1 hops again and lands on the left (3.9): colour flows in, snow whirls, a train stops, the man gets off with
// his suitcase, puts it down, looks round and breathes in. 5-8.7 the long hold; then the light flies home.
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, mat, rbox, solid } from './scene-kit.js';
import { R, FLOOR, yearMaterial, square, man, suitcase, train, foot, dome, glass, bake } from './q-three-globes-parts.js';

const LOOP = 10, TAU = Math.PI * 2, CY = 0.55, XS = [0.365, 0.80, 1.235], TOP = CY + R + 0.035;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const wood = mat.wood(u, 0x6b4428, { along: 'x' }), dark = mat.wood(u, 0x472b19, { along: 'x' });
  const shelfTop = CY - 0.305;
  // the shelf with its two brackets, and the three feet: one mesh each
  const P = (x, y, z) => L(x, y, z).divideScalar(u);
  const bracket = (x) => {
    const s = new THREE.Shape(); s.moveTo(-0.02, 0); s.lineTo(0.02, 0); s.lineTo(0.02, -0.11); s.bezierCurveTo(0.0, -0.11, -0.02, -0.05, -0.02, 0);
    return G.slab(s, 0.06, 0.008).translate(...P(x, shelfTop - 0.05, -0.05).toArray());
  };
  group.add(solid(u, dark, 'shelf', rbox(1.36, 0.052, 0.36, 0.014).translate(...P(0.80, shelfTop - 0.026, -0.01).toArray()), bracket(0.34), bracket(1.26)));
  group.add(solid(u, wood, 'feet', ...XS.map((x) => foot().translate(...P(x, CY, 0).toArray()))));
  group.add(glass(u, XS.map((x) => L(x, CY, 0))));

  const globes = XS.map((x, i) => {
    const year = yearMaterial(), g = new THREE.Group(); g.name = 'globe' + i; g.position.copy(L(x, CY, 0)); group.add(g);
    g.add(dome(u, year));
    const town = new THREE.Group(); town.rotation.x = 0.2; g.add(town);
    town.add(square(u, year, i)); town.scale.setScalar(1.06);
    const halo = glow(u, { color: 0xffd58a, w: 0.66, h: 0.66 }); halo.position.copy(L(x, CY, -0.2)); group.add(halo);
    return { g, town, year, halo };
  });

  // this year: the man at his door; the year before last: the man, his suitcase and the train
  const here = man(u, globes[2].year); globes[2].town.add(here.group);
  const came = man(u, globes[0].year); globes[0].town.add(came.group);
  const bag = suitcase(u, globes[0].year); globes[0].town.add(bag);
  const loco = train(u, globes[0].year); globes[0].town.add(loco);

  const birds = many([[G.tube([[-0.016, 0.006, 0], [-0.007, 0.008, 0], [0, 0, 0], [0.007, 0.008, 0], [0.016, 0.006, 0]].map((p) => p.map((c) => c * u)), 0.0028 * u), 0x26334d]], 3, 0.3);
  globes[2].town.add(birds);
  const flakes = globes.map((gl) => { const f = many([[new THREE.SphereGeometry(0.0042 * u, 8, 6), 0xffffff]], 34, 0.9); f.userData.flies = true; gl.g.add(f); return f; });

  const fly = new THREE.Group(); fly.name = 'light'; group.add(fly); fly.userData.flies = true;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.02 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff0b8 })); core.name = 'spark'; fly.add(core);
  const aura = glow(u, { color: 0xffc050, w: 0.24, h: 0.24 }); fly.add(aura);
  const trail = many([[new THREE.SphereGeometry(0.01 * u, 10, 7), 0xffd070]], 8, 1); trail.userData.flies = true; group.add(trail);

  // where the light is at v: [x, y]
  const flight = (v) => {
    const arc = (a, b, k, h) => [lerp(a, b, k), TOP + Math.sin(k * Math.PI) * h];
    if (v < 1.6) return [XS[2], TOP];
    if (v < 2.4) return arc(XS[2], XS[1], ease(v, 1.6, 2.4), 0.16);
    if (v < 3.1) return [XS[1], TOP];
    if (v < 3.9) return arc(XS[1], XS[0], ease(v, 3.1, 3.9), 0.16);
    if (v < 8.7) return [XS[0], TOP];
    return arc(XS[0], XS[2], ease(v, 8.7, 9.8), 0.22);
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const wake = ease(v, 3.85, 4.9) - ease(v, 8.8, 9.7);
    const stop = inOut(v, 2.2, 0.35, 2.95, 0.45);
    const away = ease(v, 1.7, 2.3) - ease(v, 9.3, 9.95);      // the light has left this year
    // [colour, light, haze, halo] of each year
    const look = [
      [lerp(0.05, 1.05, wake), lerp(0.84, 1.1, wake), lerp(0.32, 0, wake), wake],
      [0.45 + 0.4 * stop, 0.92 + 0.12 * stop - 0.34 * wake, 0.14 - 0.1 * stop, 0.5 * stop],
      [1 - 0.15 * away - 0.3 * wake, 1 - 0.1 * away - 0.3 * wake, 0.05 * wake, 0.65 * (1 - away)],
    ];
    globes.forEach((gl, i) => {
      const [sat, bright, haze, halo] = look[i];
      gl.year.uniforms.uSat.value = sat; gl.year.uniforms.uBright.value = bright; gl.year.uniforms.uHaze.value = haze;
      gl.halo.set(halo * 0.75, ph);
    });

    // the man of this year waves from his door
    here.group.scale.setScalar(1.05);
    here.group.position.set(-0.014 * u, FLOOR * u, 0.07 * u);
    const wave = inOut(v, 0.2, 0.4, 1.7, 0.4) + inOut(v, 9.3, 0.3, 9.7, 0.25);
    here.armL.rotation.z = lerp(0.2, 2.5 + 0.35 * Math.sin(ph * TAU * 18), wave); here.armR.rotation.z = -0.2;

    // the train pulls in, waits, and is gone again by the end
    const arrive = ease(v, 4.1, 5.3), gone = ease(v, 8.8, 9.5);
    const shown = Math.min(1, between(v, 4.1, 4.5)) * (1 - gone);
    loco.visible = shown > 0.01;
    loco.position.set(lerp(-0.085, 0.055, arrive) * u, (FLOOR + 0.004) * u, -0.09 * u);
    loco.scale.setScalar(Math.max(0.001, shown) * 1.3);

    // he steps down, walks forward, sets the case down, looks round, breathes in
    const off = ease(v, 5.35, 6.3), size = between(v, 5.3, 5.55) * (1 - ease(v, 8.8, 9.4));
    came.group.visible = bag.visible = size > 0.01;
    came.group.scale.setScalar(Math.max(0.001, size) * 1.35); bag.scale.setScalar(Math.max(0.001, size) * 1.35);
    const x = lerp(0.035, 0.0, off), z = lerp(-0.062, 0.068, off);
    came.group.position.set(x * u, FLOOR * u, z * u);
    const walking = inOut(v, 5.35, 0.2, 6.1, 0.2), step = Math.sin((v - 5.35) * TAU * 2.2) * walking;
    came.legL.rotation.x = 0.55 * step; came.legR.rotation.x = -0.55 * step;
    const put = ease(v, 6.35, 6.75), look2 = inOut(v, 6.8, 0.25, 7.15, 0.2) - inOut(v, 7.25, 0.25, 7.55, 0.2), breath = inOut(v, 7.7, 0.55, 8.25, 0.45);
    came.body.rotation.y = lerp(0.35, 0, off) + 0.7 * look2;
    came.body.rotation.z = -0.22 * inOut(v, 6.3, 0.35, 6.75, 0.3);
    came.body.scale.set(1 + 0.08 * breath, 1 + 0.05 * breath, 1 + 0.08 * breath);
    came.armL.rotation.z = 0.22 + 0.85 * breath; came.armR.rotation.z = -0.22 - 0.85 * breath;
    came.armL.rotation.x = -0.3 * step;
    // the case hangs from his hand, then stands beside him
    bag.position.set((x + 0.047) * u, (FLOOR + 0.020 * (1 - put) + 0.004 * Math.abs(step)) * u, (z + 0.004) * u);

    for (let i = 0; i < 3; i++) {
      const a = TAU * (ph * 3 + i / 3);
      birds.set(i, (-0.01 + 0.09 * Math.cos(a)) * u, (0.075 + 0.02 * i + 0.012 * Math.sin(a * 2)) * u, 0.05 * Math.sin(a) * u, 0.9 + 0.25 * Math.sin(ph * TAU * 30 + i), 0.1 * Math.sin(a));
    }
    birds.commit();

    const whirl = inOut(v, 3.85, 0.4, 5.3, 1.6);
    flakes.forEach((f, g) => {
      const falls = g === 2 ? 3 : 2, on = g === 2 ? 1 : g === 1 ? 0.6 : whirl;
      for (let i = 0; i < 34; i++) {
        const k = (rand(i, g * 7 + 1) + ph * falls) % 1;
        const spin = TAU * (rand(i, g * 7 + 2) + (g === 0 ? (ease(v, 3.85, 6.9) - ease(v, 8.8, 9.9)) * (1 + (i % 2)) : 0));
        const rr = Math.sqrt(rand(i, g * 7 + 3)) * 0.15;
        f.set(i, Math.cos(spin) * rr * u, (0.14 - k * 0.22) * u, Math.sin(spin) * rr * u, (0.6 + rand(i, 4) * 0.7) * Math.min(1, Math.sin(k * Math.PI) * 4) * (i < 34 * on ? 1 : on > 0.02 ? 0.4 : 0), 0);
      }
      f.commit();
    });

    const [fx, fy] = flight(v), bob = Math.sin(ph * TAU * 8) * 0.008;
    fly.position.copy(L(fx, fy + bob, 0.04));
    aura.set(0.85 + 0.15 * Math.sin(ph * TAU * 12), ph);
    for (let i = 0; i < 8; i++) {
      const w = Math.max(0, v - (i + 1) * 0.022), [px, py] = flight(w), p = L(px, py + bob, 0.035);
      const moved = Math.hypot(px - fx, py - fy);
      trail.set(i, p.x, p.y, p.z, moved > 0.02 ? 0.9 - i * 0.09 : 0, 0);
    }
    trail.commit();
  } };
}
export const SCENES = { 'q-three-globes': make };
