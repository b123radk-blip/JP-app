// 沢山 a lot (w1415870): 今年はりんごが沢山取れました. An autumn meadow, an old apple tree, a farmer with a little basket;
// beside him a second basket with exactly one apple, and it stays so. Loop 10 s: one apple plops into his basket
// (0.9), a second (1.6), a third (2.2), each with a nod; ten more (2.7-3.6); then the tree pours (3.6-6.1) until he
// stands chest deep in a red mountain; one last apple lands on his hat (6.4). Held to 8.7; the heap sinks away.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { R, groundY, apples, tree, meadow, basket, strawHat, checked, CROWN } from './q-apple-heap-parts.js';

const LOOP = 10, FX = 0.89, FZ = 0, SHIRT = 0x2f62b8, ONE = [0.275, 0.25], HOLD = [FX - 0.015, 0.405, 0.205], BR = 0.102;
const smooth = x => EASE.smooth(Math.min(1, Math.max(0, x)));

// where the heap's apples come to rest: rings round the farmer, bottom up, none inside him
function heapSpots() {
  const out = [], H = 0.62, RX = 0.47, RZ = 0.31;
  for (let layer = 0, y = R * 0.8; y < H; layer++, y += 0.058) {
    const q0 = Math.pow(1 - y / H, 1 / 2.1);
    for (let shell = 0; shell < 3; shell++) {
      const q = q0 - shell * 0.19; if (q < 0.12) continue;
      const n = Math.max(5, Math.round(Math.PI * (RX + RZ) * q / (R * 1.85)));
      for (let j = 0; j < n; j++) {
        const s = out.length, a = (j + rand(layer, shell + 3) + 0.25 * (rand(s, 1) - 0.5)) / n * Math.PI * 2;
        const x = FX + Math.cos(a) * q * RX + (rand(s, 2) - 0.5) * 0.035, z = FZ + Math.sin(a) * q * RZ;
        if (z < -0.13 || Math.hypot(x - FX, z - FZ) < 0.135) continue;
        if (Math.abs(x - HOLD[0]) < 0.17 && z > 0.06 && y > HOLD[1] - 0.04) continue;
        if (shell === 2 && z < 0.08) continue;
        out.push([x, groundY(z) + y + (rand(s, 4) - 0.5) * 0.038, z]);
      }
    }
  }
  return out.sort((a, b) => (a[1] + rand(a[0] * 977, 5) * 0.11) - (b[1] + rand(b[0] * 977, 5) * 0.11)).slice(0, 285);
}
// his basket: three single apples, then ten that heap it up
const SINGLE = [0.9, 1.6, 2.2];
const IN = [[0, 0.04, 0], [-0.055, 0.055, 0.02], [0.055, 0.055, 0.02], [0, 0.058, -0.05], [0, 0.06, 0.055], [-0.05, 0.095, -0.025], [0.05, 0.098, -0.025],
  [-0.028, 0.1, 0.04], [0.035, 0.102, 0.04], [0, 0.115, -0.005], [-0.045, 0.135, 0.008], [0.042, 0.138, 0.012], [0, 0.155, 0.012]];
