// にぎやか bustling (w1463480): この通りは夜になるとにぎやかです. A model of a narrow side street, leaning to the viewer.
// Empty and blue, shutters down, one cat (0-1.3). From front to back the lanterns light and the shutters rise (1.3-3.2),
// steam and smoke curl up, and people stream in from both ends (1.8-4.8): they stop at stalls, raise glasses, turn to each
// other; a boy with a lantern, a waiter with a tray, a drum. The full warm street is held to 8.3, then it empties and the
// lights go down (8.3-9.9). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { steam } from './scene-kit.js';
import { street, halos, cat, drum, small, STALLS } from './q-lively-street-parts.js';

const LOOP = 10, TILT = 0.4;

// ---- the crowd: small rounded people as a few instanced meshes; where each is at second v is a pure function: in from one
// end of the street, stops (at a stall, with a friend) or strolls through, and leaves ----
const FRONT = 0.03, BACK = -0.93, HIP = 0.042;
const CLOTHES = [0xd8452f, 0x2f6fbb, 0xf0c23c, 0x3c9a5f, 0xe8e2d4, 0x7a4fb0, 0xe87a9c, 0x2aa6a6, 0xef8a2e, 0x35508f, 0x9ab83a, 0xc23b5e];
const SKIN = [0xf1c7a0, 0xe0a878, 0xc98e62, 0xf6d4b4], HAIR = [0x1d1614, 0x2c1c12, 0x4a2c18, 0x171418, 0x8a8a8e];

function cast() {
  const list = [];
  const add = (p) => list.push({ i: list.length, kind: 'walk', scale: 1, ...p });
  // at the stalls: pairs who turn to each other and raise glasses, others who look in
  [[0, 0.0, 'toast'], [1, 0.0, 'toast'], [2, 0.01, 'look'], [3, -0.01, 'toast'], [4, 0, 'toast'], [5, 0, 'look'], [6, 0, 'look'], [7, 0, 'toast']].forEach(([n, a, act], k) => {
    const s = STALLS[n], two = k !== 2 && k !== 6;
    for (let j = 0; j < (two ? 2 : 1); j++) {
      const spot = s.front(0.13 + j * 0.006, a + (two ? (j - 0.5) * 0.085 : 0.02)), t0 = 1.7 + s.i * 0.28 + rand(k, j) * 0.5;
      add({ from: (k + j) % 5 < 3 ? FRONT : BACK, spot, t0, t1: t0 + 1.1 + s.i * 0.1, t2: 8.0 + rand(k, j + 3) * 0.45, t3: 9.45 + rand(k, j + 5) * 0.35, act,
        face: two ? [s.front(0.11, a)[0], s.front(0.11, a)[1]] : [s.x, s.z] });
    }
  });
  // strollers who keep the middle of the street moving all through
  for (let k = 0; k < 11; k++) {
    const front = k % 2 === 0, x = (rand(k, 11) - 0.5) * 0.3, t0 = 2.0 + k * 0.36 + (k % 2) * 0.2;
    add({ from: front ? FRONT : BACK, to: front ? BACK : FRONT, x, t0, t3: Math.min(9.75, t0 + 4.3 + rand(k, 12) * 1.4) });
  }
  add({ kind: 'boy', scale: 0.82, from: FRONT, spot: [-0.11, -0.1], t0: 2.0, t1: 3.4, t2: 7.6, t3: 9.3, face: [0.3, 0.4], act: 'boy' });
  add({ kind: 'waiter', from: BACK, spot: [0.02, -0.33], t0: 2.2, t1: 3.6, t2: 8.1, t3: 9.6, face: [-0.4, -0.2], act: 'waiter' });
  add({ kind: 'drummer', from: FRONT, spot: [0.2, -0.095], t0: 1.8, t1: 2.6, t2: 8.3, t3: 9.3, face: [0.04, -0.03], act: 'drum' });
  return list;
}
const aisle = (z) => Math.max(0.06, 0.25 + 0.26 * z);

