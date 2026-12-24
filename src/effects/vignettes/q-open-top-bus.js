// 見物 sightseeing (w1260000): a red open-top bus drives (in place) from right to left while the sights glide past behind it;
// four tourists on the upper deck turn their heads together to each one and point. Loop 10 s: 0-2.6 the five-roofed pagoda
// (the key picture, with 9.4-10: all eyes on it, arms up, camera raised); 3.7 bronze lion; 5.0 glass tower; 6.1 fountain;
// 7.0-8.2 a crooked little house where a man drinking tea looks back and waves, the camera flashes softly; 9.4 pagoda again.
// Grandfather photographs every sight about a second too late (flashes 3.4, 5.4, 7.8).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { bus, wheel, street, dash, sights, sunHat, camera, map, neighbour, DECK, AXLE, WHEELS, WIN } from './q-open-top-bus-parts.js';

const LOOP = 10, D = 0.62, SEE = 0.41, N = 5;
// how far the street has rolled, in sights: [second, sights]; a sight stands still-ish while it is being looked at
const KEYS = [[0, 0.02], [2.6, 0.12], [3.7, 0.97], [4.2, 1.07], [5.0, 1.97], [5.3, 2.07], [6.1, 2.97], [6.35, 3.07], [7.0, 3.97], [8.2, 4.06], [9.4, 4.98], [10, 5.02]];
const slope = (i) => { const n = KEYS.length - 1, a = KEYS[i ? i - 1 : n - 1], b = KEYS[i], c = KEYS[i < n ? i + 1 : 1], l = i ? (b[1] - a[1]) / (b[0] - a[0]) : (N + KEYS[0][1] - a[1]) / (LOOP - a[0]), r = (c[1] - b[1] + (i < n ? 0 : N)) / (c[0] - b[0] + (i < n ? 0 : LOOP)); return Math.min(l, r) * 1.2; };
function rolled(v) {
  let i = 0; while (i < KEYS.length - 2 && v >= KEYS[i + 1][0]) i++;
  const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1], h = t1 - t0, x = (v - t0) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * a + (x3 - 2 * x2 + x) * h * slope(i) + (-2 * x3 + 3 * x2) * b + (x3 - x2) * h * slope(i + 1);
}
// when everybody turns to sight k, and how high each one makes them look
const TURN = [9.0, 3.25, 4.55, 5.65, 6.6], UP = [0.86, 0.66, 0.98, 0.9, 0.7];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), tu = 0.55 * u;
  const road = street(u); road.position.copy(L(0, 0, 0)); road.rotation.x = 0.1; group.add(road);
  const dashes = Array.from({ length: 5 }, () => { const d = dash(u); group.add(d); return d; });
  const car = new THREE.Group(); car.name = 'bus-all'; group.add(car); car.position.copy(L(0, 0, 0));
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  car.add(bus(u));
  const wheels = WHEELS.map((x) => { const w = wheel(u); w.position.copy(P(x, AXLE, 0.155)); car.add(w); return w; });
  const views = sights(u).map((m, i) => { const g = new THREE.Group(); g.name = m.name + '-place'; g.add(m); group.add(g); m.scale.setScalar(i === 0 ? 1.1 : 1); if (i === 1) m.position.y = 0.11 * u; return { g, i }; });

  // the four tourists, and what they carry
  const folk = [
    { x: 0.67, o: { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'tee', top: 0xf2c230, bottom: 0x3a5a80 }, hat: [0xfaf2dc, 0x2a7ab0] },
    { x: 0.87, o: { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'tan', outfit: 'sweater', top: 0x2f8a6a, mustache: true }, hat: [0xe6d3a4, 0x5a4030] },
    { x: 1.07, o: { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0x4a6ab8, glasses: true } },
    { x: 1.25, o: { age: 'adult', hair: 'short', hairColor: 'auburn', skin: 'warm', outfit: 'dress', top: 0xe8704a }, hat: [0xe8c464, 0xb03030] },
  ].map((f, i) => {
    const t = toy(tu, f.o); car.add(t.group);
    if (f.hat) { const h = sunHat(u, t.dims.headR / u, ...f.hat); h.position.y = t.dims.headY + t.dims.headR * 0.02; h.rotation.x = -0.2; t.head.add(h); }
    return { ...f, t, i };
  });
  const cam = camera(u); folk[2].t.group.add(cam);
  const paper = map(u); folk[3].t.group.add(paper);
  const flash = glow(u, { color: 0xfff4dc, w: 0.3 }); car.add(flash);

  // the man at his window in the crooked house
  const man = neighbour(u); man.group.position.set(0, (WIN.y + 0.035) * u, -0.01 * u); man.group.scale.setScalar(1.15); views[4].g.add(man.group);
  const fades = views.map((s) => fader(s.g));
  const sh = shadow(u, { w: 1.2, d: 0.3 }); sh.position.copy(L(0.8, 0.0, 0.02)); group.add(sh);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, S = rolled(v), bob = Math.sin(v / LOOP * Math.PI * 2 * 9) * 0.004;
    car.position.copy(L(0, bob, 0)); sh.set(1);
    wheels.forEach((w) => { w.rotation.z = S / N * Math.PI * 2 * 6; });
    dashes.forEach((d, i) => { const x = 0.2 + ((i * 0.31 + S * D) % 1.55); d.position.copy(L(x, -0.022, 0.245)); d.userData.flies = true; d.scale.setScalar(Math.max(0.001, Math.min(1, (x - 0.22) / 0.1, (1.38 - x) / 0.1))); });
    const xs = views.map(({ g, i }) => {
      const k = ((S - i + 2.5) % N + N) % N - 2.5, x = SEE + k * D;
      g.position.copy(L(x, 0, -0.3));
      const a = EASE.smooth(between(x, 0.23, 0.39)) * (1 - EASE.smooth(between(x, 0.86, 1.02)));
      fades[i](a); g.visible = a > 0.01;
      return x;
    });
    // what everybody is looking at: hand over from sight to sight together
    let tx = 0, ty = 0, turn = 0, cur = 0;
    const order = [1, 2, 3, 4, 0];
    tx = xs[0]; ty = UP[0];
    for (const k of order) { const q = EASE.smooth(between(v, TURN[k], TURN[k] + 0.4)); if (q > 0) { tx = lerp(tx, xs[k], q); ty = lerp(ty, UP[k], q); if (q > 0.5) cur = k; turn = Math.max(turn, Math.sin(Math.PI * q)); } }
    for (const f of folk) {
      const { t: p, i } = f, dx = tx - f.x, face = -0.25;
      p.reset(); p.idle(t + i * 1.7, LOOP);
      p.group.position.copy(P(f.x, DECK - 0.01, i % 2 ? -0.02 : 0.03)); p.group.rotation.y = face + Math.max(-0.25, Math.min(0.25, dx * 0.4));
      p.face('smile', 1); p.blink(bump(v, 1.4 + i * 0.23, 0.18) + bump(v, 6.8 + i * 0.3, 0.18));
      const yaw = Math.max(-1.0, Math.min(0.9, Math.atan2(dx, 0.42))) - p.group.rotation.y * 0.5, pitch = (ty - 0.68) * 0.9;
      p.look(yaw, pitch, 0);
      p.lean(0, -Math.max(-0.08, Math.min(0.08, dx * 0.12)));
      // an arm out to the sight, on the side it is on
      const side = dx < 0.05 ? 'R' : 'L', s = side === 'R' ? -1 : 1, el = Math.atan2(ty - (DECK + 0.3), Math.abs(dx) + 0.12) + [-0.15, 0.85, 0, 1.0][i], n = p.dims.neck;
      const point = [s * (0.09 * tu + Math.cos(el) * 0.27 * tu), n - 0.05 * tu + Math.sin(el) * (i % 2 ? 0.34 : 0.27) * tu, 0.07 * tu], up = (1 - turn * 0.8) * (1 - 0.85 * inOut(v, 6.8, 0.4, 8.3, 0.4));
      if (i === 0 || i === 1) p.arm(side, point, up);
      if (i === 3) {
        p.arm('R', point, up);
        const h = new THREE.Vector3(0.11 * tu, n - 0.13 * tu, 0.21 * tu); p.arm('L', h, 1);
        paper.position.set(h.x - 0.01 * u, h.y + 0.035 * u, h.z + 0.028 * u); paper.rotation.set(-0.15, -0.1, -0.12);
      }
    }
    // grandfather: the camera comes up about a second after everybody else has looked
    const lift = Math.max(1 - EASE.smooth(between(v, 3.7, 4.1)), inOut(v, 4.7, 0.35, 5.6, 0.35), inOut(v, 7.0, 0.4, 8.2, 0.4), EASE.smooth(between(v, 9.5, 9.95)));
    const g = folk[2].t, n = g.dims.neck, c = new THREE.Vector3(-0.03 * tu, lerp(n - 0.18 * tu, n + 0.02 * tu, lift), lerp(0.2, 0.24, lift) * tu);
    cam.position.copy(c); cam.rotation.set(0, -0.35, lift * Math.max(-0.1, Math.min(0.4, -(ty - 0.6))));
    g.arm('R', [c.x - 0.045 * u, c.y - 0.012 * u, c.z + 0.006 * u], 1); g.arm('L', [c.x + 0.058 * u, c.y - 0.012 * u, c.z + 0.012 * u], 1);
    const fl = Math.max(bump(v, 3.35, 0.45), bump(v, 5.35, 0.45), bump(v, 7.75, 0.5));
    g.group.updateMatrix(); flash.position.copy(c).add(new THREE.Vector3(-0.09 * u, 0.02 * u, 0.03 * u)).applyMatrix4(g.group.matrix); flash.set(0.75 * fl);

    // the man: sips his tea, sees them looking, waves
    const seen = inOut(v, 6.9, 0.35, 8.6, 0.4), wv = inOut(v, 7.35, 0.35, 8.3, 0.35), sip = (1 - seen) * Math.max(0, Math.sin(v / LOOP * Math.PI * 2 * 4));
    man.head.rotation.set(-0.12 * sip, 0.5 * seen, -0.1 * wv);
    man.hold.position.y = (-0.072 + 0.03 * sip) * u; man.hold.rotation.x = -0.3 * sip;
    man.wave.visible = wv > 0.01; man.wave.rotation.set(0, 0, 0.3 * wv * Math.sin(v * 11)); man.wave.scale.setScalar(0.3 + 0.7 * wv);
  } };
}
export const SCENES = { 'q-open-top-bus': make };
