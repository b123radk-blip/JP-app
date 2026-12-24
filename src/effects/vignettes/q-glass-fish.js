// ガラス glass (w1040380): a glass-blower's workshop in the dark. A glowing drop of glass on a steel pipe is blown to a
// globe (1.3-2.2), pincers draw two fins (2.4-3.3) and a curling tail (3.4-4.0), press an eye (4.2), lay a blue thread
// round it (4.3-5.0); the glow dies (4.8-6.1) and it is a clear fish. Tap (6.2), set down on the table (6.4-7.1): tink,
// morning light goes through it and throws blue and gold on the table (7.1-9.4, the longest beat). Fade, new drop. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, beam, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import * as P from './q-glass-fish-parts.js';

const LOOP = 10, TAU = Math.PI * 2, END = [0.8, 0.6, 0.02], REST = [1.08, 0.3, 0.24], DOWN = [0.96, 0.405, 0.12], S0 = 1.2, S1 = 1.65;
const near = (x, y, z) => [END[0] + (x - END[0]) * S0, END[1] + (y - END[1]) * S0, z + 0.01];   // on the glass at its size on the pipe
// where the pincers' tips are: [seconds, x, y, z]
const TIPS = [[0, ...REST], [1.9, ...REST], [2.45, ...near(0.66, 0.69, 0.02)], [2.85, ...near(0.66, 0.78, 0.02)], [3.05, ...near(0.67, 0.53, 0.03)], [3.35, ...near(0.66, 0.45, 0.03)], [3.55, ...near(0.5, 0.6, 0.02)], [3.95, ...near(0.38, 0.64, 0.02)],
  [4.2, ...near(0.75, 0.62, 0.08)], [4.4, ...near(0.73, 0.69, 0.08)], [4.65, ...near(0.62, 0.71, 0.08)], [4.95, ...near(0.52, 0.66, 0.08)], [5.5, ...REST], [6.0, 0.9, 0.62, 0.06], [6.2, 0.85, 0.63, 0.06], [6.45, 0.56, 0.69, 0.05], [7.1, 0.63, 0.52, 0.15], [7.25, 0.63, 0.53, 0.16], [7.9, ...REST], [10, ...REST]];
