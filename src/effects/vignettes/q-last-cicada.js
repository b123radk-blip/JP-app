// 死ぬ to die (w1310730): late summer gold on an old mossy trunk, a cicada sings (body trembling, wings shimmering, the air
// shivering) 0-2.2, weakens to silence by 3.0, tries once more softly 3.5-4.6. It lets go 5.0 and falls turning like a leaf
// to the earth between the roots, lands on its back 6.7, legs folded, wings spread. The light cools to blue (6.2-7.8), a
// yellow leaf settles half over it (6.6-8.3), one small light rises from the grass (7.5-9.4). Still until 9.2; soft fade, again.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import { trunk, ground, roots, grass, leaf, cicada, shimmer, groundY } from './q-last-cicada-parts.js';

const LOOP = 10, smooth = (k) => k * k * (3 - 2 * k);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  const scenery = [trunk(u), ground(u), roots(u), grass(u)]; set.add(...scenery);
  const bug = cicada(u); bug.group.scale.setScalar(1.12); set.add(bug.group);
  const air = shimmer(u); set.add(air.mesh);
  const fall = leaf(u); fall.scale.setScalar(1.22); set.add(fall);
  const sun = glow(u, { color: 0xffb648, w: 1.5, h: 1.6 }); sun.position.copy(L(1.05, 0.68, -0.36)); group.add(sun);
  const moon = glow(u, { color: 0x5a8ae8, w: 1.5, h: 1.3 }); moon.position.copy(L(0.95, 0.4, -0.36)); group.add(moon);
  const spark = glow(u, { color: 0xc8ff6a, w: 0.2, h: 0.2 }), core = new THREE.Mesh(new THREE.SphereGeometry(0.012 * u, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf4ffc8, transparent: true }));
  core.name = 'firefly'; core.userData.flies = spark.userData.flies = true; group.add(spark, core);
  const under = shadow(u, { w: 0.55 * u, d: 0.24 * u }); set.add(under);
  const fadeBug = fader(bug.group), fadeLeaf = fader(fall);
  const tinted = []; for (const o of scenery) tinted.push(o.material);
  bug.group.traverse((o) => { if (o.material && !tinted.includes(o.material)) tinted.push(o.material); });
  tinted.push(fall.material);
  const base = tinted.map((m) => m.color.clone()), warm = new THREE.Color(1.8, 1.35, 0.85), cool = new THREE.Color(0.72, 0.98, 1.65), tone = new THREE.Color();

  // where it sits on the bark and how it lies on the earth (back down, head to the left, belly leaning to us)
  const onBark = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.05, 0.28, -0.22));
  const a = 0.78, hx = new THREE.Vector3(-1, 0, 0.12).normalize(), belly = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
  const back = belly.clone().negate(), side = new THREE.Vector3().crossVectors(hx, back).normalize();
  back.crossVectors(side, hx);
  const lying = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, hx, back));
  const P0 = new THREE.Vector3(0.565, 0.72, 0.135), P1 = new THREE.Vector3(0.94, groundY(0.1) + 0.145, 0.1);
  const spin = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const again = v >= 9.6, w = v * Math.PI * 2;
    const song = between(v, 0, 0.4) * (1 - smooth(between(v, 2.0, 3.0))) + 0.5 * inOut(v, 3.5, 0.35, 4.1, 0.55);
    const e = again ? 0 : between(v, 5.0, 6.7), fl = smooth(e);
    const seen = again ? between(v, 9.6, 9.98) : 1 - between(v, 9.2, 9.6);
    const dusk = smooth(between(v, 6.0, 7.8)) * (1 - smooth(between(v, 9.3, 10)));

    // the cicada
    const c = bug.group, buzz = song * Math.sin(w * 11);
    c.position.lerpVectors(P0, P1, 0); c.position.x = lerp(P0.x, P1.x, fl) + 0.1 * Math.sin(e * Math.PI * 3) * (1 - e);
    c.position.y = lerp(P0.y, P1.y, e * e * (1.6 - 0.6 * e)) + 0.035 * Math.sin(Math.min(1, e * 6) * Math.PI) * (e < 0.17 ? 1 : 0);
    c.position.z = lerp(P0.z, P1.z, fl) + 0.12 * Math.sin(Math.PI * e);
    c.position.multiplyScalar(u); c.position.x += 0.0022 * u * buzz;
    spin.setFromAxisAngle(Y, Math.PI * 2 * smooth(fl));
    c.quaternion.slerpQuaternions(onBark, lying, smooth(fl)).premultiply(spin);
    bug.abdomen.rotation.x = 0.05 * buzz + 0.02 * song; bug.abdomen.scale.set(1 + 0.05 * song * Math.sin(w * 9), 1, 1 + 0.07 * song * Math.sin(w * 9));
    const flut = 0.16 * Math.sin(Math.PI * e) * Math.sin(w * 2.3);
    const open = again ? 0 : smooth(between(v, 5.3, 6.75));
    for (const q of bug.wings) {
      const s = q.s;
      q.g.position.set(s * lerp(0.028, 0.045, open) * u, 0.06 * u, lerp(0.056, 0.02, open) * u);
      q.g.rotation.set(0, s * (lerp(0.5, 0.0, open) + 0.12 * song * Math.sin(w * 8.5)), s * (lerp(0.04, 0.95, open) + 0.035 * buzz + flut));
    }
    bug.legs(again ? 0 : smooth(between(v, 5.4, 7.0)), 0.004 * buzz);
    fadeBug(seen);

    air.mesh.position.set(0.57 * u, 0.66 * u, 0.1 * u);
    air.U.uK.value = song * (0.85 + 0.15 * Math.sin(w * 2)); air.U.uP.value = v * 9;

    // the leaf comes to rest over its wings
    const f = between(v, 6.6, 8.3), g = 1 - f;
    fall.position.set((1.035 + 0.17 * g + 0.09 * Math.sin(f * Math.PI * 3) * g) * u, (groundY(0.1) + 0.15 + 0.95 * Math.pow(g, 1.3)) * u, 0.19 * u);
    fall.rotation.set(-0.75 - 0.6 * Math.sin(f * 8) * g, 0.5 * Math.sin(f * 6) * g, -1.15 + 2.2 * g + 0.6 * Math.sin(f * 9) * g);
    fadeLeaf(again ? 0 : between(v, 6.6, 6.95) * (1 - between(v, 9.2, 9.6)));

    // one small light rises out of the grass and leaves
    const r = between(v, 7.4, 9.5), glint = Math.min(1, r * 6) * (1 - between(v, 9.1, 9.5));
    spark.position.copy(L(1.22 - 0.16 * r + 0.06 * Math.sin(r * 9), 0.14 + 1.05 * smooth(r) * (0.6 + 0.4 * r), 0.06)); core.position.copy(spark.position);
    spark.set(glint * (0.8 + 0.2 * Math.sin(v * 5)), 0); core.material.opacity = glint; core.visible = glint > 0.01;

    sun.set(0.8 * (1 - dusk) + 0.08 * song, 0); moon.set(0.8 * dusk, 0);
    tone.copy(warm).lerp(cool, dusk);
    tinted.forEach((m, i) => m.color.copy(base[i]).multiply(tone).multiplyScalar(i < scenery.length ? 1 : 1 + 2.0 * dusk));
    under.position.set(c.position.x, (groundY(0.08) + 0.014) * u, 0.08 * u); under.set(0.8 * smooth(between(v, 5.8, 6.7)) * (again ? 0 : seen), 0);
  } };
}
export const SCENES = { 'q-last-cicada': make };
