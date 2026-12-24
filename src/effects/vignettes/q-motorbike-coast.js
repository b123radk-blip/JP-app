// オートバイ motorcycle; motorbike (w1032030): a classic heavy motorbike, side view, riding left along a coast at sunset.
// Loop 10 s: 0-2.2 in a tunnel, lamps sliding as bright bars over the chrome; 2.0-2.9 out to golden cliffs, pines and the
// glittering sea; 3.4-6.4 a gull flies level with her and looks across; 5.4-6.8 she leans into a bend; 7.2-9.2 she stops at a
// look-out, foot down, goggles up, headlamp over the water; then off again and into the next tunnel (9.2-10).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, beam, shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { bike, helmet, goggles, scarf, gull, coast, tunnel, R, FRONT } from './q-motorbike-coast-parts.js';

const LOOP = 10, FAR = 6, N = 500, YAW = -Math.PI / 2 + 0.32;
const speed = (v) => 1 - EASE.smooth(between(v, 7.1, 8.0)) + EASE.smooth(between(v, 8.9, 9.7));
const WAY = (() => { const a = [0]; for (let i = 1; i <= N; i++) a.push(a[i - 1] + speed((i - 0.5) / N * LOOP)); return a.map((x) => x / a[N]); })();
const way = (v) => { const x = Math.min(N - 1e-6, Math.max(0, v / LOOP * N)), i = Math.floor(x); return lerp(WAY[i], WAY[i + 1], x - i); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'ground'; root.position.copy(L(0, 0, 0)); group.add(root);
  const U = { off: { value: 0 }, ph: { value: 0 }, dark: { value: 0 } };
  const world = coast(u, U); root.add(world);
  const wall = tunnel(u, U); root.add(wall);
  const under = shadow(u, { w: 0.95, d: 0.2 }); under.position.set(0.74 * u, 0.014 * u, 0); root.add(under); under.set(1);
  const ride = new THREE.Group(); ride.name = 'ride'; root.add(ride);
  const B = bike(u, U); ride.add(B.g);
  const ur = u * 0.94, her = toy(ur, { age: 'adult', hair: 'bob', hairColor: 'auburn', outfit: 'sweater', top: 0x9a5228, bottom: 0x3c5478, shoes: 0x2c1a14 }); ride.add(her.group);
  const GX = 0.835, SEAT = 0.277 * ur;
  her.head.add(helmet(ur, her.dims)); const gog = goggles(ur, her.dims); her.head.add(gog.g);
  const tail = scarf(u); ride.add(tail);
  const lampGlow = glow(u, { color: 0xffdc98, w: 0.16 }); lampGlow.position.set(0.48 * u, 0.372 * u, 0.09 * u); ride.add(lampGlow);
  const light = beam(u, { len: 0.34, r0: 0.03, r1: 0.11, color: 0xffe2a8 }); light.rotation.z = Math.PI + 0.1; light.position.set(0.485 * u, 0.372 * u, 0.02 * u); ride.add(light);
  const bird = gull(u); root.add(bird.g);
  const sunGlow = glow(u, { color: 0xff9a3c, w: 0.95, h: 0.5 }); sunGlow.position.set(1.05 * u, 0.57 * u, -0.45 * u); root.add(sunGlow);
  const P = (x, y, z) => [x * u, y * u, z * u];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const seg = (a, b) => EASE.smooth(between(v, a, b));
    const going = speed(v), w = way(v);
    U.off.value = w * FAR; U.ph.value = ph;
    // the tunnel: its mouth passes from the left (out), and later another one comes (in)
    const out = seg(1.9, 3.0), back = seg(9.1, 9.95);
    const W = wall.userData.U;
    if (v < 5) { W.from.value = lerp(0.05, 1.65, out); W.to.value = 2; wall.visible = out < 1; }
    else { W.from.value = 0; W.to.value = lerp(0.1, 2, back); wall.visible = back > 0; }
    U.dark.value = v < 5 ? 1 - seg(2.1, 2.9) : seg(9.25, 9.9);
    world.visible = true; sunGlow.set((1 - U.dark.value) * 0.5);
    // the bike
    for (const wh of B.wheels) wh.rotation.z = w * Math.PI * 2 * 7;
    const stop = inOut(v, 7.55, 0.55, 8.85, 0.45), lean = inOut(v, 5.3, 0.6, 6.4, 0.6);
    const tick = Math.sin(v * 38) * 0.0016 * stop, ripple = (Math.sin(ph * 6.28319 * 23) * 0.0016 + Math.sin(ph * 6.28319 * 37) * 0.001) * going;
    ride.rotation.x = lean * 0.27 + stop * 0.05; ride.rotation.z = bump(v, 7.6, 0.7) * 0.022 - bump(v, 9.0, 0.7) * 0.02;
    ride.position.y = (ripple + tick - lean * 0.008) * u;
    B.lens.material.emissiveIntensity = 0.5 + 0.9 * Math.max(stop, U.dark.value);
    lampGlow.set(0.4 + 0.5 * Math.max(stop, U.dark.value)); light.set(Math.max(stop, U.dark.value * 0.8));
    // the rider
    her.reset(); her.idle(t, LOOP);
    her.group.position.set(GX * u, 0, 0.004 * u); her.group.rotation.y = YAW;
    her.sit(1 - stop * 0.93, SEAT); her.lean(0.34 - 0.2 * stop + 0.06 * lean);
    her.face(v > 3.8 && v < 6 || stop > 0.5 ? 'smile' : 'neutral', 1); her.blink(bump(v, 4.6, 0.2) + bump(v, 8.5, 0.2));
    const meet = inOut(v, 3.8, 0.5, 5.5, 0.5);
    her.look(0.5 * meet, 0.1 * meet + 0.08 * stop, 0);
    const up = inOut(v, 7.95, 0.4, 9.2, 0.4);
    for (const [side, z] of [['L', 0.094], ['R', -0.094]]) {
      let tg = [0.605, 0.474, z];
      if (side === 'L') { const k = bump(v, 7.85, 0.75), e = [0.66, 0.7, 0.16]; tg = tg.map((x, i) => lerp(x, e[i], k)); }
      const dx = tg[0] - GX, dz = tg[2] - 0.004;                     // world place -> her own frame
      her.arm(side, P(dx * Math.cos(YAW) - dz * Math.sin(YAW), tg[1], dx * Math.sin(YAW) + dz * Math.cos(YAW)), 1);
    }
    gog.turn.rotation.x = lerp(0.02, -0.62, up);
    // the scarf from the back of her neck
    const fwd = 0.34 - 0.2 * stop, nx = GX - Math.sin(fwd) * 0.24 + 0.05, ny = 0.3 + Math.cos(fwd) * 0.24;
    tail.position.set(nx * u, ny * u, 0.085 * u); tail.userData.U.ph.value = ph * 3; tail.userData.U.wind.value = 0.08 + 0.92 * going;
    // the gull, level with her face
    const come = seg(3.2, 4.1), go = seg(5.6, 6.6);
    bird.g.visible = come > 0.01 && go < 0.99;
    bird.g.scale.setScalar(Math.max(0.001, come * (1 - go)) * 1.15);
    bird.g.position.set((lerp(0.2, 0.42, come) + 0.03 * Math.sin(v * 2.1) + go * 0.06) * u, (lerp(1.08, 0.735, come) + 0.018 * Math.sin(v * 5) + go * 0.33) * u, 0.05 * u);
    bird.g.rotation.y = -0.25;
    const flap = Math.sin(v * 11) * 0.55 + 0.1;
    bird.near.rotation.x = -flap; bird.far.rotation.x = Math.PI + flap; bird.far.scale.set(1, -1, 1);
    bird.head.rotation.y = Math.PI * 0.85 * inOut(v, 4.0, 0.4, 5.4, 0.4);
  } };
}
export const SCENES = { 'q-motorbike-coast': make };
