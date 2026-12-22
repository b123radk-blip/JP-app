// 海 sea (w1201190): open water at dusk. Long swells (five travelling sines, whole periods in the 8 s loop) roll toward
// the viewer from a horizon with the last orange light, its path broken into glitter. A small lighthouse on a dark rock at
// the right turns its lamp once per loop: the beam sweeps left over the water from 2 s to 6 s, lighting the crests. The
// main swell breaks white on the rock three times a loop; a tiny ship's light rides far out.
import * as THREE from 'three';
import { acts, rand } from './timeline.js';
import { places } from './helpers.js';
import { water, horizon, lighthouse, beam, ship, mist, WAVES, yBase, zAt, seaX, seaD } from './q-sea-dusk-parts.js';
const LOOP = 8, TAU = Math.PI * 2, RS = 0.36, RX = 1.24, DROPS = 130;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), sea = new THREE.Group();
  sea.position.copy(L(0, 0, 0)); sea.scale.setScalar(u); sea.name = 'scene'; group.add(sea);
  const W = water(), H = horizon(), house = lighthouse(), light = beam(), boat = ship();
  const spray = mist(DROPS);
  house.group.position.set(RX, yBase(RS) - 0.014, zAt(RS));
  sea.add(W.mesh, H, house.group, light, boat, spray.mesh);
  W.uniforms.uLamp.value.set(RX, zAt(RS)); W.uniforms.uRock.value.set(RX, zAt(RS) + 0.01);
  const lamp = new THREE.Vector3(RX, yBase(RS) - 0.014 + house.lampY, zAt(RS)), to = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  const main = WAVES[0], atRock = main.kx * seaX(RX, RS) + main.kd * seaD(RS) + main.p;
  const swell = (x, s, p) => { let y = 0; for (const w of WAVES) { const b = 0.5 * (Math.sin(w.kx * seaX(x, s) + w.kd * seaD(s) + w.n * p + w.p) + 1); y += w.a * (2 * b * b - 0.75); } return y * (1 - 0.7 * s); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? ((A.u % LOOP) + LOOP) % LOOP : A.v, p = v / LOOP * TAU;
    W.update(p); W.uniforms.uPh.value = p; H.material.uniforms.uPh.value = p;

    // the lamp turns once: right, toward us, left across the water, away
    const a = p - 0.5, dx = Math.cos(a), dz = Math.sin(a), k = (1 - 0.7 * Math.max(0, dx)) * (1 - 0.65 * Math.max(0, dz));
    to.set(RX + dx * 0.85, 0, zAt(RS) + dz * 0.4);
    to.y = yBase(Math.min(1, Math.max(0, (0.35 - to.z) / 0.7))) + 0.03;
    to.sub(lamp);
    light.position.copy(lamp); light.scale.set(to.length(), 1, 1); light.quaternion.setFromUnitVectors(X, to.normalize());
    light.material.uniforms.uK.value = k;
    W.uniforms.uDir.value.set(dx * 0.85, dz * 0.4).normalize(); W.uniforms.uBeamK.value = k;
    house.halo.scale.setScalar(0.75 + 0.9 * Math.pow(Math.max(0, dz), 6));

    // the main swell hits the rock: foam swells and drops are thrown up, then fall back
    const cyc = (atRock + main.n * p - Math.PI / 2) / TAU, age = (cyc - Math.floor(cyc)) * LOOP / main.n;   // s since the crest
    W.uniforms.uHit.value = Math.exp(-age * 2.2) + Math.exp(-(LOOP / main.n - age) * 6);
    for (let i = 0; i < DROPS; i++) {
      const f = age / (0.6 + 0.5 * rand(i, 1)), side = rand(i, 2) - 0.65, up = 0.05 + 0.13 * rand(i, 3) * (1 - Math.abs(side));
      const x = RX + side * 0.24 + side * 0.08 * f, z = zAt(RS) + 0.06 + 0.05 * rand(i, 4);
      spray.set(i, x, yBase(RS) - 0.01 + up * 4 * f * (1 - f), z, f < 1 ? (0.0025 + 0.007 * rand(i, 5) * rand(i, 6)) * Math.min(1, f * 6) * (1 - f * f) : 0);
    }
    spray.commit();

    const s = 0.8, bx = 0.42 + 0.025 * Math.sin(p);
    boat.position.set(bx, yBase(s) + swell(bx, s, p) + 0.012, zAt(s) + 0.012);
    boat.rotation.z = 0.12 * Math.sin(3 * p + 1);
  } };
}
export const SCENES = { 'q-sea-dusk': make };
