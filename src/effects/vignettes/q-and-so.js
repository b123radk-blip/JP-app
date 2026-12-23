// そうして (w1612860): "I watered it, AND SO the flower bloomed." A clay pot on a windowsill. A brass can tips by itself and
// waters, sun and moon pass behind the window (three times: 0.1-1.6, 1.7-3.1, 3.3-4.7): a green tip, two leaves, then a tall
// stem and a fat bud. The can leans in to look (5.0) and the amaryllis opens petal by petal (5.5-6.9). Each earlier step
// stays as a small see-through picture in a row from the left. Held 6.9-9.5; 9.5-10 fades back to bare earth.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, V3 } from './toy-people-kit.js';
import { mat, solid, rbox, glow, shadow, fader } from './scene-kit.js';
import { pot, soilGeo, leafGeo, petalGeo, can, windowFrame, sunMoon, ghost, SOIL, ROSE } from './q-and-so-parts.js';
const LOOP = 10, S = EASE.smooth, TILT = 0.2;
const sill = (z) => 0.13 - TILT * z;
const PX = 1.0, PZ = 0.02, WATER = [0.1, 1.7, 3.3], SKY = [0.8, 2.3, 3.9];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (x, y, z) => V3(x * u, y * u, z * u);
  const win = windowFrame(u); set.add(win.group);
  const { sun, moon } = sunMoon(u); set.add(sun, moon);
  const ledge = solid(u, mat.wood(u, 0x9a623a), 'sill', rbox(1.38, 0.05, 0.36, 0.014).translate(0, -0.025, 0).rotateX(TILT).translate(0.8, 0.13, 0), rbox(1.3, 0.05, 0.05, 0.012).translate(0.8, 0.055, 0.1));
  set.add(ledge);
  const base = sill(PZ);
  const main = pot(u, mat.stone(u, 0xbc6a3c)); main.position.copy(P(PX, base, PZ)); main.scale.setScalar(1.08); set.add(main);
  const earthM = new THREE.MeshStandardMaterial({ color: 0x6a4630, roughness: 1, emissive: 0x2a180c, emissiveIntensity: 0.4 });
  const earth = solid(u, earthM, 'earth', soilGeo()); main.add(earth);
  const clumps = []; for (let i = 0; i < 26; i++) { const a = rand(i, 1) * 6.28, r = Math.sqrt(rand(i, 2)) * 0.085; clumps.push([ball(0.006 + 0.006 * rand(i, 3), Math.cos(a) * r, SOIL + 0.03 - 0.034 * (r / 0.085) ** 2, Math.sin(a) * r), [0x3a2414, 0x54351f, 0x6e4c30][i % 3]]); }
  main.add(still(u, clumps, 'clumps', { glow: 0.3 }));
  // the plant, inside the pot
  const plant = new THREE.Group(); plant.name = 'plant'; plant.position.y = SOIL * u; main.add(plant);
  const green = (name) => new THREE.MeshStandardMaterial({ color: name, roughness: 0.55, emissive: name, emissiveIntensity: 0.22, side: THREE.DoubleSide });
  const leafM = green(0x4f9a30), stemM = green(0x6aa838);
  const stem = solid(u, stemM, 'stem', new THREE.CylinderGeometry(0.012, 0.019, 1, 16).translate(0, 0.5, 0)); plant.add(stem);
  const tip = solid(u, green(0x9ad040), 'tip', ball(0.016, 0, 0.012, 0, 0.8, 1.7, 0.8)); plant.add(tip);
  const leaves = [-1, 1].map((s) => { const m = solid(u, leafM, 'leaf' + s, leafGeo(0.27, 0.036, 0.12)); m.rotation.y = s < 0 ? Math.PI : 0; plant.add(m); return m; });
  const head = new THREE.Group(); head.name = 'bloom'; plant.add(head);
  const petalM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, emissive: 0x8a0a0c, emissiveIntensity: 0.55, side: THREE.DoubleSide });
  const pg = petalGeo(u);
  const petals = [0, 1, 2, 3, 4, 5].map((i) => { const a = new THREE.Group(), m = new THREE.Mesh(pg, petalM); m.name = 'petal' + i; a.name = 'p' + i; a.rotation.z = (i / 6) * Math.PI * 2 + 0.1; a.add(m); head.add(a); return { a, m, inner: i % 2 }; });
  const stamens = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.5, x = Math.cos(a) * 0.035, y = Math.sin(a) * 0.035 - 0.012; stamens.push([tube([[0, 0, 0.01], [x * 0.4, y * 0.4, 0.08], [x, y + 0.012, 0.125]], 0.003, 10), 0xf4e6b0], [ball(0.009, x, y + 0.012, 0.127, 1.5, 0.8, 1), 0xffc21e]); }
  const core = still(u, stamens, 'stamens', { glow: 0.55 }); head.add(core);
  const calyx = still(u, [[ball(0.03, 0, 0, -0.012, 1, 1, 1.4), 0x6aa838]], 'calyx', { glow: 0.25 }); head.add(calyx);
  const halo = glow(u, { color: 0xff6a40, w: 0.66, h: 0.66, power: 1.6 }); set.add(halo);
  // the row of earlier steps
  const slots = [0.3, 0.5, 0.71], born = [1.35, 3.0, 5.3];
  const ghosts = [0, 1, 2].map((i) => { const m = ghost(u, i); set.add(m); return m; });
  const kettle = can(u); set.add(kettle);
  const shKettle = shadow(u, { w: 0.24, d: 0.13 }); shKettle.rotation.x = TILT; set.add(shKettle);
  const water = many([[G.sphere(0.012 * u, 0, 0, 0, 0.75, 1.8, 0.75), 0x58c4ff]], 36, 0.9); water.userData.flies = true; set.add(water);
  const fadePlant = fader(plant), fadeG = ghosts.map(fader);
  const q = V3(), rose = ROSE.clone().multiplyScalar(u);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = between(v, 9.5, 9.9), back = v >= 9.92, w = back ? 0 : v;
    // the can: rest at the right, lift and tip over the pot three times, then lean in to look
    let lift = 0, tipK = 0;
    for (const at of WATER) { lift += inOut(v, at, 0.35, at + 0.85, 0.35); tipK += inOut(v, at + 0.2, 0.3, at + 0.7, 0.25); }
    const curious = inOut(v, 4.9, 0.5, 9.0, 0.5), peek = bump(v, 6.9, 0.5);
    const rz = 0.62 * tipK + 0.24 * curious + 0.07 * peek, rest = V3(1.335, sill(0.03) + 0.084 + 0.03 * Math.sin(rz) * 1, 0.03);
    kettle.position.set(lerp(rest.x - 0.012 * curious, 1.235, lift) * u, lerp(rest.y, 0.56, lift) * u, lerp(rest.z, PZ + 0.01, lift) * u); kettle.rotation.z = rz;
    kettle.updateMatrix(); q.copy(rose).applyMatrix4(kettle.matrix);
    let pour = 0; for (const at of WATER) pour += inOut(v, at + 0.35, 0.15, at + 0.72, 0.15);
    const floor = (base + SOIL * 1.08) * u;
    for (let i = 0; i < 36; i++) { const f = (v * 2.6 + rand(i, 5)) % 1; water.set(i, q.x + (-0.11 * f - 0.035 + 0.03 * (rand(i, 6) - 0.5)) * u * Math.min(1, f * 3 + 0.3), lerp(q.y - 0.01 * u, floor, f * f * 0.75 + f * 0.25), q.z + (rand(i, 7) - 0.5) * 0.07 * f * u, rand(i, 8) < pour ? 0.7 + 0.5 * rand(i, 9) : 0, -0.35 * (1 - f)); }
    water.commit();
    shKettle.position.copy(P(kettle.position.x / u, sill(0.03) + 0.004, 0.03)); shKettle.set(1 - 0.7 * lift);
    // day and night
    let night = 0, su = 0, mo = 0, sx = 0, mx = 0;
    for (const at of SKY) { const f = between(v, at, at + 0.85); if (f > 0 && f < 1) { su = Math.sin(Math.PI * Math.min(1, f / 0.55)); mo = Math.sin(Math.PI * Math.max(0, (f - 0.4) / 0.6)); sx = between(f, 0, 0.55); mx = between(f, 0.4, 1); night = Math.sin(Math.PI * Math.max(0, (f - 0.2) / 0.8)); } }
    win.night.value = 0.88 * S(Math.max(0, night));
    sun.position.copy(P(lerp(0.27, 1.05, sx), 0.82 + 0.2 * Math.sin(Math.PI * sx), -0.235)); sun.scale.setScalar(Math.max(1e-3, su)); sun.visible = su > 0.01;
    moon.position.copy(P(lerp(0.45, 1.33, mx), 0.82 + 0.2 * Math.sin(Math.PI * mx), -0.235)); moon.scale.setScalar(Math.max(1e-3, mo)); moon.visible = mo > 0.01;
    // the earth darkens when it has been watered
    const wet = back ? 0 : S(between(v, 0.45, 1.0)) * (1 - gone);
    earthM.color.setHex(0x8a6040).lerp(q_dark, wet);
    // growth
    const sprout = S(between(w, 1.3, 1.7)), two = EASE.back(between(w, 2.75, 3.4)), climb = S(between(w, 4.2, 5.1)), budK = S(between(w, 4.55, 5.25));
    tip.visible = sprout > 0.01 && two < 0.3; tip.scale.setScalar(Math.max(1e-3, sprout));
    const h = lerp(lerp(0.001, 0.05, sprout), 0.46, climb) + 0.02 * between(w, 2.75, 3.4) * (1 - climb);
    stem.scale.set(1, h, 1); stem.visible = sprout > 0.01;
    leaves.forEach((m, i) => { const k = two * lerp(0.5, 1, climb); m.scale.setScalar(Math.max(1e-3, k)); m.visible = k > 0.01; m.position.y = 0.012 * u; m.rotation.z = (i ? -1 : 1) * 0.06 * Math.sin(v * 1.88 + i); });
    const open = between(w, 5.55, 6.9), so = S(open);
    head.position.set(0, (h + 0.02) * u, 0.015 * u * so); head.visible = budK > 0.01;
    head.rotation.x = lerp(-Math.PI / 2, -0.12, S(between(w, 5.5, 6.5))); head.rotation.z = 0.03 * Math.sin(v * 1.26) * so;
    head.scale.setScalar(Math.max(1e-3, budK * lerp(0.8, 1.12, so)));
    petals.forEach((p, i) => { const k = EASE.smooth(between(w, 5.6 + [0, 3, 1, 4, 2, 5][i] * 0.14, 6.3 + [0, 3, 1, 4, 2, 5][i] * 0.14));
      p.m.rotation.x = lerp(p.inner ? 1.36 : 1.3, p.inner ? 0.42 : 0.08, k); p.m.position.set(0, 0.008 * u, p.inner ? 0.008 * u : 0); p.m.scale.set(lerp(0.62, p.inner ? 0.92 : 1.05, k), 1, 1); });
    core.visible = open > 0.15; core.scale.setScalar(Math.max(1e-3, between(open, 0.15, 0.9)));
    fadePlant(1 - gone * (back ? 0 : 1)); if (back) plant.visible = false;
    halo.position.copy(P(PX, base + (SOIL + 0.48) * 1.08, -0.08)); halo.set(0.8 * so * (1 - gone));
    // the faded pictures slide out of the pot to their places
    ghosts.forEach((m, i) => { const k = back ? 0 : S(between(v, born[i], born[i] + 0.55)), x = lerp(PX, slots[i], k), s = lerp(1, [0.76, 0.78, 0.8][i], k);
      m.position.copy(P(x, sill(lerp(PZ, 0.04, k)), lerp(PZ - 0.04, 0.04, k))); m.scale.setScalar(s); fadeG[i](Math.min(1, between(v, born[i], born[i] + 0.3)) * (1 - gone) * (back ? 0 : 1)); });
  } };
}
const q_dark = new THREE.Color(0x3c2416);
export const SCENES = { 'q-and-so': make };
