// でも (w1008460): "It's expensive. BUT I'll buy it." A shop window at evening, red patent boots on a velvet cushion. A man
// gazes, reads the price tag, opens his purse (a moth), shakes his head and walks off (3.1-3.9), stops with a foot in the
// air; BUT (4.0) he turns his head back to the gleaming boots, held to 6.4. He returns, shakes his head at himself, goes in
// (7.6-8.0) and comes out wearing them, purse hanging inside out, dancing (8.6-9.7). Fades and starts again.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { V3, still, ball } from './toy-people-kit.js';
import { glow, shadow, beam, fader, joined } from './scene-kit.js';
import { boot, shop, priceTag, purse, moth } from './q-but-buys-parts.js';
const LOOP = 10, S = EASE.smooth;
const own = (obj) => obj.traverse((o) => { if (o.material) o.material = o.material.clone(); });

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (x, y, z) => V3(x * u, y * u, z * u);
  const sh = shop(u); set.add(sh.group);
  const red = new THREE.MeshPhysicalMaterial({ color: 0xe0101c, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x7a0008, emissiveIntensity: 0.55 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf0c65a, roughness: 0.25, metalness: 0.5, emissive: 0x7a5414, emissiveIntensity: 0.7 });
  const sole = new THREE.MeshStandardMaterial({ color: 0x241014, roughness: 0.6 });
  const show = [[0.405, -0.18, -1.45], [0.495, -0.08, -1.2]].map(([x, z, ry]) => { const b = boot(u, red, gold, sole); b.position.copy(P(x, 0.42, z)); b.rotation.y = ry; b.scale.setScalar(1.38); b.updateMatrix(); return b; });
  const pair = new THREE.Group(); pair.name = 'boots'; set.add(pair);                     // one mesh per material
  for (const b of show) for (const m of [...b.children]) { m.geometry = m.geometry.clone().applyMatrix4(b.matrix); pair.add(m); }
  joined(pair); const fadeShow = fader(pair);
  const lamp = beam(u, { len: 0.68, r0: 0.02, r1: 0.22, color: 0xfff0c8 }); lamp.position.copy(P(0.43, 1.02, -0.14)); lamp.rotation.z = -Math.PI / 2; set.add(lamp);
  const halo = glow(u, { color: 0xffe0a0, w: 0.56, h: 0.6, power: 1.6 }); halo.position.copy(P(0.43, 0.6, -0.235)); set.add(halo);
  const tag = priceTag(u); tag.position.copy(P(0.655, 0.58, -0.04)); set.add(tag);
  const stars = many([[new THREE.OctahedronGeometry(0.03 * u, 0).scale(0.16, 1, 0.16), 0xffffff], [new THREE.OctahedronGeometry(0.03 * u, 0).scale(1, 0.16, 0.16), 0xffffff]], 5, 1); set.add(stars);
  const street = still(u, [[new THREE.BoxGeometry(1.3, 0.03, 0.42, 1, 1, 1).translate(0.8, -0.015, 0.1).rotateX(0.16), 0x55505c]], 'pavement', { glow: 0.25 }); set.add(street);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', mustache: true, outfit: 'suit', top: 0x8d929c, bottom: 0x3c3e48, tie: 0x2c3448, shoes: 0x2a2024 });
  set.add(man.group); own(man.group);
  const worn = [1, -1].map((s) => { const b = boot(u, red.clone(), gold.clone(), sole); b.remove(b.children[2]); man.group.add(b); return { s, b }; });
  const bag = purse(u); man.group.add(bag.group); own(bag.group);
  const bug = moth(u); set.add(bug.group);
  const shade = shadow(u, { w: 0.3, d: 0.16 }); shade.rotation.x = 0.16; set.add(shade);
  const fadeMan = fader(man.group), tmp = V3(), inv = new THREE.Quaternion(), Y = V3(0, 1, 0);
  // a point of the shop (u) in the man's own frame (lengths x u)
  const mine = (x, y, z) => { tmp.set(x * u, y * u, z * u).sub(man.group.position).applyQuaternion(inv.copy(man.group.quaternion).invert()); return [tmp.x, tmp.y, tmp.z]; };
  const gy = (z) => -z * 0.16 + 0.016;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fresh = Math.min(1, v / 0.3) * (1 - between(v, 9.72, 9.97)), back = v > 9.98;
    const w = back ? 0 : v;
    // where he is and which way he faces
    const out = between(w, 3.15, 3.95), ret = between(w, 6.7, 7.3), into = S(between(w, 7.6, 8.05)), forth = S(between(w, 8.25, 8.7));
    let x = lerp(lerp(0.86, 1.3, out), 0.95, ret), z = 0.14, ry = -2.05;
    ry = lerp(ry, -0.55, S(between(w, 1.2, 1.55))); ry = lerp(ry, 1.45, S(between(w, 2.9, 3.25))); ry = lerp(ry, 1.68, S(between(w, 4.0, 4.45))); ry = lerp(ry, -1.45, S(between(w, 6.35, 6.75))); ry = lerp(ry, 0.05, S(between(w, 7.2, 7.4)));
    ry = lerp(ry, -3.14, S(between(w, 7.55, 7.75)));
    if (into > 0) { x = lerp(x, 0.945, into); z = lerp(0.14, -0.2, into); }
    const dancing = w >= 8.25;
    const d = inOut(w, 8.65, 0.25, 9.55, 0.2), beat = (w - 8.65) * 2.4;
    if (dancing) { x = lerp(0.945, 0.9, forth) + 0.05 * Math.sin(beat * Math.PI) * d; z = lerp(-0.2, 0.17, forth); ry = 0.45 * Math.sin(beat * Math.PI) * d - 0.1; }
    // legs: walking; frozen with one foot up while he looks back
    let phase = 0, k = 0;
    if (w > 3.1 && w < 6.4) { phase = lerp(0, 2.08, out); k = S(between(w, 3.1, 3.3)); }
    else if (w >= 6.4 && w < 7.35) { phase = lerp(2.08, 3.5, ret); k = 1 - S(between(w, 7.15, 7.35)); }
    else if (w >= 7.6 && w < 8.05) { phase = into * 1.3; k = bump(w, 7.6, 0.45); }
    else if (dancing && w < 8.7) { phase = forth * 1.5; k = bump(w, 8.25, 0.45); }
    else if (dancing) { phase = beat * 0.5; k = 0.75 * d; }
    const hop = 0.05 * Math.abs(Math.sin(beat * Math.PI)) * d;
    man.reset(); man.idle(t, LOOP);
    man.group.position.set(x * u, (gy(z) + 0.0) * u, z * u); man.group.rotation.y = ry; man.group.updateMatrix();
    man.legs(phase, k); if (hop) man.hop(hop * u);
    const sigh = bump(w, 2.75, 0.6);
    man.lean(0.12 * sigh + 0.05 * inOut(w, 0.1, 0.3, 0.8, 0.3) + 0.14 * inOut(w, 1.6, 0.3, 2.4, 0.3), dancing ? 0.16 * Math.sin(beat * Math.PI) * d : 0);
    // the head
    const tagLook = inOut(w, 0.85, 0.25, 1.35, 0.2), purseLook = inOut(w, 1.6, 0.25, 2.5, 0.25), but = inOut(w, 4.0, 0.45, 6.3, 0.35);
    const no = Math.sin((w - 2.65) * 14) * inOut(w, 2.65, 0.15, 3.0, 0.15) + Math.sin((w - 7.28) * 17) * inOut(w, 7.28, 0.1, 7.55, 0.1);
    man.look(0.35 * tagLook + 0.5 * no - 2.55 * but, -0.55 * purseLook - 0.2 * tagLook - 0.2 * sigh + 0.06 * but, 0.1 * but);
    man.face(dancing || (w > 4.5 && w < 6.4) ? 'smile' : 'neutral', 1); man.blink(Math.max(bump(w, 0.5, 0.2), bump(w, 5.3, 0.22), bump(w, 7.3, 0.25)));
    // the hands: on the glass, on the purse, dancing
    const glass = 1 - S(between(w, 0.8, 1.1));
    if (glass > 0.01) { man.arm('R', mine(0.69, 0.6, 0.015), glass); man.arm('L', mine(0.72, 0.5, 0.015), glass); }
    const holdBag = inOut(w, 1.35, 0.3, 2.9, 0.3);
    if (holdBag > 0.01) { man.arm('L', [0.05 * u, 0.48 * u, 0.22 * u], holdBag); man.arm('R', [-0.06 * u, (0.49 + 0.04 * bump(w, 1.65, 0.3)) * u, 0.2 * u], holdBag); }
    if (dancing) { const q = S(between(w, 8.5, 8.8)); man.arm('R', [-0.29 * u, (0.5 + 0.06 * Math.sin(beat * Math.PI)) * u, 0.13 * u], q); man.arm('L', [0.27 * u, (0.6 - 0.13 * Math.sin(beat * Math.PI)) * u, 0.13 * u], q); }
    // the purse: between the hands, open, then inside out at his side
    const full = holdBag > 0.01, empty = dancing;
    bag.group.visible = full || empty;
    if (empty) { bag.group.position.copy(man.handPos('R')); bag.group.position.y -= 0.04 * u; bag.group.position.z += 0.04 * u; bag.group.rotation.z = 0.35 * Math.sin(beat * Math.PI * 2); }
    else { bag.group.position.copy(man.handPos('L')); bag.group.position.x -= 0.04 * u; bag.group.position.z += 0.035 * u; bag.group.rotation.z = 0; bag.group.scale.setScalar(Math.max(1e-3, Math.min(1, holdBag * 1.4)) * 1.3); }
    if (empty) bag.group.scale.setScalar(1.25);
    bag.lining.visible = empty; bag.lid.rotation.x = -1.3 * (empty ? 1 : S(between(w, 1.65, 1.85)));
    // boots on his feet, following the legs
    worn.forEach(({ s, b }) => {
      const f = 2 * Math.PI * (phase + (s > 0 ? 0 : 0.5));
      b.visible = dancing; b.position.set(s * 0.053 * u, (hop + k * 0.047 * Math.max(0, Math.cos(f))) * u - 0.004 * u, k * 0.085 * Math.sin(f) * u); b.rotation.y = s * 0.14; b.scale.set(1.08, 1, 1.02);
    });
    fadeMan(fresh); man.group.visible = !(w > 8.04 && w < 8.25) && fresh > 0.01;
    shade.position.copy(P(x, gy(z) + 0.004, z)); shade.set(man.group.visible && z > 0 ? fresh : 0);
    // door: open for going in and for coming out
    sh.door.rotation.y = 1.75 * Math.max(inOut(w, 7.45, 0.25, 7.95, 0.18), inOut(w, 8.15, 0.18, 8.75, 0.3));
    // the boots leave the cushion while the door is shut, and are back for the next round
    const sold = w > 8.05 ? 0 : 1, gleam = inOut(w, 4.3, 0.5, 6.2, 0.5);
    fadeShow(sold * (w < 0.4 ? Math.min(1, w / 0.4) : 1));
    halo.set(sold * (0.45 + 0.35 * gleam)); lamp.set(0.8 + 0.6 * gleam);
    [[0.3, 0.76], [0.56, 0.69], [0.43, 0.52], [0.63, 0.5], [0.24, 0.55]].forEach(([sx, sy], i) => {
      const p = Math.max(0, Math.sin(v * 3.2 + i * 2.1)); stars.set(i, sx * u, sy * u, -0.06 * u, sold * p * (0.45 + 1.6 * gleam), 0); });
    stars.commit();
    // the price tag swings, the moth comes out of the purse
    tag.rotation.z = 0.12 * Math.sin(v * 1.88) + 0.3 * bump(w, 0.95, 0.5); tag.scale.setScalar(1.15);
    const fly = between(w, 1.85, 3.5);
    bug.group.visible = fly > 0 && fly < 1;
    bug.group.position.copy(P(lerp(0.82, 1.24, fly) + 0.05 * Math.sin(fly * 16), 0.53 + 0.55 * fly + 0.035 * Math.sin(fly * 23), 0.24));
    bug.group.scale.setScalar(Math.min(1, fly * 5, (1 - fly) * 5) * 1.7 + 1e-3);
    bug.wings.forEach((m, i) => { m.rotation.y = (i ? -1 : 1) * (0.2 + 0.75 * (0.5 + 0.5 * Math.sin(v * 30))); });
  } };
}
export const SCENES = { 'q-but-buys': make };
