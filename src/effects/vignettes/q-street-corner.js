// 角 corner of a street (w1206110): a model of an old quarter in late sun, the sharp corner house in the middle facing us.
// 10 s loop: 0.3-3.0 a red car comes down the right-hand street on the left of the road, slowing, blinker going; 3.0-4.6 it
// turns right round the corner house; 4.6-6.8 away up the other street. As it passes (3.6-4.6) the shop windows and the
// awning lamps light up warm and stay so till 9.0. A walker with a dog comes round the same corner the same way.
import * as THREE from 'three';
import { acts } from './timeline.js';
import { places, between } from './helpers.js';
import { still, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow, fader } from './scene-kit.js';
import { path, ground, building, awning, quarter, carParts, wheels, parked, LANE } from './q-street-corner-parts.js';

const LOOP = 10, TILT = 0.5;
const KEYS = [[0.2, 0], [1.4, 0.42], [3.0, 0.74], [4.6, 1.02], [5.6, 1.3], [6.8, 1.74]];
const along = (v) => { let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++; const [a, b] = [KEYS[i], KEYS[i + 1]]; return a[1] + (b[1] - a[1]) * between(v, a[0], b[0]); };
const carS = (v) => (along(v - 0.25) + along(v) * 2 + along(v + 0.25)) / 4;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0.76, 0.3, -0.03)); world.rotation.x = TILT; world.scale.setScalar(1.06); group.add(world);
  const house = building(u), aw = awning(u), town = quarter(u);
  world.add(ground(u), house.walls, house.up, house.shop, aw.cloth, aw.bulbs, town.still, town.lamp, parked(u));
  // the red car
  const car = new THREE.Group(); car.name = 'car'; world.add(car);
  car.add(still(u, carParts(0xe0241c), 'car-body', { glow: 0.34, roughness: 0.35 }));
  const axles = [-0.065, 0.065].map((x) => { const g = new THREE.Group(), m = still(u, wheels(0), 'wheels', { glow: 0.2 }); m.position.y = -0.028 * u; g.add(m); g.position.set(x * u, 0.028 * u, 0); car.add(g); return g; });
  const amber = new THREE.MeshBasicMaterial({ color: 0x6a3a08 });
  const blink = new THREE.Group(); blink.name = 'blinkers'; car.add(blink);
  for (const x of [0.1, -0.105]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014 * u, 10, 8), amber); m.position.set(x * u, 0.064 * u, 0.053 * u); m.name = 'blinker'; blink.add(m); }
  const halo = glow(u, { color: 0xffa020, w: 0.09 }); halo.position.set(0.1 * u, 0.07 * u, 0.065 * u); car.add(halo);
  const sh = shadow(u, { w: 0.27, d: 0.15 }); world.add(sh);
  // the walker and the dog
  const man = new THREE.Group(); man.name = 'walker'; world.add(man);
  man.add(still(u, [[pillow(0.038, 0.062, 0.032, 0.7).translate(0, 0.077, 0), 0x2b55a0], [G.sphere(0.019, 0, 0.128, 0), 0xf0c098], [G.sphere(0.0205, -0.004, 0.134, 0, 1, 0.85, 1), 0x3a2418]], 'walker-body'));
  const legs = [-0.01, 0.01].map((z) => { const g = new THREE.Group(); g.add(still(u, [[G.capsule(0.0075, 0.038, 0, -0.026, 0), 0x2a2630]], 'leg')); g.position.set(0, 0.052 * u, z * u); man.add(g); return g; });
  const dog = new THREE.Group(); dog.name = 'dog'; world.add(dog);
  dog.add(still(u, [[pillow(0.06, 0.028, 0.028, 0.8).translate(0, 0.036, 0), 0xfaf4e8], [G.sphere(0.018, 0.034, 0.058, 0), 0xfaf4e8], [G.sphere(0.008, 0.052, 0.054, 0, 1.3, 1, 1), 0x8a5a34], [G.sphere(0.008, 0.028, 0.072, 0.012, 0.8, 1.4, 0.6), 0x8a5a34], [G.sphere(0.008, 0.028, 0.072, -0.012, 0.8, 1.4, 0.6), 0x8a5a34], [G.capsule(0.005, 0.022, -0.036, 0.056, 0, 0.6), 0xfaf4e8]], 'dog-body'));
  const paws = [[0.018, 0], [-0.018, Math.PI]].map(([x, ph]) => { const g = new THREE.Group(); g.add(still(u, [[G.capsule(0.005, 0.018, 0, -0.013, -0.009), 0xfaf4e8], [G.capsule(0.005, 0.018, 0, -0.013, 0.009), 0xfaf4e8]], 'paws')); g.position.set(x * u, 0.028 * u, 0); g.userData.ph = ph; dog.add(g); return g; });
  const manFade = fader(man), dogFade = fader(dog);
  // warm light on the pavement
  const pool = glow(u, { color: 0xffb050, w: 0.62, h: 0.34 }); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.006 * u, 0.06 * u); world.add(pool);
  const lampGlow = glow(u, { color: 0xffd080, w: 0.14 }); lampGlow.position.copy(town.lamp.position); world.add(lampGlow);

  const road = path(LANE, 0.13, 0.63), walk = path(0.072, 0.1, 0.7);
  const dim = new THREE.Color(0x2c3c52), warm = new THREE.Color(0xffc56a), dimUp = new THREE.Color(0x35485e), warmUp = new THREE.Color(0xffd894), off = new THREE.Color(0x8a7a60), on = new THREE.Color(0xfff0c0);
  const put = (o, P, s, lift = 0) => { const a = P.at(Math.max(0, Math.min(P.len, s))), b = P.at(Math.max(0, Math.min(P.len, s + 0.012))), c = P.at(Math.max(0, Math.min(P.len, s - 0.012))); o.position.set(a.x * u, lift * u, a.z * u); o.rotation.y = Math.atan2(-(b.z - c.z), b.x - c.x); return a; };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const s = carS(v) / 1.74 * road.len, a = put(car, road, s);
    const seen = between(s, 0, 0.09) * (1 - between(s, road.len - 0.09, road.len));
    car.scale.setScalar(Math.max(0.001, seen) * 1.12); car.visible = seen > 0.01;
    for (const g of axles) g.rotation.z = -s / 0.031;
    const bl = between(v, 1.0, 1.2) * (1 - between(v, 4.4, 4.6)) * (0.5 + 0.5 * Math.tanh(3 * Math.sin((v - 1) * Math.PI * 2 * 1.4)));
    amber.color.setHex(0x8a4a08).lerp(warmUp.clone().set(0xffc030), bl); halo.set(bl * 0.9 * seen, 0);
    sh.position.set(a.x * u + 0.03 * u, 0.004 * u, a.z * u + 0.018 * u); sh.rotation.set(-Math.PI / 2, 0, car.rotation.y); sh.set(0.6 * seen, 0);
    // walker and dog, round the pavement: they reach the corner late in the loop
    const w = ((v + 10 - 6.6) / LOOP + 0.5) % 1, ws = w * walk.len, ds = ws + 0.075;
    put(man, walk, ws, 0.002 * Math.abs(Math.sin(ws * 70))); put(dog, walk, ds);
    man.scale.setScalar(1.15); dog.scale.setScalar(1.15);
    legs.forEach((g, i) => { g.rotation.z = 0.55 * Math.sin(w * Math.PI * 2 * 14 + i * Math.PI); });
    for (const g of paws) g.rotation.z = 0.6 * Math.sin(w * Math.PI * 2 * 22 + g.userData.ph);
    manFade(between(ws, 0, 0.1) * (1 - between(ws, walk.len - 0.12, walk.len))); dogFade(between(ds, 0, 0.1) * (1 - between(ds, walk.len - 0.12, walk.len)));
    const lit = between(v, 3.5, 4.6) * (1 - between(v, 9.0, 9.9));
    house.shop.material.color.copy(dim).lerp(warm, lit); house.up.material.color.copy(dimUp).lerp(warmUp, lit * 0.75);
    aw.bulbs.material.color.copy(off).lerp(on, lit); town.lamp.material.color.copy(off).lerp(on, lit);
    pool.set(0.55 * lit, 0); lampGlow.set(0.8 * lit, 0);
  } };
}
export const SCENES = { 'q-street-corner': make };
