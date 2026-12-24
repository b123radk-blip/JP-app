// 乗り物 vehicle (w1600530): a flat poster. One small serious cat in a red scarf on everything you can ride: unicycle,
// scooter, tricycle, horse cart, little car, double bus, steam roller and last a snail cross the curved bridge without a
// break (each once in 10 s); a rowing boat and a paddle steamer below; a balloon and a red plane above. All bob on one
// beat. The unicycle drops behind the bus (1-4 s), pedals like mad and overtakes it (5-6.4 s).
import * as THREE from 'three';
import { acts, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import * as P from './q-vehicle-parade-parts.js';
const LOOP = 10, SIZE = 1.08, START = 0.25, END = 1.45;
// front to back along the bridge
const ORDER = ['scooter', 'tricycle', 'cart', 'car', 'unicycle', 'bus', 'roller', 'snail'];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (layers, name, parent = group) => { const m = P.paint(u, layers, name); parent.add(m); return m; };
  const flat = (layers, name, z) => { const m = add(layers, name); m.position.copy(L(0, 0, z)); return m; };
  flat(P.background(), 'sky-and-bridge', -0.06);
  const waves = [[0.125, 0.0, P.C.blue, -0.02], [0.085, 0.04, P.C.sea, 0.07], [0.038, 0.01, P.C.blue, 0.11]].map(([y, p, c, z], i) => flat(P.water(y, 0.016, p, c), 'water' + i, z));
  const fleet = P.fleet();
  let total = 0; const slot = {};
  for (const n of [...ORDER].reverse()) { const w = fleet[n].w * SIZE; slot[n] = total + w / 2; total += w + (n === 'snail' ? 0.035 : 0.004); }
  const rigs = ORDER.map((n) => { const g = new THREE.Group(); g.name = n; group.add(g); add(fleet[n].layers, n + '-body', g); return { n, g, ...fleet[n] }; });
  const horse = rigs.find((r) => r.n === 'cart').g, legs = [add(P.horseLegs(0.06, 0.125), 'legs-a', horse), add(P.horseLegs(0.075, 0.11), 'legs-b', horse)];
  legs.forEach((m, i) => { m.position.z = -0.0005 * u * (i + 1); });
  // the unicycle's two pedalling legs: a stroke one unit long, aimed from the hip at its pedal each frame
  const uni = rigs.find((q) => q.n === 'unicycle').g, pedals = [0, 1].map((i) => { const leg = add([[P.line([[0, 0], [0, -1]], 0.16), i ? P.C.sea : P.C.ink]], 'leg' + i, uni), foot = add([[P.circ(0.011, 0, 0, 1.3, 0.8), i ? P.C.sea : P.C.ink]], 'foot' + i, uni); leg.position.z = foot.position.z = (i ? 0.007 : 0.005) * u; return { leg, foot }; });
  const boat = new THREE.Group(), ship = new THREE.Group(), air = new THREE.Group(), jet = new THREE.Group();
  for (const [g, name, layers] of [[boat, 'rowboat', P.rowboat()], [ship, 'steamer', P.steamer()], [air, 'balloon', P.balloon()], [jet, 'plane', P.plane()]]) { g.name = name; group.add(g); add(layers, name + '-body', g); }
  const oar = add(P.oar(), 'oar', boat); oar.position.set(0.02 * u, 0.072 * u, 0.008 * u);
  const prop = add(P.propeller(), 'propeller', jet); prop.position.set(0.124 * u, 0.034 * u, 0.006 * u);
  // every wheel is one instance of one wheel
  const one = P.paint(1, P.wheelGeometry(), 'wheels'), count = rigs.reduce((s, r) => s + r.wheels.length, 1);
  const wheels = new THREE.InstancedMesh(one.geometry, one.material, count); wheels.name = 'wheels'; wheels.frustumCulled = false; group.add(wheels);
  const puff = new THREE.InstancedMesh(P.paint(1, [[P.circ(1), P.C.cream]], 'puffs').geometry, one.material, 6); puff.name = 'puffs'; puff.frustumCulled = false; group.add(puff);
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, beat = Math.abs(Math.sin(ph * Math.PI * 20));
    // the unicycle: slips back behind the bus, then races ahead again
    const lag = inOut(v, 0.6, 3.6, 4.9, 1.5), mad = inOut(v, 4.8, 0.3, 6.2, 0.4);
    let w = 0, p = 0;
    const smoke = (x, y, z, k) => { const g = (ph * 10 + k / 3) % 1; puff.setMatrixAt(p++, M.makeScale(S.x = (0.008 + 0.016 * g) * u * (1 - g * g), S.x, 1).setPosition(L(x - 0.07 * g, y + 0.08 * g, z))); };
    for (const r of rigs) {
      let s = slot[r.n] + ph * total + 0.62; if (r.n === 'unicycle') s -= 0.37 * lag;
      s = ((s % total) + total) % total;
      const x = START + s, on = Math.max(0.001, Math.min(1, (x - START) / 0.05, (END - x) / 0.05));
      const slope = Math.atan((P.deckY(x + 0.02) - P.deckY(x - 0.02)) / 0.04);
      r.g.visible = x < END && on > 0.3;
      const k = x < END ? on * SIZE : 0.001;
      r.g.position.copy(L(Math.min(END, x), P.deckY(x) + 0.008 * beat, r.n === 'unicycle' ? 0.035 : -0.02 + 0.003 * ORDER.indexOf(r.n)));
      r.g.rotation.z = slope + (r.n === 'unicycle' ? -0.3 * mad + 0.05 * Math.sin(ph * Math.PI * 30) : 0);
      r.g.scale.setScalar(k); r.g.updateMatrix();
      for (const [wx, wy, wr] of r.wheels) {
        const turns = Math.round(total / (2 * Math.PI * wr * SIZE)), a = -Math.PI * 2 * (turns * ph + (r.n === 'unicycle' ? 7 * between(v, 4.8, 6.4) : 0));
        M.makeRotationZ(a).scale(S.set(wr * u, wr * u, 1)).setPosition(wx * u, wy * u, 0.004 * u);
        wheels.setMatrixAt(w++, r.g.visible ? W.multiplyMatrices(r.g.matrix, M) : R.makeScale(0, 0, 0));
      }
      if (r.n === 'roller') for (let i = 0; i < 3; i++) smoke(Math.min(END, x) + 0.04, P.deckY(x) + 0.25, -0.03, i);
    }
    pedals.forEach((d, i) => {
      const a = -Math.PI * 2 * (8 * ph + 7 * between(v, 4.8, 6.4)) + i * Math.PI, fx = 0.024 * Math.cos(a), fy = 0.046 + 0.024 * Math.sin(a), hx = -0.004, hy = 0.14, len = Math.hypot(fx - hx, fy - hy);
      d.foot.position.set(fx * u, fy * u, d.leg.position.z); d.leg.position.set(hx * u, hy * u, d.leg.position.z); d.leg.rotation.z = Math.atan2(fx - hx, hy - fy); d.leg.scale.set(0.085, len, 1);
    });
    legs.forEach((m, i) => { m.position.x = (i ? -1 : 1) * 0.012 * u * Math.sin(ph * Math.PI * 24); m.position.y = 0.01 * u * Math.max(0, (i ? -1 : 1) * Math.cos(ph * Math.PI * 24)); });
    const sway = Math.sin(ph * Math.PI * 2), bob = 0.01 * beat;
    boat.position.copy(L(0.46 + 0.1 * sway, 0.063 + bob, 0.05)); boat.scale.setScalar(1.12); boat.rotation.z = 0.03 * Math.sin(ph * Math.PI * 10);
    oar.rotation.z = 0.5 * Math.sin(ph * Math.PI * 14) - 0.1;
    ship.position.copy(L(1.12 - 0.09 * sway, 0.062 + bob, 0.052)); ship.rotation.z = -0.02 * Math.sin(ph * Math.PI * 10);
    ship.updateMatrix(); M.makeRotationZ(-Math.PI * 2 * 7 * ph).scale(S.set(0.04 * u, 0.04 * u, 1)).setPosition(-0.115 * u, 0.036 * u, 0.006 * u); wheels.setMatrixAt(w++, W.multiplyMatrices(ship.matrix, M));
    for (let i = 0; i < 3; i++) smoke(1.12 - 0.09 * sway - 0.065, 0.27, 0.05, i);
    air.position.copy(L(0.43 + 0.07 * Math.sin(ph * Math.PI * 2 + 1.5), 0.705 + 0.008 * Math.sin(ph * Math.PI * 4) + bob, -0.03)); air.scale.setScalar(0.95);
    const f = (ph + 0.55) % 1, jx = lerp(0.2, 1.46, f), on = Math.max(0.001, Math.min(1, f * 14, (1 - f) * 14));
    jet.visible = on > 0.3; jet.position.copy(L(jx, 1.052 + 0.006 * Math.sin(f * Math.PI * 2) + bob * 0.5, 0)); jet.scale.setScalar(0.98 * on); jet.rotation.z = 0.06 * Math.cos(f * Math.PI * 2);
    prop.scale.y = 0.25 + 0.75 * Math.abs(Math.cos(ph * Math.PI * 25));
    waves.forEach((m, i) => { m.position.x = L(0, 0, 0).x + (i % 2 ? -1 : 1) * 0.007 * u * Math.sin(ph * Math.PI * 4 + i); });
    wheels.instanceMatrix.needsUpdate = true; puff.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-vehicle-parade': make };