function at(v) {
  let i = 0; while (i < TIPS.length - 2 && v > TIPS[i + 1][0]) i++;
  const a = TIPS[i], b = TIPS[i + 1], k = EASE.smooth(between(v, a[0], b[0]));
  return [1, 2, 3].map((n) => lerp(a[n], b[n], k));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const bench = P.bench(); root.add(bench.group);
  const oven = P.furnace(); oven.group.position.set(1.17, 0.74, -0.34); root.add(oven.group);
  const heatGlow = glow(1, { color: 0xff6a18, w: 0.72, h: 0.72 }); heatGlow.position.set(1.17, 0.74, -0.32); root.add(heatGlow);
  // the fish
  const U = { heat: { value: 1 }, fade: { value: 1 }, ray: { value: 0 }, w: { value: new THREE.Vector3(1, 0, 0) }, sag: { value: new THREE.Vector2() } };
  const own = () => ({ ...U, w: { value: new THREE.Vector3(0, 0, 1) }, sag: { value: new THREE.Vector2() } });
  const fish = new THREE.Group(); fish.name = 'fish'; root.add(fish);
  const mesh = (geo, mat, name, parent = fish) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; parent.add(m); return m; };
  const skin = mesh(P.body(), P.glassMat(U), 'glass-body'); skin.renderOrder = 3;
  const solidMat = P.glassMat(own(), 0x6fb4d8);
  const fin = (geo, x, y, z, name) => { const m = mesh(geo, solidMat, name); m.position.set(x, y, z); m.renderOrder = 4; return m; };
  const dorsal = fin(P.dorsal(), -0.11, 0.083, 0, 'dorsal'), belly = fin(P.belly(), -0.11, -0.083, 0, 'belly-fin'), flipper = fin(P.side(), -0.11, -0.01, 0.062, 'side-fin');
  const TU = own(), tail = mesh(P.tail(), P.glassMat(TU, 0x6fb4d8), 'tail'); tail.position.set(-P.LEN, 0, 0); tail.renderOrder = 4;
  const BU = { ...own(), heat: { value: 0 } }, thread = mesh(P.threads(), P.glassMat(BU, 0x0c5cff, 1), 'thread'); thread.renderOrder = 2;
  const veins = [2.6].map((ph) => { const g = P.thread(0.5, 0.8, ph, 0.22, 0.82); for (const k of ['Drop', 'Globe', 'Fish']) { g.setAttribute('a' + k, g.attributes.position); g.setAttribute('n' + k, g.attributes.normal); } const m = mesh(g, thread.material, 'vein'); m.renderOrder = 1; return m; });
  const eye = P.eye(); eye.position.set(-0.052, 0.018, 0.05); fish.add(eye);
  const halo = glow(1, { color: 0xff8a20, w: 0.52, h: 0.44 }); root.add(halo);
  const pipe = P.pipe(); root.add(pipe);
  const tongs = P.pincers(); root.add(tongs);
  const puff = mist(1, { color: 0xbfc8d8, w: 0.18, h: 0.14 }); root.add(puff);
  const opts = { size: 0.27, skin: 'tan', sleeve: 0x343844, cuff: 0x5a6070, arm: 0.5 };
  const turner = realHand(u, { side: 'R', ...opts }), worker = realHand(u, { side: 'L', ...opts }); group.add(turner.group, worker.group);
  const fades = [fader(pipe), fader(turner.group), fader(worker.group), fader(tongs), fader(eye)];
  // morning light
  const ray = beam(1, { len: 0.8, r0: 0.03, r1: 0.14, color: 0xffd890 }); ray.position.set(0.22, 0.98, 0.04);
  ray.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0.66 - 0.22, 0.34 - 0.98, 0.08).normalize()); root.add(ray);
  const light = P.caustic(); light.mesh.position.set(0.03, 0.006, 0.02); bench.top.add(light.mesh); light.mesh.scale.set(1, 1, 1);
  const star = [0, 1].map((i) => { const g = glow(1, { color: 0xffffff, w: 0.14, h: 0.022, power: 1.5 }); if (i) g.rotation.z = Math.PI / 2; root.add(g); return g; });
  const tink = glow(1, { color: 0xdff0ff, w: 0.3, h: 0.14 }); root.add(tink);
  const axis = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const fresh = v > 9.4;                                     // the new drop, at the loop's end
    const gone = fresh ? 0 : 1;
    const globe = fresh ? 0 : EASE.smooth(between(v, 1.3, 2.25)), shape = fresh ? 0 : EASE.smooth(between(v, 2.35, 3.9));
    U.w.value.set((1 - globe) * (1 - shape), globe * (1 - shape), shape);
    const heat = fresh ? 1 : 1 - 0.3 * between(v, 4.0, 4.9) - 0.7 * between(v, 4.9, 6.1);
    U.heat.value = heat;
    U.fade.value = fresh ? between(v, 9.45, 10) : 1 - between(v, 9.0, 9.4);
    const roll = Math.sin(TAU * v * 0.9) * (1 - between(v, 5.6, 6.2)) * (v < 9.4 ? 1 : 0) + (fresh ? Math.sin(TAU * v * 0.9) : 0);
    const droop = 0.035 * (1 - globe) * (1 - shape);
    U.sag.value.set(-droop * (0.6 + 0.4 * Math.cos(TAU * v * 0.9)), droop * 0.5 * Math.sin(TAU * v * 0.9));
    // down to the table
    const down = fresh ? 0 : EASE.smooth(between(v, 6.45, 7.1));
    fish.position.set(lerp(END[0], DOWN[0], down), lerp(END[1], DOWN[1], down), lerp(END[2], DOWN[2], down));
    fish.scale.setScalar(lerp(S0, S1, down)); fish.visible = U.fade.value > 0.02; fish.rotation.set(roll * 0.3 * (1 - down), 0.12 * down, 0);
    const grow = (m, a, b) => { const k = gone * EASE.back(between(v, a, b)); m.visible = k > 0.01; m.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); };
    grow(dorsal, 2.45, 2.9); grow(belly, 3.02, 3.4); grow(flipper, 3.2, 3.7);
    const drawn = gone * EASE.smooth(between(v, 3.45, 3.95)), curl = EASE.smooth(between(v, 3.85, 4.5));
    tail.visible = drawn > 0.01; tail.scale.set(Math.max(0.01, drawn), Math.min(1, 0.3 + drawn), 1); TU.w.value.set(1 - curl, 0, curl);
    const laid = gone * between(v, 4.3, 5.0), sink = between(v, 4.9, 5.6);
    thread.geometry.setDrawRange(0, Math.floor(160 * laid) * 48); thread.visible = laid > 0.01; BU.w.value.set(1 - sink, 0, sink);
    for (const m of veins) m.visible = !!gone && v > 4.9;
    eye.visible = !!gone && v > 4.18; eye.scale.setScalar(1 + 0.35 * bump(v, 4.18, 0.3)); fades[4](fresh ? 0 : U.fade.value);
    halo.position.set(fish.position.x - lerp(0.09, 0.2, shape), fish.position.y, -0.03); halo.set(0.5 * Math.max(0, heat - 0.3) * U.fade.value, ph);
    // the pipe and the hand that turns it: drawn back once the fish is free, and back with the new drop
    const off = EASE.smooth(between(v, 6.55, 7.2)) * gone;
    const seen = fresh ? between(v, 9.4, 9.9) : 1 - off;
    pipe.position.set(END[0] + 0.3 * off, END[1], END[2]); pipe.rotation.x = roll * 2.2; pipe.position.y += 0.012 * wobble(v, 6.2, 0.5, 8);
    fades[0](seen); fades[1](seen);
    const hx = END[0] + 0.4 + 0.3 * off + Math.sin(TAU * v * 0.9) * 0.008, c = Math.sin(roll * 0.45), s = Math.cos(roll * 0.45);
    turner.pose(turner.grip(0.024 * u));
    turner.place({ at: L(hx, END[1], END[2]), by: 'grip', fingers: [-0.15, 0.95 * s - 0.2 * c, -0.3 - 0.7 * c], palm: [0, c * 0.9, -s], elbow: L(hx + 0.22, END[1] - 0.34, 0.24) });
    // the pincers and the hand that works them
    const [x, y, z] = at(v);
    tongs.position.set(x, y, z); axis.set(0.72, -0.56, 0.4).normalize(); tongs.quaternion.setFromUnitVectors(X, axis);
    const work = 1 - between(v, 7.8, 8.2) + between(v, 9.4, 9.9); fades[2](work); fades[3](work);
    const g = [x + axis.x * 0.25, y + axis.y * 0.25, z + axis.z * 0.25];
    worker.pose(worker.grip(0.022 * u));
    worker.place({ at: L(...g), by: 'grip', fingers: [-0.35, 0.45, -0.82], palm: [-0.6, -0.75, -0.2], elbow: L(g[0] + 0.25, g[1] - 0.22, g[2] + 0.3) });
    puff.position.set(pipe.position.x + 0.88, END[1], 0.04); puff.set(bump(v, 1.2, 1.1) * 0.9, ph);
    oven.U.ph.value = ph; const dim = 1 - 0.55 * inOut(v, 6.4, 1, 9.0, 0.8); heatGlow.set(0.5 * dim, ph);
    // morning
    const dawn = inOut(v, 7.0, 0.8, 9.0, 0.5);
    U.ray.value = dawn; ray.set(dawn * 1.6, ph); light.U.k.value = dawn; light.U.ph.value = ph; light.mesh.visible = dawn > 0.003;
    const spark = bump(v, 7.6, 0.8) + bump(v, 8.5, 0.8);      // a slow glint on the finished glass
    for (const g of star) { g.position.set(DOWN[0] - (v < 8.4 ? 0.2 : 0.34), DOWN[1] + (v < 8.4 ? 0.1 : 0.04), 0.25); g.set(spark * 0.8, ph); }
    tink.position.set(DOWN[0] - 0.33, 0.23, 0.22); tink.set(bump(v, 7.08, 0.45) * 0.6, ph);
  } };
}
export const SCENES = { 'q-glass-fish': make };
