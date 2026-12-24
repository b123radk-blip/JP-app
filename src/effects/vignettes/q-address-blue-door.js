// 住所 address (w1334080): a paper model. A tall envelope carries three pictures instead of writing: mountain, bridge, blue
// door. Each lights in turn and the landscape narrows with it: of desert, forest and mountain the mountain rises and a town
// unfolds (0.7..2.8), in the town the red bridge grows (3.0..4.0), of five houses the one with the blue door steps forward
// (4.2..5.5). A little letter flies the way, mountain, bridge, door, and slips through the slot (5.7..7.0); the gold line
// stays, the held picture (7.0..9.2). 9.2..10 everything folds back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import { mountain, bridge, house, lamp, doorPic, base, desert, forest, hills, town, envelope, disk, smallEnvelope, DOORS } from './q-address-blue-door-parts.js';
const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const land = new THREE.Group(); land.name = 'land'; land.position.copy(L(1.02, 0.14, -0.02)); land.rotation.x = 0.22; land.scale.setScalar(1.13); group.add(land);
  const mnt = mountain(u), arch = bridge(u), sand = desert(u), wood = forest(u), foot = hills(u), city = town(u);
  land.add(base(u), sand, wood, foot, mnt, city.streets, ...city.rows, arch);
  const homes = DOORS.map((c, i) => { const g = new THREE.Group(); g.name = 'home' + i; g.add(house(u, c)); land.add(g); return g; });
  const light = lamp(u); homes[2].add(light);
  const warm = glow(u, { color: 0xffc850, w: 0.34, h: 0.42 }); warm.position.copy(P(0, 0.14, -0.08)); homes[2].add(warm);
  // the envelope and its pictures
  const env = new THREE.Group(); env.name = 'post'; env.position.copy(L(0.37, 0.07, 0.04)); env.rotation.y = 0.12; env.scale.setScalar(1.18); group.add(env);
  env.add(envelope(u));
  const pics = [[mountain(u), 0.42, 0.465, -0.057], [bridge(u), 0.54, 0.285, -0.045], [doorPic(u), 0.75, 0.105, -0.066]].map(([pic, size, y, dy], i) => {
    const g = new THREE.Group(); g.name = 'pic' + i; g.position.copy(P(0, y + 0.0, 0.016)); env.add(g);
    const d = disk(u), halo = glow(u, { color: 0xffc030, w: 0.27 }); halo.position.z = 0.003 * u; d.add(halo); g.add(d, pic);
    pic.scale.set(size, size, 0.3); pic.position.set(0, dy * u, 0.012 * u);
    return { g, d, halo };
  });
  const under = shadow(u, { w: 0.36, d: 0.16 }); under.position.copy(L(0.37, 0.074, 0.04)); under.scale.setScalar(1.18); group.add(under);
  // the way: envelope -> mountain -> bridge -> the slot in the blue door
  land.updateMatrix();
  const on = (x, y, z) => P(x, y, z).applyMatrix4(land.matrix);
  const way = new THREE.CatmullRomCurve3([L(0.55, 0.64, 0.09), L(0.74, 0.86, 0.02), on(0.02, 0.52, -0.1), on(-0.2, 0.4, 0.05), on(-0.3, 0.17, 0.13), on(-0.17, 0.09, 0.19), on(-0.04, 0.085, 0.19), on(0, 0.06, 0.16)], false, 'centripetal');
  // what stays: one calm line from the envelope's blue door to the house's blue door
  const tie = new THREE.CatmullRomCurve3([L(0.475, 0.19, 0.11), L(0.58, 0.12, 0.22), on(-0.2, -0.012, 0.235), on(-0.06, -0.004, 0.235), on(0, 0.05, 0.18)], false, 'centripetal');
  const [trail, gold] = [[way, 0.0045], [tie, 0.0075]].map(([c, r]) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 160, r * u, 8), new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true })); m.name = 'goldline'; return m; });
  const dim = homes.filter((h, i) => i !== 2).map((h) => { const m = h.children[0]; m.material = m.material.clone(); return m.material; });
  const mail = smallEnvelope(u); group.add(trail, gold, mail);
  const total = gold.geometry.index.count;
  const fades = { sand: fader(sand), wood: fader(wood), foot: fader(foot), city: [city.streets, ...city.rows].map(fader), arch: fader(arch), homes: homes.map((h) => fader(h.children[0])), mail: fader(mail) };
  const E = (v, a, b) => EASE.smooth(between(v, a, b));
  const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const show = (obj, f, k) => { if (f) f(k); obj.visible = k > 0.01; };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const home = E(v, 9.25, 9.95); // everything folds back
    // the three pictures light one after another
    [0.7, 3.0, 4.35].forEach((at, i) => {
      const k = E(v, at, at + 0.35) * (1 - home), { g, d, halo } = pics[i];
      d.material.color.setHex(0xc9c4cc).lerp(new THREE.Color(0xffd766), k); d.material.emissive.copy(d.material.color); d.material.emissiveIntensity = 0.3 + 0.3 * k;
      g.scale.setScalar(1 + 0.22 * bump(v, at, 0.55) + 0.04 * k); halo.set(0.55 * k);
    });
    // 1: three regions; the mountain rises, the others fold away
    const rise = E(v, 1.05, 1.75), settle = E(v, 2.05, 2.7), flat = E(v, 1.5, 2.2) * (1 - home);
    for (const [o, f, x] of [[sand, fades.sand, -0.26], [wood, fades.wood, 0]]) { o.position.copy(P(x, 0, 0)); o.scale.set(1, Math.max(0.01, 1 - flat), 1); show(o, f, 1 - flat); }
    foot.position.copy(P(0.26, 0, 0)); show(foot, fades.foot, 1 - E(v, 1.3, 2.0) * (1 - home));
    let m = mix([0.26, 0.006, -0.03, 1], [0.04, 0.06, 0, 1.45], rise); m = mix(m, [0.05, 0.02, -0.17, 2.05], settle); m = mix(m, [0.26, 0.006, -0.03, 1], home);
    mnt.position.copy(P(m[0], m[1], m[2])); mnt.scale.setScalar(m[3]);
    // 2: the town unfolds at its foot; then the bridge grows
    const away = E(v, 3.9, 4.45);
    [city.streets, ...city.rows].forEach((o, i) => { const k = EASE.back(between(v, 1.85 + i * 0.14, 2.4 + i * 0.14)), out = E(v, 3.85 + i * 0.05, 4.35 + i * 0.05); o.scale.set(1, Math.max(0.01, k * (1 - out)), 1); show(o, fades.city[i], Math.min(1, between(v, 1.85 + i * 0.14, 2.1 + i * 0.14)) * (1 - out)); });
    const big = E(v, 3.3, 3.95);
    let b = mix([0.14, 0.004, 0.095, 0.75], [0.0, 0.05, 0.13, 2.0], big); b = mix(b, [-0.305, 0.004, 0.12, 0.8], away);
    arch.position.copy(P(b[0], b[1], b[2])); arch.scale.setScalar(Math.max(0.01, b[3] * EASE.back(between(v, 2.45, 2.95))));
    show(arch, fades.arch, between(v, 2.45, 2.7) * (1 - E(v, 9.2, 9.6)));
    // 3: five houses; the blue one steps forward
    const step = E(v, 4.9, 5.5);
    homes.forEach((h, i) => {
      const k = EASE.back(between(v, 4.05 + i * 0.09, 4.6 + i * 0.09)), gone = E(v, 9.15, 9.6), x = -0.232 + i * 0.116 + (i - 2) * 0.03 * step;
      h.position.copy(P(x, 0.001, i === 2 ? 0.01 + 0.13 * step : 0.0)); h.scale.set(1, Math.max(0.01, k * (1 - gone)), 1).multiplyScalar(i === 2 ? 1 + 0.38 * step : 1);
      show(h, null, between(v, 4.05 + i * 0.09, 4.25 + i * 0.09) * (1 - gone)); fades.homes[i](between(v, 4.05 + i * 0.09, 4.25 + i * 0.09) * (1 - gone));
    });
    for (const m of dim) m.color.setScalar(1 - 0.5 * step * (1 - home));
    const bright = E(v, 5.2, 5.7) * (1 - E(v, 9.1, 9.4)); light.visible = bright > 0.01; light.scale.set(1, Math.min(1, bright * 1.5), 1); light.position.y = 0.158 * u * (1 - light.scale.y); warm.set(0.85 * bright + 0.25 * bump(v, 7.0, 0.8));
    // the letter flies the way and leaves a gold line
    const fly = E(v, 5.7, 7.0), at = way.getPointAt(Math.min(0.999, fly));
    mail.position.copy(at); mail.rotation.set(lerp(0, -1.35, E(v, 6.75, 7.0)), 0.3 * Math.sin(fly * 9), -0.3 * Math.sin(fly * Math.PI * 3));
    mail.scale.setScalar(lerp(1.3, 0.55, E(v, 6.4, 6.95)) * (0.4 + 0.6 * E(v, 5.6, 5.9)));
    show(mail, fades.mail, E(v, 5.6, 5.8) * (1 - between(v, 6.95, 7.1)));
    trail.geometry.setDrawRange(0, Math.floor(total * fly / 48) * 48); trail.material.opacity = 1 - E(v, 6.9, 7.4); trail.visible = fly > 0.005 && v < 7.4;
    const tied = E(v, 6.95, 7.6); gold.geometry.setDrawRange(0, Math.floor(total * tied / 48) * 48); gold.material.opacity = 1 - E(v, 9.15, 9.55); gold.visible = tied > 0.005 && v < 9.55;
    under.set(0.6);
  } };
}
export const SCENES = { 'q-address-blue-door': make };
