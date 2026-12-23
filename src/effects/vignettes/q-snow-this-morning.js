// 今朝 this morning (w1579100): 今朝は雪でした. A bedroom in cold early light, shutters shut, the low sun showing only as a
// line between them. A woman just up (blanket round her shoulders, steaming mug) shuffles to the window (0.3-1.9 s), pulls
// both shutters open (2.3-3.4) and the garden is white: snow on fence, trees, bench and bird house, pink and gold where the
// first sun touches, one fresh track out to the fence. She leans to the glass, her breath clouds it, she smiles (4-5.8).
// Held until 7.8: her back, the open window, the new snow and the rising sun. She steps back, the shutters close, she returns (7.8-10).
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, mist, steam, mat, solid, rbox, shadow } from './scene-kit.js';
import { WIN, wall, shutter, garden, mug, blanket, bed } from './q-snow-this-morning-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = wall(u); room.group.position.copy(L(0, 0, 0)); group.add(room.group);
  const out = garden(u); out.group.position.copy(L(0, 0, 0)); group.add(out.group);
  const floor = solid(u, mat.wood(u, 0x6a4c3c, { along: 'x' }), 'floor', rbox(1.36, 0.02, 0.44, 0.008));
  floor.position.copy(L(0.805, 0.018, 0.12)); floor.rotation.x = 0.17; group.add(floor);
  const leaves = [1, -1].map((dir, i) => { const s = shutter(u, dir); s.position.copy(L(i ? WIN.x1 : WIN.x0, WIN.y0 + 0.002, WIN.z + 0.012)); group.add(s); return s; });
  const bedding = bed(u); bedding.position.copy(L(1.28, 0.005, 0.12)); group.add(bedding);

  const her = toy(u * 0.9, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'sweater', top: 0xe7ddd0, bottom: 0x8a6f8e, shoes: 0xb0786a });
  group.add(her.group);
  const wrap = blanket(u * 0.9); wrap.position.y = (her.dims.neck - her.dims.hip); her.group.getObjectByName('torso').add(wrap);
  const cup = mug(u); group.add(cup);
  const vapour = steam(u, { w: 0.06, h: 0.16, n: 3 }); group.add(vapour);
  const under = shadow(u, { w: 0.34, d: 0.16 }); group.add(under);

  // light: the slit between the shut leaves, then the warm morning on the floor and round the window
  const slit = glow(u, { color: 0xffc890, w: 0.07, h: 0.85 }); slit.position.copy(L((WIN.x0 + WIN.x1) / 2, 0.61, WIN.z + 0.05)); group.add(slit);
  const spill = glow(u, { color: 0xffb080, w: 0.75, h: 0.24 }); spill.position.copy(L(0.86, 0.04, 0.12)); spill.rotation.x = -Math.PI / 2 + 0.17; group.add(spill);
  const halo = glow(u, { color: 0xffc070, w: 0.26, h: 0.26 }); group.add(halo);
  const breath = mist(u, { color: 0xffffff, w: 0.17, h: 0.11 }); group.add(breath);
  const bits = many([[G.sphere(0.006 * u), 0xffffff]], 34, 0.9); bits.userData.flies = true; group.add(bits);

  const cold = new THREE.Color(0x4a5478), warm = new THREE.Color(0x9a8a9a);
  const at = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { come: [0.3, 1.6], open: [2.35, 1.1, 'smooth'], aside: [3.6, 0.9], lean: [4.2, 0.7], back: [7.8, 0.7], shut: [8.6, 0.8], home: [9.1, 0.85] });
    const open = T.open - T.shut, angle = open * 2.72;
    leaves[0].rotation.y = -angle; leaves[1].rotation.y = angle;
    room.plaster.color.copy(cold).lerp(warm, open);

    // her way: from the left, facing us and half asleep, to the middle of the window, then a step aside
    const go = T.come - T.home, side = T.aside - T.back, x = lerp(0.36, 0.82, go) - 0.27 * side, z = lerp(0.2, 0.09, go) - 0.035 * T.lean * (1 - T.home);
    const ry = lerp(0.35, Math.PI, EASE.smooth(between(v, 0.5, 1.9)) - EASE.smooth(between(v, 9.1, 9.95))) - 0.8 * inOut(v, 4.5, 0.7, 6.9, 0.8);
    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(L(x, 0.02, z)); her.group.rotation.y = ry;
    const walking = inOut(v, 0.3, 0.25, 1.65, 0.25) + inOut(v, 3.6, 0.2, 4.3, 0.2) + inOut(v, 9.1, 0.2, 9.75, 0.2) + inOut(v, 7.8, 0.2, 8.4, 0.2);
    her.legs(v * 1.5, walking);
    const lean = T.lean - T.shut;
    her.lean(0.2 * lean, 0);
    her.face(v < 1.9 || v > 9.3 ? 'sleepy' : v < 4.7 ? 'neutral' : 'smile', 1);
    her.blink(Math.max(inOut(v, 0.5, 0.25, 0.9, 0.3), inOut(v, 6.6, 0.1, 6.7, 0.1)));
    const peek = inOut(v, 4.6, 0.8, 6.8, 0.9);
    her.look(-1.0 * peek, 0.04 - 0.14 * inOut(v, 0.2, 0.3, 1.2, 0.5) + 0.1 * peek);

    // hands on the two free edges while they swing the first third, then let go
    const local = (px, py, pz) => { const dx = px - x, dz = pz - z, c = Math.cos(ry), s = Math.sin(ry); return [(c * dx - s * dz) * u, py * u, (s * dx + c * dz) * u]; };
    const half = (WIN.x1 - WIN.x0) / 2 - 0.02;
    const onR = Math.max(inOut(v, 2.0, 0.35, 2.9, 0.4), inOut(v, 8.35, 0.3, 9.0, 0.3));
    const a = Math.min(angle, 0.75);
    her.arm('R', local(WIN.x1 - half * Math.cos(a), 0.5, WIN.z + half * Math.sin(a) + 0.02), onR);
    // the other hand keeps the mug, and helps the left leaf with its knuckles
    const carry = [0.19 * u, 0.42 * u, 0.09 * u], grab = local(WIN.x0 + half * Math.cos(a) - 0.03, 0.48, WIN.z + half * Math.sin(a) + 0.03);
    her.arm('L', carry.map((c, i) => lerp(c, grab[i], onR)), 1);

    her.group.updateMatrixWorld(true);
    at.copy(her.handPos('L')); at.x += 0.022 * u; at.z += 0.02 * u; at.applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(her.group.position);
    cup.position.copy(at); cup.position.y += 0.012 * u; cup.rotation.y = Math.PI * 0.1;
    vapour.position.copy(cup.position); vapour.position.y += 0.035 * u; vapour.set(0.85, (v / LOOP * 4) % 1);
    under.position.copy(L(x, 0.04, z)); under.set(0.6, 0);

    const rise = between(v, 2.3, 8.6);
    out.sun.position.set(1.0 * u, (0.7 + 0.09 * rise * (1 - between(v, 8.8, 9.6))) * u, -0.4 * u);
    halo.position.copy(L(1.0, 0, -0.398)); halo.position.y += out.sun.position.y; halo.set(0.75, 0);
    slit.set(0.55 * (1 - Math.min(1, open * 3)), 0); spill.set(0.5 * open, 0);
    const puff = inOut(v, 4.6, 0.5, 5.6, 1.2) + 0.7 * inOut(v, 6.6, 0.4, 7.2, 0.9);
    breath.position.copy(L(x + 0.17, 0.6, z + 0.03)); breath.scale.setScalar(0.6 + 0.5 * between(v, 4.6, 6.4)); breath.set(0.85 * puff, 0);

    // a few last flakes and sparks of light on the new snow
    for (let i = 0; i < 34; i++) {
      const fx = 0.45 + 0.75 * rand(i, 1), flake = i < 14;
      const k = (v / LOOP * (flake ? 1 : 3) + rand(i, 2)) % 1;
      const fz = flake ? -0.16 - 0.18 * rand(i, 3) : -0.13 - 0.22 * rand(i, 3);
      const fy = flake ? 1.0 - 0.62 * k : 0.16 + (-0.12 - fz) / 0.28 * 0.5 + 0.025;
      const s = flake ? Math.sin(Math.PI * k) : Math.pow(Math.max(0, Math.sin(Math.PI * 2 * k)), 8) * 1.4;
      bits.set(i, L(fx, 0, 0).x + (flake ? 0.02 * u * Math.sin(k * 9 + i) : 0), L(0, fy, 0).y, L(0, 0, fz).z, s * Math.min(1, open * 2) + 0.001, 0);
    }
    bits.commit();
  } };
}
export const SCENES = { 'q-snow-this-morning': make };
