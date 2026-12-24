// おもちゃ toy (w1217070): a child's shelf at night, moonlight through the window. Five old toys come alive. Loop 10 s:
// 0-0.9 stillness; 0.9 the robot's key turns (tick, tick), one eye lights, it steps stiffly (1.7); the top rises and hums,
// the duck rolls and nods, the engine circles the bear, the bear beats time (2-2.8); 4.3 a bar of yellow light from a
// door on the right: all freeze where they are, the robot on one leg; 5.9 the light goes, one tick; HOLD 6.2-9.2 all
// moving in the moonlight; 9.2-10 they settle back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, joined } from './scene-kit.js';
import { robot, duck, top, engine, rails, bear, room, board } from './q-toys-at-night-parts.js';

const LOOP = 10, SH = 0.2, sm = (x) => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));
// how fast the toys' own time runs: starts, stands still while the door is open, starts again, runs down
const rate = (v, a, b = 0.6) => ramp(v, a, a + b) * (1 - ramp(v, 4.45, 4.55) * (1 - ramp(v, 6.15, 6.55))) * (1 - ramp(v, 9.0, 9.8));
// a toy's clock: 0..1 over the loop, from when it wakes (summed once, then only looked up)
function clock(start) {
  const N = 500, sum = [0];
  for (let i = 1; i <= N; i++) sum.push(sum[i - 1] + rate(((i - 0.5) / N) * LOOP, start));
  return (v) => { const x = Math.min(N, Math.max(0, (v / LOOP) * N)), i = Math.min(N - 1, Math.floor(x)); return lerp(sum[i], sum[i + 1], x - i) / sum[N]; };
}

