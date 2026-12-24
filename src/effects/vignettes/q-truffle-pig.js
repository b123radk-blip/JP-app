// 見つける (w1604570): in an autumn oak wood an old farmer woman follows her pig on a loose lead. The pig sniffs a stone
// (pushes it aside, 0.4-1.3), an old boot (no, 1.6-2.3), an acorn (eats it, 2.6-3.2), walks on past, stops with a foot in
// the air (3.9), steps back, ears up (4.4), turns, digs (5.0-6.1): leaves fly apart and an enormous mushroom is there, lit.
// She throws up her hands (6.2), cuts a slice (7.1) and the pig gets it (8.0). Hold to 9.3, soft fade, loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, beam, mist, shadow, fader } from './scene-kit.js';
import { floor, ground, wood, pig, mushroom, clump, stone, boot, acorn, scarf, basket, knife, slice } from './q-truffle-pig-parts.js';

const LOOP = 10;
const MX = 0.66, MZ = 0.04;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, z, y = 0) => { o.position.copy(L(x, floor(z) + y, z)); return o; };
  const add = (o) => { group.add(o); return o; };
  const g = add(ground(u)); g.position.copy(L(0, 0, 0)); g.material.side = THREE.DoubleSide;
  const oaks = add(wood(u)); oaks.position.copy(L(0, 0, 0)); oaks.material.side = THREE.DoubleSide;
  const fog = add(mist(u, { color: 0xe8d2a8, w: 1.15, h: 0.34 })); fog.position.copy(L(0.87, 0.27, -0.25));
  const rays = [[0.66, 1.16, 0.9], [1.0, 1.18, 0.7]].map(([x, y, len], i) => { const b = add(beam(u, { len, r0: 0.02, r1: 0.1 + i * 0.02, color: 0xffdf9a })); b.position.copy(L(x, y, -0.2)); b.rotation.z = -1.75; return b; });

  const P = pig(u); add(P.group);
  const nan = toy(u, { age: 'elder', hair: 'bun', hairColor: 'grey', skin: 'light', outfit: 'sweater', skirt: true, top: 0x3f6a52, bottom: 0x5a4a6a, shoes: 0x3a2a1c }); add(nan.group);
  nan.head.add(scarf(u, nan.dims.headR, nan.dims.headY));
  const bk = basket(u); nan.group.add(bk);
  const kn = knife(u); nan.group.add(kn);
  const cut = add(slice(u));
  const lead = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.005 * u, 0.005 * u, 1, 8), new THREE.MeshStandardMaterial({ color: 0x8a2a1e, roughness: 0.8, emissive: 0x3a0a06 }), 16);
  lead.name = 'lead'; lead.frustumCulled = false; add(lead);

  const rock = add(stone(u)), shoe = add(boot(u)), nut = add(acorn(u));
  const shr = add(mushroom(u));
  const halo = add(glow(u, { color: 0xffd880, w: 0.66, h: 0.6, power: 1.6 }));
  halo.position.copy(L(MX, floor(MZ) + 0.19, MZ - 0.2));
  const pool = add(glow(u, { color: 0xffd26a, w: 0.62, h: 0.62 })); pool.rotation.x = -Math.PI / 2 + 0.2; at(pool, MX, MZ + 0.02, 0.022);
  const one = clump(u, 0), heaps = add(new THREE.InstancedMesh(one.geometry, one.material, 7)); heaps.name = 'leaf-clumps'; heaps.frustumCulled = false;
  const O = new THREE.Object3D();
  const HEAP = [[-0.1, 0.05], [0.1, 0.06], [0, 0.11], [-0.07, -0.05], [0.07, -0.06], [0, 0.02], [0.02, 0.15]];
  const clods = many([[G.sphere(0.014 * u), 0x3e2412]], 36, 0.3); clods.userData.flies = true; add(clods);
  const drift = many([[G.sphere(0.022 * u, 0, 0, 0, 1, 0.55, 0.2), 0xd99a32]], 9, 0.5); drift.userData.flies = true; add(drift);
  const shP = add(shadow(u, { w: 0.46, d: 0.22 })), shN = add(shadow(u, { w: 0.34, d: 0.2 }));
  const fades = [P.group, nan.group, lead, shr, rock, shoe, nut, shP, shN, heaps].map((o) => fader(o));

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), A0 = new THREE.Vector3(), B0 = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3();
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { a: [0, 0.4], b: [1.3, 0.45], c: [2.25, 0.4], d: [3.2, 0.75], back: [4.2, 0.35], turn: [4.5, 0.55], dig: [5.1, 1.0, 'linear'], rise: [5.35, 0.75, 'back'], near: [6.9, 0.5], glad: [6.0, 0.3] });
    const show = v < 9.5 ? Math.min(1, between(v, 0, 0.4) + (A.u < 0 ? 1 : 0)) : 1 - between(v, 9.5, 9.95);
    fades.forEach((f) => f(show));

    // the pig
    const px = 0.36 + 0.04 * T.a + 0.2 * T.b + 0.14 * T.c + 0.49 * T.d - 0.1 * T.back;
    const walked = 0.04 * T.a + 0.2 * T.b + 0.14 * T.c + 0.49 * T.d + 0.1 * T.back;
    const moving = bump(v, 0, 0.4) + bump(v, 1.3, 0.45) + bump(v, 2.25, 0.4) + bump(v, 3.2, 0.75) + bump(v, 4.2, 0.35) + bump(v, 4.5, 0.55);
    const pz = 0.1 - 0.02 * T.turn;
    const hop = bump(v, 8.3, 0.35) * 0.035 + bump(v, 8.7, 0.35) * 0.03;
    at(P.group, px, pz, hop); P.group.rotation.y = lerp(-0.42, -Math.PI + 0.5, T.turn);
    const lift = inOut(v, 3.75, 0.2, 4.2, 0.2);
    const scrape = inOut(v, 5.05, 0.2, 5.9, 0.25);
    P.legs.forEach((leg, i) => {
      const ph = walked / 0.16 * Math.PI * 2 + (i === 0 || i === 3 ? 0 : Math.PI);
      let a = Math.sin(ph + v * T.turn * 0) * 0.45 * Math.min(1, moving);
      if (i === 0) a += lift * 0.95 + scrape * (0.5 + 0.5 * Math.sin(v * 17));
      leg.rotation.z = a; leg.position.y = (0.13 + Math.max(0, Math.cos(ph)) * 0.02 * Math.min(1, moving) + (i === 0 ? lift * 0.035 : 0)) * u;
    });
    const sniff = Math.max(inOut(v, 0.3, 0.3, 1.1, 0.25), inOut(v, 1.6, 0.25, 2.0, 0.2), inOut(v, 2.55, 0.25, 3.05, 0.2), inOut(v, 4.9, 0.3, 6.0, 0.35));
    const nose = sniff * (1 + 0.08 * Math.sin(v * 20));
    P.head.rotation.z = -0.88 * nose + 0.08 * inOut(v, 3.8, 0.3, 4.7, 0.3) + 0.14 * T.glad * (1 - between(v, 9.5, 9.9)) - 0.1 * bump(v, 8.05, 0.3);
    P.head.rotation.y = wobble(v, 2.02, 0.5, 3) * 0.45 + Math.sin(v * 22) * 0.12 * scrape - 0.34 * inOut(v, 6.3, 0.4, 9.6, 0.3);
    P.head.rotation.x = Math.sin(v * 25) * 0.05 * bump(v, 3.0, 0.4);
    const up = inOut(v, 4.35, 0.2, 5.0, 0.3) + 0.5 * inOut(v, 6.2, 0.3, 9.6, 0.3);
    P.ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * 0.55; e.rotation.z = lerp(-0.2, 0.6, up) + wobble(v, 4.4 + i * 0.05, 0.5, 4) * 0.15 + Math.sin(v * 9 + i) * 0.04 * Math.min(1, moving); });
    const happy = (v > 6.35 && v < 9.6) || (v > 3.0 && v < 3.3);
    P.eyes.visible = !happy; P.glad.visible = happy;
    at(shP, px, pz, 0.014);

    // the woman
    const nx = 0.21 + 0.05 * T.b + 0.04 * T.d + 0.1 * T.near, nz = -0.13 + 0.05 * T.near;
    nan.reset(); nan.idle(t, LOOP);
    at(nan.group, nx, nz); nan.group.rotation.y = lerp(0.65, 0.35, T.glad);
    nan.legs((0.05 * T.b + 0.04 * T.d + 0.1 * T.near) / 0.3, Math.min(1, bump(v, 1.3, 0.5) + bump(v, 3.2, 0.75) + bump(v, 6.9, 0.5)));
    const joy = inOut(v, 6.2, 0.35, 6.85, 0.3) + inOut(v, 8.3, 0.35, 9.3, 0.35);
    const work = inOut(v, 6.95, 0.3, 7.75, 0.3);
    nan.face('smile', 1); nan.blink(Math.max(bump(v, 1.1, 0.2), bump(v, 7.9, 0.2)));
    nan.look(lerp(0.25, 0.1, joy), -0.35 * (1 - joy * 0.8), 0);
    nan.lean(0.28 * work, 0);
    nan.arm('L', V(0.17 + joy * 0.13, 0.34 + joy * 0.5, 0.14), 1);
    const saw = Math.sin(v * 16) * 0.02 * inOut(v, 7.05, 0.15, 7.45, 0.15);
    const rx = lerp(-0.19, 0.12, work), ry = lerp(0.3, 0.3, work) + saw;
    nan.arm('R', V(lerp(rx, -0.3, joy), lerp(ry, 0.84, joy), lerp(0.08, 0.2, work)), 1);
    const hL = nan.handPos('L'), hR = nan.handPos('R');
    bk.position.copy(hR).add(V(0, 0, 0.012)); bk.rotation.z = -0.4 * joy; bk.visible = work < 0.3 && show > 0.01;
    kn.position.copy(hR).add(V(0.02, -0.01, 0.035)); kn.rotation.z = -2.0; kn.visible = work >= 0.3 && show > 0.01;
    at(shN, nx, nz, 0.013);

    // the lead: from her hand to the pig's neck, sagging
    A0.copy(hL).applyEuler(nan.group.rotation).add(nan.group.position);
    B0.set(0.12 * u, 0.2 * u, -0.06 * u).applyEuler(P.group.rotation).add(P.group.position);
    const low = L(0, floor(pz - 0.1) + 0.03, 0).y;
    const pt = (k, out) => { out.lerpVectors(A0, B0, k); out.y = Math.max(low, out.y - 0.17 * u * 4 * k * (1 - k)); out.z -= 0.13 * u * Math.sin(Math.PI * k); return out; };
    const P0 = new THREE.Vector3(), P1 = new THREE.Vector3();
    for (let i = 0; i < 16; i++) { pt(i / 16, P0); pt((i + 1) / 16, P1); D.subVectors(P1, P0); const len = D.length(); Q.setFromUnitVectors(UP, D.normalize()); M.compose(P0.add(P1).multiplyScalar(0.5), Q, S.set(1, len * 1.04, 1)); lead.setMatrixAt(i, M); }
    lead.instanceMatrix.needsUpdate = true;

    // the wrong things
    const shove = between(v, 0.75, 1.15);
    at(rock, 0.66 - 0.2 * shove, 0.14 + 0.13 * shove, Math.sin(Math.PI * shove) * 0.04); rock.rotation.z = -3.14 * 2 * shove;
    at(shoe, 0.89, 0.24); shoe.rotation.set(0, -0.3, wobble(v, 1.85, 0.5, 4) * 0.25); shoe.scale.setScalar(1 - between(v, 5.15, 5.55) * 0.999);
    const eat = between(v, 2.82, 3.05);
    at(nut, 1.0, 0.2, eat * 0.04); nut.scale.setScalar(1.25 * (1 - eat) + 0.001);

    // the mushroom, uncovered
    const rise = T.rise;
    at(shr, MX, MZ, -0.05 * (1 - rise)); shr.scale.setScalar(Math.max(0.001, lerp(0.3, 1.12, rise)));
    shr.visible = v > 5.35 && show > 0.01;
    HEAP.forEach(([dx, dz], i) => {
      const k = between(v, 5.15 + (i % 4) * 0.14, 5.75 + (i % 4) * 0.14), e = 1 - (1 - k) * (1 - k);
      const side = dx === 0 ? (i === 2 ? -1 : 1) : Math.sign(dx);
      const x = MX + dx + side * e * (0.12 + 0.03 * (i % 3)), z = Math.min(0.24, MZ + dz + e * (dz < 0 ? -0.08 : 0.06));
      at(O, x, z, Math.sin(Math.PI * k) * 0.16); O.rotation.set(0, i * 2.3 + e * 2 * side, 0); O.scale.set(1, lerp(1.35, 0.6, e), 1); O.updateMatrix(); heaps.setMatrixAt(i, O.matrix);
    });
    heaps.instanceMatrix.needsUpdate = true;
    const lit = inOut(v, 5.7, 0.7, 9.4, 0.5);
    halo.set(0.85 * lit); pool.set(lit);
    rays[0].set(0.55 + 0.45 * lit); rays[1].set(0.5); fog.set(0.3, v / LOOP);
    for (let i = 0; i < 36; i++) {
      const t0 = 5.1 + rand(i, 5) * 0.75, k = (v - t0) / 0.55;
      if (k <= 0 || k >= 1) { clods.set(i, 0, 0, 0, 0.001, 0); continue; }
      const dir = i % 2 ? 1 : -1, x = MX + 0.08 + dir * (0.05 + rand(i, 6) * 0.3) * k, y = floor(MZ) + 0.03 + (0.2 + rand(i, 7) * 0.25) * 4 * k * (1 - k), p = L(x, y, MZ + 0.1 + rand(i, 8) * 0.12);
      clods.set(i, p.x, p.y, p.z, 0.6 + rand(i, 9) * 0.8, i);
    }
    clods.commit();
    for (let i = 0; i < 9; i++) { const k = (v / LOOP * 2 + i / 9) % 1, p = L(0.3 + ((i * 0.7549) % 1) * 1.0 + Math.sin(k * 12 + i) * 0.04, 1.08 - k * 0.95, -0.22 + (i % 3) * 0.03); drift.set(i, p.x, p.y, p.z, Math.min(1, k * 8, (1 - k) * 8) + 0.001, Math.sin(k * 14 + i * 2)); }
    drift.commit();

    // the slice: cut off, tossed to the pig
    const fly = between(v, 7.6, 8.05);
    const from = hR.clone().applyEuler(nan.group.rotation).add(nan.group.position).add(V(0.07, 0.02, 0.05));
    const to = V(0.2, -0.015, 0).applyAxisAngle(UP, 0).clone(); to.applyAxisAngle(new THREE.Vector3(0, 0, 1), P.head.rotation.z).add(P.head.position).applyEuler(P.group.rotation).add(P.group.position);
    cut.position.lerpVectors(from, to, fly); cut.position.y += Math.sin(Math.PI * fly) * 0.22 * u; cut.position.z += Math.sin(Math.PI * fly) * 0.08 * u;
    cut.rotation.z = fly * 5; cut.visible = v > 7.3 && v < 8.12; cut.scale.setScalar(1.4 - 0.9 * between(v, 8.0, 8.12));
  } };
}
export const SCENES = { 'q-truffle-pig': make };
