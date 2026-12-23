// 本棚 bookshelf (w1522980): a tall empty walnut bookcase in a quiet room. Books fly in from the right and above, covers
// beating like wings (from 0.4, faster and faster), close, turn spine out and slide into their places, row after row. The
// last one finds the only gap and is pushed level (6.4); the brass lamp comes on (6.6). The full shelf is held to 8.55, then
// the books slip out again in a quick quiet wave and the shelf is empty (9.75). Loop 10 s.
import * as THREE from 'three';
import { acts, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { bookcase, lamp, rug, ladder, layout, litMat, spineGeo, bandGeo, BZ, BD } from './q-bookshelf-fly-parts.js';

const LOOP = 10, smooth = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) * (1 - k);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0.7, 0, 0)); group.add(set);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const halo = glow(u, { color: 0xd89048, w: 0.95, h: 1.35, power: 1.5 }); halo.position.copy(V(0.04, 0.62, -0.24)); set.add(halo);
  const floor = rug(u); floor.position.copy(V(0.04, 0.03, 0.06)); floor.rotation.x = 0.17; set.add(floor);
  const foot = shadow(u, { w: 1.0, d: 0.34 }); foot.position.copy(V(0, 0.035, -0.02)); foot.set(0.8); set.add(foot);
  const caseg = bookcase(u); set.add(caseg);
  const steps = ladder(u); steps.position.copy(V(0.55, 0, 0.03)); steps.rotation.y = -0.3; set.add(steps);
  const light = lamp(u); set.add(light);
  const wash = glow(u, { color: 0xffbc62, w: 0.95, h: 0.8, power: 1.6 }); wash.position.copy(V(0, 0.84, 0.03)); set.add(wash);
  const woods = []; caseg.traverse((o) => { if (o.isMesh) woods.push([o.material, o.material.emissiveIntensity]); });

  const books = layout(), N = books.length, U = { value: 0 };
  // the one that comes last: in the middle of the third row
  const lastBook = books.filter((b) => b.row === 2)[7];
  const order = [...books.keys()].filter((i) => books[i] !== lastBook);
  order.forEach((i, k) => { books[i].t0 = 0.4 + 3.9 * Math.pow(k / (N - 2), 0.58); books[i].dur = lerp(1.35, 0.95, k / N); });
  lastBook.t0 = 4.5; lastBook.dur = 1.45; lastBook.last = true;
  const inst = (name, geo, material, n) => { const m = new THREE.InstancedMesh(geo, material, n); m.name = name; m.frustumCulled = false; m.userData.flies = true; set.add(m); return m; };
  const box = () => new THREE.BoxGeometry(1, 1, 1);
  const spines = inst('spines', spineGeo(), litMat(0xffffff, U, 'a'), N), covers = inst('covers', box(), litMat(0xffffff, U, 'b'), N * 2), pages = inst('pages', box(), litMat(0xe9ddbc, U, 'c'), N * 2);
  const gold = litMat(0xd9a94a, U, 'd'); gold.roughness = 0.35; gold.metalness = 0.4;
  const bands = [bandGeo([[0.36, 0.028], [-0.36, 0.028]]), bandGeo([[0.39, 0.018], [0.33, 0.018], [0.08, 0.14], [-0.38, 0.018]])].map((g, i) => inst(`gold-${i}`, g, gold, N));
  const col = new THREE.Color();
  books.forEach((b, i) => { col.set(b.color); spines.setColorAt(i, col); covers.setColorAt(i * 2, col); covers.setColorAt(i * 2 + 1, col); });

  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), H = new THREE.Matrix4(), R = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const pos = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'ZXY'), one = new THREE.Vector3(1, 1, 1), sc = new THREE.Vector3();
  const part = (mesh, i, x, y, z, sx, sy, sz, hinge) => {
    P.copy(M); if (hinge) P.multiply(hinge);
    P.multiply(H.makeTranslation(x * u, y * u, z * u)).scale(sc.set(sx * u, sy * u, sz * u)); mesh.setMatrixAt(i, P);
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    books.forEach((b, i) => {
      // where it is: f 0..1 flying to the front of its slot, s 0..1 sliding in, g 0..1 leaving again
      const f = between(v, b.t0, b.t0 + b.dur), sEnd = b.t0 + b.dur;
      let s = smooth(between(v, sEnd, sEnd + 0.3));
      if (b.last) s = 0.55 * smooth(between(v, sEnd, sEnd + 0.25)) + 0.45 * smooth(between(v, sEnd + 0.5, sEnd + 0.75));
      const leave = 8.55 + (3 - b.row) * 0.07 + (b.x + 0.35) * 0.3, g = between(v, leave, leave + 0.75), pull = smooth(between(g, 0, 0.3)), away = between(g, 0.22, 1);
      let size = 1, open = 0, pitch = 0, roll = b.rz, yaw = 0;
      const front = BZ + 0.19;
      pos.set(b.x, b.y, BZ);
      if (f <= 0 || g >= 1) size = 0;
      else if (f < 1) {
        const k = out(f), j = 1 - k, sx = 0.5 + rand(i, 5) * 0.22 - 0.1, sy = 0.72 + rand(i, 6) * 0.45, cx = lerp(b.x, sx, 0.6) - 0.05, cy = Math.min(1.16, Math.max(b.y, sy) + 0.12);
        pos.set(j * j * sx + 2 * j * k * cx + k * k * b.x, j * j * sy + 2 * j * k * cy + k * k * b.y, j * j * 0.18 + 2 * j * k * 0.36 + k * k * front);
        const fold = smooth(between(f, 0.55, 0.92));
        size = smooth(between(f, 0, 0.16));
        open = (1 - fold) * (1.05 + 0.5 * Math.sin((v - b.t0) * 10 + i));
        pitch = (1 - fold) * 0.95; roll = lerp(0.35 * Math.sin(i * 2.1) + 0.3 * j, b.rz, fold); yaw = 0;
      } else {
        pos.z = lerp(front, BZ, s);
        if (g > 0) {
          pos.z = lerp(BZ, front, pull);
          const k = smooth(away);
          pos.x = lerp(b.x, 0.52 + rand(i, 7) * 0.2, k); pos.y = b.y + (0.3 + rand(i, 8) * 0.3) * k; pos.z += 0.12 * k;
          pos.y = Math.min(pos.y, 1.15);
          open = k * (1.1 + 0.4 * Math.sin((v - leave) * 11 + i)); pitch = k * 0.95; roll = b.rz * (1 - k);
          size = 1 - smooth(between(away, 0.45, 1));
        }
      }
      if (size <= 0.001) { spines.setMatrixAt(i, Z); bands.forEach((m) => m.setMatrixAt(i, Z)); for (let k = 0; k < 2; k++) { covers.setMatrixAt(i * 2 + k, Z); pages.setMatrixAt(i * 2 + k, Z); } return; }
      pos.multiplyScalar(u);
      M.compose(pos, q.setFromEuler(e.set(pitch, yaw, roll)), one.setScalar(size));
      const { t: w, h } = b;
      part(spines, i, 0, 0, BD / 2 - 0.006, w, h, 0.026);
      bands.forEach((m, k) => { if (k === b.band) part(m, i, 0, 0, BD / 2 - 0.006, w, h, 0.026); else m.setMatrixAt(i, Z); });
      for (let k = 0; k < 2; k++) {
        const d = k ? 1 : -1;
        H.makeTranslation(d * (w / 2) * u, 0, (BD / 2 - 0.006) * u); R.makeRotationY(-d * open); const hinge = H.clone().multiply(R);
        part(covers, i * 2 + k, -d * 0.0025, 0, -(BD - 0.006) / 2, 0.005, h, BD - 0.006, hinge);
        part(pages, i * 2 + k, -d * (w / 4 + 0.0022), 0, -(BD - 0.006) / 2 + 0.004, w / 2 - 0.0044, h - 0.012, BD - 0.014, hinge);
      }
    });
    for (const m of [spines, covers, pages, ...bands]) m.instanceMatrix.needsUpdate = true;
    const on = smooth(between(v, 6.55, 7.1)) * (1 - smooth(between(v, 9.05, 9.75)));
    U.value = on; wash.set(0.3 * on); halo.set(0.46 + 0.22 * on);
    light.userData.bulb.color.setRGB(0.07 + 0.93 * on, 0.035 + 0.75 * on, 0.01 + 0.42 * on);
    woods.forEach(([m, k]) => { m.emissiveIntensity = k * (1 + 0.55 * on); });
  } };
}
export const SCENES = { 'q-bookshelf-fly': make };
