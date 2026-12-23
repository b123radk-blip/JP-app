// 秋 autumn (w1332650): a model hillside seen from a little above. 10 s loop: 0-1.2 late-summer green; 1.2-5 the colour
// comes down from the hilltop, each tree in its own moment and tone (yellow, amber, rust, crimson); 1.6-8.6 a V of geese
// crosses left to right; 2.6-9.4 maple leaves stream down in the wind and gather along the fence; 5-8.8 the red-gold hill
// held; 8.8-10 the leaves thin out and the green fades back in.
import * as THREE from 'three';
import { acts, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { kitMaterial } from '../pieces/kit-rig.js';
import { X0, X1, height, laneZ, trees, terrain, crownGeo, trunkGeo, farmhouse, fenceAndStubble, bales, leafGeo, gooseGeos, inst, haze } from './q-autumn-hill-parts.js';

const LOOP = 10;
const C = (h) => new THREE.Color(h);
const GREEN = [0x4c7a2c, 0x62892f, 0x3a6630, 0x769434].map(C);
const AUTUMN = [0x9c241c, 0xbc4a18, 0xd98a1c, 0xe4ac28, 0x84181e, 0xc86420, 0xb02e18].map(C);
const TURN = C(0xc4ac30);
const LEAF = [0xb8301c, 0xd05a18, 0xe89c22, 0x961c20, 0xeab42c].map(C);
const sm = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const HX = 1.02, HZ = 0.045;                                     // the farmhouse

function make(ctx, spec, stage) {
  const group = new THREE.Group(), { L } = places(stage, group), root = new THREE.Group(); group.add(root);
  root.name = 'hillside'; root.position.copy(L(0, 0.06, 0)); root.scale.setScalar(stage.u); root.rotation.x = 0.26;   // seen from a little above
  const list = trees(HX, HZ);
  const land = terrain([...list, { x: HX, z: HZ, r: 0.075 }]); root.add(land.group);
  const crownMat = kitMaterial(0.24, { roughness: 0.9 });
  const crowns = [1, 2, 3].map((s) => { const c = inst(crownGeo(s), Math.ceil(list.length / 3), 'crowns' + s, crownMat); root.add(c); return c; });
  const trunks = inst(trunkGeo(), list.length, 'trunks'); root.add(trunks);
  const top = Math.max(...list.map((t) => t.y)), low = Math.min(...list.map((t) => t.y)), white = C(0xffffff);
  list.forEach((t, i) => {
    const r = t.r, cy = t.y + r * (0.55 + 0.62 * t.tall);
    crowns[i % 3].set(Math.floor(i / 3), t.x, cy, t.z, r, 0, (rand(i, 5) - 0.5) * 0.7, 0, r * t.tall, r);
    crowns[i % 3].setColorAt(Math.floor(i / 3), white);
    trunks.set(i, t.x, t.y - 0.01, t.z, r * 0.8, 0, 0, 0, r * 1.1);
    t.at = 1.2 + 2.5 * (1 - (t.y - low) / (top - low)) + 0.55 * rand(i, 6);
    t.green = GREEN[Math.floor(rand(i, 7) * GREEN.length)];
    t.red = AUTUMN[(i * 3 + Math.floor(rand(i, 8) * 2)) % AUTUMN.length];
  });
  const house = farmhouse(); house.position.set(HX, height(HX, HZ) - 0.008, HZ); house.rotation.y = -0.35; house.scale.setScalar(1.25); root.add(house);
  root.add(fenceAndStubble(), bales([[0.34, 0.272, 0.043, -0.45], [0.66, 0.25, 0.036, -0.6], [0.99, 0.285, 0.044, -0.3], [1.26, 0.255, 0.036, -0.5]]));
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xe8dccc, transparent: true, opacity: 0.22, depthWrite: false });
  const smoke = inst(new THREE.SphereGeometry(1, 12, 8), 22, 'smoke', smokeMat); smoke.userData.flies = true; root.add(smoke);
  const haz = haze(); root.add(haz);
  const gg = gooseGeos(), geese = inst(gg.body, 11, 'geese'), wings = inst(gg.wings, 11, 'wings'); geese.userData.flies = wings.userData.flies = true; root.add(geese, wings);
  const N = 84, BIG = 9, leaves = inst(leafGeo(), N + BIG, 'leaves', kitMaterial(0.36, { roughness: 0.7 })); leaves.userData.flies = true; root.add(leaves);
  for (let i = 0; i < N + BIG; i++) leaves.setColorAt(i, LEAF[Math.floor(rand(i, 9) * LEAF.length)]);
  const chim = new THREE.Vector3(0.045, 0.185, -0.008).multiplyScalar(1.25).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.35).add(house.position);
  const col = C(0), warm = C(0xffd2a0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = sm((v - 8.8) / 1.1);                            // the green returns
    list.forEach((tr, i) => {
      const k = sm((v - tr.at) / 1.3) * (1 - back);
      if (k < 0.4) col.copy(tr.green).lerp(TURN, k / 0.4); else col.copy(TURN).lerp(tr.red, (k - 0.4) / 0.6);
      crowns[i % 3].setColorAt(Math.floor(i / 3), col);
    });
    const season = sm((v - 1.4) / 3.4) * (1 - back);
    land.material.color.copy(white).lerp(warm, season); land.material.emissive.setHex(0x1a0e04).multiplyScalar(season);
    for (const c of crowns) c.commit(); trunks.commit();

    for (let i = 0; i < 22; i++) { const f = ((v / 3.333 + i / 22) % 1); smoke.set(i, chim.x + 0.13 * f * f + 0.006 * Math.sin(f * 9), chim.y + 0.2 * f, chim.z, (0.004 + 0.02 * f) * Math.min(1, f * 8) * Math.min(1, (1 - f) * 3)); }
    smoke.commit();

    const lead = lerp(0.12, 2.05, between(v, 1.6, 8.8));
    for (let i = 0; i < 11; i++) {
      const rank = Math.ceil(i / 2), sd = i % 2 ? 1 : -1;
      const x = lead - rank * 0.095 - 0.008 * rand(i, 11), y = 0.985 + sd * rank * 0.031 + 0.015 * (lead - 0.8) + 0.006 * Math.sin(v * 3 + i * 2);
      const on = sm((x - X0 - 0.01) / 0.08) * sm((X1 + 0.02 - x) / 0.08) * (v > 1.6 && v < 8.8 ? 1 : 0), k = 1.12 * on;
      const flap = Math.sin(v * Math.PI * 4 - rank * 0.8);
      geese.set(i, x, y, 0.02, k, 0.25, 0, 0.04);
      wings.set(i, x, y + 0.004, 0.02, k, 0.25, 0, 0.04, k * (0.12 + 0.95 * flap), k);
    }
    geese.commit(); wings.commit();

    const gone = 1 - sm((v - 8.9) / 0.8);
    for (let i = 0; i < N; i++) {
      const born = 2.4 + 5.0 * ((i + rand(i, 1)) / N * 7 % 1), life = 1.5 + rand(i, 2) * 0.9, f = (v - born) / life;
      const lies = i < 56;                                       // these come to rest by the fence and stay
      const x1 = lies ? X0 + 0.03 + (X1 - X0 - 0.06) * ((i * 0.618) % 1) : 0.45 + rand(i, 3) * 0.95;
      const z1 = lies ? laneZ(x1) + 0.05 + rand(i, 4) * 0.035 - (i % 4 === 0 ? 0.05 : 0) : -0.02 + rand(i, 4) * 0.3;
      const y1 = height(x1, z1) + 0.007 + 0.012 * rand(i, 12) * (lies ? 1 : 0);
      const x0 = Math.max(X0 + 0.02, x1 - 0.22 - rand(i, 5) * 0.32), y0 = Math.min(0.92, y1 + 0.28 + rand(i, 6) * 0.42), z0 = z1 - 0.12 * rand(i, 7);
      const s = 0.047 + 0.02 * rand(i, 8), w = v * (3 + rand(i, 13) * 2) + i;
      if (f <= 0 || (!lies && f >= 1)) leaves.set(i, 0, 0, 0, 0);
      else if (f < 1) leaves.set(i, Math.max(X0 + 0.02, lerp(x0, x1, f) + 0.04 * Math.sin(w) * (1 - f)), lerp(y0, y1, f * f * 0.4 + f * 0.6) + 0.025 * Math.sin(w * 1.3) * (1 - f), lerp(z0, z1, f),
        s * sm(f * 6) * (lies ? gone : sm((1 - f) * 5)), 0.6 * Math.sin(w * 1.1) - 1.1 * sm(f * 5 - 4), 1.2 * Math.sin(w * 0.8), Math.sin(w * 0.6) * 1.4);
      else leaves.set(i, x1, y1, z1, s * gone, -1.05 + 0.5 * rand(i, 14), 0.4 * (rand(i, 15) - 0.5), rand(i, 16) * 6.28);
    }
    for (let j = 0; j < BIG; j++) {                              // the big ones close to the viewer
      const born = 3.0 + j * 0.51, life = 2.3 + 0.5 * rand(j, 21), f = (v - born) / life, w = v * 2.6 + j * 2;
      const x = 0.24 + ((j * 0.393) % 1) * 0.86 + 0.34 * f + 0.05 * Math.sin(w), y = lerp(0.95 - 0.2 * rand(j, 22), 0.08, f) + 0.035 * Math.sin(w * 1.4);
      leaves.set(N + j, x, y, 0.36, f > 0 && f < 1 ? (0.16 + 0.045 * rand(j, 23)) * sm(f * 5) * sm((1 - f) * 5) : 0, 0.7 * Math.sin(w * 1.2), 1.1 * Math.sin(w * 0.9), 0.9 * Math.sin(w * 0.55 + j) + j);
    }
    leaves.commit();
  } };
}
export const SCENES = { 'q-autumn-hill': make };
