// 間に合う "to be in time" (w1215260): a summer night, a race. A spark runs steadily along a long fuse to three tubes on a
// barge while a couple in yukata runs up the steps of a grassy hill. 0.2-3.9 they climb (he drops a sandal at 1.3, hops back,
// snatches it); half way at 2.3 both. 3.9-4.6 turn and sit with a bump; 4.6 the spark reaches the tubes; 4.9 a golden
// chrysanthemum opens over the river, then red, blue, gold, mirrored in the water; held to 9.2; soft fade, reset at 9.65.
import * as THREE from 'three';
import { inOut, bump, wobble, rand, lerp, EASE, acts } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, steam, fader } from './scene-kit.js';
import { hill, bench, barge, farBank, river, fuse, burst, sandal, coolBox, fan, ground, TOP } from './q-fireworks-just-parts.js';

const LOOP = 10, S = 0.72, ARRIVE = 4.6, BOOM = 4.9;
const SHOTS = [[4.9, 0.52, 0.84, 0.43, 0xffb428, 0xfff2c0], [5.9, 0.34, 0.68, 0.23, 0xff3448, 0xffc0b0], [6.7, 0.74, 0.96, 0.23, 0x3c8cff, 0xc8f0ff], [7.6, 0.48, 0.84, 0.34, 0xffb428, 0xfff2c0]];

