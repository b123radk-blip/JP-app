// デパート department store (w1083590): a grand old store cut open in the evening: perfume and jewels, hats and bags,
// clothes, pots and dishes, shoes, one above the other, joined by zigzag escalators that never stop. Loop 10 s: a woman
// in a yellow coat shops her way up, one more paper bag on every floor (0-4.7), tries a red shoe at the mirror on the
// fifth floor (5.1-5.8), turns with bags on both arms (5.8-6.3), held (6.3-8.5), takes the lift down (8.5-9.5), walks back.
import * as THREE from 'three';
import { acts, lerp, EASE, rand, inOut, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { F, FH, X1, box, cyl, orb, turned, shell, lit, goods, mirror, shopperGeo, bag } from './q-store-floors-parts.js';

const LOOP = 10, ESC = [0.72, 0.9], LIFT = 1.165, smooth = EASE.smooth;
const STEPS = 9;
const ends = (i) => (i % 2 ? [ESC[1], ESC[0]] : ESC);        // escalator i goes from floor i to i + 1

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'store'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(shell(), lit(), goods());

  // escalators: a steel side, a black handrail, and the steps that run
  const P = [];
  for (let i = 0; i < 4; i++) {
    const [a, b] = ends(i), dx = b - a, len = Math.hypot(dx, FH), ang = Math.atan2(FH, dx), mx = (a + b) / 2, my = F(i) + FH / 2;
    for (const z of [-0.055, 0.005]) {
      P.push([box(len, 0.018, 0.006, 0, 0, 0).rotateZ(ang).translate(mx, my - 0.008, z), 0xaab6c4]);
      P.push([box(len, 0.007, 0.008, 0, 0, 0, 0.002).rotateZ(ang).translate(mx, my + 0.046, z), 0x22222a]);
      for (const k of [0.04, 0.5, 0.96]) P.push([cyl(0.0022, 0.0022, 0.05, a + dx * k, F(i) + FH * k + 0.022, z, 6), 0xd9dee8]);
    }
  }
  root.add(still(1, P, 'escalators', { glow: 0.25 }));
  const stepMesh = still(1, [[box(0.027, 0.012, 0.056, 0, 0, 0, 0.002), 0x8b93a2], [box(0.027, 0.003, 0.058, 0, 0.007, 0, 0.001), 0xf2d060]], 'step', { glow: 0.2 });
  const steps = new THREE.InstancedMesh(stepMesh.geometry, stepMesh.material, STEPS * 4); steps.name = 'steps'; steps.frustumCulled = false; root.add(steps);

  // little shoppers: two on every escalator, two browsing on every floor
  const sg = shopperGeo(), N = 18, crowd = new THREE.InstancedMesh(sg.geometry, sg.material, N); crowd.name = 'shoppers'; crowd.frustumCulled = false; root.add(crowd);
  const coats = [0x4a7ab8, 0xb0506a, 0x5a9a6a, 0x8a6ab0, 0x9aa0ac, 0xc07a4a];
  for (let i = 0; i < N; i++) crowd.setColorAt(i, new THREE.Color(coats[i % coats.length]));
  const BROWSE = [[0.47, 0], [1.06, 0], [0.49, 1], [1.08, 1], [0.5, 2], [1.04, 2], [0.45, 3], [1.04, 3], [0.82, 4], [1.0, 4]];

  // the lift: a gold car in a shaft at the right
  const shaft = []; for (const s of [-1, 1]) shaft.push([box(0.005, F(5) - 0.035, 0.005, LIFT + s * 0.052, F(5) / 2 + 0.017, 0.03, 0.001), 0xd9a944]);
  for (let i = 0; i < 5; i++) shaft.push([box(0.1, 0.006, 0.006, LIFT, F(i) + 0.135, 0.03, 0.001), 0xd9a944]);
  root.add(still(1, shaft, 'lift shaft', { glow: 0.3 }));
  const car = still(1, [[box(0.096, 0.01, 0.09, 0, 0.001, 0), 0xd9a944], [box(0.096, 0.014, 0.09, 0, 0.128, 0), 0xd9a944], [box(0.092, 0.118, 0.006, 0, 0.064, -0.042), 0xffe3a0],
    [box(0.005, 0.118, 0.005, -0.045, 0.064, 0.042, 0.001), 0xd9a944], [box(0.005, 0.118, 0.005, 0.045, 0.064, 0.042, 0.001), 0xd9a944]], 'lift car', { glow: 0.45 });
  root.add(car);

  // the woman in the yellow coat
  const her = new THREE.Group(); her.name = 'woman'; root.add(her);
  const turnG = new THREE.Group(); turnG.name = 'turn'; her.add(turnG);
  const Y = 0xffd414, SK = 0xf4c8a4;
  turnG.add(still(1, [
    [turned([[0.001, 0.03], [0.034, 0.03], [0.03, 0.044], [0.017, 0.088], [0.019, 0.1], [0.01, 0.108], [0.001, 0.108]], 0, 0, 0, 20), Y],
    [orb(0.0205, 0, 0.128, 0, 1, 1, 1, 18), SK], [orb(0.022, 0, 0.135, -0.006, 1.04, 0.95, 1, 18), 0x4a2618], [orb(0.012, 0, 0.152, -0.018), 0x4a2618],
    [orb(0.0028, -0.007, 0.128, 0.0198), 0x2a1a18], [orb(0.0028, 0.007, 0.128, 0.0198), 0x2a1a18],
    ...[-1, 1].flatMap((h) => [[new THREE.CylinderGeometry(0.0062, 0.0062, 0.038, 8).rotateZ(h * 0.95).translate(h * 0.03, 0.084, 0), Y], [orb(0.0068, h * 0.047, 0.072, 0), SK]]),
  ], 'coat woman', { glow: 0.5 }));
  const legs = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.name = `leg ${s}`; g.position.set(s * 0.011, 0.038, 0); turnG.add(g);
    g.add(still(1, [[cyl(0.0052, 0.0045, 0.034, 0, -0.017, 0, 8), SK], [orb(0.008, 0, -0.033, 0.004, 0.9, 0.6, 1.4), 0x3a2a30]], 'leg', { glow: 0.35 }));
    return g;
  });
  const red = still(1, [[orb(0.018, 0, 0, 0.006, 0.85, 0.55, 1.5), 0xff1d2c], [cyl(0.0022, 0.0022, 0.014, 0, -0.01, -0.01, 6), 0xff1d2c]], 'red shoe', { glow: 0.6 });
  red.position.set(0, -0.031, 0.002); legs[0].add(red);
  const BAGS = [[0xe85a8a, -1, 0], [0x3f8ad8, 1, 0], [0x3fae7a, -1, 1], [0xf08a2a, 1, 1], [0xf4f0e8, -1, 2]];
  const bags = BAGS.map(([c, s, k]) => { const b = bag(c); b.position.set(s * (0.047 + k * 0.012), 0.078 - k * 0.006, 0.006 - k * 0.012); b.rotation.z = s * k * 0.3; b.userData.flies = true; turnG.add(b); return b; });
  const halo = glow(1, { color: 0xffe25a, w: 0.2, h: 0.24 }); halo.name = 'halo'; root.add(halo);
  const glass = mirror(); glass.position.set(0.49, F(4) + 0.078, -0.055); glass.rotation.y = 0.45; root.add(glass);

  // flags that ripple
  const phase = { value: 0 };
  const flag = (x, y, c, k) => {
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uP = phase;
      s.vertexShader = 'uniform float uP;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.z += sin(position.x * 75.0 - uP * 6.2832 * 12.0 + ${k.toFixed(1)}) * position.x * 0.2;
        transformed.y += sin(position.x * 50.0 - uP * 6.2832 * 12.0) * position.x * 0.08;`);
    };
    mat.customProgramCacheKey = () => `store-flag-${k}`;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.048, 12, 1).translate(0.0425, 0, 0), mat); m.position.set(x, y, -0.04); m.name = 'flag'; root.add(m);
  };
  flag(0.323, 1.158, 0xd83a44, 0); flag(X1 + 0.03, F(5) + 0.114, 0xf0b62a, 2);

  // her way through the store: [time, x, floor]
  const WAY = [[0, 0.55, 0], [0.3, 0.55, 0], [0.62, ESC[0], 0], [1.25, ESC[1], 1], [1.45, 0.98, 1], [1.6, 0.98, 1], [1.78, ESC[1], 1],
    [2.4, ESC[0], 2], [2.6, 0.64, 2], [2.75, 0.64, 2], [2.93, ESC[0], 2], [3.55, ESC[1], 3], [3.75, 0.98, 3], [3.9, 0.98, 3], [4.08, ESC[1], 3],
    [4.7, ESC[0], 4], [5.1, 0.57, 4], [8.45, 0.57, 4], [9.0, LIFT, 4], [9.5, LIFT, 0], [10, 0.55, 0]];
  const GOT = [0.3, 1.5, 2.65, 3.8, 6.0];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    phase.value = v / LOOP;
    const run = (v / LOOP) * 14;
    for (let i = 0; i < 4; i++) {
      const [a, b] = ends(i);
      for (let k = 0; k < STEPS; k++) {
        const f = (k + run) % STEPS / STEPS, s = Math.min(1, f * 12, (1 - f) * 12);
        steps.setMatrixAt(i * STEPS + k, m.compose(p.set(lerp(a, b, f), F(i) + FH * f - 0.006, -0.025), q.identity(), sc.setScalar(s)));
      }
    }
    steps.instanceMatrix.needsUpdate = true;
    for (let n = 0; n < N; n++) {
      if (n < 8) {                                             // riders
        const i = n % 4, [a, b] = ends(i), f = (v / LOOP * 3 + (n < 4 ? 0 : 0.5) + rand(i, 7)) % 1, s = Math.max(0, Math.min(1, f * 9, (1 - f) * 9));
        p.set(lerp(a, b, f), F(i) + FH * f, -0.035); sc.setScalar(s);
      } else {
        const [x, i] = BROWSE[n - 8], w = Math.sin(Math.PI * 2 * (v / LOOP * (1 + n % 3) + rand(n, 1)));
        p.set(x + 0.028 * w, F(i) + 0.0025 * Math.abs(Math.sin(v * Math.PI * 4)) * Math.abs(w), -0.045); sc.setScalar(0.95);
      }
      crowd.setMatrixAt(n, m.compose(p, q.identity(), sc));
    }
    crowd.instanceMatrix.needsUpdate = true;

    let i = 1; while (i < WAY.length - 1 && v > WAY[i][0]) i++;
    const [t0, x0, f0] = WAY[i - 1], [t1, x1, f1] = WAY[i], lift = x0 === LIFT && x1 === LIFT, riding = f0 !== f1 && !lift;
    const k = lift ? smooth(between(v, t0, t1)) : between(v, t0, t1), walking = !riding && !lift && x0 !== x1;
    her.position.set(lerp(x0, x1, k), lerp(F(f0), F(f1), k), lift ? 0.012 : 0.015);
    const swing = walking ? Math.sin((v - t0) * Math.PI * 5) * 0.34 * Math.min(1, k * 6, (1 - k) * 6) : 0;
    const shoe = inOut(v, 5.15, 0.3, 5.75, 0.25);
    legs[0].rotation.set(swing - shoe * 1.15, 0, -shoe * 0.45); legs[1].rotation.x = -swing;
    turnG.rotation.y = -0.5 * inOut(v, 5.0, 0.3, 5.7, 0.2) + Math.PI * 2 * smooth(between(v, 5.8, 6.4));
    turnG.position.y = 0.006 * bump(v, 6.4, 0.4);
    red.visible = v > 5.12 && v < 9.7;
    bags.forEach((b, n) => { const on = EASE.back(between(v, GOT[n], GOT[n] + 0.25)) * (1 - between(v, 9.45, 9.85)); b.visible = on > 0.02; b.scale.setScalar(Math.max(0.001, on) * 1.05); });
    her.scale.setScalar(1.08);
    halo.position.set(her.position.x, her.position.y + 0.08, -0.01); halo.set(0.6 + 0.3 * inOut(v, 6.0, 0.5, 8.3, 0.5), v / LOOP);
    car.position.set(LIFT, v > 9.0 && v < 9.5 ? lerp(F(4), F(0), smooth(between(v, 9.0, 9.5))) : v >= 9.5 ? F(0) : lerp(F(0), F(4), smooth(between(v, 1.5, 4.5))), -0.004);
  } };
}
export const SCENES = { 'q-store-floors': make };
