// コップ glass (w1050390): コップに冷たい水を入れました. A kitchen table by a window in cool morning light; an empty,
// thick-bottomed tumbler. Loop 9.5 s: a hand brings a jug (0.2-1.1), tips it and pours (1.4-4.2), the level climbs,
// bubbles and three ice cubes; the jug leaves (4.3-5.3); drops bead on the cold glass and a wet ring grows; the full
// glass is held (5-7.9); the level sinks as if drunk (7.9-9.1) and only the dry glass stays.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { mat, solid, rbox, shadow, fader } from './scene-kit.js';
import { H, BASE, RB, radiusAt, HANDLE, tumbler, water, stream, jug, iceCube, caustic, windowWall } from './q-water-glass-parts.js';

const LOOP = 9.5, FULL = 0.5, GX = 0.6, TILT = 0.88;
// a bead of size 0 waits at one spot, so the loop's two ends are the same
const put = (d, i, x, y, z, k, home) => k < 0.01 ? d.set(i, home, 0.05, 0, 0.0001, 0) : d.set(i, x, y, z, k, 0);
const smooth = x => EASE.smooth(Math.min(1, Math.max(0, x)));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const wall = windowWall(u); wall.position.copy(L(0.95, 0, -0.45)); group.add(wall);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0.1, 0)); set.rotation.x = 0.27; group.add(set);
  const P = (x, y, z = 0) => new THREE.Vector3(x * u, y * u, z * u);
  const table = solid(u, mat.wood(u, 0xa8774a, { along: 'x' }), 'table-top', rbox(1.2, 0.06, 0.56, 0.015).translate(0.78, -0.031, 0));
  const legs = solid(u, mat.wood(u, 0x7d5533, { along: 'y' }), 'table-leg', rbox(0.06, 0.2, 0.06, 0.012).translate(0.26, -0.15, 0.2), rbox(0.06, 0.2, 0.06, 0.012).translate(1.3, -0.15, 0.2),
    rbox(1.06, 0.06, 0.03, 0.008).translate(0.78, -0.09, 0.22));
  set.add(table, legs);
  const sh = shadow(u, { w: 0.66, d: 0.34 }); sh.position.copy(P(GX + 0.09, 0.002, -0.02)); set.add(sh); sh.set(0.75, 0);
  const blue = new THREE.Mesh(new THREE.CircleGeometry(0.2 * u, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a5878, transparent: true, opacity: 0.22, depthWrite: false }));
  blue.name = 'blue-shade'; blue.scale.set(1.35, 1, 0.8); blue.position.copy(P(GX + 0.1, 0.0015, -0.03)); set.add(blue);
  const light = caustic(u, 0.62, 0.36); light.position.copy(P(GX + 0.36, 0.004, 0.08)); light.rotation.y = -0.25; set.add(light);
  const ring = new THREE.Mesh(new THREE.RingGeometry((RB - 0.01) * u, (RB + 0.055) * u, 64).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0, depthWrite: false }));
  ring.name = 'wet-ring'; ring.position.copy(P(GX, 0.003)); set.add(ring);
  const glass = tumbler(u); glass.position.copy(P(GX, 0)); set.add(glass);
  const wat = water(u); wat.position.copy(P(GX, 0)); set.add(wat);
  const pour = stream(u); set.add(pour);
  const can = jug(u); set.add(can);
  const hand = realHand(u, { side: 'L', size: 0.3, skin: 'light', sleeve: 0x41607f, cuff: 0xf2f2ee, arm: 0.32 }); set.add(hand.group);
  const fadeHand = fader(hand.group);
  const cubes = [0, 1, 2].map(() => { const c = iceCube(u); set.add(c); return c; });
  const bubbles = many([[G.sphere(0.013 * u), 0xf4fcff]], 46, 0.8); bubbles.position.copy(P(GX, 0)); bubbles.renderOrder = 7; set.add(bubbles);
  const splash = many([[G.sphere(0.011 * u), 0xbfe6fa]], 26, 0.7); splash.userData.flies = true; set.add(splash);
  const drops = many([[G.sphere(0.0105 * u, 0, 0, 0, 0.9, 1.15, 0.6), 0xc4e2f4]], 70, 0.3); drops.position.copy(P(GX, 0)); drops.renderOrder = 10; set.add(drops);
  const trails = many([[G.sphere(0.011 * u, 0, 0, 0, 0.9, 1.25, 0.7), 0xdcf0fb], [G.capsule(0.0028 * u, 0.04 * u, 0, 0.025 * u, 0), 0xa8cfe4]], 7, 0.35); trails.position.copy(P(GX, 0)); set.add(trails);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v * Math.PI * 2 / LOOP * 2;
    const come = smooth((v - 0.2) / 0.9), go = smooth((v - 4.5) / 0.8), tip = smooth((v - 1.05) / 0.5) - smooth((v - 4.0) / 0.5);
    const pouring = between(v, 1.45, 4.15), sink = smooth((v - 7.9) / 1.2);
    const level = FULL * EASE.smooth(between(v, 1.65, 4.3)) * (1 - sink);
    const moving = Math.min(between(v, 1.6, 1.9), 1 - between(v, 4.2, 5.2));

    // jug, hand
    const lip = P(GX + 0.07, H + 0.17).lerp(P(1.1, H + 0.3), 1 - come + go);
    const a = TILT * tip + 0.06 * bump(v, 2.4, 1.4);
    const k = come * (1 - go);
    can.position.copy(lip); can.rotation.z = a; can.set(a, lerp(-0.07, -0.2, between(v, 1.5, 4.2)), k);
    can.visible = hand.group.visible = k > 0.01;
    const c = Math.cos(a), s = Math.sin(a), hp = new THREE.Vector3((HANDLE[0] * c - HANDLE[1] * s) * u, (HANDLE[0] * s + HANDLE[1] * c) * u, 0).add(lip);
    hand.pose(hand.grip(0.022 * u));
    hand.place({ at: hp, by: 'grip', fingers: [-Math.cos(a * 0.55), -Math.sin(a * 0.55), -0.25], palm: [0, 0, -1],
      elbow: hp.clone().add(P(0.5, 0.02 + 0.14 * tip, 0.14)) });
    fadeHand(k);

    // stream
    const su = pour.material.uniforms;
    pour.visible = v > 1.45 && v < 4.4;
    su.uA.value.copy(lip).add(P(0.0, 0.004)); su.uB.value.copy(P(GX - 0.015, BASE + level, 0));
    su.uHead.value = between(v, 1.45, 1.7); su.uTail.value = between(v, 4.12, 4.36); su.uPh.value = v;

    wat.set(level, 0.011 * moving + 0.0016 * (level > 0.01), v);

    // three ice cubes fall with the stream, then ride the top and turn
    cubes.forEach((cube, i) => {
      const at = 1.95 + i * 0.5, f = between(v, at, at + 0.62), after = Math.max(0, v - at - 0.62);
      const rest = [[-0.085, -0.035], [0.085, -0.02], [-0.005, 0.07]][i];
      const surf = Math.max(BASE + level - 0.02 - 0.025 * i, BASE + 0.065 + (i === 2 ? 0.05 : 0));
      const bob = Math.exp(-after * 1.6) * Math.sin(after * 11) * 0.09;
      const x = lerp(GX, GX + rest[0], smooth(after * 2)), y = f < 1 ? lerp(H + 0.12, surf, f * (0.6 + 0.4 * f)) : surf - bob + 0.008 * Math.sin(v * 2.6 + i * 2);
      cube.position.copy(P(x, y, lerp(0, rest[1], smooth(after * 2))));
      const spin = i * 2.1 + Math.min(after, 3) * (1.5 - after * 0.22) + f * 3;
      cube.rotation.set(0.35 + 0.3 * Math.sin(spin), spin, 0.25 * Math.cos(spin * 1.3 + i));
      const size = smooth((v - at) / 0.25) * (1 - smooth((v - 8.3) / 0.8));
      if (size <= 0) cube.position.copy(P(GX, BASE + 0.1));
      cube.visible = size > 0.01; cube.scale.setScalar(Math.max(size, 0.001));
    });

    // bubbles rise through the water
    for (let i = 0; i < bubbles.count; i++) {
      const q = (v * Math.round(5 + rand(i, 1) * 7) / LOOP + rand(i, 2)) % 1, a2 = rand(i, 3) * 6.283, rr = Math.sqrt(rand(i, 4)) * 0.14;
      const calm = i < 9 ? 1 - sink : 0, on = Math.max(moving, v > 1.8 ? calm * 0.6 : 0) * smooth((level - 0.02) / 0.1);
      bubbles.set(i, Math.cos(a2) * rr * u + 0.008 * u * Math.sin(q * 14 + i), (BASE + 0.01 + q * Math.max(0, level - 0.02)) * u, Math.sin(a2) * rr * u,
        on * (0.3 + rand(i, 5) * 0.6) + 0.0001, 0);
    }
    bubbles.commit();
    for (let i = 0; i < splash.count; i++) {
      const q = (v * 21 / LOOP + rand(i, 6)) % 1, a2 = rand(i, 7) * 6.283, sp = 0.05 + rand(i, 8) * 0.1;
      const on = (1 - q) * smooth(pouring / 0.12) * smooth((1 - pouring) / 0.08);
      splash.set(i, (GX + Math.cos(a2) * sp * q) * u, (BASE + level + q * (1 - q) * 0.34) * u, Math.sin(a2) * sp * q * u, on * (0.5 + rand(i, 9)) + 0.0001, 0);
    }
    splash.commit();

    // cold: drops bead on the front of the glass, a few run down, a ring gathers round the foot
    const gone = 1 - smooth((v - 8.1) / 1.0);
    for (let i = 0; i < drops.count; i++) {
      const born = 3.8 + rand(i, 10) * 2.0, a2 = (rand(i, 11) - 0.5) * 2.7, y = 0.11 + rand(i, 12) * 0.43;
      const sz = smooth((v - born) / 0.7) * gone * (0.25 + Math.pow(rand(i, 13), 3) * 0.9);
      const r = radiusAt(y) + 0.003;
      put(drops, i, Math.sin(a2) * r * u, y * u, Math.cos(a2) * r * u, sz, 0);
    }
    drops.commit();
    for (let i = 0; i < trails.count; i++) {
      const at = 4.9 + i * 0.36, q = between(v, at, at + 1.5), a2 = [-0.7, 0.45, -0.2, 0.95, 0.15, -1.05, 0.7][i];
      const y = lerp(0.52 - rand(i, 14) * 0.1, 0.03, q * q), r = radiusAt(y) + 0.004;
      put(trails, i, Math.sin(a2) * r * u, y * u, Math.cos(a2) * r * u, (v > at ? smooth(q * 5) * (1 - smooth((q - 0.7) / 0.3)) * gone : 0), 0);
    }
    trails.commit();
    ring.material.opacity = 0.55 * smooth((v - 4.8) / 2.0) * gone; ring.visible = ring.material.opacity > 0.01;
    ring.scale.setScalar(0.92 + 0.08 * smooth((v - 4.8) / 2.6));

    const lu = light.material.uniforms;
    lu.uPh.value = v; lu.uW.value = moving; lu.uK.value = 0.5 + 0.5 * level / FULL;
    light.scale.setScalar(0.8 + 0.25 * level / FULL);
  } };
}
export const SCENES = { 'q-water-glass': make };
