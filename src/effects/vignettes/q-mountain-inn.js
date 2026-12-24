// 旅館 ryokan (w1553130): blue winter evening in a mountain valley, a dark river, a three-storey wooden inn. A couple with
// a suitcase crosses the red bridge leaving prints (0-3.2 s); the entrance lights up, the landlady comes out, kneels and
// bows (3.0-4.4); their shoes go on the shelf; window after window glows with shadows laying bedding, carrying a tray,
// pouring tea (4.4-6.4). Held to 8.9, then everything fades softly back to the start by 10.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { glow, fader, joined } from './scene-kit.js';
import { toy } from './toy-people.js';
import * as P from './q-mountain-inn-parts.js';
const LOOP = 10;
// flat meshes of one group and one colour become one mesh each
function joinColours(g) { const by = new Map(); for (const m of g.children) { const k = m.material.color.getHex(); if (by.has(k)) m.material = by.get(k); else by.set(k, m.material); } return joined(g); }
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  group.add(joinColours(P.valley(u, L)));
  const water = P.river(u, L); group.add(water.group);
  at(P.inn(u), 0, 0, 0); at(P.bridge(u), 0, 0, 0);
  const sheets = [[0.885, 0.325, -0.075, 0.38, 0.25], [1.27, 0.278, -0.036, 0.19, 0.15], ...P.WINDOWS.map(([x, y, w, h]) => [x, y + h / 2, -0.082, w, h])];
  const paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(u, u), new THREE.MeshBasicMaterial(), sheets.length), mx = new THREE.Matrix4(), ink = new THREE.Color();
  sheets.forEach(([x, y, z, w, h], i) => { paper.setMatrixAt(i, mx.makeScale(w, h, 1).setPosition(L(x, y, z))); paper.setColorAt(i, ink.setHex(0x34456e)); });
  paper.name = 'paper'; paper.frustumCulled = false; group.add(paper);
  // the short dark-blue curtain
  const cloth = [[pillow(0.38, 0.011, 0.011, 0.6).translate(0, 0.002, 0), 0x2a1c18]];
  for (const i of [-1, 0, 1]) cloth.push([pillow(0.112, 0.048, 0.008, 0.2).translate(i * 0.117, -0.024, 0), 0x25408c], [new THREE.TorusGeometry(0.013, 0.0035, 5, 16).translate(i * 0.117, -0.024, 0.006), 0xeef2ff]);
  const noren = at(still(u, cloth, 'noren', { glow: 0.5 }), 0.885, 0.457, -0.02);
  at(P.stoneLanterns(u, [[0.635, 0.2, 0.085], [1.145, 0.2, 0.08]]), 0, 0, 0);
  const spill = glow(u, { color: 0xffb24a, w: 0.55, h: 0.42 }); at(spill.mesh ?? spill, 0.885, 0.3, -0.06);
  // what moves behind the paper
  const shade = (kind, x, y) => { const s = P.shadowFigure(u, kind); at(s.group, x, y, -0.079); joined(s.moving); for (const c of [s.group]) { const own = c.children.filter((o) => o.isMesh && o !== s.stream); if (own.length > 1) { const sub = new THREE.Group(); sub.add(...own); c.add(joined(sub)); } } return s; };
  const bed = shade('bed', 0.79, 0.528), tray = shade('tray', 0.99, 0.528), tea = shade('tea', 1.05, 0.797), tea2 = shade('tea', 1.26, 0.528), bed2 = shade('bed', 0.85, 0.797);
  // shoes on the shelf, slippers ready on the floor
  const pairs = (name, list) => at(still(u, list.flatMap(([x, col]) => [-1, 1].flatMap((s) => [[ball(0.012, x + s * 0.014, 0.01, 0.005, 1, 0.85, 2, 12), col], [ball(0.009, x + s * 0.014, 0.017, -0.008, 1, 0.8, 1, 8), col]])), name, { glow: 0.5 }), 0, 0, 0);
  const shoes = pairs('shoes', [[0, 0x8a4a2c], [0.075, 0xc23a44]]), home0 = pairs('house-shoes', [[0, 0x2c3a52], [0.075, 0x6a7a52]]), slippers = pairs('slippers', [[0, 0xf4e8c8], [0.085, 0xf4e8c8]]);
  home0.position.copy(L(1.225, 0.216, 0.012));
  // guests
  const couple = new THREE.Group(); couple.name = 'guests'; group.add(couple);
  const man = toy(u * 0.3, { age: 'adult', hair: 'sidepart', outfit: 'sweater', top: 0xd08a3a, bottom: 0x39415a, cap: 0x35586e, shoes: 0x8a4a2c });
  const woman = toy(u * 0.3, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xd8414e, bottom: 0x4a3f5e, shoes: 0xc23a44 });
  const guests = [man, woman]; for (const g of guests) couple.add(g.group);
  const case_ = still(u, [[pillow(0.075, 0.062, 0.032, 0.3), 0x2f8a80], [pillow(0.076, 0.008, 0.033, 0.5).translate(0, 0.006, 0), 0xe0b45a], [new THREE.TorusGeometry(0.016, 0.0045, 6, 16, Math.PI).translate(0, 0.031, 0), 0x22262e]], 'suitcase', { glow: 0.5 }); couple.add(case_);
  const fadeCouple = fader(couple);
  const lady = P.landlady(u); group.add(lady.group); lady.group.scale.setScalar(1.25);
  const fadeLady = fader(lady.group);
  // prints on the snow of the bridge
  const prints = many([[new THREE.SphereGeometry(0.009 * u, 8, 4).scale(1.3, 0.35, 0.8), 0x52689c]], 12, 0.2); group.add(prints);
  const snow = many([[new THREE.SphereGeometry(0.0065 * u, 6, 4), 0xffffff]], 90, 0.9); snow.userData.flies = true; group.add(snow);
  const cold = new THREE.Color(0x34456e), warm = new THREE.Color(0xffc86e), dim = new THREE.Color(0x222a44), gold = new THREE.Color(0xffb546);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { walk: [0, 3.2, 'linear'], step: [3.5, 0.9], door: [2.9, 0.7], out: [3.3, 0.7], bow: [4.2, 0.9], off: [9.0, 0.8] });
    const home = 1 - T.off;
    water.phase.value = v / LOOP;
    // the guests: over the bridge, then up to the landlady
    const back = v > 9.45, step = back ? 0 : T.step, x = back ? 0.215 : lerp(0.215, 0.56, T.walk) + 0.14 * T.step;
    const moving = inOut(v, 0, 0.3, 2.9, 0.3) + inOut(v, 3.5, 0.25, 4.15, 0.25);
    guests.forEach((g, i) => {
      g.reset(); g.idle(t, LOOP);
      const gx = x + (i ? 0.085 : 0), gz = i ? 0.065 : 0.045;
      g.group.position.copy(L(gx, P.bridgeY(gx), gz));
      g.group.rotation.y = lerp(1.15, i ? 0.95 : 0.8, step);
      g.legs(x / 0.122 + i * 0.5, moving); g.face('smile', 0.8); g.look(0, 0.1, 0);
      if (i === 0) g.arm('R', [-0.05 * u, 0.1 * u, 0.015 * u], 1);
    });
    const hp = man.handPos('R'); man.group.updateMatrix(); hp.applyMatrix4(man.group.matrix); case_.position.set(hp.x, hp.y - 0.032 * u, hp.z + 0.018 * u);
    const show = v > 9.0 ? 1 - between(v, 9.0, 9.45) : between(v, 0, 0.4) + (A.u < 0 ? 1 : 0);
    fadeCouple(v > 9.45 ? between(v, 9.55, 10) : Math.min(1, v > 9 ? show : 1));
    for (let i = 0; i < 12; i++) { const px = 0.21 + i * 0.034, p = L(px, P.bridgeY(px) + 0.004 + (i % 2) * 0.006, 0.045 - (i % 2) * 0.03); prints.set(i, p.x, p.y, p.z, between(back ? 0 : x, px, px + 0.04) * home, 0.2); }
    prints.commit();
    // the entrance
    const lit = T.door * home;
    paper.setColorAt(0, ink.lerpColors(dim, gold, lit)); paper.setColorAt(1, ink.lerpColors(dim, gold, lit * 0.8));
    spill.set(0.55 * lit, v / LOOP);
    noren.rotation.x = 0.05 * Math.sin((v / LOOP) * Math.PI * 6);
    
    const come = T.out * home;
    lady.group.position.copy(L(lerp(1.04, 1.02, T.out), 0.202 + 0.012 * (1 - T.out), lerp(-0.05, 0.055, T.out))); lady.group.rotation.y = Math.PI - 0.25;
    lady.bow(T.bow * home); fadeLady(come);
    const worn = T.step * home;
    const k = between(v, 4.3, 4.7) * home; shoes.visible = k > 0.02; shoes.position.copy(L(1.235, 0.266 + 0.03 * (1 - k), 0.012)); shoes.scale.setScalar(Math.max(0.02, k));
    slippers.position.copy(L(lerp(0.69, 0.7, worn), 0.201, lerp(0.085, 0.06, worn)));
    // windows, storey by storey
    const on = P.WINDOWS.map((_, i) => between(v, 4.5 + i * 0.33, 4.95 + i * 0.33) * home);
    on.forEach((k2, i) => paper.setColorAt(i + 2, ink.lerpColors(cold, warm, k2)));
    paper.instanceColor.needsUpdate = true;
    for (const [s, i] of [[bed, 0], [tray, 1], [tea2, 2], [bed2, 3], [tea, 4]]) { s.material.opacity = on[i] * 0.92; s.group.visible = on[i] > 0.02; }
    for (const b of [bed, bed2]) b.moving.rotation.z = -0.18 - 0.24 * Math.sin((v / LOOP) * Math.PI * 8);
    tray.moving.position.set((-0.02 + 0.05 * Math.sin((v / LOOP) * Math.PI * 2 - 1.9)) * u, 0.004 * u * Math.abs(Math.sin(v * 5)), 0);
    for (const s of [tea, tea2]) { const k = inOut(v % 3.4, 0.3, 0.6, 2.4, 0.6); s.moving.rotation.z = 0.15 - 0.4 * k; s.stream.visible = k > 0.7 && on[4] > 0.02; }
    for (let i = 0; i < 90; i++) {
      const g = (v / LOOP * (1 + (i % 2)) + rand(i, 1)) % 1, sx = 0.16 + ((i * 0.7549) % 1) * 1.36, p = L(sx + 0.025 * Math.sin(g * 9 + i), lerp(1.18, 0.02, g), -0.2 + rand(i, 3) * 0.48);
      snow.set(i, p.x, p.y, p.z, Math.min(1, g * 6, (1 - g) * 6) * (0.6 + 0.7 * rand(i, 4)), 0);
    }
    snow.commit();
  } };
}
export const SCENES = { 'q-mountain-inn': make };
