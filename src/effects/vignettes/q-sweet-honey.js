// 甘い sweet (w1213400): a breakfast table, two identical pancake stacks. A dipper pours thick honey over the right one: the rope
// coils, a pool spreads, tongues run down the sides to the plate, the butter softens. Three bees fly past the dry left
// stack and gather at the glistening one; one drinks on the plate's rim. Loop 10 s: dipper in 0-0.9, pour 0.9-6.6, bees
// arrive 2.2-4.6, hold to 8.4, bees leave 8.4-9.4, honey fades 8.8-9.7 (the stack is plain again).
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { PR, TOP, PLATE_Y, table, plate, stack, butter, strawberry, honeyMaterial, softTube, pool, drop, dipper, bee, glow, sideR } from './q-sweet-honey-parts.js';

const LOOP = 10, SX = 0.33, TILT = 0.4;
const sm = (v, a, b) => EASE.smooth(between(v, a, b));
const UP = new THREE.Vector3(0, Math.cos(TILT), -Math.sin(TILT));        // the world's up, seen from the tilted table
const AXIS = new THREE.Vector3(0.66, 0.75, 0).normalize();               // dipper: tip -> knob
const DRIPS = [                                                          // angle (pi/2 = front), starts, takes, width
  [1.2, 2.5, 2.6, 0.026], [2.05, 3.2, 2.9, 0.022], [0.55, 3.0, 2.4, 0.022], [2.8, 3.9, 2.8, 0.019], [1.62, 4.3, 3.2, 0.016],
];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0.775, 0.19, 0)); set.rotation.x = TILT; set.scale.setScalar(u); group.add(set);
  set.add(table());
  const back = glow(); back.position.set(0.2, 0.35, -0.36); set.add(back);
  const butters = [-1, 1].map((s) => {
    const p = plate(); p.position.x = s * SX; const st = stack(); st.position.x = s * SX;
    const b = butter(); b.position.set(s * SX - 0.07, TOP, 0.035); b.rotation.y = 0.5;
    const berry = strawberry(); berry.position.set(s * SX - 0.19, 0.07, 0.19); berry.rotation.set(0.2, 0.5, 1.25);
    set.add(p, st, b, berry); return b;
  });
  const honey = honeyMaterial(), pourMat = honeyMaterial();
  const rope = softTube(90, 12, pourMat, 'rope'), top = pool(honey, 'pool');
  const drips = DRIPS.map((_, i) => softTube(36, 10, honey, `drip${i}`)), beads = DRIPS.map(() => drop(honey, 1));
  const pools = DRIPS.map((_, i) => pool(honey, `platePool${i}`));
  set.add(rope.mesh, top.mesh, ...drips.map((d) => d.mesh), ...beads, ...pools.map((p) => p.mesh));
  const dip = dipper(pourMat); set.add(dip);
  const solid = [dip.userData.wood.material];                              // fade with the hand as they come and go
  const falling = drop(pourMat, 0.022); set.add(falling);
  const hand = realHand(1, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x3d5a80, cuff: 0xf2f2ee, arm: 0.34 }); set.add(hand.group);
  hand.group.traverse((o) => { if (o.material) solid.push(o.material); });
  for (const m of solid) m.transparent = true;
  const bees = [0, 1, 2].map((i) => { const b = bee(i); set.add(b); return b; });

  const land = new THREE.Vector3(SX + 0.025, TOP + 0.012, 0.005);
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), Z = new THREE.Vector3(0, 1, 0);

  // bees: start at the left, over the dry stack without slowing, to their places at the honey, away up to the right
  const BEE = [
    { at: 2.2, take: 2.0, home: [0.04, 0.42, 0.17], via: [-0.3, 0.55, 0.15], yaw: -0.25, out: [0.55, 0.7, 0.1], leave: 8.45 },
    { at: 2.5, take: 2.2, home: [0.57, 0.36, 0.17], via: [-0.25, 0.72, 0.05], yaw: Math.PI + 0.35, out: [0.56, 0.62, 0.2], leave: 8.6 },
    { at: 2.0, take: 2.5, home: [0.555, 0.095, 0.2], via: [-0.3, 0.47, 0.3], yaw: Math.PI + 0.75, out: [0.53, 0.55, 0.3], leave: 8.3 },
  ];
  const beeAt = (i, v, t, o) => {
    const B = BEE[i], k = between(v, B.at, B.at + B.take), e = k < 0.5 ? k * 1.1 : 0.55 + 0.45 * (1 - (1 - (k - 0.5) * 2) ** 2.4);
    const s = [-0.54, 0.4 + 0.1 * i, 0.12], f = EASE.smooth(between(v, B.leave, B.leave + 1.0));
    for (let c = 0; c < 3; c++) o.setComponent(c, lerp(lerp(lerp(s[c], B.via[c], e), lerp(B.via[c], B.home[c], e), e), B.out[c], f));
    const hover = i === 2 ? 1 - sm(v, 4.2, 4.6) + sm(v, B.leave, B.leave + 0.3) : 1, w = Math.PI * 2 / LOOP;
    o.x += hover * 0.016 * Math.sin(t * w * 9 + i * 2); o.y += hover * 0.022 * Math.sin(t * w * 13 + i * 4);
    return o;
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fade = 1 - sm(v, 8.8, 9.7);
    honey.uniforms.uFade.value = fade;
    // the dipper and the hand: in from the upper right, out again after the pour
    const here = inOut(v, 0.0, 0.9, 6.7, 1.0), sway = Math.sin(v * Math.PI * 2 / 2.5) * 0.012 * here;
    const tip = P.copy(land).addScaledVector(UP, 0.34);
    tip.x += sway + (1 - here) * 0.1; tip.y += (1 - here) * 0.3;
    const shown = v > 0.001 && here > 0.001;
    const gone = Math.min(1, here * 2.2);
    pourMat.uniforms.uFade.value = fade * gone;
    dip.visible = hand.group.visible = shown;
    for (const m of solid) m.opacity = gone;
    dip.position.copy(tip); dip.quaternion.setFromUnitVectors(Z, AXIS); dip.rotateY(v * 1.3);
    hand.pose(hand.grip(0.019));
    Q.copy(tip).addScaledVector(AXIS, 0.4);
    hand.place({ at: [Q.x, Q.y, Q.z], by: 'grip', fingers: [-0.75, 0.66, -0.1], palm: [-0.05, 0.05, -1], elbow: [Q.x + 0.34, Q.y - 0.22, Q.z + 0.05] });
    hand.group.scale.setScalar(1);
    // the rope: its foot falls from the dipper, coils on the pool; at the end its top lets go and follows down
    const head = sm(v, 0.8, 1.45), tail = EASE.in(between(v, 6.3, 6.9)), grow = sm(v, 1.3, 5.6);
    const phase = v * Math.PI * 2 * 1.2;
    rope.mesh.visible = head > 0.01 && tail < 0.99 && v < 7;
    const hp = 0.022 * grow + 0.008;
    rope.set((s) => {
      const q = lerp(tail, head, s), STR = 0.68;               // q: 0 at the dipper, 0.68 where it meets the coil, 1 laid down
      let x, y, z, r;
      if (q < STR) {
        const f = q / STR, h = lerp(0.34 - 0.004, 0.06, f);
        const bend = EASE.in(f);
        x = lerp(tip.x, land.x + 0.036 * Math.cos(phase), bend) + 0.004 * Math.sin(f * 9 - v * 7) * f * (1 - f) * 4;
        y = lerp(tip.y + 0.01, land.y + UP.y * h, f); z = lerp(tip.z, land.z + 0.036 * Math.sin(phase), bend) + (f < 1 ? UP.z * h * (1 - bend) * 0 : 0);
        r = lerp(0.03, 0.0165, Math.min(1, f * 2.2)) * (1 + 0.14 * Math.sin(f * 17 - v * 9)) + 0.004 * f * f;
      } else {
        const f = (q - STR) / (1 - STR), a = phase - f * Math.PI * 3.6, R = 0.036 + 0.02 * Math.sin(f * 4) * f;
        x = land.x + Math.cos(a) * R; z = land.z + Math.sin(a) * R;
        y = land.y + hp + (0.06 * UP.y - hp) * (1 - f) ** 2.2 + 0.004;
        r = 0.02 * (1 - 0.35 * f * f);
      }
      const ends = Math.min(1, s * 14 + (tail > 0 ? 0 : 1), (1 - s) * 10 + 0.45);
      return [x, y, z, r * ends * (1 - 0.6 * tail), q < STR ? 0.55 - 0.25 * q : 0.3];
    });
    // the pool on the top pancake
    top.mesh.visible = v > 1.3 && fade > 0.001;
    const g1 = Math.min(1, between(v, 1.35, 1.9)) * 0.25 + 0.75 * sm(v, 1.4, 4.6);
    top.set(SX + 0.008, TOP, 0, 0.004 + 0.022 * g1, (a) => Math.min((PR - 0.012) * (1 + 0.012 * Math.sin(3 * a)), g1 * PR * (0.97 + 0.11 * Math.sin(3 * a + 1) + 0.07 * Math.sin(5 * a + 2))));
    // tongues over the edge, down the sides, each with a heavy bead; then a pool on the plate
    DRIPS.forEach(([a, at, take, w], i) => {
      const run = between(v, at, at + take), len = 1 - (1 - run) ** 1.7;
      const d = drips[i], c = Math.cos(a), s = Math.sin(a), yEnd = PLATE_Y + 0.004, lip = PR * 0.3;
      const total = lip + (TOP - yEnd), L1 = lip + (i === 3 ? 0.55 : 1) * (TOP - yEnd) * len;
      const where = (m) => {                                      // m: distance along the way from the pool
        if (m < lip) { const f = m / lip; const r = lerp(PR * 0.7, PR - 0.012, f); return [r, TOP + lerp(0.012, 0.006, f * f)]; }
        const down = m - lip, y = Math.max(yEnd, TOP - down), round = Math.min(1, down / 0.025);
        return [lerp(PR - 0.012, sideR(y, a) + w * 0.22, Math.sin(round * Math.PI / 2)), y + (round < 1 ? 0.006 * (1 - round) : 0)];
      };
      const vis = v > at && fade > 0.001;
      d.mesh.visible = beads[i].visible = vis;
      const reach = lerp(lip * 0.3, L1, sm(v, at, at + 0.5) * 1);
      d.set((q) => {
        const m = q * reach, [r, y] = where(m), wig = 0.012 * Math.sin(m * 40 + i * 3) * Math.min(1, m / lip);
        const neck = 1 - 0.38 * Math.sin(Math.PI * Math.max(0, (m - lip) / Math.max(0.02, reach - lip)));
        const root = 1 + 0.55 * Math.max(0, 1 - Math.abs(m - lip) / 0.06);
        return [SX + c * r - s * wig, y, s * r + c * wig, w * 0.85 * root * neck * Math.min(1, (1 - q) * 9 + 0.6), 0.45 + 0.2 * q];
      });
      const [br, by] = where(reach), landed = i === 3 ? 0 : sm(v, at + take * 0.8, at + take + 0.8);
      const big = sm(v, at, at + 0.6) * w * (1.12 - 0.35 * landed);
      beads[i].position.set(SX + c * (br + 0.003), by, s * (br + 0.003)); beads[i].scale.set(big, big * 1.3, big);
      pools[i].mesh.visible = landed > 0.001 && fade > 0.001;
      pools[i].set(SX + c * (PR + 0.012), PLATE_Y - 0.003, s * (PR + 0.012), 0.011, (b) => landed * (0.036 + 0.008 * Math.sin(3 * b + i) + w * 0.3));
    });
    // a slow drop leaving the dipper after the rope has broken
    const fall = between(v, 6.75, 7.35);
    falling.visible = fall > 0 && fall < 1;
    falling.position.copy(land).addScaledVector(UP, 0.31 * (1 - fall * fall)); falling.scale.set(1, 1.5, 1);
    // butter softens in the honey (right), and is whole again once the honey has faded
    const soft = sm(v, 2.2, 7) * (1 - sm(v, 8.9, 9.7));
    butters[1].scale.set(1 + 0.22 * soft, 1 - 0.3 * soft, 1 + 0.22 * soft);
    butters[1].position.y = TOP + 0.016 * soft;
    bees.forEach((b, i) => {
      const B = BEE[i], size = sm(v, B.at, B.at + 0.4) * (1 - sm(v, B.leave + 0.6, B.leave + 1.0));
      b.visible = size > 0.001; b.scale.setScalar(size * 0.95);
      beeAt(i, v, t, b.position);
      const turn = sm(v, B.at + B.take * 0.7, B.at + B.take + 0.2) * (1 - sm(v, B.leave, B.leave + 0.35));
      const sit = i === 2 ? sm(v, 4.3, 4.7) * (1 - sm(v, B.leave, B.leave + 0.25)) : 0;
      const sip = sit * (0.5 - 0.5 * Math.cos((v - 4.7) * Math.PI * 2 / 1.2)) * (v > 4.7 ? 1 : 0);
      b.rotation.set(0, B.yaw * turn, -sit * (0.16 + 0.16 * sip) - (1 - sit) * 0.08);
      for (const w of b.userData.wings) w.rotation.x = -w.userData.side * lerp(0.5 + 0.27 * Math.sin(v * Math.PI * 2 * 4 + i), 0.14 + 0.05 * Math.sin(v * 5), sit);
    });
  } };
}
export const SCENES = { 'q-sweet-honey': make };
