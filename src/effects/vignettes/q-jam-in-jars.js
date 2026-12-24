// ジャム jam (w1065680), "I made jam from strawberries.": a farmhouse window in low sun, a copper pan on an iron stove. Loop
// 10 s: 0.2-1.7 strawberries tumble from the basket into the pan; 1.2-2.4 sugar snows on them; 2.0-4.2 a wooden spoon turns,
// the berries sink into deep red juice that bubbles and steams; 4.2-5.1 the spoon lets a thread run on to a cold plate: it
// stays; 5.2-6.9 a ladle fills three jars on the sill; 6.9-7.4 checked cloth lids; 7.3-8.0 the spoon spreads jam on bread.
// 8.0-9.3 held: three glowing jars, red light on the sill, the heaped spoon. 9.3-10 everything runs back.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { realHand } from '../pieces/real-hand.js';
import { fader, steam, glow } from './scene-kit.js';
import { still, ball, pillow } from './toy-people-kit.js';
import * as P from './q-jam-in-jars-parts.js';

const LOOP = 10, XS = [0.79, 1.025, 1.26], SILL = 0.482, PAN = [0.49, 0.245, -0.02], TILT = 0.45, POUR = [5.55, 6.05, 6.55];
const V = (a) => new THREE.Vector3(...a);
// position along [time, point] keys, eased between them
const path = (keys, v) => { let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++; const [a, p] = keys[i], [b, q] = keys[i + 1], k = EASE.smooth(between(v, a, b)); return p.map((x, j) => lerp(x, q[j], k)); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(P.windowWall(u), 0, 0, -0.34);
  add(P.counter(u), 0, 0, 0);
  add(P.stove(u), 0, 0, 0);
  const things = add(P.props(), 0, 0, 0); things.scale.setScalar(u);
  const sl = add(P.sill(u), 1.03, SILL - 0.022, -0.25); sl.rotation.x = 0.22;
  // red light thrown through the jars on to the sill
  const patchMat = new THREE.MeshBasicMaterial({ color: 0xff2038, transparent: true, depthWrite: false, toneMapped: false });
  const patch = new THREE.Group(); patch.name = 'patches';
  for (const [i, x] of XS.entries()) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32).scale(0.105 * u, 0.055 * u, 1).rotateX(-Math.PI / 2), patchMat); m.name = `patch${i}`; m.position.set((x - 1.06) * u, 0.002 * u, 0.072 * u); patch.add(m); }
  sl.add(patch); patch.position.y = 0.02 * u;
  const sun = glow(u, { color: 0xffb060, w: 0.8, h: 0.7 }); add(sun, 1.08, 0.74, -0.33);

  const panG = add(P.pan(u), ...PAN); panG.position.y -= 0.045 * u; panG.rotation.x = TILT;
  const juice = P.glossy(0xb00a20, 0x3c0008, 0.08);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(0.195 * u, 48).rotateX(-Math.PI / 2), juice); surf.name = 'surface'; panG.add(surf);
  const inPan = many(P.berry().map(([g, c]) => [g.scale(u, u, u), c]), 16, 0.5); inPan.name = 'berries'; inPan.userData.flies = true; group.add(inPan);
  const sugar = many([[ball(0.0065, 0, 0, 0, 1, 1, 1, 6).scale(u, u, u), 0xfffdf4]], 60, 0.8); sugar.userData.flies = true; group.add(sugar);
  const bubbles = many([[ball(0.03, 0, 0, 0, 1, 1, 1, 14).scale(u, u, u), 0xd8182e], [ball(0.007, -0.01, 0.022, 0.018, 1, 1, 1, 6).scale(u, u, u), 0xffc0c4]], 18, 0.35); panG.add(bubbles);
  const st = steam(u, { w: 0.26, h: 0.34, n: 4 }); add(st, PAN[0], PAN[1] + 0.05, -0.06);

  const sp = add(P.spoon(u), 0, 0, 0), ld = add(P.ladle(u), 0, 0, 0);
  const red = P.glossy(0xc20c24, 0x50000c, 0.07);
  const drop = (name, r, sy) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r * u, 20, 14), red); m.name = name; m.userData.sy = sy; group.add(m); return m; };
  const heap = still(u, [[ball(0.042, 0, 0, 0, 1.25, 0.7, 0.95), 0xb8081c], [ball(0.024, -0.018, 0.017, 0.012), 0xc81428], [ball(0.019, 0.022, 0.014, 0.018), 0x8a0414],
    ...Array.from({ length: 9 }, (_, i) => [ball(0.0038, -0.034 + 0.068 * ((i * 0.7549) % 1), -0.006 + 0.03 * ((i * 0.5698) % 1), 0.04, 1, 1, 0.8, 6), 0xffd060])], 'heap', { glow: 0.3, roughness: 0.08 }), blob = drop('blob', 0.042, 0.42), thread = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * u, 0.008 * u, 1, 10).translate(0, -0.5, 0), red); thread.name = 'thread'; group.add(thread);
  group.add(heap);
  const spread = still(u, [[pillow(0.13, 0.018, 0.105, 0.75), 0xc00c22], [ball(0.018, -0.03, 0.007, 0.012, 1.3, 0.6, 1), 0xa00818], [ball(0.015, 0.032, 0.007, -0.016, 1.2, 0.6, 1), 0xd8283a],
    ...Array.from({ length: 10 }, (_, i) => [ball(0.0034, -0.045 + 0.09 * ((i * 0.7549) % 1), 0.01, -0.035 + 0.07 * ((i * 0.5698) % 1), 1, 0.7, 1, 6), 0xffd060])], 'spread', { glow: 0.35, roughness: 0.1 });
  add(spread, 1.24, 0.14, 0.23); spread.rotation.x = 0.62;
  const jars = XS.map((x, i) => { const m = P.glossy(0xb8061c, 0x50000c, 0.08); const j = add(P.jarJam(u, i, m), x, SILL, -0.22); return { j, m }; });
  add(P.glass(u, XS), 0, SILL, -0.22);
  const lid = add(P.lids(u, XS), 0, SILL, -0.22);
  const hand = realHand(u, { side: 'R', size: 0.26, skin: 'light', sleeve: 0x55704a, cuff: 0xf2ead8, arm: 0.5 }); group.add(hand.group);
  const see = fader(hand.group);

  const bowlAt = [0.49, 0.29, 0.02], plate = [0.93, 0.115, 0.2], rest = [1.01, 0.135, 0.25];
  const spoonKeys = [[0, rest], [1.75, rest], [2.25, bowlAt], [3.9, bowlAt], [4.3, [0.93, 0.34, 0.2]], [4.95, [0.93, 0.32, 0.2]], [5.25, rest], [7.25, rest],
    [7.5, [1.19, 0.18, 0.27]], [7.75, [1.27, 0.165, 0.24]], [7.95, [1.17, 0.16, 0.26]], [8.35, rest], [10, rest]];
  const over = (i) => [XS[i] + 0.01, SILL + 0.33, -0.2];
  const ladleKeys = [[0, [0.66, 0.6, 0]], [4.95, [0.66, 0.6, 0]], [5.2, [0.55, 0.29, 0.02]], [5.55, over(0)], [5.85, over(0)], [6.05, over(1)], [6.35, over(1)], [6.55, over(2)], [6.85, over(2)], [7.2, [1.46, 0.85, -0.1]]];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = between(v, 9.3, 9.9), ph = v / LOOP;
    // berries: out of the basket in an arc, into the pan, then down into their juice
    const sink = EASE.smooth(between(v, 2.4, 3.9));
    for (let i = 0; i < 16; i++) {
      const t0 = 0.2 + i * 0.075, k = between(v, t0, t0 + 0.55);
      const a = i * 2.4, r = 0.15 * Math.sqrt((i + 0.5) / 16);
      const stir = EASE.smooth(between(v, 2.2, 3.9)) * Math.PI * 2.5;
      const tx = PAN[0] + Math.cos(a + stir) * r, tz = PAN[2] + Math.sin(a + stir) * r * 0.8, ty = PAN[1] + 0.025 - Math.sin(a + stir) * r * 0.36 + (i % 3) * 0.012;
      const chunk = i % 3 === 0, s = (k > 0 ? 1 : 0) * (1 - sink * (chunk ? 0.3 : 1)) * (1 - between(v, 4.8, 5.4));
      const x = lerp(0.88, tx, k), y = lerp(0.2, ty, k) + Math.sin(Math.PI * k) * 0.26 - sink * 0.045, z = lerp(-0.08, tz, k);
      const q = L(x, y, z); inPan.set(i, q.x, q.y, q.z, Math.max(1e-3, s * 0.92), (1 - k) * 5 * (i % 2 ? 1 : -1) + (rand(i, 2) - 0.5) * 1.6);
    }
    inPan.commit();
    for (let i = 0; i < 60; i++) {
      const t0 = 1.15 + i * 0.018, k = between(v, t0, t0 + 0.65), a = rand(i, 1) * 6.28, r = 0.15 * Math.sqrt(rand(i, 2));
      const q = L(PAN[0] + Math.cos(a) * r + Math.sin(k * 7 + i) * 0.012, lerp(0.72, PAN[1] + 0.03 - Math.sin(a) * r * 0.36, k), PAN[2] + Math.sin(a) * r * 0.8 + 0.02);
      sugar.set(i, q.x, q.y, q.z, k > 0 && k < 1 ? Math.min(1, k * 6) : 1e-3, k * 6 + i);
    }
    sugar.commit();
    // juice rises, is ladled away
    const rise = EASE.smooth(between(v, 2.0, 3.5)), low = between(v, 5.2, 6.9) * 0.45 + gone * 0.55;
    const level = 0.018 + 0.064 * rise - 0.064 * low;
    surf.visible = rise > 0.02 && low < 0.99; surf.position.y = level * u; surf.scale.setScalar((0.84 + 0.2 * (level / 0.085)) * Math.min(1, rise * 3));
    const boil = between(v, 2.9, 3.4) * (1 - between(v, 5.3, 6.2));
    for (let i = 0; i < 18; i++) {
      const c = v * (1.1 + 0.5 * rand(i, 3)) + rand(i, 4), n = Math.floor(c), f = c - n, a = rand(i, n) * 6.28, r = 0.165 * Math.sqrt(rand(i, n + 9));
      const s = boil * (f < 0.85 ? EASE.out(f / 0.85) : 1 - (f - 0.85) / 0.15) * (0.45 + 0.75 * rand(i, 5));
      bubbles.set(i, Math.cos(a) * r * u, (level - 0.004) * u, Math.sin(a) * r * u, Math.max(1e-3, s), 0);
    }
    bubbles.commit();
    st.set(0.75 * between(v, 2.8, 3.6) * (1 - between(v, 6.6, 7.8)), ph * 3);
    // the spoon and the hand that holds it
    const turning = between(v, 2.25, 2.5) * (1 - between(v, 3.65, 3.9)), sa = (v - 2.25) * 4.4;
    const s = path(spoonKeys, v); s[0] += Math.cos(sa) * 0.09 * turning; s[2] += Math.sin(sa) * 0.05 * turning; s[1] -= Math.sin(sa) * 0.022 * turning;
    sp.position.copy(L(...s)); sp.rotation.set(0, 0, -0.55 * between(v, 4.3, 4.55) * (1 - between(v, 4.95, 5.2)));
    const loaded = between(v, 3.6, 4.0) * (1 - 0.15 * between(v, 7.5, 7.9)) * (1 - gone);
    heap.visible = loaded > 0.02; heap.position.copy(L(s[0] - 0.004, s[1] + 0.016, s[2] + 0.008)); heap.scale.setScalar(Math.max(0.01, loaded));
    // the thread to the cold plate
    const run = between(v, 4.35, 4.55), stop = between(v, 4.85, 5.05), top = s[1] - 0.012, len = (top - plate[1]) * run * (1 - stop);
    thread.visible = len > 0.004; thread.position.copy(L(s[0] - 0.02, top - (top - plate[1]) * stop * run, plate[2])); thread.scale.set(1, len * u, 1);
    const bl = EASE.smooth(between(v, 4.5, 4.95)) * (1 - gone); blob.visible = bl > 0.02; blob.position.copy(L(plate[0] - 0.012, plate[1] - 0.006, plate[2])); blob.scale.set(bl, bl * 0.55, bl * 0.8);
    const sm = between(v, 7.5, 7.95) * (1 - gone); spread.visible = sm > 0.02; spread.scale.set(1.2 * Math.max(0.01, sm), Math.min(1, sm * 3), 1.2 * Math.min(1, sm * 1.6));
    // ladle
    const l = path(ladleKeys, v); ld.visible = v > 4.95 && v < 7.2; ld.position.copy(L(...l));
    let pour = 0; for (const [i, at] of POUR.entries()) pour = Math.max(pour, bump(v, at, 0.34));
    ld.rotation.z = pour * 0.8; ld.scale.setScalar(Math.max(0.01, between(v, 4.95, 5.1) * (1 - between(v, 7.0, 7.2))));
    // the one hand: at the spoon, then at the ladle, then at the spoon again
    const onLadle = v >= 5.05 && v < 7.1;
    const tool = onLadle ? ld : sp, h = V(onLadle ? P.LADLE : P.SPOON).multiplyScalar(u).applyEuler(tool.rotation).add(tool.position);
    hand.pose(hand.pinch(0.016 * u));
    hand.place({ at: h, by: 'pinch', fingers: [-0.85, -0.5, -0.1], palm: [-0.4, 0.45, -0.8], elbow: h.clone().add(V([0.55 * u, 0.3 * u, 0.04 * u])) });
    see(Math.max(between(v, 1.45, 1.75) * (1 - between(v, 4.9, 5.0)), between(v, 5.1, 5.25) * (1 - between(v, 6.9, 7.05)), between(v, 7.15, 7.35) * (1 - between(v, 8.1, 8.45))));
    // jars fill, are closed, and shine with the sun behind them
    const shine = between(v, 7.2, 8.0) * (1 - gone);
    for (const [i, { j, m }] of jars.entries()) {
      const full = EASE.smooth(between(v, POUR[i] + 0.02, POUR[i] + 0.36)) * (1 - gone);
      j.visible = full > 0.01; j.scale.y = Math.max(0.01, full); m.emissive.setHex(0x55000e).lerp(new THREE.Color(0x940316), shine);
    }
    // the stream from the ladle into the jar
    for (const [i, at] of POUR.entries()) if (v > at + 0.02 && v < at + 0.34) { const y0 = l[1] - 0.02, y1 = SILL + 0.06; thread.visible = true; thread.position.copy(L(XS[i] - 0.035, y0, -0.2)); thread.scale.set(2 * bump(v, at + 0.02, 0.32) + 0.3, (y0 - y1) * u, 1.6); }
    lid.visible = v > 6.9 && gone < 0.99; const down = EASE.out(between(v, 6.9, 7.4));
    lid.position.y = L(0, SILL + (1 - down) * 0.14 + gone * 0.12, 0).y; lid.scale.set(1, Math.max(0.01, between(v, 6.9, 7.1) * (1 - gone)), 1);
    patchMat.opacity = 0.05 + 0.8 * shine;
    sun.set(0.28 + 0.2 * shine, 0);
  } };
}
export const SCENES = { 'q-jam-in-jars': make };
