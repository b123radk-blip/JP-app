// 玄関 entrance (w1263400): a cutaway Japanese entryway at evening, door at the left, low stone tiles, one wooden step.
// 10 s loop: the door opens on the blue outside (0.3-0.9), a woman with a bag comes in (0.7-1.7), closes the door
// (1.7-2.3), walks to the step (2.3-3.2), steps up out of her red shoes into the waiting slippers (3.4-4.2), turns
// round (4.2-4.8), crouches and sets the shoes side by side, toes to the door (4.8-6.4), stands (6.4-6.9); HOLD to 8.7;
// walks on into the house (8.7-9.7) and fades; the shoes fade, the slippers come back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { TILE, FLOOR, room, door, glow, furniture, lamp, shoe, slipper, bag } from './q-genkan-shoes-parts.js';

const LOOP = 10, S = 0.86, ANKLE = 0.033, HX = 0.049 * 1.08, STRIDE = 0.085;
const DOOR = [0.315, -0.19], TURN = 0.55;
const AT_DOOR = [0.3, -0.19], INSIDE = [0.4, 0.13], STEP = [0.9, 0.215], UP = [0.9, -0.03], AWAY = [1.34, -0.07];
const SHEAR = 0.3;
const NEAT = -0.9;                                                  // toes to the door (front left)