function where(p, v, out) {   // fills out: x, z, heading, walk 0..1, shown 0..1
  if (p.to !== undefined) {
    const k = (v - p.t0) / (p.t3 - p.t0), z = lerp(p.from, p.to, Math.max(0, Math.min(1, k)));
    out.x = p.x * (0.5 - z * -0.2) * 1.6 + Math.sin(k * 7 + p.i) * 0.03; out.x = Math.max(-aisle(z), Math.min(aisle(z), out.x)); out.z = z;
    out.head = p.to < p.from ? Math.PI : 0; out.walk = 1; out.shown = Math.max(0, Math.min(1, (v - p.t0) / 0.3, (p.t3 - v) / 0.3)); return out;
  }
  const inT = Math.max(0, Math.min(1, (v - p.t0) / (p.t1 - p.t0))), outT = Math.max(0, Math.min(1, (v - p.t2) / (p.t3 - p.t2)));
  const ex = Math.sign(p.spot[0]) * 0.04, k = outT > 0 ? 1 - outT : inT, bend = Math.pow(k, 2.2);
  out.x = lerp(ex, p.spot[0], bend); out.z = lerp(p.from, p.spot[1], k);
  const travel = Math.atan2((p.spot[0] - ex) * 0.6, p.spot[1] - p.from), stand = Math.atan2(p.face[0] - p.spot[0], p.face[1] - p.spot[1]);
  const turn = (a, b, q) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * q;
  const arrived = Math.max(0, Math.min(1, (v - p.t1 + 0.15) / 0.4)), leave = Math.max(0, Math.min(1, (v - p.t2 + 0.1) / 0.35));
  out.head = turn(turn(travel, stand, arrived), travel + Math.PI, leave);
  out.walk = v < p.t1 || v > p.t2 ? 1 : 0; out.shown = Math.max(0, Math.min(1, (v - p.t0) / 0.3, (p.t3 - v) / 0.3));
  return out;
}