// a slanting bar of light: corners in u (bottom left, bottom right, top right, top left)
function shaft(u, color, ...quads) {
  const U = { k: { value: 0 }, c: { value: new THREE.Color(color) } };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(quads.flat(2).map((x) => x * u), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(quads.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 1]), 2)); geo.setIndex(quads.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((k) => k + i * 4)));
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; uniform vec3 c; varying vec2 q; void main(){ float a = smoothstep(0., .22, q.x) * smoothstep(1., .78, q.x) * smoothstep(0., .12, q.y) * (1. - .35 * q.y); gl_FragColor = vec4(c, a * k);\n#include <colorspace_fragment>\n}' }));
  m.name = 'light-bar'; m.renderOrder = 3; m.userData.flies = true;
  m.set = (k) => { U.k.value = k; m.visible = k > 0.003; };
  return m;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), origin = L(0, 0, 0);
  const home = new THREE.Group(); home.name = 'home'; home.position.copy(origin); group.add(home);
  home.add(room(u, SH));
  const deck = new THREE.Group(); deck.name = 'deck'; deck.position.set(0, SH * u, -0.02 * u); deck.rotation.x = 0.3; home.add(deck);
  deck.add(board(u));
  const put = (o, x, z, y = 0) => { o.position.set(x * u, y * u, z * u); deck.add(o); return o; };
  const R = robot(u), T = top(u), B = bear(u), E = engine(u), D = duck(u);
  put(R.group, 0.33, 0.04); put(T.group, 0.55, 0.075); put(B.group, 0.87, -0.01); deck.add(E.group); put(D.group, 1.25, 0.035);
  R.group.scale.setScalar(1.12); T.group.scale.setScalar(1.22); E.group.scale.setScalar(1.22); B.group.scale.setScalar(1.08); D.group.scale.setScalar(1.1);
  const RX = 0.215, RZ = 0.14;
  put(rails(u, RX, RZ), 0.87, -0.005);
  const shades = [[0.33, 0.04, 0.22], [0.565, 0.075, 0.18], [0.87, 0.0, 0.3], [1.25, 0.035, 0.26]].map(([x, z, w]) => { const s = shadow(u, { w, d: w * 0.55 }); put(s, x, z, 0.003); return s; });
  for (const s of shades.slice(1)) s.material = shades[0].material;
  // one draw call for the four shadows
  const under = new THREE.Group(); under.name = 'shadows'; deck.add(under); under.add(...shades); joined(under);
  const moonBar = shaft(u, 0x9fc4ff, [[0.2, 0.0, 0.2], [0.72, 0.0, 0.2], [0.98, 1.03, -0.2], [0.5, 1.03, -0.2]]); home.add(moonBar);
  // the light through the door: the bright gap of the door itself and the bar it throws across the shelf
  const doorBar = shaft(u, 0xffb63c, [[0.3, 0.04, 0.22], [0.62, 0, 0.22], [1.44, 0.6, 0.05], [1.44, 0.95, 0.05]], [[1.36, 0, -0.232], [1.44, 0, -0.232], [1.44, 1.05, -0.232], [1.36, 1.05, -0.232]]); home.add(doorBar);
  const lampGlow = glow(u, { color: 0xffcf70, w: 0.17 }); deck.add(lampGlow);
  const eyeGlow = glow(u, { color: 0x8dffb0, w: 0.13 }); home.add(eyeGlow);
  const puffs = [0, 1].map(() => { const p = glow(u, { color: 0xb9c8e8, w: 0.075, power: 1.2 }); deck.add(p); return p; });
  const notes = clock(1.7), spinT = clock(2.0), duckT = clock(2.3), trainT = clock(2.55), bearT = clock(2.8);
  // the engine's two laps are phased so that the door catches it in front of the bear, not behind
  const a0 = 1.15 + trainT(4.8) * Math.PI * 4;
  const dark = new THREE.Color(0x20262e), lit = new THREE.Color(0xaaffc4), eyeAt = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const settle = 1 - ramp(v, 9.2, 9.9);                             // every pose comes back to rest

    // ---- robot: key, eye, stiff steps ----
    const tick = (at) => ramp(v, at, at + 0.22);                       // four eighth-turn ticks: half a turn in all
    const rt = notes(v);
    R.key.rotation.z = (tick(0.9) + tick(1.22) + tick(1.54) + tick(6.0)) * Math.PI / 4 + rt * Math.PI * 9;
    const on = ramp(v, 1.45, 1.65) * settle;
    R.eye.material.color.copy(dark).lerp(lit, on);
    const amp = ramp(v, 1.75, 2.0) * settle;
    // phase chosen so that the door catches it with one leg in the air
    const phase = 6 * rt + 0.25 - 6 * notes(4.6);
    R.group.position.x = (0.33 + 0.035 * Math.sin(Math.PI * 2 * rt) * 1) * u;
    R.group.rotation.y = 0.55;
    R.body.rotation.z = 0.1 * amp * Math.sin(phase * Math.PI * 2);
    R.body.position.y = 0.012 * u * amp * Math.abs(Math.sin(phase * Math.PI * 2));
    for (const { leg, arm, s } of R.limbs) {
      const lift = Math.max(0, s * Math.sin(phase * Math.PI * 2)) * amp;
      leg.position.y = (0.115 + 0.05 * lift) * u; leg.rotation.x = -0.55 * lift;
      arm.rotation.x = -(0.5 + 0.45 * s * Math.sin(phase * Math.PI * 2)) * amp;
    }
    deck.updateMatrix(); R.group.updateMatrix();
    eyeAt.copy(R.eye.position).add(R.body.position).applyMatrix4(R.group.matrix).applyMatrix4(deck.matrix);
    eyeGlow.position.copy(eyeAt); eyeGlow.position.z += 0.02 * u; eyeGlow.set(0.75 * on);

    // ---- top: lies tilted, rises, spins, sways ----
    const up = ramp(v, 1.95, 2.7) * settle, st = spinT(v);
    const wob = 0.08 * up * Math.sin(st * Math.PI * 2 * 7);
    T.group.rotation.set(wob * 0.6, 0, lerp(0.92, 0.03, up) + wob);
    T.group.position.set(0.565 * u, lerp(0.052, 0.012, up) * u + 0.008 * u * up * Math.abs(Math.sin(st * 40)), 0.075 * u);
    T.spin.rotation.y = st * Math.PI * 2 * 8;

    // ---- duck: rolls to and fro and nods ----
    const dt = duckT(v), roll = 0.065 * Math.sin(Math.PI * 4 * dt);
    D.group.position.x = (1.25 - Math.abs(roll) * 0.9 + 0.01) * u;
    for (const w of D.wheels) w.rotation.z = Math.abs(roll) / 0.0347;
    D.head.rotation.z = 0.33 * Math.sin(Math.PI * 2 * 9 * dt) * ramp(v, 2.3, 2.6) * settle;

    // ---- engine round the bear: two laps, starting in front of its left ----
    const tt = trainT(v), a = a0 - tt * Math.PI * 4;
    const place = (o, ang, y) => o.position.set((0.87 + RX * Math.cos(ang)) * u, y * u, (-0.005 + RZ * Math.sin(ang)) * u);
    place(E.group, a, 0.014); E.group.rotation.y = Math.atan2(RZ * Math.cos(a), RX * Math.sin(a));
    const lampOn = ramp(v, 2.3, 2.6) * settle;
    E.group.updateMatrix(); lampGlow.position.set(0.1 * u, 0.085 * u, 0).applyMatrix4(E.group.matrix); lampGlow.set(0.9 * lampOn);
    puffs.forEach((p, i) => {
      const f = (tt * 14 + i / 2) % 1;
      place(p, a + f * 0.75, 0.18 + 0.11 * f);
      p.scale.setScalar(0.55 + 0.9 * f); p.set(0.55 * Math.sin(Math.PI * f) * lampOn);
    });

    // ---- bear beats time with one paw and tips its head ----
    const bt = bearT(v), awake = ramp(v, 2.8, 3.2) * settle;
    const beat = 0.5 - 0.5 * Math.cos(Math.PI * 2 * 9 * bt);
    B.arms[1].rotation.set(-awake * (0.5 + 0.95 * beat), 0, awake * 0.35);
    B.arms[0].rotation.set(-0.15, 0, -0.12);
    B.arms[1].rotation.z += 0.12;
    B.head.rotation.set(0, -0.12 * awake, 0.16 * awake * Math.sin(Math.PI * 2 * 4.5 * bt));

    // ---- the lights ----
    const door = inOut(v, 4.3, 0.4, 5.6, 0.5);
    moonBar.set(0.48 - 0.26 * door);
    doorBar.set(0.5 * door);
  } };
}
export const SCENES = { 'q-toys-at-night': make };
