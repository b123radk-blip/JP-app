// もっと (w1012620), "Please put more cheese on it": two plates of spaghetti. The left keeps its polite sprinkle. Over the right the cook grates;
// each time he stops, the guest's hand beckons (go on). 10 s: grate 0.4..1.2, beckon 1.2..1.9, grate 1.9..3.0, beckon 3.0..3.7,
// grate 3.7..5.5 up to a mountain, the cook stops; 5.7..8.8 held: mountain beside sprinkle, the hand still beckons; 8.9..9.9 fade back.
import * as THREE from 'three';
import { acts, lerp, rand, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { shadow, mist } from './scene-kit.js';
import { tableCloth, plate, pasta, curls, heap, profile, grater, HANDLE, NEST, R_PLATE } from './q-more-cheese-parts.js';

const LOOP = 10, TILT = 0.36, TOP = 0.2, LX = 0.44, RX = 1.03, NC = 520, NF = 90, NS = 60;
const ROUNDS = [[0.4, 1.2, 0.08, 0.12], [1.9, 3.0, 0.24, 0.165], [3.7, 5.5, 0.58, 0.215]];   // from, to, height, radius afterwards
const sm = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const wall = mist(u, { color: 0x7a4322, w: 1, h: 1 });
  wall.material.fragmentShader = wall.material.fragmentShader.replace(/void main\(\)\{[\s\S]*#include/, 'void main(){ float a = 1. - smoothstep(.15, 1., length((q - .5) * 2.)); gl_FragColor = vec4(c, a * k);\n#include');
  wall.scale.set(1.9, 1.7, 1); wall.position.copy(L(0.82, 0.55, -0.45)); wall.renderOrder = -1; wall.set(0.95); group.add(wall);
  const table = new THREE.Group(); table.name = 'table-set'; table.position.copy(L(0.735, TOP, 0)); table.rotation.x = TILT; group.add(table);
  table.add(tableCloth(u, 1.14, 0.5));
  const at = (x) => (x - 0.735) * u;
  for (const [x, seed] of [[LX, 3], [RX, 3]]) {
    const p = plate(u), f = pasta(u, seed); p.position.x = f.position.x = at(x); table.add(p, f);
    const s = shadow(u, { w: 0.54, d: 0.46 }); s.position.set(at(x) + 0.015 * u, 0.002 * u, 0.01 * u); s.set(0.8); table.add(s);
  }
  // the sprinkle both plates start with
  const little = [curls(u, NS, 'sprinkle-left'), curls(u, NS, 'sprinkle-right')];
  little.forEach((c, j) => { for (let i = 0; i < NS; i++) { const r = 0.1 * Math.sqrt(rand(i, 21)), a = rand(i, 22) * 7; c.put(i, at(j ? RX : LX) + Math.cos(a) * r * u, (NEST + 0.012 + 0.012 * (1 - r * 9)) * u, Math.sin(a) * r * u, 1.1); } table.add(c); });
  // the heap stands upright on the tilted plate
  const stand = new THREE.Group(); stand.position.set(at(RX), NEST * u, 0); stand.rotation.x = -TILT; table.add(stand);
  const hill = heap(u); hill.matrixAutoUpdate = false; stand.add(hill);
  const on = curls(u, NC, 'heap-curls'); stand.add(on);
  const base = () => { table.updateMatrix(); return new THREE.Vector3(at(RX), NEST * u, 0).applyMatrix4(table.matrix); };
  const B = base();

  const gr = grater(u); gr.group.scale.setScalar(1.15); group.add(gr.group);
  const fall = curls(u, NF, 'falling'); group.add(fall);
  const cook = realHand(u, { side: 'R', size: 0.29, skin: 'tan', sleeve: 0xf1eee6, cuff: null, arm: 0.34 });
  const guest = realHand(u, { side: 'L', size: 0.3, skin: 'light', sleeve: 0x2f4a6b, cuff: 0xf2f2ee, arm: 0.34 });
  group.add(cook.group, guest.group);
  const tan = Math.tan(TILT), pt = new THREE.Vector3(), G0 = new THREE.Vector3();
  const slope = new THREE.Matrix4();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // how big the heap is, and how hard the cook is grating
    let h = 0, R = 0.07, turn = 0, busy = 0, total = 0;
    ROUNDS.forEach(([a, b, H, r], i) => {
      const k = between(v, a, b), g = sm(v, a + 0.18, b + 0.2); h = lerp(h, H, g); R = lerp(R, r, g);
      turn += EASE.smooth(k) * (b - a) * (5 + 4 * i); total += (b - a) * (5 + 4 * i); busy = Math.max(busy, sm(v, a, a + 0.15) * (1 - sm(v, b - 0.12, b + 0.05)));
    });
    const gone = sm(v, 8.9, 9.35), seen = v < 9.4 ? 1 - gone : 0;
    if (v >= 9.4) { h = 0; R = 0.07; }
    hill.matrix.compose(G0.set(0, 0, 0), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
    slope.set(R, 0, 0, 0, 0, Math.max(h, 0.001), -R * tan, 0, 0, 0, R, 0, 0, 0, 0, 1); hill.matrix.copy(slope); hill.matrixWorldNeedsUpdate = true;
    hill.material.opacity = seen; hill.visible = h > 0.004 && seen > 0.01;
    on.material.opacity = seen; on.visible = hill.visible;
    const n = Math.min(NC, Math.round(40 + h * 900));
    for (let i = 0; i < NC; i++) {
      const r = Math.pow(rand(i, 31), 0.62) * 1.02, a = rand(i, 32) * Math.PI * 2;
      on.put(i, Math.cos(a) * r * R * u, (profile(Math.min(r, 1), a) * h - Math.sin(a) * r * R * tan + 0.004) * u, Math.sin(a) * r * R * u, i < n ? 1.15 : 0);
    }
    // a few roll down the flanks during the last round
    for (let i = 0; i < 9; i++) {
      const q = between(v, 4.2 + 0.14 * i, 5.3 + 0.14 * i), a = 0.3 + 2.6 * rand(i, 33), r = lerp(0.15, 1.12, q * q);
      if (q > 0) on.put(i, Math.cos(a) * r * R * u, (profile(Math.min(r, 1), a) * h - Math.sin(a) * Math.min(r, 1.05) * R * tan + 0.012) * u, Math.sin(a) * r * R * u, 1.25, q * 14 * (1 - sm(v, 5.6, 6.6)));
    }
    on.instanceMatrix.needsUpdate = true; little[1].material.opacity = v < 9.4 ? 1 - gone : sm(v, 9.4, 9.85);

    // the grater rides above the heap; the cook's hand shakes while he grates, then hangs in the air
    const home = sm(v, 9.0, 9.8), rise = lerp(Math.max(0.36, (v >= 9.4 ? 0.64 : h) + 0.2), 0.36, home);
    const shake = busy * Math.sin(v * 38) * 0.008;
    const gx = RX - 0.005 + shake, gy = B.y, gz = 0.01;
    G0.copy(L(gx, 0, gz)); G0.y = gy + rise * u; G0.x += 0.012 * u * Math.sin(turn * 0.9) * busy;
    gr.group.position.copy(G0); gr.group.rotation.z = 0.04 * Math.sin(v * 19) * busy;
    gr.drum.rotation.z = -turn / total * Math.round(total * 1.4 / (Math.PI * 2)) * Math.PI * 2; gr.cheese.position.y = -0.004 * u * (1 + Math.sin(v * 38)) * busy;
    cook.pose(cook.grip(0.023 * u));
    pt.copy(G0).addScaledVector(HANDLE, 0.215 * u);
    cook.place({ at: pt, by: 'grip', fingers: [-0.85, -0.2, 0.48], palm: [-0.1, -0.9, -0.3], elbow: pt.clone().add(new THREE.Vector3(0.42 * u, 0.13 * u, -0.2 * u)) });

    // curls snow down from the drum to the top of the heap
    const top = B.y + (Math.max(h, 0.02) + 0.004) * u;
    for (let i = 0; i < NF; i++) {
      const f = ((turn * 0.33 + rand(i, 41)) % 1 + 1) % 1, a = rand(i, 42) * 7, r = (0.015 + 0.05 * f) * Math.sqrt(rand(i, 43));
      fall.put(i, G0.x + Math.cos(a) * r * u, lerp(G0.y - 0.052 * u, top, f * f * 0.5 + f * 0.5), G0.z + Math.sin(a) * r * u, i < NF * (0.35 + 0.65 * sm(v, 1.8, 4)) ? busy : 0, v * 7 + i);
    }
    fall.instanceMatrix.needsUpdate = true; fall.visible = busy > 0.01;

    // the guest: lies by the plate; turns up and curls the fingers: go on
    const call = [[1.15, 1.95], [2.95, 3.75], [5.75, 8.8]];
    let up = 0; for (const [a, b] of call) up = Math.max(up, sm(v, a, a + 0.22) * (1 - sm(v, b - 0.22, b)));
    let c = bump(v, 1.33, 0.26) + bump(v, 1.6, 0.26) + bump(v, 3.13, 0.26) + bump(v, 3.4, 0.26);
    for (let i = 0; i < 5; i++) c += bump(v, 6.0 + i * 0.52, 0.42);
    guest.pose('rest', 'open', up); if (up > 0.6) guest.pose('open', 'fist', 0.62 * Math.min(1, c) * sm(up, 0.6, 1));
    const turnUp = up * 2.6, gp = L(0.725, TOP - 0.035 + 0.1 * up, 0.27);
    guest.place({ at: gp, by: 'palm', fingers: [0.1 + 0.55 * up * (1 - up), 0.8 + 0.16 * up, -0.62 + 0.34 * up + 1.1 * up * (1 - up)], palm: [Math.sin(turnUp), -Math.cos(turnUp) * 0.87, -Math.cos(turnUp) * 0.45 + 0.2 * up], elbow: gp.clone().add(new THREE.Vector3(-0.1 * u, -0.39 * u, -0.03 * u)) });
  } };
}
export const SCENES = { 'q-more-cheese': make };