// recolour vertices of a toy's mesh: white trim -> another colour, and red flowers on a long skirt
function dress(t, { white, flowers }) {
  t.group.traverse((o) => {
    if (!o.isMesh || (o.name !== 'toy-limbs' && o.name !== 'toy-torso')) return;
    const c = o.geometry.attributes.color, a = c.array, w = new THREE.Color(white ?? 0xffffff);
    if (white != null) for (let i = 0; i < c.count; i++) if (a[3 * i] > 0.98 && a[3 * i + 1] > 0.98 && a[3 * i + 2] > 0.98) a.set([w.r, w.g, w.b], 3 * i);
    if (flowers && o.name === 'toy-limbs') {
      const off = c.count - 61 * 6 - 21 * 61, red = new THREE.Color(0xd8263c), gold = new THREE.Color(0xf0a030);
      const put = (i, j, col) => { if (i >= 0 && i <= 20) a.set([col.r, col.g, col.b], 3 * (off + i * 61 + ((j + 60) % 60))); };
      for (let n = 0; n < 14; n++) { const i = [5, 11, 17][n % 3] + (n % 2), j = Math.round(n * 60 / 14 * 3) % 60; put(i, j, gold); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(i + x, j + y, red); }
    }
    c.needsUpdate = true;
  });
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(hill(u), 0, 0, 0); put(farBank(u), 0, 0, 0);
  const water = put(river(u), 0, 0, 0), boat = put(barge(u), 0.38, 0.17, -0.2);
  const cord = fuse(u); put(cord.mesh, 0, 0, 0);
  const seat = put(bench(u), 1.1, TOP, 0.05); seat.rotation.y = -1.05;
  const bursts = SHOTS.map(([, x, y, r, c, tip], i) => put(burst(u, { color: c, tip, R: r, n: i ? 110 : 170, seed: i + 2 }), x, y, -0.34));
  const halo = put(glow(u, { color: 0xffb428, w: 1.0 }), 0.52, 0.84, -0.36);
  const shell = put(glow(u, { color: 0xffd890, w: 0.14 }), 0.38, 0.34, -0.14);        // the flash at the tubes, then the rising shell
  const spark = put(glow(u, { color: 0xffa030, w: 0.3, power: 2.2 }), 0, 0, 0), core = put(glow(u, { color: 0xfff6d0, w: 0.11, power: 1.2 }), 0, 0, 0);
  const bits = many([[G.sphere(0.006 * u), 0xffd060]], 26, 1); bits.userData.flies = true; group.add(bits);

  const she = toy(u, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'weddingDress', veil: false, top: 0xfbf6f0, trim: 0xd8263c, shoes: 0xf0c8a8 });
  const he = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'weddingDress', veil: false, top: 0x24407c, trim: 0xd8b878, glasses: true, mustache: false, shoes: 0xf0c8a8 });
  dress(she, { flowers: true }); dress(he, { white: 0x6f8cc8 });
  const couple = new THREE.Group(); couple.name = 'couple'; group.add(couple);
  const fanM = fan(u); she.group.add(fanM); const box = coolBox(u); he.group.add(box);
  for (const t of [she, he]) { t.group.scale.setScalar(S); couple.add(t.group); }
  const sandals = [0, 1, 2, 3].map(() => { const s = new THREE.Object3D(); s.scale.setScalar(S); return s; });
  const one = sandal(u), pairs = new THREE.InstancedMesh(one.geometry, one.material, 4); pairs.name = 'sandal'; pairs.frustumCulled = false; couple.add(pairs);
  const breath = [0, 1].map(() => { const s = steam(u, { w: 0.07, h: 0.12 }); group.add(s); return s; });
  const faceLight = put(glow(u, { color: 0xffb040, w: 0.5 }), 1.04, 0.66, -0.12);
  const fade = fader(couple);

  // where a runner is along x, and how much he is moving
  const path = (v, keys) => {
    if (v <= keys[0][0]) return { x: keys[0][1], go: 0, dir: 1, run: 0 };
    let run = 0;
    for (let i = 1; i < keys.length; i++) {
      const [a, xa] = keys[i - 1], [b, xb] = keys[i], d = Math.abs(xb - xa);
      if (v < b) { const k = (v - a) / (b - a); return { x: lerp(xa, xb, k), go: d ? Math.min(1, k * 6, (1 - k) * 6 + 0.35) : 0, run: run + d * k }; }
      run += d;
    }
    return { x: keys.at(-1)[1], go: 0, run };
  };
  const SHE = [[0.15, 0.5], [1.5, 0.74], [2.3, 0.84], [3.0, 0.96], [3.9, 1.18]], HE = [[0.15, 0.26], [1.3, 0.54], [1.6, 0.66], [2.0, 0.49], [2.4, 0.49], [3.1, 0.76], [3.9, 0.99]];

  const feet = (t, x, y, z, yaw, phase, go, sit, i, lost) => {
    for (const s of [1, -1]) {
      const f = 2 * Math.PI * (phase + (s > 0 ? 0 : 0.5));
      let px = s * 0.049 * lerp(1.08, 1.15, sit), py = go * 0.085 * 0.55 * Math.max(0, Math.cos(f)), pz = go * 0.085 * Math.sin(f);
      pz = lerp(pz, 0.144, sit);
      const m = sandals[i * 2 + (s > 0 ? 0 : 1)];
      m.position.set((x + S * (px * Math.cos(yaw) + pz * Math.sin(yaw))) * u, (y + S * py - 0.006) * u, (z + S * (-px * Math.sin(yaw) + pz * Math.cos(yaw))) * u).add(L(0, 0, 0));
      m.rotation.set(0, yaw, 0);
    }
  };

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v, w = v >= 9.65 ? 0 : v;
    const sitK = EASE.smooth(between(w, 4.15, 4.6)), turn = EASE.smooth(between(w, 3.85, 4.3)), boom = between(w, BOOM, BOOM + 0.25), thud = wobble(w, 4.6, 0.6, 3) * 0.012;
    water.userData.set(v / LOOP);
    // spark along the fuse: steady
    const k = Math.min(1, w / ARRIVE), lit = w < ARRIVE ? 1 : 1 - between(w, ARRIVE, ARRIVE + 0.2);
    cord.set(k);
    const p = cord.curve.getPointAt(k), at = L(p.x, p.y + 0.004, p.z);
    spark.position.copy(at); core.position.copy(at).z += 0.01 * u;
    spark.set(lit * (0.9 + 0.1 * Math.sin(v * 2 * Math.PI * 3))); core.set(lit);
    for (let i = 0; i < 26; i++) {
      const c = (v * 2.6 + rand(i, 1)) % 1, a = rand(i, 2) * 6.283, r = c * (0.04 + 0.06 * rand(i, 3));
      bits.set(i, at.x + Math.cos(a) * r * u, at.y + (Math.sin(a) * r - 0.05 * c * c) * u, at.z + 0.012 * u, lit * (1 - c), 0);
    }
    bits.commit();
    const up = between(w, ARRIVE + 0.02, BOOM); shell.position.copy(L(lerp(0.38, 0.5, up), lerp(0.36, 0.84, EASE.out(up)), -0.22)); shell.scale.set(up > 0 ? 0.35 : 1.5, up > 0 ? 1 : 1.5, 1); shell.set(up > 0 ? (up < 1 ? 1 : 0) : bump(w, ARRIVE - 0.12, 0.28));
    if (up <= 0) shell.position.copy(L(0.38, 0.34, -0.14));
    const off = 1 - between(w, 9.1, 9.6), U = water.userData.U;
    let lightK = 0; const lc = new THREE.Color(0, 0, 0);
    SHOTS.forEach(([t0, x, , , c], i) => {
      const age = w - t0, hold = i === 3 ? 1 : 1 - 0.75 * between(age, 1.7, 3.2), f = age > 0 ? Math.min(1, age * 6) * hold * off : 0;
      bursts[i].userData.set(Math.min(age, 1.5 + 0.25 * Math.max(0, age - 1.5)), f);
      U.at.value[i].set(x + L(0, 0, 0).x / u, f, 0, 0); U.col.value[i].set(c);
      if (f > lightK) { lightK = f; lc.set(c); }
    });
    faceLight.material.uniforms.c.value.copy(lc); faceLight.set(lightK * 0.13); halo.material.uniforms.c.value.copy(lc); halo.set(lightK * 0.14);
    fade(1 - inOut(v, 9.2, 0.45, 9.65, 0.35));

    // ---- the couple ----
    [[she, SHE, 1.13, 0.17, 0], [he, HE, 0.98, -0.06, 1]].forEach(([t, keys, sx, sz, i]) => {
      const q = path(w, keys), back = i === 1 && w > 1.6 && w < 2.0, climbing = q.x > 0.42 && q.x < 0.86;
      let x = w < 3.9 ? q.x : lerp(keys.at(-1)[1], sx, turn);
      const z = lerp(i ? 0.02 : 0.1, sz, turn), yaw = lerp(1.35, -1.05, turn), phase = q.run / 0.17 + i * 0.3;
      const hopK = back ? Math.abs(Math.sin((w - 1.6) * Math.PI / 0.2)) * 0.035 : 0;
      const go = back ? 0 : q.go, y = ground(x) + (climbing && go ? Math.abs(Math.sin(phase * 2 * Math.PI)) * 0.012 : 0);
      t.reset(); t.idle(time, LOOP);
      t.group.position.copy(L(x, y, z)); t.group.rotation.y = back ? 1.35 : yaw;
      t.legs(phase, go * (1 - sitK)); t.sit(sitK); if (hopK) t.hop(hopK * u);
      const after = between(w, 4.95, 5.4), pant = (1 - between(w, 6.5, 8)) * after;
      const grab = i ? inOut(w, 1.95, 0.22, 2.3, 0.2) : 0;
      t.lean(go * 0.22 + grab * 0.8 - 0.1 * after + Math.sin(w * 9) * 0.02 * pant + thud * (i ? 1 : -1) * 4, 0);
      if (w < 3.9) { t.face(i && w > 1.3 && w < 2.4 ? 'worried' : 'neutral', i ? 0.45 : 1); if (!i) t.face('smile', 0.4); }
      else t.face(after > 0 ? 'happy' : 'smile', after > 0 ? after * 0.85 : 1);
      t.blink(bump(w, i ? 3.3 : 2.7, 0.18) + bump(w, i ? 7.9 : 7.2, 0.2));
      t.look((i ? 0.12 : -0.05) * after - 0.1 * inOut(w, 6.6, 0.5, 7.8, 0.5) * (i ? -3 : 3), 0.28 * after + 0.02 * pant * Math.sin(w * 9) - grab * 0.35);
      feet(t, x, y + hopK, z, t.group.rotation.y, phase, go * (1 - sitK), sitK, i, false);
      if (i === 0) {                                            // her fan
        const flap = Math.sin(w * 2 * Math.PI * (w < 4 ? 2.2 : 1.4));
        t.arm('L', [0.17 * u, lerp(0.4, 0.34, sitK) * u, 0.14 * u], 1);
        fanM.position.copy(t.handPos('L')); fanM.position.z += 0.035 * u; fanM.position.x += 0.01 * u; fanM.rotation.set(0, lerp(-0.9, 0.7, turn), -0.25 + flap * (0.12 + 0.2 * pant));
      } else {
        // left hand: snatches the sandal and keeps it
        const worn = sandals[2].position.clone();
        const lost = w > 1.3, held = between(w, 2.08, 2.25), sm = sandals[2];
        const gx = 0.34, gy = 0.045, gz = 0.27;
        if (lost) {
          const target = L(gx, gy + 0.03, gz).sub(t.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -t.group.rotation.y).divideScalar(S);
          const carry = EASE.smooth(between(w, 2.3, 2.75)), at = between(w, 1.95, 2.17);
          target.lerp(new THREE.Vector3(0.2 * u, (lerp(0.4, 0.3, sitK) + 0.02 * Math.sin(phase * 6.283) * go) * u, 0.1 * u), carry);
          if (at > 0) t.arm('L', target, at * (1 - 0.6 * sitK));
          const floor = L(gx, gy, gz), hand = t.handPos('L').multiplyScalar(S).applyAxisAngle(new THREE.Vector3(0, 1, 0), t.group.rotation.y).add(t.group.position);
          hand.z += 0.03 * u;
          sm.scale.setScalar(S * (1.3 - 0.2 * held)); sm.position.copy(floor).lerp(hand, held); sm.rotation.set(-1.2 * held, lerp(1.9, 0.3, held), 0);
          const fall = between(w, 1.3, 1.55);
          if (fall < 1) { sm.position.lerpVectors(worn, floor, fall); sm.position.y += Math.sin(fall * Math.PI) * 0.03 * u; sm.rotation.set(0, lerp(t.group.rotation.y, 1.9, fall), 0); }
        }
        if (!lost) sm.scale.setScalar(S);
        const down = EASE.smooth(between(w, 4.3, 4.9));
        t.arm('R', [-0.19 * u, lerp(0.36, 0.3, sitK) * u, 0.07 * u], 1 - down);
        box.position.copy(t.handPos('R')); box.position.z += 0.02 * u;
        box.position.lerp(new THREE.Vector3(-0.23 * u, 0.135 * u, 0.1 * u), down);
      }
      const b = breath[i], mouth = new THREE.Vector3(0, 0.6, 0.15).multiplyScalar(S).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      b.position.copy(t.group.position).add(mouth.multiplyScalar(u)); b.position.x -= 0.03 * u; b.position.z += 0.04 * u;
      b.set(pant * 0.9, (v * 0.9 + i * 0.4) % 1);
    });
    sandals.forEach((s, i) => { s.updateMatrix(); pairs.setMatrixAt(i, s.matrix); }); pairs.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-fireworks-just': make };
