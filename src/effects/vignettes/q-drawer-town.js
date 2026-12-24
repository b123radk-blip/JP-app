// 引き出し drawer (w1601650): "there is a tiny town in the drawer". An old oak chest in a lamp-lit room; a hand pulls the
// drawers. Loop 10 s: top drawer out, socks (0.5..2.1); second out, spoons and string (2.1..3.5); the bottom one sticks, a
// jerk (3.9), and it slides far out: a town at night (4.3..5.0). HOLD 5..8.4: tram, smoke; one finger straightens a leaning
// street lamp (6.0..6.9), a window goes out (7.6); the hand pushes the drawer to the last centimetre (8.4..9.6): a line of light.
import * as THREE from 'three';
import { acts, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, solid, rbox, shadow } from './scene-kit.js';
import { chest, drawer, socks, spoons, town, tableLamp, boards, DRAWERS, TRAM } from './q-drawer-town-parts.js';

const TALL = 1.25, LOOP = 10, CX = 0.73, FACE = -0.1, FULL = [0.27, 0.27, 0.38], TIP = [0.4, 0.4, 0.56], SHUT = 0.014;
const sm = x => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));
const pullOf = [
  v => FULL[0] * (ramp(v, 0.9, 1.45) - ramp(v, 1.65, 2.05)),
  v => FULL[1] * (ramp(v, 2.45, 2.95) - ramp(v, 3.15, 3.5)),
  v => SHUT + (FULL[2] - SHUT) * (ramp(v, 4.3, 5.0) - ramp(v, 8.45, 9.6)) + 0.022 * (bump(v, 3.95, 0.16) + bump(v, 4.12, 0.18)),
];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const floor = boards(u); floor.position.copy(L(0, 0.035, 0)); floor.rotation.x = 0.16; group.add(floor);
  const sh = shadow(u, { w: 1, d: 0.45 }); sh.position.copy(L(CX, 0.05, -0.14)); sh.rotation.x = 0.16; group.add(sh); sh.set(0.6, 0);
  const halo = glow(u, { color: 0xffb060, w: 0.9, h: 0.9 }); halo.position.copy(L(CX + 0.1, 0.95, -0.42)); group.add(halo);
  const body = chest(u); body.position.copy(L(CX, 0, 0)); body.position.z += -0.02 * u; group.add(body);
  const tl = tableLamp(u); tl.position.copy(L(CX + 0.22, 0.845, -0.2)); group.add(tl);
  const tw = town(u), inside = [socks(u), spoons(u), tw.group];
  const D = DRAWERS.map((d, i) => {
    const g = new THREE.Group(), slide = new THREE.Group(); g.name = 'mount' + i; slide.add(drawer(u, i), inside[i]); g.add(slide); group.add(g);
    g.position.copy(L(CX, d.y, FACE)); inside[i].position.y = (d.floor + [0.012, 0.028, 0][i]) * u;
    if (i === 2) inside[i].scale.set(1.02, TALL, 1.02);
    return { g, slide, ...d };
  });
  const townGlow = glow(u, { color: 0xffc070, w: 0.95, h: 0.5 }); group.add(townGlow);
  const line = solid(u, new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), 'lightline', rbox(0.7, 0.012, 0.006, 0.003)); line.position.copy(L(CX, 0.41, FACE + 0.038)); group.add(line);
  const lineGlow = glow(u, { color: 0xffc070, w: 0.95, h: 0.12 }); lineGlow.position.copy(L(CX, 0.41, FACE + 0.05)); group.add(lineGlow);
  const h = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x33465e, cuff: 0xe8e4da, arm: 0.55 }); group.add(h.group);

  function set(v) {
    D.forEach((d, i) => {
      const p = pullOf[i](v), k = sm(Math.max(0, (p - SHUT) / (FULL[i] - SHUT)));
      d.slide.position.z = p * u; d.g.rotation.x = TIP[i] * k;
      d.slide.children[1].visible = p > 0.03;
      if (i === 2) tw.group.scale.y = lerp(0.28, TALL, sm(between(p, 0.22, 0.36)));   // the roofs rise once they are clear of the chest
    });
    D.forEach(d => d.g.updateMatrixWorld(true));
    const lean = -0.5 * (1 - ramp(v, 6.35, 6.9) + ramp(v, 9.6, 9.9));
    tw.lamp.rotation.z = lean + 0.06 * wobble(v, 6.9, 0.5, 4);
  }
  // a point of a drawer, in the scene group
  const onDrawer = (i, x, y, z) => { const d = D[i], p = new THREE.Vector3(x * u, y * u, z * u + d.slide.position.z); return p.applyEuler(d.g.rotation).add(d.g.position); };
  const knob = i => () => onDrawer(i, 0.004, DRAWERS[i].h / 2, 0.072);
  const lampTop = () => {
    const a = tw.lamp.rotation.z, p = tw.lamp.position;
    return onDrawer(2, p.x / u - Math.sin(a) * 0.155 + 0.025, DRAWERS[2].floor + Math.cos(a) * 0.155 * TALL, p.z / u + 0.01);
  };
  const P = (x, y, z) => () => L(x, y, z);
  const grab = { f: [-0.55, 0.05, -0.83], p: [-0.35, -0.93, 0.1], by: 'pinch', elbow: [0.42, -0.02, 0.5] };
  const openG = { ...grab, pose: 'relaxed' }, shutG = { ...grab, pose: 'pinch' };
  const poke = { f: [-0.82, -0.5, -0.28], p: [0.35, -0.9, -0.2], by: 'index', pose: 'point', elbow: [0.5, 0.3, 0.3] };
  const rest = { at: P(1.3, 0.3, 0.3), f: [-0.7, 0.05, -0.7], p: [-0.2, -0.95, 0.1], by: 'palm', pose: 'relaxed', elbow: [0.45, -0.05, 0.45] };
  const back = { at: P(1.24, 0.5, 0.34), f: [-0.6, 0.55, -0.55], p: [-0.75, -0.4, -0.5], by: 'palm', pose: 'open', elbow: [0.4, -0.2, 0.5] };
  const flat = { at: () => onDrawer(2, 0.13, 0.11, 0.05), f: [-0.55, 0.45, -0.7], p: [-0.1, -0.35, -0.93], by: 'palm', pose: 'flat', elbow: [0.4, -0.2, 0.55] };
  const K = [
    [0, rest], [0.4, rest], [0.82, { ...openG, at: knob(0) }], [0.92, { ...shutG, at: knob(0) }], [2.05, { ...shutG, at: knob(0) }],
    [2.38, { ...shutG, at: knob(1) }], [3.5, { ...shutG, at: knob(1) }], [3.82, { ...openG, at: knob(2) }], [3.93, { ...shutG, at: knob(2) }], [5.0, { ...shutG, at: knob(2) }],
    [5.55, back], [5.85, back], [6.35, { ...poke, at: lampTop }], [6.95, { ...poke, at: lampTop }], [7.45, back], [7.9, back],
    [8.4, flat], [9.6, flat], [9.95, rest], [LOOP, rest]];
  const wristOf = (key) => { h.pose(key.pose === 'pinch' ? h.pinch(0.012 * u) : key.pose); h.place({ at: key.at(), by: key.by, fingers: key.f, palm: key.p }); return h.point('wrist').clone(); };
  const mix = (a, b, k) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k).normalize();
  const hand = v => {
    let i = 0; while (i < K.length - 2 && v >= K[i + 1][0]) i++;
    const [t0, a] = K[i], [t1, b] = K[i + 1], k = sm(between(v, t0, t1));
    const w = wristOf(a).lerp(wristOf(b), k);
    // an arc out towards the viewer on the longer ways
    if (a !== b && a.at !== b.at) w.z += 0.07 * u * Math.sin(Math.PI * k);
    const pz = q => q.pose === 'pinch' ? h.pinch(0.012 * u) : q.pose;
    h.pose(pz(a), pz(b), k);
    const e = new THREE.Vector3(...a.elbow).lerp(new THREE.Vector3(...b.elbow), k).multiplyScalar(u).add(w);
    h.place({ at: w, by: 'wrist', fingers: mix(a.f, b.f, k), palm: mix(a.p, b.p, k), elbow: e });
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    set(v); hand(v);
    const open = ramp(v, 4.3, 5.0) - ramp(v, 8.45, 9.6);
    townGlow.position.copy(onDrawer(2, 0, 0.3, -0.3)); townGlow.position.z -= 0.03 * u;
    townGlow.set(open * (0.85 + 0.05 * Math.sin(v * 1.3)), v / LOOP);
    line.visible = open < 0.2;
    lineGlow.set((1 - open) * 1, v / LOOP);
    halo.set(0.34, v / LOOP);
    const a = v / LOOP * Math.PI * 4 - 1.2;
    tw.tram.position.set((TRAM.cx + Math.cos(a) * TRAM.rx) * u, 0, (TRAM.cz + Math.sin(a) * TRAM.rz) * u);
    tw.tram.rotation.y = -Math.atan2(Math.cos(a) * TRAM.rz, -Math.sin(a) * TRAM.rx);
    tw.tram.position.y = 0.005 * u * (bump(v, 5.6, 0.18) + bump(v, 5.85, 0.18));
    tw.out.material.color.setHex(0xffd27a).lerp(new THREE.Color(0x1c2236), ramp(v, 7.55, 7.85) - ramp(v, 9.5, 9.9));
    tw.rip.position.x = 0.012 * u * Math.sin(v / LOOP * Math.PI * 8);
    tw.smoke.forEach((s, i) => s.set(0.8 * open, v / LOOP * 2 + i * 0.37));
  } };
}
export const SCENES = { 'q-drawer-town': make };
