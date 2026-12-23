// 明日 tomorrow (w1584660): a room open to the front, left half tonight (blue lamp), right half tomorrow (golden morning). 0..0.5
// all fades in; 0.5..1.5 a woman in pyjamas hangs her navy suit on the stand, 1.6..2.3 sets her bag on the stool, 2.4..3.1
// brushes the shoulder, steps back and looks right. 3.0..4.6 a golden, half see-through she in that suit walks out of the
// door with the bag; 4.6..7.6 turns on the step and waves, she waves back (the key picture). 7.6..8.6 she sits under a
// blanket and closes her eyes, smiling; golden she breathes softly. 9.4..10 soft fade. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { suit, stand, bag, shoes, stool, chair, blanket, wall, street, veil, doorFrame, doorLeaf, lamp, slab } from './q-tomorrow-suit-parts.js';

const LOOP = 10, HOOK = [0.4, 0.66, 0.0], STOOL = [0.52, 0, 0.17], HOME = [0.73, 0, -0.02], EDGE = 0.875;

// own materials for the golden one, so fading it leaves everyone else alone
function golden(obj) {
  const made = new Map();
  obj.traverse((o) => {
    if (!o.material) return;
    const swap = (m) => {
      if (!made.has(m)) { const n = m.clone(), key = m.customProgramCacheKey.call(m);
        // the cloth keeps its colour, the edges of her glow gold
        n.onBeforeCompile = (s, r) => { m.onBeforeCompile.call(n, s, r); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
          float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.8, 0.28), 0.14 + 0.86 * smoothstep(0.2, 0.85, rim));`); };
        n.customProgramCacheKey = () => key + 'gold'; made.set(m, n); }
      return made.get(m);
    };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
  });
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z, ry = 0) => { o.position.copy(L(x, y, z)); o.rotation.y = ry; group.add(o); return o; };
  const night = wall(u, 0.16, EDGE, 0x1c2a58, 0x4a6cc0, 0.4, 0.62); put(night, 0.5175, 0.55, -0.3);
  const day = wall(u, EDGE, 1.46, 0xe0a552, 0x80582a, 1.2, 0.6); put(day, 1.1675, 0.55, -0.3);
  const f1 = put(slab(u, EDGE - 0.16, 0x2c3566), (0.16 + EDGE) / 2, 0, -0.02), f2 = put(slab(u, 1.46 - EDGE, 0xc58a48), (EDGE + 1.46) / 2, 0, -0.02);
  f1.rotation.x = f2.rotation.x = 0.17;
  const out = put(street(u, 0.34, 0.9), 1.2, 0.47, -0.29);
  put(doorFrame(u, 0.34, 0.92), 1.2, 0.02, -0.28);
  const leaf = put(doorLeaf(u, 0.2, 0.9), 1.385, 0.02, -0.27, -1.2);
  const edge = put(veil(u), EDGE, 0.55, -0.24);
  put(lamp(u), 0.27, 0.98, -0.16);
  const cool = put(glow(u, { color: 0x6c9cff, w: 0.34, h: 0.34 }), 0.27, 0.93, -0.14);
  put(stand(u), HOOK[0], 0, HOOK[2]);
  put(stool(u), STOOL[0], 0, STOOL[2]);
  put(shoes(u), 0.3, 0.004, 0.17, 0.5);
  const seat = put(chair(u), HOME[0] + 0.01, 0, -0.07, 0.3);
  const cover = blanket(u); put(cover, HOME[0] + 0.01, 0, -0.07, 0.3);
  const me = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'pyjamas', top: 0xb9a2e0, bottom: 0x9a86c8, trim: 0xb9a2e0, shoes: 0xf2e6e0 }); group.add(me.group);
  const clothes = suit(u); group.add(clothes);
  const satchel = bag(u); group.add(satchel);
  const sun = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'suit', top: 0x2c4898, bottom: 0x243a80, shoes: 0x2a1c10, tie: 0xd0443a }); group.add(sun.group);
  const herBag = bag(u); group.add(herBag);
  golden(sun.group); golden(herBag);
  const halo = put(glow(u, { color: 0xffb840, w: 0.6, h: 0.95 }), 1.18, 0.45, -0.22);
  const sh = put(shadow(u, { w: 0.34, d: 0.2 }), HOME[0], 0.012, 0);
  const fadeMe = fader(me.group), fadeSuit = fader(clothes), fadeBag = fader(satchel), fadeCover = fader(cover);
  const fadeSun = fader(sun.group), fadeHer = fader(herBag);
  const V = () => new THREE.Vector3(), q = new THREE.Quaternion();
  // a room point -> a point in the person's own frame; and the person's hand -> the room
  const toMe = (who, p) => L(...p).sub(who.group.position).applyQuaternion(q.copy(who.group.quaternion).invert());
  const handAt = (who, side, o = V()) => who.handPos(side, o).applyQuaternion(who.group.quaternion).add(who.group.position);
  const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const T = timeline(v, { hang: [0.5, 1.0], turn: [1.55, 0.4], set: [1.7, 0.7], brush: [2.45, 0.3], back: [3.1, 0.7], sit: [7.7, 0.9], shut: [8.5, 0.4] });
    const show = Math.min(between(v, 0, 0.5), 1 - between(v, 9.45, 9.95));
    // tonight's woman
    me.reset(); me.idle(t, LOOP);
    const x = lerp(lerp(lerp(0.75, 0.62, T.hang), 0.68, T.set), HOME[0], T.back);
    const ry = lerp(-1.35, 0.95, T.back) * (1 - T.sit) + 0.3 * T.sit;
    me.group.position.copy(L(x, 0, lerp(0, -0.02, T.back) - 0.04 * T.sit)); me.group.rotation.y = ry - 0.4 * inOut(v, 5.4, 0.35, 7.0, 0.4);
    const walking = inOut(v, 0.5, 0.2, 1.3, 0.2) + inOut(v, 3.1, 0.15, 3.65, 0.15);
    me.legs((x * u) / (0.36 * u) * 1.4 + v * 0.3, Math.min(1, walking));
    me.face('smile', 1); me.blink(Math.max(T.shut, inOut(v, 4.1, 0.08, 4.18, 0.08), inOut(v, 6.6, 0.08, 6.68, 0.08)));
    const lookSuit = 1 - T.back, lookOut = T.back * (1 - T.sit);
    me.look(0.12 * lookOut, -0.2 * inOut(v, 1.7, 0.3, 2.3, 0.3) + 0.08 * lookSuit + 0.03 * lookOut - 0.12 * T.shut, 0.1 * T.shut);
    me.lean(0.45 * inOut(v, 1.7, 0.45, 2.25, 0.35), 0);
    me.sit(T.sit, 0.2 * u);
    // right hand: carries the hanger to the hook, later brushes the shoulder
    const hookIn = [HOOK[0] + 0.012, HOOK[1] + 0.008, HOOK[2] + 0.01];
    const carry = [0.57, 0.6, 0.11];
    const rOn = 1 - between(v, 1.55, 1.9);
    if (rOn > 0) me.arm('R', toMe(me, mix(carry, hookIn, between(v, 0.9, 1.45))), rOn);
    const br = inOut(v, 2.4, 0.3, 3.0, 0.3);
    if (br > 0) me.arm('R', toMe(me, [0.5 + 0.025 * Math.sin((v - 2.4) * 22), 0.55, 0.06]), br);
    // left hand: carries the bag and sets it on the stool
    const bagTop = [STOOL[0], 0.265, STOOL[2]];
    const lOn = 1 - between(v, 2.3, 2.65);
    if (lOn > 0) me.arm('L', toMe(me, mix([0.66, 0.36, 0.14], bagTop, T.set)), lOn);
    // she waves back
    const wave = inOut(v, 5.4, 0.35, 7.0, 0.4);
    if (wave > 0) me.arm('R', [(-0.27 - 0.045 * Math.sin((v - 5.4) * 9)) * u, (0.64 + 0.015 * Math.cos((v - 5.4) * 18)) * u, 0.05 * u], wave);
    // hanger: in her hand until it is on the hook
    if (v < 1.45) { handAt(me, 'R', clothes.position); clothes.position.y -= 0.008 * u; clothes.position.z += 0.03 * u; } else clothes.position.copy(L(...hookIn));
    if (v >= 1.45 && v < 1.6) clothes.position.z += 0.02 * u * (1 - between(v, 1.45, 1.6));
    clothes.rotation.z = 0.05 * Math.sin((v - 1.45) * 9) * inOut(v, 1.45, 0.1, 1.6, 0.8) + 0.02 * Math.sin(v * 25) * br;
    if (v < 2.4) { handAt(me, 'L', satchel.position); satchel.position.z += 0.03 * u; if (T.set >= 1) satchel.position.copy(L(...bagTop)); } else satchel.position.copy(L(...bagTop));
    fadeMe(show); fadeSuit(show); fadeBag(show);
    cover.visible = true; const cv = between(v, 8.1, 8.7); fadeCover(cv * show); cover.scale.set(1, 0.6 + 0.4 * cv, 1);
    // tomorrow's she
    const G1 = timeline(v, { walk: [3.0, 1.6, 'linear'], turn: [4.55, 0.5] });
    sun.reset(); sun.idle(t + 1.3, LOOP);
    const gx = lerp(1.0, 1.19, G1.walk), gz = lerp(0.12, -0.17, G1.walk);
    sun.group.position.copy(L(gx, 0.04 * G1.walk, gz)); sun.group.scale.setScalar(0.94);
    sun.group.rotation.y = lerp(2.55, -0.55, G1.turn);
    sun.legs(G1.walk * 2.5, inOut(v, 3.0, 0.2, 4.4, 0.2)); sun.face('smile', 1); sun.blink(inOut(v, 7.4, 0.08, 7.48, 0.08));
    sun.look(-0.15 * G1.turn, 0, 0.05 * Math.sin(p * Math.PI * 8) * G1.turn);
    const hi = inOut(v, 5.0, 0.35, 7.3, 0.45);
    if (hi > 0) sun.arm('L', [(0.26 + 0.05 * Math.sin((v - 5.0) * 9)) * u, 0.66 * u, 0.08 * u], hi);
    sun.arm('R', [-0.17 * u, 0.3 * u, 0.04 * u], 1);
    handAt(sun, 'R', herBag.position); herBag.rotation.y = sun.group.rotation.y;
    const there = Math.min(between(v, 2.9, 3.5), 1 - between(v, 9.3, 9.9)), breathe = 0.5 + 0.5 * Math.sin(p * Math.PI * 10);
    fadeSun(there * (0.76 + 0.1 * breathe * between(v, 7.6, 8.4))); fadeHer(there * 0.8);
    halo.set(there * (0.22 + 0.1 * breathe), p); cool.set(0.4, p); sh.set(0.6 * show, 0); sh.position.x = L(x, 0, 0).x;
    night.U.uK.value = 1 - 0.35 * T.shut * show;
    out.U.uP.value = p; edge.U.uP.value = p;
  } };
}
export const SCENES = { 'q-tomorrow-suit': make };
