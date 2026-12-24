// 始める to start (w1307550): a dark concert hall. 0-1.8 s everything is completely still (only dust floats). 1.8-3.0 the
// conductor looks from one side to the other; 3.0-4.3 she lifts the white baton and all four lift their instruments with her;
// 4.55-4.8 the baton comes down: in that instant bows move, the drum trembles, light runs out along the stage and gold ribbons
// of sound flow. 4.8-8.4 all playing (the key picture). 8.4-9.0 she closes the beat, 9.0-10 everything sinks back to stillness.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G, merge } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, shadow, beam } from './scene-kit.js';
import { fiddle, bow, flute, kettle, mallet, baton, tails, stageFloor, floorY, podium, ribbon } from './q-baton-up-parts.js';

const LOOP = 10, HIT = 4.75;
const V = (a) => new THREE.Vector3(...a);
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), s = u * 0.75, sc = u * 0.88;
  const CX = 0.86, CZ = -0.2, TOP = 0.156;
  const floor = stageFloor(u, [CX, CZ]); floor.group.position.copy(L(0, 0, 0)); group.add(floor.group);
  const pod = podium(u); pod.position.copy(L(CX, floorY(CZ) + 0.05, CZ)); group.add(pod);
  const seat = (p, x, z, yaw, y = 0) => { p.group.position.copy(L(x, floorY(z) + y, z)); p.group.rotation.y = yaw; group.add(p.group); return p; };
  const hand = (p, side, v, size = s) => p.arm(side, [v.x * size, v.y * size, v.z * size], 1);
  const cond = seat(toy(sc, { age: 'adult', hair: 'bun', hairColor: 'grey', outfit: 'suit', top: 0x24242e, bottom: 0x24242e, shoes: 0x101014, tie: 0xffffff }), CX, CZ, 0, 0.206);
  const coat = tails(sc); cond.group.add(coat);
  const stick = baton(u); group.add(stick);
  const vio = seat(toy(s, { age: 'adult', hair: 'ponytail', hairColor: 'black', outfit: 'sweater', top: 0x2f7a78, bottom: 0x23232c }), 0.34, 0.02, 0.35, 0.0);
  const cel = seat(toy(s, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x7a3550, bottom: 0x23232c, glasses: true }), 0.6, 0.19, 0.22);
  const flu = seat(toy(s, { age: 'adult', hair: 'bob', hairColor: 'auburn', outfit: 'sweater', top: 0x3c5c9c, bottom: 0x23232c, skin: 'tan' }), 1.08, 0.17, -0.42);
  const tim = seat(toy(s, { age: 'adult', hair: 'curly', hairColor: 'black', outfit: 'sweater', top: 0x8a6a2c, bottom: 0x23232c, skin: 'brown', mustache: true }), 1.29, -0.1, -0.4);
  const violin = fiddle(s, 0.205, 0.14, 0.03, 'violin'), vbow = bow(s, 0.27), cello = fiddle(s, 0.36, 0.23, 0.055, 'cello'), cbow = bow(s, 0.3), pipe = flute(s);
  vio.group.add(violin, vbow); cel.group.add(cello, cbow); flu.group.add(pipe);
  const seatGeo = merge([G.cyl(0.1, 0.11, 0.035, 0, 0.182, -0.01), G.cyl(0.02, 0.06, 0.17, 0, 0.085, -0.04)]);
  const chair = new THREE.Mesh(seatGeo, new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 })); chair.name = 'stool'; chair.scale.setScalar(s); cel.group.add(chair);
  const drum = kettle(s, 0.4, 0.15); drum.position.set(0, 0, 0.27 * s); tim.group.add(drum);
  const sticks = [mallet(s), mallet(s)]; tim.group.add(...sticks);
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(s, s * 0.04, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffdc8a, transparent: true, opacity: 0, depthWrite: false })); ringMesh.name = 'drum-ring'; ringMesh.rotation.x = -Math.PI / 2 + 0.6; ringMesh.userData.flies = true; tim.group.add(ringMesh);

  // light and air
  const lamp = beam(u, { len: 1.25, r0: 0.04, r1: 0.42, color: 0xffd596 }); lamp.position.copy(L(CX, 1.3, -0.3)); lamp.rotation.z = -Math.PI / 2; group.add(lamp);
  const pool = glow(u, { color: 0xffb35c, w: 1.5, h: 1.1 }); pool.position.copy(L(CX, 0.45, -0.42)); group.add(pool);
  const dust = many([[new THREE.SphereGeometry(0.0045 * u, 6, 4), 0xffe6bc]], 36, 0.9); dust.userData.flies = true; group.add(dust);
  const bands = [
    ribbon(u, [0.4, 0.44, 0.08], [0.02, 0.6, 0.0], [0.34, 1.05, -0.05], 0), ribbon(u, [0.6, 0.2, 0.28], [0.34, 0.85, -0.25], [0.55, 1.12, -0.2], 2),
    ribbon(u, [0.98, 0.48, 0.24], [1.18, 0.82, -0.1], [1.13, 1.12, -0.1], 4), ribbon(u, [1.3, 0.34, 0.06], [1.5, 0.62, 0.0], [1.34, 0.94, -0.1], 5)];
  for (const b of bands) { b.position.copy(L(0, 0, 0)); group.add(b); }
  const mats = []; for (const p of [cond, vio, cel, flu, tim]) p.group.traverse((o) => { if (o.material?.emissive) mats.push([o.material, o.material.emissiveIntensity]); });

  const basis = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  const aim = (obj, at, dir, face = [0, 0, 1]) => {                // +x of obj along dir, its +z toward face
    X.fromArray(dir).normalize(); Z.fromArray(face).addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X);
    obj.quaternion.setFromRotationMatrix(basis.makeBasis(X, Y, Z)); obj.position.set(at[0] * s, at[1] * s, at[2] * s);
  };
  const along = (at, dir, d) => V(dir).normalize().multiplyScalar(d).add(V(at));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const lift = inOut(v, 3.0, 1.2, 8.9, 0.95);                       // instruments up, with her
    const down = EASE.in(between(v, HIT - 0.22, HIT)) * (1 - EASE.smooth(between(v, 8.95, 9.8)));
    const play = EASE.out(between(v, HIT, HIT + 0.25)) * (1 - EASE.smooth(between(v, 8.45, 9.0)));
    const tp = v - HIT, ph = v / LOOP, beat = Math.sin(Math.PI * 2 * 1.25 * tp);
    const flash = EASE.out(between(v, HIT, HIT + 0.15));
    const warm = 0.55 + 0.6 * flash * (1 - EASE.smooth(between(v, 8.5, 9.6)));
    for (const [m, k] of mats) m.emissiveIntensity = k * warm;
    for (const p of [cond, vio, cel, flu, tim]) p.reset();

    // conductor
    const lookL = inOut(v, 1.8, 0.45, 2.35, 0.3), lookR = inOut(v, 2.45, 0.4, 2.95, 0.35);
    cond.look(-0.55 * lookL + 0.55 * lookR, -0.1 * lookL - 0.1 * lookR, 0);
    cond.face('smile', 0.25 + 0.6 * play); cond.blink(bump(v, 1.2, 0.18) + bump(v, 7.2, 0.18));
    const up = EASE.smooth(between(v, 3.0, 4.35)) * (1 - EASE.smooth(between(v, 9.0, 9.85)));
    const sway = play * Math.sin(Math.PI * 2 * 0.625 * tp);
    let bh = mix([-0.15, 0.46, 0.15], [-0.23, 0.7, 0.1], up);
    bh = mix(bh, [-0.2 - 0.025 * sway, 0.5 + 0.035 * play * Math.abs(beat), 0.19], down);
    let lh = mix([0.13, 0.37, 0.08], [0.22, 0.62, 0.12], up);
    lh = mix(lh, [0.2 + 0.03 * sway, 0.52, 0.18], down);
    const close = inOut(v, 8.4, 0.35, 8.95, 0.6); lh = mix(lh, [0.1, 0.6, 0.2], close);
    hand(cond, 'R', V(bh), sc); hand(cond, 'L', V(lh), sc);
    cond.lean(0.09 * down - 0.02 * up * (1 - down), 0.03 * sway);
    const grip = cond.handPos('R'); stick.position.copy(grip).add(cond.group.position); stick.position.z += 0.035 * u;
    let dir = mix([-0.35, 0.95, 0.1], [-0.45, 0.9, 0.1], up); dir = mix(dir, [-0.92, 0.3 + 0.1 * play * beat, 0.25], down);
    stick.quaternion.setFromUnitVectors(X.set(1, 0, 0), Y.fromArray(dir).normalize());

    // violin
    const vat = mix([0.06, 0.47, 0.085], [0.045, 0.55, 0.085], lift), vd = mix([0.55, -0.35, 0.75], [0.56, 0.05, 0.83], lift);
    aim(violin, vat, vd, [-0.35, 0.5, 0.8]);
    const contact = along(vat, vd, 0.11); contact.y += 0.026 + 0.05 * (1 - down); contact.z += 0.012;
    const bd = V([-0.62, 0.3, 0.72]).normalize(), frog = 0.1 + play * 0.06 * beat;
    const bp = contact.clone().addScaledVector(bd, frog + 0.02);
    aim(vbow, bp.toArray(), bd.clone().negate().toArray(), [0, 0.2, 1]);
    hand(vio, 'R', bp); hand(vio, 'L', along(vat, vd, 0.24).add(V([0, -0.015, 0])));
    // cello
    const cat = [0.0, 0.035, 0.2], cd = mix([0.3, 0.93, -0.2], [0.17, 0.97, -0.17], lift);
    aim(cello, cat, cd, [0, 0.15, 1]);
    const cpt = V([-0.13 + 0.075 * play * Math.sin(Math.PI * 2 * 0.85 * tp), 0.23 + 0.045 * (1 - down), 0.255]);
    cpt.x = lerp(-0.16, cpt.x, lift); aim(cbow, cpt.toArray(), [1, 0.04, 0], [0, 0, 1]);
    hand(cel, 'R', cpt); hand(cel, 'L', along(cat, cd, 0.5).add(V([0.02, 0, 0.03])));
    cel.sit(1, 0.2 * s);
    // flute
    const fat = mix([0.09, 0.45, 0.17], [0.035, 0.643, 0.145], lift), fd = mix([-1, -0.12, 0.05], [-1, -0.08, 0.1], lift);
    aim(pipe, fat, fd, [0, 0.3, 1]);
    hand(flu, 'L', along(fat, fd, 0.11).add(V([0, -0.015, 0]))); hand(flu, 'R', along(fat, fd, 0.22).add(V([0, -0.015, 0])));
    // drum and mallets
    let skin = 0;
    for (let i = 0; i < 2; i++) {
      const k = i ? -1 : 1, rate = 2.5, since = tp < 0 ? 9 : (tp * rate + i * 0.5) % 1;
      const hit = i === 0 || tp * rate > 0.5 ? play * Math.exp(-since * 5) : 0, rise = play * Math.sin(Math.PI * since);
      const ready = mix([k * 0.11, 0.47, 0.12], [k * 0.14, 0.57, 0.11], lift);
      const at = mix(ready, [k * 0.09, 0.465 + 0.075 * rise, 0.15], down);
      hand(tim, i ? 'R' : 'L', V(at));
      const md = mix(mix([-k * 0.2, -0.05, 1], [k * 0.1, 0.65, 0.75], lift), [-k * 0.25, -0.3 + 0.8 * rise, 0.95], down);
      aim(sticks[i], [at[0], at[1], at[2] + 0.025], md, [0, 1, 0]);
      skin = Math.max(skin, hit);
    }
    const rk = ((tp * 1.6) % 1 + 1) % 1; ringMesh.position.set(0, (0.41 + 0.004 * skin) * s, 0.27 * s); ringMesh.scale.setScalar(0.03 + 0.19 * rk); ringMesh.material.opacity = play * (1 - rk) * 0.9;
    drum.position.y = play * 0.004 * s * Math.sin(tp * 60) * Math.exp(-((Math.max(0, tp) * 2.5) % 1) * 3);
    for (const p of [vio, cel, flu, tim]) {
      p.face('smile', 0.3 + 0.4 * play); p.blink(bump(v, 0.8 + (p === vio ? 0.3 : p === flu ? 1.1 : p === tim ? 7 : 5.9), 0.18));
      const toHer = inOut(v, 2.9, 0.5, HIT + 0.4, 0.5);
      p.look(p === vio ? 0.4 * toHer : p === cel ? 0.3 * toHer : -0.35 * toHer, 0.14 * toHer - 0.05 * (1 - lift), p === vio ? 0.12 * lift : 0);
      if (play > 0) p.lean(0.03 * play * Math.sin(Math.PI * 2 * 0.625 * tp + (p === vio ? 0 : 1.6)), 0.05 * sway);
    }
    hand(vio, 'R', bp);                                             // (lean is set after: the arms follow it)

    floor.U.R.value = 1.25 * EASE.out(between(v, HIT, HIT + 1.3));
    floor.U.A.value = flash * (1 - EASE.smooth(between(v, 8.5, 9.5))) * (1 + 0.08 * beat * play);
    lamp.set(0.6 + 0.35 * warm, ph); pool.set(0.16 + 0.34 * flash * (1 - between(v, 8.5, 9.6)), ph);
    const grow = between(v, HIT, HIT + 1.4), fade = flash * (1 - EASE.smooth(between(v, 8.45, 9.2)));
    bands.forEach((b, i) => b.set(grow * 1.15, fade * 0.95, ph + i * 0.13));
    for (let i = 0; i < 36; i++) {
      const a = Math.PI * 2 * (v / LOOP + rand(i, 1)), h = 0.3 + 0.75 * rand(i, 2), w = 0.07 + (1.2 - h) * 0.3;
      const p = L(CX + (rand(i, 3) - 0.5) * 2 * w + 0.025 * Math.sin(a), h + 0.03 * Math.cos(a), -0.15 + 0.3 * rand(i, 4));
      dust.set(i, p.x, p.y, p.z, 0.5 + rand(i, 5), 0);
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-baton-up': make };
