// 小鳥 small bird (w1348530): a bright winter wood. A big hand in a knitted sleeve comes in from the right (0-1.4), palm
// up with sunflower seeds, and waits. A tiny tit on a snowy birch twig tilts its head, hops nearer, away, nearer
// (1.4-3.2), flutters down to the finger tips (3.3-4.1), fluffs up, looks at us, takes a seed and cracks it, breathing
// little clouds (held 4.1-8.0). Back to the twig with the seed (8.1-8.9), snow dusts down, the hand draws back. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { tit, seed, branch, wood, disc, knit } from './q-bird-on-hand-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(wood(u), 0, 0, 0); add(branch(u), 0, 0, 0);
  [[0.6, 0.6, 0.34, 0xfff3cc, 0.55, 0.0], [0.42, 0.42, 0.07, 0xfff8e4, 0.6, 0.6], [1.12, 0.66, 0.1, 0xfff4d4, 0.5, 0.5], [1.3, 0.42, 0.07, 0xfff8e4, 0.55, 0.6], [0.93, 0.98, 0.05, 0xffffff, 0.6, 0.6], [0.38, 0.93, 0.04, 0xfff4d4, 0.55, 0.5]]
    .forEach(([x, y, r, c, o, e]) => add(disc(u, c, r, o, e), x, y, -0.5));
  const h = realHand(u, { side: 'R', size: 0.56, skin: 'light', sleeve: 0x1f5a3a, cuff: 0x2c7049, arm: 0.75 }); group.add(h.group);
  h.group.traverse((o) => { if (o.name === 'sleeve-R') { const cuff = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); if (cuff.radius < 0.4) knit(o, 30, 16); else { knit(o, 22, 9); o.scale.set(1.12, 1, 1.12); } } });
  const home = { at: L(0.62, 0.27, 0.05), by: 'palm', fingers: [-1, 0.04, 0.16], palm: [0.04, 0.8, 0.6], elbow: L(1.7, 0.17, -0.03) };
  h.pose('relaxed', 'open', 0.62); h.place(home);
  const base = h.group.position.clone(), pt = (n) => h.point(n).sub(base);
  const tipF = pt('ring'), nextF = pt('middle'), palm = pt('palm');
  // seeds: offsets from the hand; the first is the one it takes
  const up = new THREE.Vector3(...home.palm).normalize();
  const seeds = [
    nextF.clone().lerp(palm, 0.28), palm.clone().add(new THREE.Vector3(0.02 * u, 0, 0)), palm.clone().add(new THREE.Vector3(0.065 * u, 0.012 * u, -0.015 * u)),
    palm.clone().add(new THREE.Vector3(0.03 * u, -0.02 * u, 0.03 * u)), palm.clone().add(new THREE.Vector3(-0.035 * u, 0.008 * u, -0.012 * u)), palm.clone().add(new THREE.Vector3(0.085 * u, -0.012 * u, 0.018 * u)),
  ].map((p, i) => { const s = seed(u); group.add(s); s.rotation.set(0.6, i * 2.3, 0); s.scale.setScalar(1.5); return { mesh: s, at: p.addScaledVector(up, (i ? 0.04 : 0.016) * u) }; });

  const bird = tit(u); group.add(bird.group);
  const carried = seed(u); carried.name = 'seed-in-beak'; carried.rotation.set(0.6, 0, 0); group.add(carried);
  const breath = [0, 1].map(() => { const d = disc(u, 0xffffff, 0.055, 0, 0.15); group.add(d); return d; });
  const husks = many([[G.sphere(0.006 * u, 0, 0, 0, 1.4, 0.5, 1), 0x2a2420]], 4, 0.3); husks.userData.flies = true; group.add(husks);
  const dust = many([[G.sphere(0.008 * u), 0xffffff]], 46, 0.9); dust.userData.flies = true; group.add(dust);

  const perch = (x, y, z) => L(x, y + 0.024, z), far = perch(0.77, 0.795, 0.005), near = perch(0.6, 0.797, 0.018);
  const folded = [-1, 1].map((s) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(s * 0.05, -0.34, -0.94).normalize().multiplyScalar(s), new THREE.Vector3(s, 0.12, 0).normalize(), new THREE.Vector3().crossVectors(new THREE.Vector3(s * 0.05, -0.34, -0.94).normalize().multiplyScalar(s), new THREE.Vector3(s, 0.12, 0).normalize()).normalize())));
  const flat = new THREE.Quaternion(), flap = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), tmp = new THREE.Vector3();
  const mouth = () => tmp.set(0, -0.008 * u, 0.064 * u).applyQuaternion(bird.head.quaternion).add(bird.head.position).applyQuaternion(bird.body.quaternion).add(bird.body.position).applyQuaternion(bird.group.quaternion).add(bird.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { come: [0.1, 1.8], away: [8.7, 1.3], go: [3.3, 0.8, 'smooth'], back: [8.1, 0.8, 'smooth'], h1: [1.9, 0.25], h2: [2.45, 0.25], h3: [2.9, 0.25], in: [4.75, 0.3] });
    // the hand: in, then quite still
    const out = 1 - T.come + T.away;
    const shift = new THREE.Vector3(0.55 * u * out, -0.04 * u * out, 0);
    h.place(home); h.group.position.add(shift);
    const handAt = base.clone().add(shift);
    // --- where the bird is
    const hop = (T.h1 - 0.7 * T.h2 + 0.7 * T.h3) * (1 - between(v, 4.2, 5));
    const onTwig = far.clone().lerp(near, hop); onTwig.y += 0.04 * u * (bump(v, 1.9, 0.25) + bump(v, 2.45, 0.25) + bump(v, 2.9, 0.25));
    const tip = handAt.clone().add(tipF); tip.y += 0.012 * u;
    const inner = tip.clone().lerp(handAt.clone().add(nextF).lerp(handAt.clone().add(palm), 0.12), 0.16 * T.in); inner.y += 0.03 * u * bump(v, 4.75, 0.3);
    const f = T.go - T.back, flying = Math.max(bump(v, 3.3, 0.8), bump(v, 8.1, 0.8)), air = Math.min(1, flying * 2.6);
    const pos = onTwig.lerp(inner, f); pos.y += 0.09 * u * Math.sin(Math.PI * Math.min(1, f)) * (flying > 0 ? 1 : 0); pos.z += 0.07 * u * flying;
    bird.group.position.copy(pos);
    const sit = between(v, 4.1, 4.4) * (1 - between(v, 8.0, 8.1));
    const puff = EASE.smooth(between(v, 4.15, 4.7)) * (1 - EASE.smooth(between(v, 7.8, 8.1)));
    bird.group.rotation.y = lerp(-0.35, 0.45, T.go - T.back) - 1.0 * inOut(v, 3.25, 0.2, 3.9, 0.25) + 1.3 * inOut(v, 8.05, 0.2, 8.7, 0.25);
    bird.group.scale.setScalar(1.3);
    bird.body.scale.set(1 + 0.13 * puff, 1 + 0.06 * puff + 0.012 * Math.sin(t * Math.PI * 2 * 1.2), 1 + 0.08 * puff);
    bird.body.rotation.x = 0.42 * air + 0.2 * bump(v, 4.1, 0.4) + 0.34 * bump(v, 5.2, 0.75);
    const beat = Math.sin(v * Math.PI * 2 * 5.5);
    bird.wings.forEach((w, i) => {
      const s = i ? 1 : -1;
      flat.setFromAxisAngle(Z, s * (0.15 + 0.85 * beat));
      w.quaternion.copy(folded[i]).slerp(flat, air); w.scale.setScalar(1 + 0.25 * air);
    });
    // --- its head: tilting, looking up at us, down for the seed, cracking it
    const peck = bump(v, 5.2, 0.75), crack = inOut(v, 6.0, 0.1, 6.9, 0.1);
    const tilt = 0.45 * inOut(v, 0.5, 0.25, 1.3, 0.25) - 0.45 * inOut(v, 1.45, 0.25, 1.85, 0.2) + 0.35 * inOut(v, 3.0, 0.2, 3.3, 0.2) - 0.4 * inOut(v, 7.1, 0.3, 7.8, 0.25);
    bird.head.rotation.set(0.95 * peck - 0.22 * inOut(v, 4.4, 0.3, 4.9, 0.25) - 0.18 * inOut(v, 6.9, 0.3, 7.9, 0.2) + 0.08 * crack * Math.sin(v * 25), 0.75 * peck - 0.3 * inOut(v, 2.2, 0.2, 2.7, 0.2) - 0.2 * inOut(v, 4.3, 0.3, 5.0, 0.2), tilt);
    bird.jaw.rotation.x = 0.35 * inOut(v, 5.4, 0.12, 5.62, 0.1) + 0.2 * crack * (0.5 - 0.5 * Math.cos((v - 6.0) * Math.PI * 2 * 2.5));
    // --- the seeds lie on the hand; one goes up in the beak
    seeds.forEach((s, i) => { s.mesh.position.copy(handAt).add(s.at); s.mesh.scale.setScalar(1.5); });
    // the one on the finger is taken; the same seed goes along in the beak, and another is there for next time
    const one = seeds[0].mesh, held = EASE.smooth(between(v, 5.55, 5.8)), taken = v >= 5.55 && v < 9.6;
    one.visible = !taken; if (v >= 9.6) one.scale.setScalar(1.5 * Math.max(0.01, between(v, 9.6, 9.95)));
    carried.visible = v >= 5.55 && v < 9.5;
    carried.position.copy(one.position).lerp(mouth(), held); carried.scale.setScalar(1.5 * (1 - 0.3 * between(v, 6.4, 6.9)) * Math.max(0.01, 1 - between(v, 9.2, 9.5)));
    for (let i = 0; i < 4; i++) { const k = between(v, 6.1 + i * 0.2, 6.9 + i * 0.2), m = mouth(); husks.set(i, m.x + (i - 1.5) * 0.04 * u * k, m.y - 0.19 * u * k * k, m.z + 0.02 * u, k > 0 && k < 1 ? 1 - k * 0.4 : 0, i * 2 + k * 8); }
    husks.commit();
    // --- little clouds of breath
    breath.forEach((b, i) => {
      const k = between(v, [4.6, 7.0][i], [5.3, 7.9][i]), m = mouth();
      b.position.set(m.x + (-0.03 - 0.09 * k) * u, m.y + (0.005 + 0.03 * k) * u, m.z + 0.04 * u); b.scale.setScalar(0.45 + 1.1 * k); b.set(sit * 0.95 * Math.sin(Math.PI * k));
    });
    // --- snow shaken from the twig as it lands (and a few flakes all the time)
    for (let i = 0; i < 46; i++) {
      if (i < 30) { const k = between(v, 8.85 + rand(i, 1) * 0.25, 9.6 + rand(i, 2) * 0.35), p = L(0.5 + rand(i, 3) * 0.5, 0.79 - 0.42 * k * k - 0.03 * rand(i, 4), 0.03 + 0.08 * rand(i, 5)); dust.set(i, p.x + 0.04 * u * k * (rand(i, 6) - 0.5), p.y, p.z, k > 0 && k < 1 ? (0.5 + rand(i, 7)) * (1 - k * 0.6) : 0); }
      else { const k = (t / LOOP * 1 + rand(i, 1)) % 1, p = L(0.3 + rand(i, 2) * 1.1 + 0.03 * Math.sin(k * 12 + i), 1.15 * (1 - k), -0.3 + 0.3 * rand(i, 3)); dust.set(i, p.x, p.y, p.z, 0.6 * Math.sin(Math.PI * k)); }
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-bird-on-hand': make };
