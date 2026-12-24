// 楽しむ to enjoy (w1207270): a roller-coaster car seen from the front. Grandfather enjoys it; his grandson and two young
// women do not. 10 s loop: the climb (0..3, they cling, he looks round and points out the view), a stop at the top
// (3..3.8), the drop (3.8: track rears up behind, hair stands up, three screams, both his arms up), a curve where all tip
// and he waves at us (5.8..7), the steep descent with his arms high and radiant (7..9.1, the held picture), level (10).
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { car, track, clouds, fair, flatCap, bowTie, wild, BAR } from './q-coaster-grandpa-parts.js';

const LOOP = 10, STEPS = 400;
// sleepers passed since the start: creeping, standing at the top, rushing; a whole number over the loop
const speed = (v) => 1.3 * (1 - inOut(v, 2.7, 0.4, 9.3, 0.6)) + 4.2 * inOut(v, 3.75, 0.7, 9.1, 0.8);
const RUN = [0];
for (let i = 1; i <= STEPS; i++) RUN.push(RUN[i - 1] + speed(((i - 0.5) / STEPS) * LOOP) * (LOOP / STEPS));
const SCALE = Math.round(RUN[STEPS]) / RUN[STEPS];
const travel = (v) => { const x = (v / LOOP) * STEPS, i = Math.min(STEPS - 1, Math.floor(x)); return lerp(RUN[i], RUN[i + 1], x - i) * SCALE; };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0, 0, 0)); group.add(world);
  const way = track(u), sky = clouds(u), park = fair(u); world.add(sky.mesh, park.group);
  // the track under the climbing car leans with it
  const hill = new THREE.Group(), lie = new THREE.Group(); hill.position.set(0.8 * u, 0.1 * u, 0); lie.position.set(-0.8 * u, -0.1 * u, 0); world.add(hill); hill.add(lie); lie.add(way.mesh);
  // the car rocks round a point in its middle
  const rock = new THREE.Group(); rock.position.set(0.8 * u, 0.36 * u, 0); world.add(rock);
  const ride = new THREE.Group(); ride.position.y = -0.3 * u; rock.add(ride); ride.add(car(u));

  const rider = (o, x, hips, z, s, bar) => {
    const t = toy(u, o), A = AGES[o.age], home = new THREE.Vector3(x * u, (hips - (A.seat + A.legR * 0.95) * s) * u, z * u);
    t.group.scale.setScalar(s); t.group.position.copy(home); ride.add(t.group);
    // a point of the car -> the rider's own frame
    const own = (p) => [(p[0] * u - home.x) / s, (p[1] * u - home.y) / s, (p[2] * u - home.z) / s];
    return { t, A, x, hips, z, s, own, grip: (e) => own([x + e * 0.085, BAR[bar][0] + 0.012, BAR[bar][1]]) };
  };
  const pale = 0xf3ded6;
  const gran = rider({ age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: 0xffffff, skin: 'warm', outfit: 'sweater', top: 0xf6c02c, bottom: 0x6b5a48 }, -0.2, 0.31, 0.08, 1.22, 'front');
  const boy = rider({ age: 'adult', hair: 'short', hairColor: 'brown', skin: pale, outfit: 'tee', top: 0x2f7fd0, bottom: 0x333a52 }, 0.24, 0.3, 0.04, 1.08, 'front');
  const girls = [
    rider({ age: 'adult', hair: 'ponytail', hairColor: 'black', skin: pale, outfit: 'sweater', top: 0x4aa878, bottom: 0x3a3a48 }, -0.33, 0.57, -0.23, 0.96, 'back'),
    rider({ age: 'adult', hair: 'bob', hairColor: 'chestnut', skin: pale, outfit: 'sweater', top: 0x9a6ac8, bottom: 0x3a3a48 }, 0.39, 0.57, -0.23, 0.96, 'back'),
  ];
  flatCap(gran.t, u); bowTie(gran.t, u, 0.228, 0.102);
  const young = [boy, ...girls], wilds = young.map((r, i) => wild(r.t, u, [0x6a4630, 0x1d181c, 0x8a4a2c][i], i + 2));
  const wind = many([[new THREE.CapsuleGeometry(0.0035 * u, 0.09 * u, 3, 6), 0xffffff]], 16, 0.9); wind.name = 'wind'; wind.userData.flies = true;
  wind.material.transparent = true; wind.material.opacity = 0.7; world.add(wind);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const down = inOut(v, 3.75, 0.75, 9.15, 0.85), climb = 1 - inOut(v, 2.7, 0.6, 9.2, 0.8), bend = inOut(v, 5.7, 0.5, 6.7, 0.5);
    const fast = inOut(v, 3.9, 0.7, 9.1, 0.8), shake = Math.sin(v * Math.PI * 2 * 4.2) * fast;
    way.step(lerp(0.12, 1.12, down), travel(v)); hill.rotation.z = 0.12 * climb; hill.position.y = (0.1 + 0.02 * climb) * u;
    sky.step(0.1 * down - 0.02 * climb * Math.min(v / 3, 1), ph);
    park.step(-0.04 * inOut(v, 0.3, 2.8, 3.8, 1), ph);
    rock.rotation.set(-0.1 * climb + 0.17 * down, 0.2 - 0.14 * down - 0.14 * bend, 0.11 * climb + 0.2 * bend); rock.scale.setScalar(1.06);
    rock.position.y = (0.36 + 0.006 * shake + 0.004 * Math.sin(v * Math.PI * 2 * 2) * climb) * u;

    // grandfather: looks about, points out the view, then throws both arms up
    const g = gran.t, up = inOut(v, 3.85, 0.55, 9.2, 0.7), point = inOut(v, 1.5, 0.45, 2.9, 0.45), wave = inOut(v, 5.75, 0.35, 6.85, 0.4);
    g.reset(); g.idle(t, LOOP); g.sit(1);
    g.lean(-0.03 * down, 0.14 * bend);
    g.face(v > 3.8 && v < 9.5 ? 'happy' : 'smile', 1); g.blink(bump(v, 0.9, 0.18));
    g.look(-0.55 * inOut(v, 0.3, 0.45, 1.25, 0.4) - 0.45 * point + 0.5 * inOut(v, 2.95, 0.35, 3.6, 0.35), 0.05 + 0.12 * up, -0.08 * up);
    const R = gran.grip(-1), Lg = gran.grip(1), sh = 0.515 - 0.27, hy = gran.A.seat + gran.A.legR * 0.95 + sh;
    const mix = (a, b, k) => a.map((n, i) => lerp(n, b[i], k));
    const high = (e) => [e * 0.215 * u, (hy + 0.25 + 0.012 * Math.sin(v * 9 + e) * up) * u, 0.04 * u];
    g.arm('R', mix(mix(R, [-0.34 * u, (hy + 0.14) * u, 0.08 * u], point), high(-1), up * (1 - 0.9 * wave)), 1);
    const waving = [(0.21 + 0.065 * Math.sin((v - 5.75) * Math.PI * 2 * 2)) * u, (hy + 0.12) * u, 0.2 * u];
    g.arm('L', mix(mix(Lg, high(1), up), waving, wave), 1);

    young.forEach((r, i) => {
      const p = r.t, fear = inOut(v, 3.8 + i * 0.07, 0.4, 9.1 + i * 0.1, 0.6), dread = 1 - fear;
      p.reset(); p.idle(t + i, LOOP); p.sit(1);
      p.lean(lerp(0.12, -0.09, fear), (0.2 + 0.03 * i) * bend + 0.02 * shake);
      p.arm('L', r.grip(1), 1); p.arm('R', r.grip(-1), 1);
      if (fear > 0.4) { p.face('surprised', 1); p.blink(1); } else { p.face('worried', 0.5 + 0.5 * Math.min(1, v / 2)); p.blink(bump(v, 1.2 + i * 0.6, 0.18)); }
      // at the top the grandson looks at him
      const see = i === 0 ? inOut(v, 2.9, 0.4, 3.6, 0.3) : 0;
      p.look(-0.6 * see + (0.09 * Math.sin(v * 11 + i * 2)) * fear + 0.04 * Math.sin(v * 17 + i) * dread * climb, -0.1 * dread + 0.12 * fear, (i - 1) * 0.08 * fear);
      wilds[i](fear, 0.12 * Math.sin(v * Math.PI * 2 * 3 + i * 2));
    });

    for (let k = 0; k < 16; k++) {
      const f = (v * 1.7 + k * 0.618) % 1, e = k % 2 ? 1 : -1;
      const x = 0.8 + e * (0.42 + 0.13 * ((k * 0.37) % 1) + 0.1 * f), y = 0.2 + 0.75 * ((k * 0.29) % 1) + 0.28 * f;
      wind.set(k, x * u, y * u, 0.05 * u, fast * Math.sin(Math.PI * f), -e * 0.5);
    }
    wind.commit();
  } };
}
export const SCENES = { 'q-coaster-grandpa': make };
