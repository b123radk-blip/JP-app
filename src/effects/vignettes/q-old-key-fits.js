// 合う (w1284430) "At last I found the key that fits": a dark attic, one ray of sun, an oak box whose brass lock has a clover
// keyhole. A hand tries a key that is too large (it knocks, 0.9 s), one that goes in but will not turn (2.0), one too small that
// wobbles (3.1), stops, then takes the dull bent one at the end of the ring, holds its clover end beside the keyhole (4.9-5.7),
// slides it in (6.2), turns it (6.6); three bolts click, gold light runs round the seam, the lid lifts. Held to 9.3, then back.
import * as THREE from 'three';
import { acts, bump, wobble, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, beam, solid, rbox, fader, joined } from './scene-kit.js';
import { S, key, ringAndHook, post, chest, lock, planks, rafters } from './q-old-key-fits-parts.js';

const LOOP = 10, TOP = 0.17, YAW = 0.4, BX = 0.58, MOTES = 46;
const smooth = (k) => k * k * (3 - 2 * k);
const RING = [1.17, 0.72, 0.16], K = 1.45;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const top = planks(u, 1.22, 0.56); top.position.copy(L(0.82, TOP, -0.02)); top.rotation.x = 0.1; group.add(top);
  const beams = rafters(u); beams.position.copy(L(0.2, 0, -0.45)); group.add(beams);
  const pole = post(u, 0.68); pole.position.copy(L(RING[0], TOP - 0.02, RING[2] - 0.11)); group.add(pole);
  const ring = ringAndHook(u); ring.position.copy(L(...RING)); ring.scale.setScalar(1.1); group.add(ring);

  const box = chest(u); box.position.copy(L(BX, TOP, 0.04)); box.rotation.y = YAW; group.add(box);
  const lockG = lock(u), HY = 0.205; lockG.position.set(0, HY * u, 0.006 * u); lockG.scale.setScalar(K); box.add(lockG);
  const plug = lockG.userData.plug, lid = box.userData.lid;
  // three bolts beside the lock that slide home one after another
  const brass = new THREE.MeshStandardMaterial({ color: 0xe0b850, emissive: 0xe0b850, emissiveIntensity: 0.3, metalness: 0.5, roughness: 0.3 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x17100c, roughness: 0.8 });
  box.add(solid(u, iron, 'slots', ...[0.09, 0, -0.09].map((dy) => rbox(0.095, 0.032, 0.008, 0.004).translate(-0.25, HY + dy, 0.008))));
  const bolts = [0.09, 0, -0.09].map((dy, i) => {
    const b = solid(u, brass, `bolt-${i}`, rbox(0.052, 0.022, 0.02, 0.008)); b.position.set(-0.25 * u, (HY + dy) * u, 0); b.position.z = 0.016 * u; box.add(b); return b;
  });
  const seam = solid(u, new THREE.MeshBasicMaterial({ color: 0xffd25a }), 'seam-light', rbox(0.58, 1, 0.24, 0.004).translate(0, 0.5, -0.135)); seam.position.y = box.userData.H * u; box.add(seam);
  const gold = glow(u, { color: 0xffc040, w: 0.9, h: 0.34 }); gold.position.set(0, box.userData.H * u + 0.02 * u, 0.04 * u); box.add(gold);

  // the keyhole in the scene: the mouth of the keyway, the way out of it
  box.updateMatrix(); lockG.updateMatrix();
  const mouth = new THREE.Vector3(0, 0, 0.022 * u).applyMatrix4(lockG.matrix).applyMatrix4(box.matrix);
  const out = new THREE.Vector3(Math.sin(YAW), 0, Math.cos(YAW));
  const inQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YAW);
  const hangQ = (tilt) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, tilt, 'ZXY'));
  const off = (d, dy = 0) => mouth.clone().addScaledVector(out, d * u).add(new THREE.Vector3(0, dy * u, 0));

  const keys = {};
  const hang = (kind, color, dx, tilt) => {                 // the bow sits on the ring, the key dangles from it
    const k = key(u, kind, color), q = hangQ(tilt), gripAt = L(RING[0] + dx * 1.3, RING[1] - 0.076 - 0.01 * Math.abs(dx * 10), RING[2] + 0.014 + Math.abs(dx) * 0.02);
    k.quaternion.copy(q); k.position.copy(gripAt).sub(new THREE.Vector3(0, 0, k.userData.grip * K).applyQuaternion(q)); k.scale.setScalar(K); group.add(k);
    return { k, home: k.position.clone(), q };
  };
  keys.big = hang('big', 0x5e585c, -0.11, -0.3); keys.flat = hang('flat', 0xc09a48, -0.04, -0.1); keys.small = hang('small', 0xc4bcae, 0.04, 0.12); keys.clover = hang('clover', 0x6e6450, 0.118, 0.34);
  const spares = new THREE.Group(); spares.name = 'spare-keys';
  [['flat', 0x6e6660, -0.075, -0.22], ['small', 0xb08838, 0.0, 0.0], ['flat', 0x786c58, 0.078, 0.2]].forEach(([kind, c, dx, tilt]) => { const s = hang(kind, c, dx, tilt); s.k.position.z -= 0.035 * u; s.k.updateMatrix(); spares.add(s.k); });
  const one = spares.children[0].children[0].material; spares.traverse((o) => { if (o.isMesh) o.material = one; });
  group.add(joined(spares));

  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0x4a5648, cuff: 0xd8d0bc, arm: 0.6 }); group.add(hand.group);
  const warm = glow(u, { color: 0x8a5a2a, w: 1.4, h: 1.05 }); warm.position.copy(L(0.8, 0.5, -0.4)); warm.set(0.6, 0); group.add(warm);
  const sun = beam(u, { len: 1.15, r0: 0.04, r1: 0.26, color: 0xffd898 }); sun.position.copy(L(1.02, 1.14, -0.12)); sun.rotation.z = -2.12; group.add(sun);
  const motes = many([[G.sphere(0.0038 * u, 0, 0, 0), 0xffe8b8]], MOTES, 1); motes.name = 'motes'; motes.userData.flies = true; group.add(motes);
  const glint = glow(u, { color: 0xffe6a0, w: 0.42 }); glint.position.copy(off(0.02, -0.01)); group.add(glint);
  const fadeClover = fader(keys.clover.k);

  // each key's way: [second, tip, turned]. Between the first and last moment it is in the hand.
  const way = (name, list) => ({ name, from: list[0][0], to: list.at(-1)[0], list: list.map(([s, p, q, lift = 0]) => ({ s, p: p ?? keys[name].home, q: q ?? keys[name].q, lift })) });
  const present = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI - 0.3);
  const show = L(0.885, 0.36, 0.4);
  const WAYS = [
    way('big', [[0.35], [0.85, off(0.09), inQ, 0.08], [1.0, off(0.0), inQ], [1.1, off(0.05), inQ], [1.22, off(0.0), inQ], [1.34, off(0.06), inQ], [1.75]]),
    way('flat', [[1.95], [2.4, off(0.06), inQ, 0.08], [2.6, off(-0.04), inQ], [3.05, off(-0.04), inQ], [3.25, off(0.06), inQ], [3.6]]),
    way('small', [[3.65], [3.95, off(0.05), inQ, 0.08], [4.1, off(-0.03), inQ], [4.45, off(-0.03), inQ], [4.6, off(0.05), inQ], [4.85]]),
  ];
  const C = way('clover', [[5.05], [5.55, show, present, 0.07], [6.05, show, present], [6.45, off(0.07), inQ, 0.06], [6.75, off(-0.158), inQ]]);
  const roll = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3(), q = new THREE.Quaternion(), tmp = new THREE.Vector3();
  function along(w, v) {
    const K = w.list; let i = 0; while (i < K.length - 2 && v >= K[i + 1].s) i++;
    const a = K[i], b = K[i + 1], k = smooth(between(v, a.s, b.s));
    p.lerpVectors(a.p, b.p, k); p.y += b.lift * u * Math.sin(Math.PI * k); q.copy(a.q).slerp(b.q, k);
  }
  const gripOf = (name, pp, qq) => tmp.set(0, 0, keys[name].k.userData.grip * K).applyQuaternion(qq).add(pp).clone();
  const bowHome = (w) => gripOf(w.name, keys[w.name].home, keys[w.name].q);
  const rest = L(1.75, 0.42, 0.34), endBow = gripOf('clover', off(-0.158), inQ);
  const seq = [...WAYS, C];
  const turnOf = (f, pl) => { const y = f.clone().normalize(), z = pl.clone(); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
  const handQ = turnOf(new THREE.Vector3(-0.88, 0.2, -0.42), new THREE.Vector3(-0.2, -0.85, 0.45)), hq = new THREE.Quaternion(), at = new THREE.Vector3(), fw = new THREE.Vector3(), pl = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const turned = smooth(between(v, 6.8, 7.15)) * (1 - smooth(between(v, 9.4, 9.95))), angle = -0.6 * turned;

    // the keys: on the ring, or on their way
    for (const w of seq) {
      const K = keys[w.name];
      if (v <= w.from || (w !== C && v >= w.to)) { K.k.position.copy(K.home); K.k.quaternion.copy(K.q); continue; }
      if (w === C && v > 9.6) { K.k.position.copy(K.home); K.k.quaternion.copy(K.q); continue; }
      along(w, Math.min(v, w.to));
      if (w.name === 'flat') q.multiply(roll.setFromAxisAngle(Z, 0.2 * Math.sin(between(v, 2.65, 3.05) * Math.PI * 4)));
      if (w.name === 'small') { q.multiply(roll.setFromAxisAngle(Z, 0.55 * between(v, 4.1, 4.3) * wobble(v, 4.1, 0.5, 2.5))); p.y += 0.012 * u * wobble(v, 4.15, 0.4, 5); }
      if (w === C) q.multiply(roll.setFromAxisAngle(Z, angle));
      K.k.position.copy(p); K.k.quaternion.copy(q);
    }
    plug.rotation.z = angle;
    keys.clover.k.visible = v < 9.58 || v > 9.62;
    fadeClover(v > 9.6 ? between(v, 9.6, 9.95) : 1 - between(v, 9.3, 9.6));

    // the hand: with a key it holds the bow, between keys it goes from one bow to the next
    let open = 0.014;
    const holding = seq.find((w) => v > w.from && v < (w === C ? 7.25 : w.to));
    if (holding) {
      const K = keys[holding.name]; at.copy(gripOf(holding.name, K.k.position, K.k.quaternion));
    } else {
      const next = seq.find((w) => v <= w.from), prev = [...seq].reverse().find((w) => v >= (w === C ? 7.25 : w.to));
      const a = prev ? (prev === C ? endBow : bowHome(prev)) : rest, b = next ? bowHome(next) : rest;
      const s0 = prev ? (prev === C ? 7.25 : prev.to) : 0, s1 = next ? next.from : 8.0, k = smooth(between(v, s0, s1));
      at.lerpVectors(a, b, k); at.z += 0.05 * u * Math.sin(Math.PI * k);
      if (next === C) at.y += 0.05 * u * bump(v, 4.85, 0.2);       // it stops and thinks
      open = 0.014 + 0.035 * Math.sin(Math.PI * k);
    }
    hand.pose(hand.pinch(open * u));
    hq.setFromAxisAngle(out, angle * 0.55 * (holding === C || v > 7.25 ? 1 - between(v, 7.25, 7.7) : 0)).multiply(handQ);
    hand.place({ at, by: 'pinch', fingers: fw.set(0, 1, 0).applyQuaternion(hq), palm: pl.set(0, 0, 1).applyQuaternion(hq) });

    // the lock gives way: bolts, light in the seam, the lid lifts
    const shut = between(v, 9.3, 9.8);
    bolts.forEach((b, i) => { const k = smooth(between(v, 7.25 + i * 0.22, 7.35 + i * 0.22)) * (1 - shut); b.position.x = (-0.236 - 0.028 * k) * u; b.scale.setScalar(1 + 0.35 * bump(v, 7.27 + i * 0.22, 0.2)); });
    const lift = smooth(between(v, 7.85, 8.4)) * (1 - shut);
    lid.position.y = (box.userData.H + 0.05 * lift) * u; seam.scale.y = Math.max(1e-3, 0.05 * lift); seam.visible = lift > 0.01;
    gold.set(lift * 0.85, 0);
    glint.set(0.5 * bump(v, 6.7, 0.6) + 0.25 * between(v, 5.5, 5.8) * (1 - between(v, 6.0, 6.4)), 0);

    for (let i = 0; i < MOTES; i++) {
      const ph = (rand(i, 1) + (v / LOOP) * (1 + (i % 2))) % 1, along01 = rand(i, 2), wide = 0.05 + 0.17 * along01;
      const x = 1.0 - 0.55 * along01 + (rand(i, 3) - 0.5) * wide * 1.6 + 0.015 * Math.sin(2 * Math.PI * (ph * 2 + rand(i, 4)));
      const y = 1.1 - 0.86 * along01 + (rand(i, 5) - 0.5) * wide - ph * 0.08;
      const at3 = L(x, y, -0.1 + rand(i, 6) * 0.2); motes.set(i, at3.x, at3.y, at3.z, (0.4 + rand(i, 7) * 0.8) * Math.sin(Math.PI * ph));
    }
    motes.commit(); sun.material.visible = true;
  } };
}
export const SCENES = { 'q-old-key-fits': make };