export function crowd(u, U) {
  const group = new THREE.Group(), list = cast(), N = list.length;
  const mat = new THREE.ShaderMaterial({ uniforms: {},
    vertexShader: `varying vec3 c, n; void main(){ c = instanceColor; n = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 c, n; void main(){ vec3 N = normalize(n); float key = max(0., dot(N, normalize(vec3(.35, .6, .7)))), rim = pow(1. - abs(N.z), 2.);
      gl_FragColor = vec4(c * vec3(1.08, .92, .76) * (.5 + .58 * key) + vec3(.5, .24, .08) * rim * .5, 1.);\n#include <colorspace_fragment>\n}` });
  const mesh = (geo, count, name) => { const m = new THREE.InstancedMesh(geo.scale(u, u, u), mat, count); m.name = name; m.frustumCulled = false; m.userData.flies = true; group.add(m); return m; };
  const lathe = (pts) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 14);
  const body = mesh(lathe([[0, 0], [0.022, 0.002], [0.024, 0.012], [0.02, 0.046], [0.012, 0.058], [0, 0.061]]), N, 'bodies');
  const head = mesh(new THREE.SphereGeometry(0.0235, 16, 12), N, 'heads');
  const hair = mesh(new THREE.SphereGeometry(0.0252, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateX(-0.5), N, 'hair');
  const legs = mesh(new THREE.CapsuleGeometry(0.0085, 0.03, 3, 8).translate(0, -0.02, 0), N * 2, 'legs');
  const arms = mesh(new THREE.CapsuleGeometry(0.007, 0.034, 3, 8).translate(0, -0.022, 0), N * 2, 'arms');
  const eyes = mesh(new THREE.SphereGeometry(0.0034, 8, 6), N * 2, 'eyes');
  const cups = mesh(lathe([[0, 0], [0.0075, 0], [0.01, 0.022], [0, 0.022]]), N, 'glasses');
  const c = new THREE.Color();
  list.forEach((p) => {
    const i = p.i, top = p.kind === 'waiter' ? 0xf4f0e6 : p.kind === 'boy' ? 0x2f8fd0 : p.kind === 'drummer' ? 0x24407e : CLOTHES[(i * 5 + 2) % CLOTHES.length];
    const skin = SKIN[i % 4];
    body.setColorAt(i, c.set(top)); head.setColorAt(i, c.set(skin)); hair.setColorAt(i, c.set(HAIR[(i * 3) % 5]));
    for (let s = 0; s < 2; s++) { legs.setColorAt(i * 2 + s, c.set(p.kind === 'waiter' ? 0x1d1c24 : [0x2c3450, 0x3a2e2a, 0x55565e][i % 3])); arms.setColorAt(i * 2 + s, c.set(top)); eyes.setColorAt(i * 2 + s, c.set(0x1a1210)); }
    cups.setColorAt(i, c.set(0xffc94a));
  });
  // the boy's lantern on its stick, and the waiter's tray
  const boyLamp = small(u, U, 'the boy’s lantern', (add) => {
    add(new THREE.CylinderGeometry(0.0022, 0.0022, 0.07, 6).rotateZ(-1.2).translate(0.026, 0.012, 0), 0x4a3020, 0);
    add(new THREE.SphereGeometry(0.019, 16, 12).scale(1, 1.25, 1).translate(0.058, -0.008, 0), 0xffb04a, 0, 1);
    for (const y of [-0.033, 0.017]) add(new THREE.CylinderGeometry(0.01, 0.01, 0.006, 12).translate(0.058, y, 0), 0x221a18, 0);
  });
  const tray = small(u, U, 'tray', (add) => {
    add(new THREE.CylinderGeometry(0.032, 0.03, 0.006, 24), 0x8a2a20, 1);
    for (const [x, z, col] of [[-0.013, 0, 0xffd060], [0.012, 0.008, 0xf4f0e6], [0.008, -0.013, 0xffd060]]) add(new THREE.CylinderGeometry(0.0085, 0.007, 0.02, 12).translate(x, 0.013, z), col, 1);
  });
  group.add(boyLamp, tray);
  const sticks = small(u, U, 'drumsticks', (add) => add(new THREE.CapsuleGeometry(0.0035, 0.04, 3, 6).translate(0, -0.02, 0), 0xf2dcb0, 1));
  const stick2 = sticks.clone(); group.add(sticks, stick2);
  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), O = {};
  const put = (m, i, x, y, z, rx = 0, rz = 0, s = 1) => m.setMatrixAt(i, M.compose(V.set(x * u, y * u, z * u), Q.setFromEuler(E.set(rx, 0, rz)), S.setScalar(s)).premultiply(P));
  return { group, step(v) {
    for (const p of list) {
      const i = p.i; where(p, v, O);
      const size = Math.max(0.0001, p.scale * 1.08 * (1 + 0.1 * O.z) * O.shown), step = v * 11 + i * 2.1, walk = O.walk;
      const bob = walk ? Math.abs(Math.sin(step)) * 0.006 : Math.max(0, Math.sin(v * 4 + i * 1.7)) * 0.0025;
      P.compose(V.set(O.x * u, bob * u, O.z * u), Q.setFromEuler(E.set(0, O.head, walk ? 0 : Math.sin(v * 2.4 + i) * 0.06)), S.setScalar(size));
      put(body, i, 0, HIP - 0.004, 0); put(head, i, 0, HIP + 0.077, 0); put(hair, i, 0, HIP + 0.079, -0.001);
      for (let s = 0; s < 2; s++) {
        const side = s ? 1 : -1;
        put(legs, i * 2 + s, side * 0.01, HIP, 0, Math.sin(step) * 0.65 * side * walk);
        put(eyes, i * 2 + s, side * 0.0085, HIP + 0.077, 0.0222);
      }
      // arms: swinging, a raised glass, a tray held out, drumming
      const lift = p.act === 'toast' && s0(p) ? inOut(v, p.t1 + 0.2 + rand(i, 2) * 0.3, 0.4, p.t2 - 0.3, 0.3) : 0;
      const cheer = lift * (0.75 + 0.25 * Math.sin(v * 5 + i % 2));
      for (let s = 0; s < 2; s++) {
        const side = s ? 1 : -1; let rx = -Math.sin(step) * 0.55 * side * walk, rz = side * 0.28;
        if (s === 1 && cheer) rz = lerp(rz, 0.75, cheer);
        if (s === 1 && cheer) rx = lerp(rx, -2.5, cheer);
        if (p.act === 'look' && !walk && s === 0) rx = -0.7 * bump(v, p.t1 + 0.6 + rand(i, 4), 1.4) - 0.7 * bump(v, p.t1 + 2.6 + rand(i, 5), 1.4);
        if (p.act === 'waiter' && s === 1) { rx = -1.45; rz = 0.1; }
        const beat = -1.25 - 0.8 * Math.pow(Math.abs(Math.sin(v * Math.PI * 2 + s * Math.PI / 2)), 2);
        if (p.act === 'drum') rx = lerp(rx, beat, Math.max(0, Math.min(1, (v - p.t1 + 0.2) / 0.4, (p.t2 - v + 0.2) / 0.4)));
        if (p.act === 'boy' && s === 1) { rx = -1.1; rz = 0.35; }
        put(arms, i * 2 + s, side * 0.022, HIP + 0.048, 0, rx, rz);
        if (p.act === 'drum') { const m = s ? sticks : stick2, hand = V.set(side * 0.034 * u, (HIP + 0.048 - 0.042 * Math.cos(beat)) * u, -0.042 * Math.sin(beat) * u).applyMatrix4(P);
          m.position.copy(hand); m.rotation.set(beat + 0.2, p.act === 'drum' ? Math.atan2(p.face[0] - p.spot[0], p.face[1] - p.spot[1]) : 0, 0, 'YXZ'); m.scale.setScalar(Math.max(0.0001, size * Math.min(1, (v - p.t1 + 0.1) / 0.4, (p.t2 - v) / 0.4))); }
      }
      const a = lerp(0, -2.35, cheer), hy = HIP + 0.048 - 0.046 * Math.cos(a), hz = -0.046 * Math.sin(a);
      put(cups, i, 0.035, hy - 0.006, hz, 0, 0, p.act === 'toast' && s0(p) && !walk ? 1.7 : 0.0001);
      if (p.act === 'boy') { boyLamp.position.set(0.04 * u, (HIP + 0.02) * u, 0.035 * u).applyMatrix4(P); boyLamp.scale.setScalar(size * 1.15); boyLamp.rotation.set(0, 0, Math.sin(v * 5) * 0.08 * walk); }
      if (p.act === 'waiter') { tray.position.set(0.03 * u, (HIP + 0.052) * u, 0.05 * u).applyMatrix4(P); tray.scale.setScalar(size); }
    }
    for (const m of [body, head, hair, legs, arms, eyes, cups]) m.instanceMatrix.needsUpdate = true;
  } };
}
const s0 = (p) => p.i % 3 !== 1 || p.i < 4;   // most of the drinkers have a glass

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const model = new THREE.Group(); model.position.copy(L(0.82, 0.045, 0.34)); model.rotation.x = TILT; model.scale.set(1.08, 1.3, 1.12); group.add(model);
  const U = { on: { value: [0, 0, 0, 0, 0] }, ph: { value: 0 }, u: { value: u } };
  const S = street(u, U); model.add(S.mesh, halos(u, S.halos, U));
  const people = crowd(u, U); model.add(people.group);
  const kitty = cat(u, U), taiko = drum(u, U); model.add(kitty, taiko);
  taiko.position.set(0.13 * u, 0, -0.07 * u);
  const fumes = [0, 1, 2, 3, 4, 5].map((k) => {
    const s = STALLS[k], [x, z] = s.front(0.075, -0.06), m = steam(u, { w: 0.17, h: 0.3, n: 2, color: k % 3 === 1 ? 0xc8ccd8 : 0xfff2dc });
    m.position.set(x * u, 0.128 * s.s * u, z * u); model.add(m); return m;
  });
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    for (let k = 0; k < 5; k++) U.on.value[k] = inOut(v, 1.25 + k * 0.33, 0.55, 8.85 + (4 - k) * 0.12, 0.6);
    U.ph.value = v / LOOP;
    fumes.forEach((m, k) => m.set(2.4 * U.on.value[STALLS[k].i], (v / LOOP * 4 + k * 0.17) % 1));
    // the cat sits in the middle of the empty street, then trots out of the way to the front corner
    const aside = timeline(v, { go: [1.9, 1.1], back: [8.8, 1.05] }), k = aside.go - aside.back, hop = Math.abs(Math.sin(k * Math.PI * 6)) * 0.012;
    kitty.position.set(lerp(-0.06, -0.3, k) * u, hop * u, lerp(-0.16, 0.0, k) * u);
    kitty.rotation.y = -2.55 * inOut(v, 1.7, 0.35, 2.85, 0.45) + 0.6 * inOut(v, 8.65, 0.3, 9.55, 0.4) - 0.15 * bump(v, 0.5, 1);
    kitty.scale.setScalar(1.02);
    taiko.scale.setScalar(Math.max(0.001, inOut(v, 2.2, 0.5, 8.6, 0.5)) * (1 + 0.05 * Math.pow(Math.max(0, Math.sin(v * Math.PI * 4)), 8)));
    people.step(v);
  } };
}
export const SCENES = { 'q-lively-street': make };