function fader(root) {
  const mats = [];
  root.traverse((o) => { if (o.material) { o.material.transparent = true; mats.push([o.material, o.material.opacity]); } });
  return (k) => { root.visible = k > 0.01; for (const [m, base] of mats) m.opacity = base * k; };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'genkan-set'; group.add(set);
  // sheared, not tilted: what is farther back sits higher, so the floors and the step show and everything stays upright
  const at = L(0, 0, 0);
  set.matrixAutoUpdate = false; set.matrix.set(1, 0, 0, at.x, 0, 1, -SHEAR, at.y + SHEAR * 0.36 * u, 0, 0, 1, at.z, 0, 0, 0, 1);
  set.add(room(u), furniture(u));
  const D = door(u), dg = new THREE.Group(); dg.name = 'genkan-doorway'; dg.position.set(DOOR[0] * u, TILE * u, DOOR[1] * u); dg.rotation.y = TURN; dg.scale.y = 0.93;
  dg.add(D.out, D.frame, D.leaf); set.add(dg);
  const lp = lamp(u); lp.position.set(0.66 * u, 0.88 * u, -0.2 * u); set.add(lp);
  const warm = glow(u, 0.6, 0.6, 0xffb860); warm.position.set(0.66 * u, 0.87 * u, -0.14 * u); set.add(warm);
  const pool = glow(u, 0.8, 0.45, 0xffa850); pool.rotation.x = -Math.PI / 2; pool.position.set(0.95 * u, (FLOOR + 0.004) * u, -0.14 * u); set.add(pool);
  const cool = glow(u, 0.62, 0.55, 0x5890ff); cool.rotation.x = -Math.PI / 2; cool.position.set(0.42 * u, (TILE + 0.006) * u, 0.02 * u); set.add(cool);
  const air = glow(u, 0.5, 0.95, 0x6aa0ff); air.position.set(0.35 * u, 0.48 * u, -0.1 * u); air.rotation.y = TURN; set.add(air);
  const leaves = many([[G.sphere(0.022 * u, 0, 0, 0, 1, 0.25, 0.65), 0xe0782c]], 4, 0.5); leaves.name = 'genkan-leaves'; leaves.userData.flies = true; set.add(leaves);

  const her = toy(u, { age: 'adult', hair: 'bob', hairColor: 'black', outfit: 'sweater', top: 0xf0e2c4, bottom: 0x2e4a78, shoes: 0xf4f1ea });
  her.group.name = 'woman'; set.add(her.group);
  const sack = bag(u); her.group.add(sack);
  const fadeHer = fader(her.group);
  const shoes = [1, -1].map(() => { const s = shoe(u); s.scale.setScalar(1.1); set.add(s); return s; }), slips = [1, -1].map(() => { const s = slipper(u); set.add(s); return s; });
  const fadeShoes = shoes.map(fader), fadeSlips = slips.map(fader);

  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  // where her foot s (+1 her left) is, the same sum the toy makes
  const foot = (p, yaw, s, phase, k) => {
    const f = 2 * Math.PI * (phase + (s > 0 ? 0 : 0.5));
    const x = s * HX, y = k * STRIDE * 0.55 * Math.max(0, Math.cos(f)), z = k * STRIDE * Math.sin(f) + 0.018;
    return new THREE.Vector3(x * S * u, y * S * u, z * S * u).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw).add(p);
  };
  // her hand targets are in her own frame
  const own = (w, p, yaw) => w.clone().sub(p).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -yaw).divideScalar(S);
  const landed = [1, -1].map((s) => foot(V(UP[0], FLOOR, UP[1]), Math.PI, s, 0, 0));     // where the slippers wait
  // the shoes as she steps out of them (askew, toes to the house), and set straight
  const off = [1, -1].map((s) => ({ p: foot(V(STEP[0], TILE, STEP[1]), Math.PI, s, 0, 0).add(V(-s * 0.012, 0, s * 0.012)), yaw: Math.PI + (s > 0 ? 0.3 : -0.2) }));
  const neat = [1, -1].map((s) => ({ p: V(STEP[0] + -s * 0.058 * Math.cos(NEAT), TILE, STEP[1] + 0.01 + s * 0.058 * Math.sin(NEAT)), yaw: NEAT + 2 * Math.PI }));
  const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [0.3, 0.6], shut: [1.75, 0.55], come: [0.75, 1, 'linear'], go: [2.35, 0.9, 'linear'], up: [3.45, 0.75], turn: [4.2, 0.6], away: [8.7, 1.05, 'linear'] });
    const swing = (T.open - T.shut) * 1.15; D.leaf.rotation.y = swing;
    const cold = Math.min(1, swing);
    cool.material.uniforms.k.value = 0.75 * cold; air.material.uniforms.k.value = 0.28 * cold;
    warm.material.uniforms.k.value = 0.6; pool.material.uniforms.k.value = 0.22;
    for (let i = 0; i < 4; i++) {
      const f = between(v, 0.45 + i * 0.13, 1.9 + i * 0.2), x = lerp(0.24 + 0.04 * i, 0.3 + 0.1 * i, EASE.out(f)), z = lerp(-0.2, 0.08 + 0.07 * (i % 3), EASE.out(f));
      const y = TILE + 0.008 + (1 - f) * (0.14 + 0.1 * rand(i, 1)) + 0.02 * Math.sin(f * 9 + i) * (1 - f);
      leaves.set(i, x * u, y * u, z * u, f > 0 ? Math.min(1, f * 6) * (1 - between(v, 2.5, 3.1)) : 0, f * 7 + i);
    }
    leaves.commit();

    // where she is and which way she faces
    const p = V(AT_DOOR[0], TILE, AT_DOOR[1]); let yaw = 0.5, walk = 0, phase = 0, dist = 0;
    const along = (a, b, k) => p.set(lerp(a[0], b[0], k) * u, p.y, lerp(a[1], b[1], k) * u);
    const heading = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
    const ramp = (k) => Math.min(1, 6 * k, 6 * (1 - k));
    if (v < 1.75) { along(AT_DOOR, INSIDE, T.come); yaw = heading(AT_DOOR, INSIDE); walk = ramp(T.come); phase = T.come * 1.2; }
    else if (v < 2.35) { along(INSIDE, INSIDE, 0); yaw = turnTo(heading(AT_DOOR, INSIDE), 2.3, inOut(v, 1.75, 0.3, 2.15, 0.2)); }
    else if (v < 3.45) {
      along(INSIDE, STEP, T.go); walk = ramp(T.go); phase = T.go * 1.6;
      yaw = turnTo(turnTo(heading(AT_DOOR, INSIDE), heading(INSIDE, STEP), between(v, 2.3, 2.6)), Math.PI, EASE.smooth(between(v, 3.0, 3.4)));
      walk = Math.max(walk, 0.6 * bump(v, 3.0, 0.4));
    } else if (v < 8.7) {
      along(STEP, UP, T.up); p.y = lerp(TILE, FLOOR, EASE.out(T.up)) * u; yaw = turnTo(Math.PI, 0, T.turn * 0.999);
      walk = Math.max(ramp(T.up) * (v < 4.2 ? 1 : 0), 0.45 * bump(v, 4.2, 0.6)); phase = v < 4.2 ? T.up : between(v, 4.2, 4.8);
    } else { p.y = FLOOR * u; along(UP, AWAY, T.away); yaw = turnTo(0, heading(UP, AWAY), EASE.smooth(between(v, 8.7, 9.0))); walk = ramp(T.away) * (v < 9.75 ? 1 : 0); phase = T.away * 1.4; }
    walk = Math.max(0, walk);

    const bend = inOut(v, 4.75, 0.55, 6.4, 0.55);
    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(p); her.group.rotation.y = yaw; her.group.scale.setScalar(S);
    her.legs(phase, walk); her.lean(1.22 * bend, 0); her.hop(-0.205 * u * bend);
    her.face('smile', 1); her.blink(Math.max(bump(v, 2.7, 0.18), bump(v, 7.6, 0.18)));
    her.look(0, -0.3 * bend - 0.28 * inOut(v, 6.8, 0.6, 8.3, 0.4));

    // the shoes: on her feet, then where she left them, then set straight by her hands
    const set1 = EASE.smooth(between(v, 5.35, 6.25)), gone = 1 - between(v, 9.3, 9.8);
    const onFeet = v < 3.5, fadeIn = between(v, 0.75, 0.95);
    shoes.forEach((s, i) => {
      const side = i ? -1 : 1;
      if (onFeet) { s.position.copy(foot(p, yaw, side, phase, walk)); s.rotation.y = yaw; fadeShoes[i](fadeIn); return; }
      const k = EASE.smooth(between(v, 3.45, 3.6)), from = foot(V(STEP[0], TILE, STEP[1]), Math.PI, side, 0, 0).lerp(off[i].p, k);
      s.position.copy(from.lerp(neat[i].p, set1)); s.position.y += 0.03 * u * bump(v, 5.35, 0.9) ;
      s.rotation.y = lerp(turnTo(Math.PI, off[i].yaw, k), neat[i].yaw - 2 * Math.PI, set1); fadeShoes[i](gone);
    });
    // hands: the door handle, then the two shoes
    const knob = new THREE.Vector3().set(-0.33 * u, 0.5 * u, 0.04 * u).applyAxisAngle(THREE.Object3D.DEFAULT_UP, swing).add(V(0.19, 0, 0)).applyAxisAngle(THREE.Object3D.DEFAULT_UP, TURN).add(dg.position);
    knob.y = TILE * u + 0.465 * u;
    const push = inOut(v, 1.7, 0.25, 2.1, 0.3);
    if (push > 0) her.arm('L', own(knob, p, yaw), push);
    const reach = inOut(v, 4.9, 0.45, 6.3, 0.45);
    if (reach > 0) shoes.forEach((s, i) => {                        // facing us: her left (+x) takes the shoe on the right
      const right = shoes[0].position.x > shoes[1].position.x ? 0 : 1, sh = shoes[i === 0 ? right : 1 - right];
      her.arm(i ? 'R' : 'L', own(sh.position.clone().add(V(0, 0.058, -0.012)), p, yaw), reach);
    });

    // the bag on her left shoulder
    const lean = 1.22 * bend, hip = 0.32 - 0.205 * bend, up = 0.575 - 0.32 - 0.047;
    sack.position.set(0.128 * u, (hip + up * Math.cos(lean)) * u, (up * Math.sin(lean) + 0.012) * u);
    fadeHer(Math.min(fadeIn, 1 - between(v, 9.3, 9.75)));

    // the slippers: waiting, then on her feet
    const worn = v >= 4.17;
    slips.forEach((s, i) => {
      const side = i ? -1 : 1;
      if (worn && v < 9.8) { s.position.copy(foot(p, yaw, side, phase, walk)); s.rotation.y = yaw; fadeSlips[i](1 - between(v, 9.3, 9.75)); }
      else { s.position.copy(landed[i]); s.rotation.y = Math.PI; fadeSlips[i](v >= 9.8 ? between(v, 9.8, 10) : 1); }
    });
  } };
}
export const SCENES = { 'q-genkan-shoes': make };
