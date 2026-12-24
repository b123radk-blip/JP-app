// 点く to be lit (w1441400): a snowy village square at blue dusk, a black fir with unlit chains. A man in a cap lays
// his hand on the switch (1.0), all wait, click (2.3): bulb after bulb comes on up the spiral, faster (2.45..5.7),
// the star last (5.9); snow, windows and faces turn gold and the tree shines (to 8.8); soft fade back to dark.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { glow, mist } from './scene-kit.js';
import { TREE, fir, chain, star, village, fountain, boxParts, switchBox } from './q-tree-lights-up-parts.js';

const LOOP = 10, CLICK = 2.3;
const gy = (z) => 0.035 - z * 0.16;
// a mesh's own copy of its material, so that the square can be tinted without touching other cards
function tinted(root, list) {
  root.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    const m = o.material.clone(); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey;
    o.material = m; list.push([m, m.color.clone()]);
  });
  return root;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), tints = [];
  const put = (o, x, z, y = 0) => { o.position.copy(L(x, gy(z) + y, z)); group.add(o); return o; };

  const ground = still(u, [[pillow(1.34, 0.09, 0.8, 0.22).translate(0, -0.045, 0), 0xc3d2ee]], 'snow-ground', { glow: 0.2 });
  put(ground, 0.8, -0.04); ground.rotation.x = 0.158; tinted(ground, tints);
  const cable = [[1.16, 0.17], [1.08, 0.07], [0.98, 0.14], [0.9, 0.05], [0.82, 0.0]].map(([x, z]) => new THREE.Vector3(x, gy(z) + 0.007, z));
  const V = village(u, gy, [
    ...[[0.3, -0.3, 0.11], [1.36, -0.26, 0.09], [0.6, -0.33, 0.08], [1.0, -0.32, 0.1]].map(([x, z, r]) => [new THREE.SphereGeometry(r, 16, 8).scale(1.4, 0.4, 0.8).translate(x, gy(z) - 0.01, z), 0xc3d2ee]),
    ...fountain(0.32, gy(0.13), 0.13), ...boxParts(1.17, gy(0.19), 0.19),
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable), 40, 0.008, 6), 0x101014],
  ]);
  for (const m of [V.walls, V.win, V.ice]) { m.position.copy(L(0, 0, 0)); group.add(m); }
  tinted(V.walls, tints); tinted(V.win, []);
  const winM = V.win.material, iceM = tinted(V.ice, []).material;

  const tree = put(tinted(fir(u), tints), TREE.x, TREE.z);
  const lights = chain(u); tree.add(lights.group);
  const top = star(u); top.position.set(0, 1.05 * u, 0); tree.add(top);
  const starGlow = glow(u, { color: 0xffc850, w: 0.3 }); starGlow.position.set(0, 1.05 * u, 0.03 * u); tree.add(starGlow);

  const sw = switchBox(u); put(tinted(sw.group, tints), 1.17, 0.19);

  const S = 0.66;
  const person = (opts, x, z, yaw, hat) => {
    const t = toy(u, opts); t.group.scale.setScalar(S); put(t.group, x, z); t.group.rotation.y = yaw;
    if (hat) t.head.add(still(u, [[G.dome(t.dims.headR / u * 1.1, t.dims.headR / u * 0.95, 0, (t.dims.headY / u) + 0.025, -0.008), hat], [ball(0.03, 0, t.dims.headY / u + t.dims.headR / u + 0.035, -0.008), 0xe8e4dc]], 'hat'));
    tinted(t.group, tints);
    return t;
  };
  const man = person({ age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'sweater', top: 0x8c3a30, bottom: 0x2c2a34, cap: 0x2e3f5c, mustache: 0x8a8580 }, 1.33, 0.2, -1.35);
  const folk = [
    person({ age: 'adult', hair: 'long', hairColor: 'chestnut', outfit: 'sweater', top: 0x2f6a7a, bottom: 0x272530 }, 0.45, 0.26, 2.75, 0xb8433a),
    person({ age: 'child', hair: 'bob', outfit: 'sweater', top: 0xd09a30, bottom: 0x2b3050 }, 0.585, 0.3, 2.9, 0x3b7a56),
  ];
  const breath = [...folk, man].map((p, i) => { const m = mist(u, { color: 0xd8e4ff, w: 0.13, h: 0.08, seed: i + 1 }); group.add(m); return m; });
  const halo = glow(u, { color: 0xffa83a, w: 1.1, h: 1.25, power: 1.6 }); put(halo, TREE.x, -0.27, 0.45);
  const pool = glow(u, { color: 0xffb040, w: 1.0, h: 0.55, power: 1.3 }); pool.rotation.x = -Math.PI / 2 + 0.158; put(pool, TREE.x, -0.02, 0.012);
  const flakes = many([[new THREE.SphereGeometry(0.007 * u, 6, 4), 0xeef4ff]], 70, 0.7); flakes.userData.flies = true; group.add(flakes);

  const dark = new THREE.Color(0.3, 0.36, 0.58), gold = new THREE.Color(1.08, 0.86, 0.54), tint = new THREE.Color();
  const winDark = new THREE.Color(0x141c38), winLit = new THREE.Color(0xffc45a);
  const M = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const out = EASE.smooth(between(v, 8.8, 9.8));
    const at = (i) => CLICK + 0.15 + 3.2 * (i / (lights.N - 1)) ** 0.6;
    lights.set((i) => EASE.smooth(between(v, at(i), at(i) + 0.2)) * (1 - out));
    const s = EASE.smooth(between(v, 5.75, 6.2)) * (1 - out);
    const k = EASE.smooth(between(v, CLICK + 0.1, 5.9)) * (1 - out);

    top.material.color.set(0x4a4a60).lerp(tint.set(0xffdc60), s); top.scale.setScalar(1 + 0.25 * bump(v, 5.75, 0.7));
    starGlow.set(s * 0.9);
    tint.copy(dark).lerp(gold, k);
    for (const [m, c] of tints) m.color.copy(c).multiply(tint);
    winM.color.copy(winDark).lerp(winLit, EASE.smooth(between(k, 0.2, 1)));
    iceM.color.setScalar(0.45 + 0.55 * k + 0.35 * k * Math.sin((v / LOOP) * Math.PI * 14));
    halo.set(0.34 * k); pool.set(0.55 * k);

    // the man: looks at the switch, hand on the lever, pushes it over, then looks up at the tree
    const reach = inOut(v, 0.6, 0.6, 3.0, 0.7), flip = EASE.back(between(v, CLICK - 0.08, CLICK + 0.1)) - EASE.smooth(between(v, 9.0, 9.8));
    sw.lever.rotation.z = lerp(-0.6, 0.6, flip);
    man.reset(); man.idle(t, LOOP); man.face('smile', 1);
    const up = inOut(v, 3.0, 0.8, 8.6, 0.8);
    man.lean(0.2 * reach, 0);
    group.updateMatrixWorld(true);
    sw.lever.localToWorld(M.set(0, 0.095 * u, 0)); man.group.worldToLocal(M);
    man.arm('R', [M.x, M.y + 0.01 * u, M.z], reach);
    man.look(0.15 * up, lerp(-0.3 * reach, 0.45, up)); man.blink(bump(v, 1.7, 0.2) + bump(v, 7.3, 0.2));
    folk.forEach((p, i) => {
      p.reset(); p.idle(t + i, LOOP);
      p.look(i ? 0.1 : -0.1, lerp(0.05, 0.4, EASE.smooth(between(v, 3 + i * 0.3, 5 + i * 0.3)) * (1 - out)));
      p.hop(0.025 * u * bump(v, 6.1 + i * 0.15, 0.35));
    });
    group.updateMatrixWorld(true);
    // breath: small clouds, held while the hand is on the switch
    const held = inOut(v, 1.1, 0.4, CLICK + 0.2, 0.4);
    [...folk, man].forEach((p, i) => {
      const q = ((v / 2.5 + i * 0.27) % 1);
      const side = i === 0 ? -0.11 : p === man ? -0.13 : 0.1;
      group.worldToLocal(p.head.getWorldPosition(M));
      breath[i].position.copy(M).add(M.set((side + side * q * 0.4) * u, (0.04 + q * 0.05) * u, 0.05 * u));
      breath[i].scale.setScalar(0.6 + q * 0.7);
      breath[i].set(Math.sin(q * Math.PI) * 0.9 * (1 - held), v / LOOP);
    });
    for (let i = 0; i < 70; i++) {
      const q = (i * 0.5698 + v / LOOP * (1 + (i % 2))) % 1;
      M.copy(L(0.2 + ((i * 0.7549) % 1) * 1.25 + 0.03 * Math.sin(q * 12 + i), 1.15 - q * 1.13, -0.3 + ((i * 0.3247) % 1) * 0.65));
      flakes.set(i, M.x, M.y, M.z, Math.sin(Math.min(1, q * 6, (1 - q) * 6) * Math.PI / 2), 0);
    }
    flakes.commit();
  } };
}

export const SCENES = { 'q-tree-lights-up': make };
