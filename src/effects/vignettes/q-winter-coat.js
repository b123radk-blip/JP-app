// コート coat (w1049000): 寒い日には、このコートを着ます. A hallway corner: a long camel wool overcoat on a wooden stand, a
// window onto heavy snow in blue dusk. The window blows open a hand's breadth (0.5-1.2): flakes and a gust, the hem swings,
// the scarf tucked into one sleeve flutters. Then the coat wraps up by itself: collar up (2.1-2.9), buttons shut from the
// top (2.7-4.3), belt tied (3.9-4.9), scarf once round the neck (4.5-5.8); the window closes (5.5-6.2). Hold, buttoned, in
// lamp light (6.2-8.7). It opens again softly (8.7-9.9). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { coatMesh, body, edge, shutAt, ribbon, buttons, stand, corner, outside, casement, surround, lamp } from './q-winter-coat-parts.js';

const LOOP = 10;
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (obj, x, y, z) => { obj.position.copy(L(x, y, z)); group.add(obj); return obj; };
  const C = corner(u); at(C.wall, 0.82, 0.68, -0.4); at(C.floor, 0.8, 0.0, -0.08).rotation.x = -Math.PI / 2 + 0.17;
  // the window
  const W = 0.34, H = 0.66, WX = 1.14, WY = 0.66, WZ = -0.3;
  const sky = outside(u, W, H); at(sky.mesh, WX, WY, WZ - 0.04);
  surround(u, W, H).forEach((m) => at(m, WX, WY, WZ));
  const hingeR = at(new THREE.Group(), WX + W / 2, WY, WZ), hingeL = at(new THREE.Group(), WX - W / 2, WY, WZ), pane = casement(u, W / 2, H), pane2 = casement(u, W / 2, H);
  pane2.scale.x = -1; hingeR.add(pane); hingeL.add(pane2);
  at(lamp(u), 0.93, 1.03, -0.35); const halo = at(glow(u, { color: 0xffb460, w: 0.55, power: 2.2 }), 0.93, 1.02, -0.3);
  const night = at(glow(u, { color: 0x4a78d0, w: 0.8, h: 1.0 }), WX - 0.06, WY, WZ + 0.05);
  // the stand and the coat (the coat's own origin: x 0.55 on the floor)
  at(stand(u), 0.55, 0, -0.135).scale.set(1.07, 1.06, 1);
  const floorShade = at(shadow(u, { w: 0.7, d: 0.3 }), 0.55, 0.008, -0.04), coat = new THREE.Group(); at(coat, 0.55, 0.0, 0); coat.scale.set(1.1, 1.06, 1.1);
  const K = coatMesh(u); coat.add(K.mesh);
  const beltL = ribbon(u, 56, 0x8a5524, 'belt left'), beltR = ribbon(u, 56, 0x8a5524, 'belt right');
  const scarf = ribbon(u, 90, 0xc0181c, 'red scarf', [[0.06, 0.08], [0.1, 0.12], [0.88, 0.9], [0.92, 0.94]]); coat.add(beltL.mesh, beltR.mesh, scarf.mesh);
  const fringe = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0028 * u, 0.002 * u, 0.028 * u, 5).translate(0, -0.014 * u, 0), new THREE.MeshStandardMaterial({ color: 0xc0181c, roughness: 1, emissive: 0x3a0404 }), 16);
  fringe.name = 'scarf fringe'; fringe.frustumCulled = false; fringe.userData.flies = true; coat.add(fringe);
  const B = buttons(u, 10); coat.add(...B.meshes);
  const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.029 * u, 0.0065 * u, 10, 4).rotateZ(Math.PI / 4).scale(1, 1.15, 1), new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.25, metalness: 0.4, emissive: 0x1a0e06 }));
  buckle.name = 'buckle'; coat.add(buckle);
  // the scarf: tucked up the right sleeve, its end hanging from the cuff; and wound once round the neck
  const tucked = curve([[0.2, 0.74, 0.0], [0.225, 0.62, 0.015], [0.238, 0.5, 0.03], [0.242, 0.42, 0.04], [0.248, 0.36, 0.06], [0.258, 0.28, 0.065], [0.265, 0.2, 0.06]]);
  const wound = curve([[-0.12, 0.73, 0.13], [-0.105, 0.83, 0.12], [-0.092, 0.905, 0.08], [-0.085, 0.93, -0.01], [0, 0.94, -0.07], [0.085, 0.93, 0.0], [0.072, 0.915, 0.085], [0.015, 0.9, 0.12], [-0.05, 0.915, 0.11], [-0.072, 0.93, 0.075], [-0.05, 0.9, 0.125], [-0.012, 0.85, 0.142], [-0.002, 0.74, 0.146], [0.004, 0.62, 0.135]]);
  const A = tucked.getSpacedPoints(90), Z = wound.getSpacedPoints(90), flat = new THREE.Vector3();
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085 * u, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8f0ff }), 70);
  flakes.name = 'snow in the gust'; flakes.frustumCulled = false; flakes.userData.flies = true; group.add(flakes);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), tail = new THREE.Vector3();

  return { group, step(time) {
    const a = acts(ctx, time, LOOP), v = a.u < 0 ? 0 : a.v, ph = v / LOOP * Math.PI * 2;
    const T = timeline(v, { open: [0.45, 0.75, 'out'], close: [5.5, 0.7], collar: [2.1, 0.8, 'back'], shut: [2.7, 1.6, 'linear'], belt: [3.9, 1.0], scarf: [4.45, 1.35, 'linear'], undo: [8.75, 1.05] });
    const open = T.open - T.close, gust = inOut(v, 0.6, 0.55, 5.2, 0.9), back = 1 - T.undo;
    const shut = T.shut * back, up = T.collar * back, tie = T.belt * back, wind = T.scarf * back;
    const flap = Math.sin(ph * 9), flap2 = Math.sin(ph * 14 + 1);
    const state = { sway: -gust * (0.05 + 0.022 * flap) + 0.012 * inOut(v, 5.3, 0.3, 5.7, 0.7) * Math.sin(ph * 8), swing: gust * (0.025 + 0.035 * flap2) };
    K.U.shut.value = shut; K.U.up.value = up; K.U.sway.value = state.sway; K.U.swing.value = state.swing;
    hingeR.rotation.y = 0.62 * open + 0.05 * open * flap2; hingeL.rotation.y = -0.16 * open;
    sky.U.ph.value = v / LOOP; night.set(0.12 + 0.12 * open); halo.set(0.5); floorShade.set(1);
    // the belt: its ends hang from the loops at the sides, then come round the front and knot
    [beltL, beltR].forEach((belt, n) => {
      const side = n ? 1 : -1;
      for (let i = 0; i <= 56; i++) {
        const s = i / 56;
        if (s <= 0.45) { const th = side * lerp(Math.PI, 1.12, s / 0.45); P.set(...body(th, 0.55, state, 0.011)); }
        else {
          const q = (s - 0.45) / 0.55, sw = q * q * (state.sway * 0.7 + gust * 0.03 * Math.sin(ph * 11 + n * 2)), k = ease(tie * 1.5 - 0.5 * q);
          const hang = body(side * (1.12 - 0.18 * q), 0.55 - 0.29 * q, state, 0.022), round = q < 0.6 ? body(side * lerp(1.12, -0.1, q / 0.6), 0.55, state, 0.016 + side * -0.003) : body(side * (-0.1 - (q - 0.6) * 0.75), 0.55 - (q - 0.6) * (n ? 0.3 : 0.38), state, 0.03);
          P.set(lerp(hang[0] + side * 0.012 * q + sw, round[0], k), lerp(hang[1], round[1], k), lerp(hang[2], round[2], k) + Math.sin(Math.PI * k) * 0.08 * q);
        }
        belt.at[i].copy(P);
      }
      belt.set(0.022);
    });
    buckle.position.copy(beltL.at[Math.round(lerp(56, 0.45 * 56 + 0.55 * 56 * 0.56, ease(tie * 1.4 - 0.3)))]).multiplyScalar(u); buckle.position.z += 0.012 * u;
    // the scarf goes up, round the back of the neck, and down the front
    for (let i = 0; i <= 90; i++) {
      const s = i / 90, k = ease(wind * 1.7 - 0.7 * s), loose = (1 - k) * s * s;
      P.lerpVectors(A[i], Z[i], k);
      P.x += loose * (state.sway * 2.2 + gust * 0.035 * Math.sin(ph * 12 - s * 6)) + gust * k * 0.02 * Math.sin(ph * 12 - s * 5) * (s > 0.85 ? (s - 0.85) * 6 : 0);
      P.y += loose * gust * (0.08 + 0.05 * Math.sin(ph * 10 - s * 5)) + Math.sin(Math.PI * k) * 0.06;
      P.z += Math.sin(Math.PI * k) * 0.27 + loose * gust * 0.06;
      scarf.at[i].copy(P);
    }
    scarf.set(0.036 - 0.009 * wind, (s) => flat.set(0, wind * ease(1 - Math.abs(s - 0.4) * 3) * 0.8, 1).normalize());
    for (let e = 0; e < 16; e++) {
      const end = e < 8 ? 0 : 90, j = (e % 8) / 7 - 0.5;
      tail.copy(scarf.at[end]); tail.x += j * (0.064 - 0.016 * wind);
      const hidden = e < 8 ? ease(wind * 3) : 1;                              // the end up the sleeve shows only once it is out
      fringe.setMatrixAt(e, M.compose(P.copy(tail).multiplyScalar(u), Q.setFromEuler(E.set(0, 0, j * 0.3 + gust * 0.5 * Math.sin(ph * 13 + e))), S.setScalar(Math.max(0.001, hidden))));
    }
    fringe.instanceMatrix.needsUpdate = true;
    // buttons: two rows; each sits on the cloth and presses home as the front closes over it
    for (let i = 0; i < 10; i++) {
      let th, y, size = 1, sleeve = i > 7;
      if (!sleeve) {
        const row = i >> 1, side = i % 2 ? 1 : -1; y = [0.755, 0.665, 0.47, 0.375][row];
        th = side < 0 ? -edge(-1, y, shut) - 0.52 : edge(1, y, shut) + 0.3;
        const done = shutAt(y, shut); size = 1 + 0.45 * Math.sin(Math.PI * done) * (shut < 0.999 ? 1 : 0);
        const p = body(th, y, state, 0.016), q = body(th + 0.08, y, state, 0.016);
        P.set(...p); E.set(0, Math.atan2(p[2] - q[2], q[0] - p[0]), 0);
      } else { const side = i % 2 ? 1 : -1; P.set(side * 0.232 + state.sway * 0.67, 0.45, 0.04 + 0.04 + state.swing * 0.5); E.set(0, side * 0.3, 0); size = 0.6; }
      B.set(i, M.compose(P.multiplyScalar(u), Q.setFromEuler(E), S.setScalar(size)));
    }
    B.commit();
    // the gust carries flakes in through the gap, past the coat, and they melt away
    for (let i = 0; i < 70; i++) {
      const k = (v * (0.55 + 0.3 * rand(i, 1)) + rand(i, 2)) % 1, born = v - k / (0.55 + 0.3 * rand(i, 1));
      const live = born > 0.7 && born < 5.5 ? Math.min(1, k * 8, (1 - k) * 4) : 0;
      const x = 1.08 - k * (0.55 + 0.35 * rand(i, 3)), y = 0.42 + rand(i, 4) * 0.55 - k * k * 0.28 + 0.04 * Math.sin(k * 9 + i), z = -0.22 + Math.min(1, k * 2.5) * (0.3 + 0.16 * rand(i, 5)) ;
      flakes.setMatrixAt(i, M.compose(L(x, y, z), Q.identity(), S.setScalar(Math.max(0.0001, live * (0.5 + rand(i, 6) * 0.7)))));
    }
    flakes.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-winter-coat': make };
