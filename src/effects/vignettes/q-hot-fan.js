// 暑い hot (weather) (w1343460): a windowsill in blazing midsummer sun. An old desk fan turns fast and swings its head,
// ribbons streaming; beside it a glass of ice water sweats, the four cubes shrink, tip together and are gone, a wet ring
// spreads; in front a half unwrapped bar of chocolate slumps over the sill's edge and drips. 10 s: 0.6 fresh, 1-7 melting
// while the light whitens, 7-9.3 held (no ice, chocolate slumped, fan working in vain), 8.9-10 everything quickly runs back to fresh.
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { sky, frame, sill, shadows, bloom, shimmer, fan, ribbons, glass, iceCube, puddle, chocolate, wrapper, radiusAt, GLASS, SILL, EDGE } from './q-hot-fan-parts.js';

const LOOP = 10, SWAP = 8.85, TAU = Math.PI * 2, TILT = 0.3, X = new THREE.Vector3(1, 0, 0);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'sill-set'; set.position.copy(L(0, 0, 0)); group.add(set);   // unit plan x u from here
  const put = (o, x, y, z, parent = set) => { o.position.set(x * u, y * u, z * u); parent.add(o); return o; };
  const deck = new THREE.Group(); deck.name = 'deck'; deck.position.set(0, SILL * u, EDGE * u); deck.rotation.x = TILT; set.add(deck);
  const top = new THREE.Group(); top.name = 'deck-top'; top.position.set(0, -SILL * u, -EDGE * u); deck.add(top);   // same numbers as `set`, on the tilted sill
  const stand = (o, x, z) => { o.rotation.x = -TILT; return put(o, x, SILL, z, top); };       // upright on the slope
  const onSet = (p) => new THREE.Vector3(p.x, p.y - SILL, p.z - EDGE).applyAxisAngle(X, TILT).add(new THREE.Vector3(0, SILL, EDGE));
  const sun = new THREE.DirectionalLight(0xfff0cc, 1.4), aim = new THREE.Object3D(); put(aim, 0.8, 0.4, 0); put(sun, 1.8, 1.8, 0.9); sun.target = aim;
  const win = put(sky(u), 0.81, 0.74, -0.33); put(frame(u), 0, 0.05, -0.3);
  const sunGlow = put(bloom(u, 0.55, 0.55, 'sun-glow', 'vec3(1.0, 0.86, 0.5)'), 0.48, 0.97, -0.24);
  top.add(sill(u), shadows(u));
  const F = fan(u); stand(F.base, 1.17, -0.06); F.base.add(F.head); F.head.position.set(0, 0.47 * u, -0.01 * u);
  const R = ribbons(u); F.head.add(R);
  const Gl = glass(u); stand(Gl.group, GLASS.x, GLASS.z);
  const ice = [[-0.052, 0.042, 0.31], [0.054, -0.025, 0.328], [-0.012, -0.05, 0.24], [0.02, 0.055, 0.22]].map(([x, z, y], i) => { const c = iceCube(u); Gl.group.add(c.mesh); return { ...c, x, y, z, i }; });
  const N = 56, drops = many([[G.sphere(0.0062 * u, 0, 0, 0, 0.85, 1.6, 0.6), 0xbfe4f2]], N, 0.45); drops.name = 'drops'; drops.renderOrder = 6; Gl.group.add(drops);
  const wet = put(puddle(u), GLASS.x, SILL + 0.004, GLASS.z + 0.02, top);
  const C = chocolate(u); top.add(C.bar, wrapper(u)); set.add(C.strand, C.bead);
  const haze = put(shimmer(u), 0.81, SILL + 0.2, -0.24);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fresh = 1 - EASE.smooth(between(v, SWAP, 9.99));             // it all runs backward in about a second: no white flash, that hurts in a headset
    const m = fresh * between(v, 0.9, 7.4), heat = fresh * EASE.smooth(between(v, 0.5, 7.5));
    win.material.uniforms.heat.value = heat; win.material.uniforms.phase.value = t * TAU / LOOP;
    sunGlow.material.uniforms.heat.value = 0.25 + 0.55 * heat + 0.06 * Math.sin(t * TAU * 6 / LOOP);
    haze.material.uniforms.heat.value = 0.5 + 0.5 * heat; haze.material.uniforms.phase.value = t * TAU / LOOP;
    sun.intensity = 1.1 + 1.3 * heat;
    F.chrome.emissiveIntensity = 1 + 1.1 * heat + 0.5 * Math.max(0, Math.sin(t * TAU * 4 / LOOP)) * heat;
    F.head.rotation.y = -0.32 + 0.24 * Math.sin(t * TAU / LOOP);
    F.blades.rotation.z = -t * TAU * 27 / LOOP;                        // 2.7 turns a second, whole turns a loop
    R.material.uniforms.phase.value = t * TAU * 22 / LOOP;
    const melt = between(m, 0.0, 1.0), level = 0.28 + 0.036 * melt;
    Gl.water.scale.y = (level - 0.02) / 0.26; Gl.water.position.y = 0.02 * u * (1 - Gl.water.scale.y);
    Gl.top.position.y = level * u; Gl.top.scale.setScalar(radiusAt(level) / 0.115 * 0.975);
    for (const c of ice) {
      const k = EASE.smooth(between(melt, 0.04 * c.i, 0.85 + 0.05 * c.i)), tip = EASE.smooth(between(melt, 0.25 + 0.06 * c.i, 0.7 + 0.05 * c.i)), s = lerp(1, 0.5, k);
      c.mesh.scale.setScalar(s); c.mesh.morphTargetInfluences[0] = k; c.mesh.material.opacity = 0.86 * (1 - between(k, 0.8, 1));
      c.mesh.position.set(c.x * u * (1 - 0.4 * tip), (lerp(c.y, level + 0.004, k) + 0.003 * Math.sin(t * TAU * 3 / LOOP + c.i * 2)) * u, c.z * u * (1 - 0.35 * tip));
      c.mesh.rotation.set(0.25 - 0.15 * c.i + 0.4 * tip * (c.i % 2 ? 1 : -1), 0.5 + c.i * 0.9, 0.15 * (c.i - 1.5) + 0.75 * tip * (c.x > 0 ? 1 : -1));
    }
    for (let i = 0; i < N; i++) {                                      // sweat: beads form on the cold glass, some run down
      const born = 0.6 + rand(i, 1) * 5.5, grow = fresh * between(v, born, born + 0.9), runs = i % 3 === 0;
      const y0 = 0.06 + rand(i, 2) * 0.24, a = (rand(i, 3) - 0.5) * 2.5, run = runs ? fresh * EASE.in(between(v, born + 1.1, born + 2.6)) : 0;
      const y = lerp(y0, 0.012, run), r = radiusAt(y) + 0.003, size = grow * (runs ? 1.5 : 0.55 + 0.7 * rand(i, 4)) * (1 - between(run, 0.9, 1));
      drops.set(i, Math.sin(a) * r * u, y * u, Math.cos(a) * r * u, size, 0);
    }
    drops.commit();
    const ring = EASE.out(between(m, 0.15, 1)); wet.scale.set(0.09 + 0.16 * ring, 1, 0.075 + 0.135 * ring);
    const sag = EASE.smooth(between(m, 0.08, 0.92));
    C.bar.morphTargetInfluences[0] = sag < 0.5 ? sag * 2 : 2 - sag * 2; C.bar.morphTargetInfluences[1] = sag < 0.5 ? 0 : sag * 2 - 1;
    C.mat.roughness = 0.45 - 0.27 * sag; C.mat.clearcoat = 0.3 + 0.7 * sag;
    const tip = onSet(C.path(sag)), long = fresh * EASE.in(between(v, 4.4, 9.2)), len = 0.004 + 0.17 * long, show = fresh * between(v, 3.8, 4.8);
    C.strand.position.set(tip.x * u, (tip.y + 0.006) * u, tip.z * u); C.strand.scale.set(1 - 0.35 * long, len, 1 - 0.35 * long);
    C.bead.position.set(tip.x * u, (tip.y + 0.006 - len) * u, tip.z * u); C.bead.scale.setScalar(lerp(0.25, 0.75 + 0.45 * long, show));
  } };
}
export const SCENES = { 'q-hot-fan': make };
