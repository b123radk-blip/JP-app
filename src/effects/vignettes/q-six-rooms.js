// アパート apartment building (w1017760): このアパートには六人が住んでいます. A two-storey house of six equal flats at night,
// open at the front, all dark. Loop 10 s: a man with a shopping bag climbs the outer stair (0.3-1.6), walks the
// walkway to his door (1.6-2.7), goes in (2.8-3.4) and his light comes on: he cooks. One after another the other five
// light up: weights, violin, reading with a cat, ironing, watering plants (3.9-5.5). All six held to 8.3; then the
// lights go out one by one.
import * as THREE from 'three';
import { acts, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { steam, rbox } from './scene-kit.js';
import { X0, W, RH, FL, DOOR, ROOMS, room, roomAt, door, house, night, painted, lit, figure } from './q-six-rooms-parts.js';

const LOOP = 10;
const smooth = x => EASE.smooth(Math.min(1, Math.max(0, x)));
const ON = [4.3, 5.1, 5.5, 3.9, 3.4, 4.7], OFF = [8.7, 9.1, 8.5, 8.3, 9.3, 8.9];
const SKIN = [0xf0b98d, 0xf0b98d, 0xf0b98d, 0xc98a5c, 0xf0b98d, 0xf0b98d], SLEEVE = [0x5b2a66, 0xe9eef5, 0xe8793a, 0xd9342f, 0x3566b0, 0x2f7d6a];
const BX = DOOR - 0.018;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'apartment'; world.position.copy(L(0, 0, 0)); group.add(world);
  world.add(night(u), house(u));
  const mats = ROOMS.map(() => lit());
  const rooms = ROOMS.map((_, i) => {
    const g = new THREE.Group(); g.name = `flat-${i}`; const [x, y] = roomAt(i); g.position.set(x * u, y * u, 0); world.add(g);
    g.add(room(u, i, mats[i])); return g;
  });
  // doors: five shut for good, the man's one swings
  const doorMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setRGB(0.45, 0.48, 0.66) });
  const shut = []; for (let i = 0; i < 6; i++) if (i !== 4) { const [x, y] = roomAt(i); for (const [g, c] of door()) shut.push([g.translate(x + 0.018, y + 0.006, 0.034), c]); }
  world.add(painted(u, 'doors', shut, doorMat));
  const [dx, dy] = roomAt(4);
  const mine = painted(u, 'door', door(), doorMat); mine.position.set((dx + 0.018) * u, (dy + 0.006) * u, 0.034 * u); world.add(mine);
  const hall = painted(u, 'doorway', [[rbox(BX, 0.22, 0.004, 0.001), 0x140f1c]], lit()); hall.position.set((dx + 0.018 + BX / 2) * u, (dy + 0.116) * u, 0.022 * u); world.add(hall);

  // what moves in each flat
  const add = (i, name, parts) => { const m = painted(u, name, parts, mats[i]); rooms[i].add(m); return m; };
  const tube = (a, b, r, c) => [new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, r, 8), c];
  const ball = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => [new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), c];
  const violin = add(0, 'violin', [ball(0.019, 0, 0, 0, 0xb5561e, 1.15, 0.85, 0.45), ball(0.015, 0.024, 0.004, 0, 0xb5561e, 1, 0.9, 0.45), tube([0.02, 0.004, 0.008], [0.072, 0.014, 0.008], 0.0035, 0x3a2414), ball(0.006, 0.074, 0.015, 0.008, 0x3a2414), tube([-0.012, -0.002, 0.01], [0.04, 0.008, 0.012], 0.0012, 0xf4ecd8)]);
  const bow = add(0, 'bow', [tube([-0.055, 0, 0], [0.055, 0, 0], 0.0028, 0xf6e7c0), ball(0.005, -0.05, 0, 0, 0x2a1c12)]);
  const iron = add(1, 'iron', [ball(0.022, 0, 0.008, 0, 0xd8dde8, 1.35, 0.55, 0.9), tube([-0.016, 0.02, 0.004], [0.014, 0.027, 0.004], 0.005, 0x2a3a66), tube([-0.015, 0.008, 0.004], [-0.016, 0.022, 0.004], 0.004, 0x2a3a66)]);
  const can = add(2, 'watering-can', [[new THREE.CylinderGeometry(0.02, 0.022, 0.034, 18), 0xd8dfe8], tube([0.016, -0.008, 0], [0.052, 0.022, 0], 0.0045, 0xd8dfe8), ball(0.008, 0.054, 0.024, 0, 0x9aa6b8), [new THREE.TorusGeometry(0.016, 0.0035, 6, 20, Math.PI * 1.3).rotateZ(0.9).translate(-0.02, 0.006, 0), 0x9aa6b8]]);
  const bar = add(3, 'barbell', [tube([-0.092, 0, 0], [0.092, 0, 0], 0.0042, 0xd5dbe4), ...[-0.085, -0.067, 0.067, 0.085].map(x => [new THREE.CylinderGeometry(Math.abs(x) > 0.08 ? 0.02 : 0.029, Math.abs(x) > 0.08 ? 0.02 : 0.029, 0.013, 20).rotateZ(Math.PI / 2).translate(x, 0, 0), 0x262a36])]);
  const spoon = add(4, 'spoon', [tube([0, 0, 0], [-0.014, 0.05, 0.006], 0.0038, 0xd9a860), ball(0.008, 0, 0, 0, 0xd9a860)]);
  const book = add(5, 'book', [-1, 1].flatMap(s => [[rbox(0.032, 0.042, 0.006, 0.002).rotateY(s * 0.4).translate(s * 0.015, 0, 0), 0x2b4a9a], [rbox(0.028, 0.036, 0.003, 0.001).rotateY(s * 0.4).translate(s * 0.0145, 0.001, -0.005), 0xfaf4e0]]));
  const tail = add(5, 'tail', [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.022, 0.002, 0.008], [0.036, 0.022, 0.008], [0.03, 0.042, 0.006]].map(p => new THREE.Vector3(...p))), 16, 0.0065, 8), 0x383034]]); tail.position.set(0.258 * u, 0.078 * u, 0);

  // every arm and hand (and the man's legs) as two instanced meshes, lit with their room
  const N = 20, seg = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 0.85, 1, 10), new THREE.MeshBasicMaterial(), N); seg.name = 'arms';
  const hands = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial(), N); hands.name = 'hands';
  for (const m of [seg, hands]) { m.frustumCulled = false; world.add(m); }
  const o = new THREE.Object3D(), A0 = new THREE.Vector3(), B0 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const tint = (hex, k) => { col.set(hex); col.r *= lerp(0.04, 0.95, k); col.g *= lerp(0.055, 0.95, k); col.b *= lerp(0.14, 0.95, k); return col; };
  let n = 0;
  const limb = (a, b, r, sleeve, skin, k, on = 1) => {
    A0.set(...a).multiplyScalar(u); B0.set(...b).multiplyScalar(u); const len = A0.distanceTo(B0);
    o.position.copy(A0).lerp(B0, 0.5); o.quaternion.setFromUnitVectors(up, B0.clone().sub(A0).normalize()); o.scale.set(r * u * on + 1e-6, len, r * u * on + 1e-6); o.updateMatrix();
    seg.setMatrixAt(n, o.matrix); seg.setColorAt(n, tint(sleeve, k));
    o.position.copy(B0); o.scale.setScalar(r * 1.1 * u * on + 1e-6); o.updateMatrix(); hands.setMatrixAt(n, o.matrix); hands.setColorAt(n, tint(skin, k)); n++;
  };

  // the man outside, with his shopping bag
  const manMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true });
  const man = new THREE.Group(); man.name = 'man'; world.add(man);
  man.add(painted(u, 'man-body', figure(0, 0, 0, { shirt: 0x3566b0, pants: 0x4b4038 }).filter((_, i) => i > 3), manMat));
  const bag = painted(u, 'bag', [[rbox(0.042, 0.042, 0.03, 0.01), 0xe9e2cc], [new THREE.TorusGeometry(0.012, 0.0025, 6, 16, Math.PI).translate(0, 0.022, 0), 0xc8bfa4], [new THREE.CapsuleGeometry(0.006, 0.03, 3, 8).rotateZ(-0.5).translate(0.01, 0.032, 0), 0x6ac04a], [new THREE.SphereGeometry(0.01, 10, 8).translate(-0.008, 0.024, 0), 0xe04030]], manMat);
  man.add(bag);

  const pot = steam(u, { w: 0.07, h: 0.13, n: 3 }); pot.position.set((dx + 0.208) * u, (dy + 0.12) * u, 0.02 * u); world.add(pot);
  const press = steam(u, { w: 0.06, h: 0.08, n: 2 }); world.add(press);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042 * u, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9fdcff }), 9); drops.name = 'drops'; drops.userData.flies = true; drops.frustumCulled = false; world.add(drops);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, w = v * Math.PI * 2 / LOOP;
    const light = ON.map((at, i) => smooth((v - at) / 0.35) * (1 - smooth((v - OFF[i]) / 0.3)));
    light.forEach((k, i) => { mats[i].color.setRGB(lerp(0.04, 1, k), lerp(0.055, 1, k), lerp(0.14, 1, k)); });
    n = 0;
    const at = (i, p) => [roomAt(i)[0] + p[0], roomAt(i)[1] + p[1], p[2]];
    const arm = (i, a, b) => limb(at(i, a), at(i, b), 0.0085, SLEEVE[i], SKIN[i], light[i]);
    const beat = hz => w * hz;             // a whole number of goes per loop

    // violin: under her chin, the bow sawing
    const s = Math.sin(beat(9));
    violin.position.set(0.188 * u, 0.122 * u, -0.018 * u); violin.rotation.z = 0.12;
    const bx = 0.2 + s * 0.022, by = 0.129 + s * 0.012; bow.position.set(bx * u, by * u, 0); bow.rotation.z = 0.5;
    arm(0, [0.19, 0.11, -0.04], [0.243, 0.132, -0.012]); arm(0, [0.14, 0.11, -0.04], [bx - 0.047, by - 0.026, 0.004]);
    // ironing
    const ix = 0.2 + 0.035 * Math.sin(beat(7));
    iron.position.set(ix * u, 0.092 * u, -0.008 * u);
    arm(1, [0.165, 0.11, -0.07], [ix - 0.008, 0.119, -0.004]); arm(1, [0.115, 0.11, -0.07], [0.135, 0.087, -0.01]);
    press.position.set((roomAt(1)[0] + ix) * u, (roomAt(1)[1] + 0.11) * u, 0.01 * u); press.set(light[1] * 0.5, v / LOOP * 6 % 1);
    // watering the jungle
    const pour = 0.5 - 0.5 * Math.cos(beat(4));
    can.position.set(0.19 * u, 0.115 * u, 0); can.rotation.z = -0.2 - 0.45 * pour;
    arm(2, [0.17, 0.11, -0.05], [0.172, 0.122, -0.003]); arm(2, [0.12, 0.11, -0.05], [0.102, 0.075, -0.015]);
    const o2 = new THREE.Object3D(), sp = [0.19 + 0.054 * Math.cos(can.rotation.z) - 0.024 * Math.sin(can.rotation.z), 0.115 + 0.054 * Math.sin(can.rotation.z) + 0.024 * Math.cos(can.rotation.z)];
    for (let i = 0; i < 9; i++) {
      const q = (v * 2 + i / 9) % 1, [rx, ry] = roomAt(2);
      o2.position.set((rx + sp[0] + q * 0.04) * u, (ry + sp[1] - q * q * 0.08) * u, 0.008 * u); o2.scale.setScalar(light[2] * smooth((pour - 0.3) * 3) * (1 - q * 0.3) + 1e-4); o2.updateMatrix(); drops.setMatrixAt(i, o2.matrix);
    }
    // weights
    const lift = smooth(0.5 - 0.75 * Math.cos(beat(5))), ly = lerp(0.105, 0.222, lift);
    bar.position.set(0.185 * u, ly * u, -0.012 * u);
    for (const s2 of [-1, 1]) {
      const sh = [0.185 + s2 * 0.022, 0.112, -0.035], hand = [0.185 + s2 * 0.048, ly, -0.012], el = [0.185 + s2 * (0.06 + 0.004 * (1 - lift)), (sh[1] + ly) / 2 - 0.022 * (1 - lift), -0.025];
      limb(at(3, sh), at(3, el), 0.0095, SKIN[3], SKIN[3], light[3]); arm(3, el, hand);
    }
    // cooking: the spoon goes round in the pot
    const c = beat(8), sx = 0.206 + 0.014 * Math.cos(c);
    spoon.position.set(sx * u, 0.107 * u, (-0.012 + 0.012 * Math.sin(c)) * u);
    arm(4, [0.165, 0.11, -0.065], [sx - 0.012, 0.15, -0.006]); arm(4, [0.115, 0.11, -0.065], [0.11, 0.075, -0.02]);
    pot.set(light[4] * 0.85, v / LOOP * 4 % 1);
    // reading
    const page = 0.5 + 0.5 * Math.sin(beat(3));
    book.position.set(0.14 * u, (0.102 + 0.004 * page) * u, 0.002 * u); book.rotation.x = -0.25;
    arm(5, [0.118, 0.11, -0.055], [0.11, 0.09, 0.006]); arm(5, [0.162, 0.11, -0.055], [0.17, 0.09 + 0.018 * smooth(Math.sin(beat(3)) * 3 - 2), 0.01]);
    tail.rotation.z = 0.35 * Math.sin(beat(6)) - 0.15;

    // the man: up the stair, along the walkway, in at his door
    const m = v > 3.6 ? 3.6 : v, home = smooth((v - 4) / 5.5);   // unseen, he drifts back to the stair foot: the loop closes
    const x1 = X0 + 3 * W, stair = between(m, 0.25, 1.6), walk = between(m, 1.6, 2.75), enter = smooth((m - 3.0) / 0.45);
    const doorX = dx + 0.018 + BX / 2;
    let px = m < 1.6 ? lerp(x1 + 0.29, x1 + 0.055, stair) : lerp(x1 + 0.055, doorX, walk);
    let py = m < 1.6 ? lerp(0.012, FL[1], stair) : FL[1];
    let pz = lerp(0.062, 0.028, enter);
    px = lerp(px, x1 + 0.29, home); py = lerp(py, 0.012, home); pz = lerp(pz, 0.062, home);
    const seen = smooth(m / 0.25) * (1 - smooth((m - 3.25) / 0.2));
    man.visible = seen > 0.01; manMat.opacity = seen;
    man.position.set(px * u, py * u, pz * u); man.rotation.y = lerp(-0.6, -Math.PI, smooth((m - 2.75) / 0.25) * (1 - home));
    const going = m < 2.75 ? smooth((m - 0.2) / 0.2) : enter * (1 - enter) * 4, step = Math.sin(m * 13) * going;
    const turn = new THREE.Euler(0, man.rotation.y, 0), P = (a) => { const q = new THREE.Vector3(...a).applyEuler(turn); return [px + q.x, py + q.y, pz + q.z]; };
    for (const s2 of [-1, 1]) limb(P([s2 * 0.012, 0.072, 0]), P([s2 * 0.012, 0.008 + Math.max(0, s2 * step) * 0.012, s2 * step * 0.026]), 0.011, 0x4b4038, 0x241c1c, 0.62, seen > 0.01 ? seen : 0);
    const bagHand = [0.045, 0.068, 0.004 + step * 0.008];
    limb(P([0.026, 0.11, 0]), P(bagHand), 0.0085, 0x3566b0, 0xf0b98d, 0.62, seen > 0.01 ? seen : 0);
    limb(P([-0.026, 0.11, 0]), P([-0.042, 0.07, -step * 0.022]), 0.0085, 0x3566b0, 0xf0b98d, 0.62, seen > 0.01 ? seen : 0);
    bag.position.set(bagHand[0] * u, (bagHand[1] - 0.032) * u, bagHand[2] * u);

    const swing = smooth((v - 2.75) / 0.3) - smooth((v - 3.35) / 0.3);
    mine.rotation.y = 1.45 * swing; hall.visible = swing > 0.02;

    for (const m of [seg, hands]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    drops.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-six-rooms': make };
