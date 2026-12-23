// まっすぐ straight ahead (w1580600): a leaning model of a summer plain. Two small cars wait at a fork. The blue one takes the
// dirt road that winds left and right and left over the fields; the red one drives the ruler-straight pale road, never turning,
// smaller and smaller, down to the sea (1.0-6.0) and stops at the lighthouse, whose lamp lights (6.2). Held to 9.0, the blue
// one still in its loops; both cars fade and are back at the fork. Loop 10 s.
import * as THREE from 'three';
import { acts, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader } from './scene-kit.js';
import { at, persp, NORMAL, SHORE, STRAIGHT, winding, land, sea, roads, trees, houses, lighthouse, car } from './q-straight-road-parts.js';

const LOOP = 10, START = 0.11;
// ease away, hold one speed, ease to a stop: 0..1 over 0..1
const drive = (k, a = 0.18) => (k < a ? k * k / (2 * a) : k > 1 - a ? 1 - a - (1 - k) * (1 - k) / (2 * a) : k - a / 2) / (1 - a);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const U = { ph: { value: 0 } };
  set.add(land(u, U), sea(u, U), roads(u), trees(u), houses(u));
  const tower = lighthouse(u); tower.position.copy(at(STRAIGHT + 0.07, SHORE - 0.005).multiplyScalar(u)); set.add(tower);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.036 * u, 36), new THREE.MeshBasicMaterial({ color: 0xffffff })); sun.name = 'sun'; sun.position.set(1.2 * u, 1.06 * u, -0.34 * u); set.add(sun);
  const halo = glow(u, { color: 0xfff6d8, w: 0.3, power: 2 }); halo.position.copy(sun.position); halo.set(0.8); set.add(halo);
  const shine = glow(u, { color: 0xffd86a, w: 0.34, power: 1.6 }); shine.position.copy(tower.position); shine.position.y += 0.2 * u; shine.position.z += 0.04 * u; set.add(shine);
  const cars = [0x1f6fe0, 0xe0301e].map((c) => { const g = car(u, c); set.add(g); return { g, fade: fader(g) }; });
  // the blue one's way: from the fork along the dirt road, measured by length on the map
  const len = winding.getLength(), run = SHORE - 0.055 - START;
  const f = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3(), m = new THREE.Matrix4();
  const put = (c, x, s, dx, ds, lane) => {
    const k = (persp(s) + 0.22) * 0.86;
    f.copy(at(x + dx * 0.01, s + ds * 0.01)).sub(at(x, s)).normalize(); r.crossVectors(f, NORMAL).normalize(); up.crossVectors(r, f);
    c.g.quaternion.setFromRotationMatrix(m.makeBasis(f, up, r));
    c.g.position.copy(at(x, s, 0.012)).addScaledVector(r, lane * k).multiplyScalar(u);
    c.g.scale.setScalar(k);
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    U.ph.value = v / LOOP;
    const back = v >= 9.45, shown = back ? between(v, 9.45, 9.9) : 1 - between(v, 9.0, 9.45);
    const k = back ? 0 : drive(between(v, 0.9, 6.0));
    put(cars[1], STRAIGHT, START + run * k, 0, 1, 0.034);
    // the blue car covers about as much road, and goes on round its bends while the red one waits
    const gone = back ? 0 : (run * drive(between(v, 0.9, 6.0)) + 0.34 * between(v, 5.6, 9.45)) / len;
    const p = winding.getPointAt(Math.min(0.98, gone)), d = winding.getTangentAt(Math.min(0.98, gone));
    const merge = 1 - between(gone, 0, 0.16), bend = 1 - merge;      // it starts beside the red one, then peels off to the left
    put(cars[0], lerp(p.x, STRAIGHT - 0.036, merge), lerp(p.y, START + gone * len, merge), d.x * bend, d.y * bend + merge, 0);
    cars.forEach((c) => c.fade(shown));
    const lit = between(v, 6.1, 6.6) * (1 - between(v, 9.0, 9.6));
    tower.userData.lamp.color.setRGB(lerp(0.25, 1, lit), lerp(0.3, 0.9, lit), lerp(0.36, 0.4, lit));
    shine.set(lit * (0.85 + 0.15 * Math.sin(v * 3)));
  } };
}
export const SCENES = { 'q-straight-road': make };