const ROLL = [[0.62, 0.34], [0.78, 0.38], [0.96, 0.37], [1.14, 0.36], [1.34, 0.28], [1.4, 0.16], [0.5, 0.31], [1.25, 0.33]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'orchard'; world.position.copy(L(0, 0, 0)); group.add(world);
  const land = meadow(u); world.add(land);
  const tr = tree(u); world.add(tr);
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', skin: 'warm', outfit: 'sweater', top: SHIRT, bottom: 0x6a4a2c, shoes: 0x3a2618, mustache: true });
  checked(u, man.group, SHIRT); world.add(man.group);
  const hat = strawHat(u, man.dims.headR / u); man.head.add(hat);
  hat.position.set(0, man.dims.headY + man.dims.headR * 0.52, -man.dims.headR * 0.08); hat.rotation.x = -0.2;
  const his = basket(u, BR); world.add(his);
  const lone = basket(u, 0.092); lone.position.set(ONE[0] * u, groundY(ONE[1]) * u, ONE[1] * u); lone.scale.set(1.22, 0.62, 1.22); world.add(lone);

  const spots = heapSpots(), H = spots.length, HANG = 40;
  const I = { one: 0, hang: 1, mine: 1 + HANG, heap: 1 + HANG + IN.length };
  const roll = I.heap + H, top = roll + ROLL.length, ap = apples(u, top + 1); world.add(ap);
  const hang = Array.from({ length: HANG }, (_, i) => {
    const [x, y, z, r] = CROWN[i % CROWN.length], a = rand(i, 41) * 6.283, d = r * Math.sqrt(rand(i, 42)) * 0.95;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.7 - 0.01;
    return [Math.abs(px - FX) < 0.2 && py < 1.13 ? FX + (px < FX ? -1 : 1) * (0.2 + rand(i, 44) * 0.22) : px, py, z + r * 0.55 + rand(i, 43) * 0.04];   // clear sky behind his hat
  });

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const sink = smooth((v - 8.75) / 1.15);
    const nod = SINGLE.reduce((s, at) => s + bump(v, at + 0.05, 0.45), 0);

    man.reset(); man.idle(t, LOOP);
    man.group.position.set(FX * u, groundY(FZ) * u, FZ * u); man.group.rotation.y = -0.12;
    const down = (1 - smooth((v - 3.7) / 0.8)) + smooth((v - 9.2) / 0.6);
    man.look(-0.1 * down, -0.22 * down - 0.2 * nod + 0.04, 0); man.face('smile', 0.8); man.blink(bump(v, 1.25, 0.18) + bump(v, 4.9, 0.18) + bump(v, 7.5, 0.18));
    const dip = 0.012 * (SINGLE.reduce((s, at) => s + bump(v, at, 0.25), 0) + bump(v, 2.75, 0.9));
    const hx = HOLD[0], hy = HOLD[1] - dip, hz = HOLD[2];
    const local = (x, y, z) => man.group.worldToLocal(new THREE.Vector3(x * u, y * u, z * u).applyMatrix4(world.matrixWorld));
    world.updateMatrixWorld(true); man.group.updateMatrixWorld(true);
    man.arm('L', local(hx + BR + 0.012, hy + 0.065, hz), 1); man.arm('R', local(hx - BR - 0.012, hy + 0.065, hz), 1);
    his.position.set(hx * u, hy * u, hz * u);

    ap.set(I.one, ONE[0], groundY(ONE[1]) + 0.106, ONE[1] + 0.02, 1.45, 0.15);
    hang.forEach((h, i) => ap.set(I.hang + i, h[0], h[1], h[2], 0.82, 0.18 * Math.sin(v * Math.PI * 2 / LOOP * 3 + i), i));

    // into his basket
    IN.forEach((p, i) => {
      const land = i < 3 ? SINGLE[i] : 2.75 + (i - 3) * 0.085, f = between(v, land - 0.5, land);
      const tx = hx + p[0], ty = hy + p[1] + 0.012, tz = hz + p[2];
      const x = lerp(tx - 0.27 - 0.02 * (i % 3), tx, f * f * f), y = lerp(1.0, ty, f * f) + 0.025 * bump(v, land, 0.2), z = lerp(-0.1, tz, f);
      const s = smooth(f * 4) * (1 - smooth((v - 9.0) / 0.8));
      ap.set(I.mine + i, x, y - 0.1 * sink, z, s * 0.92, (1 - f) * (2 + i), i * 1.7);
    });

    // the avalanche: each falls from the crown, arcing round his head
    spots.forEach((p, i) => {
      const k = i / H, land = 3.75 + Math.pow(k, 0.75) * 2.3, f = between(v, land - 0.55, land);
      let sx = p[0] + (rand(i, 51) - 0.5) * 0.2;
      if (Math.abs(sx - FX) < 0.25) sx = FX + (p[0] < FX ? -1 : 1) * (0.25 + rand(i, 52) * 0.12);
      const x = lerp(sx, p[0], f * f * f), z = lerp(Math.min(p[2], -0.08), p[2], f);
      const y = lerp(0.9 + rand(i, 53) * 0.18, p[1], f * f) + 0.03 * bump(v, land, 0.22);
      const floor = groundY(p[2]) + R * 0.8, sy = f < 1 ? y : lerp(y, floor, sink);
      const s = f <= 0 ? 0 : smooth(f * 4) * (1 - smooth((sink - 0.25 - 0.35 * (1 - k)) / 0.4));
      ap.set(I.heap + i, x, sy, z, s * (0.96 + rand(i, 54) * 0.14), (rand(i, 55) - 0.5) * 0.9 + (1 - f) * 4, (rand(i, 56) - 0.5) * 2.4);
    });

    // a few roll off toward the front
    ROLL.forEach(([x1, z1], i) => {
      const at = 4.7 + i * 0.17, f = between(v, at, at + 1.0), e = EASE.out(f);
      const x0 = FX + (x1 - FX) * 0.65, z0 = z1 - 0.14, x = lerp(x0, x1, e), z = lerp(z0, z1, e);
      const y = groundY(z) + R * 0.85 + 0.1 * Math.max(0, 1 - f * 1.8) + 0.035 * Math.abs(Math.sin(f * 9)) * (1 - f);
      ap.set(roll + i, x, y, z, smooth(f * 5) * (1 - sink), -(x - x0) / R, i);
    });

    // and one for the hat
    const f = between(v, 5.9, 6.4), hatTop = new THREE.Vector3(0, man.dims.headR * 0.84 + R * 1.02 * u, man.dims.headR * 0.45);
    hat.updateWorldMatrix(true, false); world.worldToLocal(hat.localToWorld(hatTop)); hatTop.divideScalar(u);
    const hop = 0.06 * bump(v, 6.4, 0.3) + 0.018 * bump(v, 6.7, 0.18);
    ap.set(top, hatTop.x - 0.04 * (1 - f), lerp(1.2, hatTop.y, f * f) + hop, hatTop.z, smooth(f * 4) * (1 - smooth((v - 8.8) / 0.6)), (1 - f) * 3, 0.5);
    ap.commit();
  } };
}
export const SCENES = { 'q-apple-heap': make };
