// たて lengthwise (w1335640): on a leaning chopping board two upright cucumbers. A knife comes to the left one (0.3..1.1)
// and chops it across, bottom to top, into round slices that tip over (1.1..3.0); it turns a quarter and stands along the
// right one (3.1..4.2); one long slow cut from the top end to the bottom end with a line of light (4.3..5.9); the two long
// halves fall open (6.1..7.0) and hold with the knife lying beside them until 9.0; then everything runs back (9.0..9.9).
import * as THREE from 'three';
import { acts, EASE, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { CUKE, radius, materials, skinGeo, faceGeo, knife, board } from './q-cut-lengthwise-parts.js';

const LOOP = 10, N = 9, LX = -0.27, RX = 0.11, KX = 0.37, CHOP = 1.15, STEP = 0.23, Z = CUKE.r;
const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const FLAT = Q(0, 0, 0), ALONG = Q(0, -1.1, 0), ACROSS = Q(0.85, 0, 0).multiply(Q(0, 0, -Math.PI / 2)).multiply(Q(0, Math.PI, 0));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const lamp = glow(u, { color: 0xffd9a0, w: 1.3, h: 1.2 }); lamp.position.copy(L(0.77, 0.66, -0.3)); group.add(lamp);
  const top = new THREE.Group(); top.name = 'board-top'; top.position.copy(L(0.765, 0.545, -0.06)); top.scale.setScalar(u * 1.06); top.rotation.x = -0.24; group.add(top);
  top.add(board(1.1, 0.98));
  const M = materials();
  const mesh = (g, m, name, parent) => { const o = new THREE.Mesh(g, m); o.name = name; parent.add(o); return o; };
  const stem = (parent, y) => mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.035, 12), new THREE.MeshStandardMaterial({ color: 0x7d8f34, roughness: 0.8 }), 'stem', parent).position.set(0, y, 0);
  const caps = [];   // every cut face of the slices: one instanced disc
  const slices = Array.from({ length: N }, (_, k) => {
    const g = new THREE.Group(); g.name = `slice${k}`; top.add(g);
    const y0 = -CUKE.len / 2 + (k * CUKE.len) / N, y1 = y0 + CUKE.len / N, mid = (y0 + y1) / 2, inner = new THREE.Group(); inner.position.y = -mid; g.add(inner);
    mesh(skinGeo(y0, y1), M.skin, 'skin', inner);
    if (k === N - 1) stem(inner, y1 + 0.008);
    for (const [y, up] of [[y1, true], [y0, false]]) if (up ? k < N - 1 : k > 0) caps.push({ g, m: new THREE.Matrix4().compose(new THREE.Vector3(0, y - mid, 0), Q(up ? -Math.PI / 2 : Math.PI / 2, 0, 0), new THREE.Vector3().setScalar(radius(y))) });
    return { g, mid };
  });
  // The top end has no cut face of its own: it lands showing the face it was cut at.
  slices[N - 1].end = true;
  const discs = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40), M.round, caps.length), at4 = new THREE.Matrix4(); discs.name = 'cut-faces'; discs.frustumCulled = false; top.add(discs);
  const halves = [-1, 1].map((side) => {
    const g = new THREE.Group(); g.name = side < 0 ? 'half-left' : 'half-right'; top.add(g);
    mesh(skinGeo(-CUKE.len / 2, CUKE.len / 2, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2), M.skin, 'skin', g);
    mesh(faceGeo(), M.face, 'face', g);
    if (side > 0) stem(g, CUKE.len / 2 + 0.008);
    return { g, side };
  });
  const soft = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
  const shades = [LX, RX].map((x) => { const s = mesh(new THREE.CircleGeometry(1, 32), soft, 'shade', top); s.position.set(x + 0.022, -0.022, 0.001); s.scale.set(CUKE.r * 1.15, CUKE.len * 0.52, 1); return s; });
  const shine = new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const line = mesh(new THREE.PlaneGeometry(0.013, 1), shine, 'cut-line', top), halo = mesh(new THREE.PlaneGeometry(0.05, 1), shine.clone(), 'cut-halo', top);
  const spark = mesh(new THREE.CircleGeometry(0.022, 20), shine.clone(), 'cut-spark', top);
  const blade = knife(); top.add(blade);

  const pos = new THREE.Vector3(), quat = new THREE.Quaternion();
  const rest = new THREE.Vector3(KX, 0.04, 0.012);
  const move = (a, qa, b, qb, k, lift) => { pos.lerpVectors(a, b, k); pos.z += Math.sin(Math.PI * k) * lift; quat.slerpQuaternions(qa, qb, k); };
  const chopAt = (k) => -CUKE.len / 2 + (Math.min(N - 1, k + 1) * CUKE.len) / N;
  const A0 = new THREE.Vector3(), B0 = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const undo = EASE.smooth(between(v, 9.0, 9.85));
    slices.forEach((s, k) => {
      const at = CHOP + Math.min(k, N - 2) * STEP + (k === N - 1 ? 0.14 : 0);
      const f = EASE.smooth(between(v, at + 0.02, at + 0.34)) * (1 - undo), tip = f * (Math.PI / 2 - (s.end ? -0.1 : 0.16));
      const h = CUKE.len / N;
      s.g.position.set(LX + f * ((rand(k, 2) - 0.5) * 0.05 - 0.012), s.mid - f * 0.028 + Math.sin(Math.PI * f) * 0.01, lerp(Z, h / 2 + 0.008 + k * 0.004, f));
      // the last piece rolls the other way, so that it too shows its cut face
      s.g.rotation.set(s.end ? -tip : tip, 0, f * (rand(k, 3) - 0.5) * 0.5);
    });
    caps.forEach((c, i) => { c.g.updateMatrix(); discs.setMatrixAt(i, at4.multiplyMatrices(c.g.matrix, c.m)); });
    discs.instanceMatrix.needsUpdate = true;
    const open = EASE.smooth(between(v, 6.1, 6.95)) * (1 - undo);
    halves.forEach(({ g, side }) => {
      g.position.set(RX + side * (0.004 * between(v, 5.8, 6.1) * (1 - undo) + 0.1 * open), 0, Z + Math.sin(Math.PI * open) * 0.015);
      g.rotation.y = side * (Math.PI / 2) * open;
      g.visible = true;
    });
    shades[0].visible = v < CHOP + 0.2 || v > 9.6; shades[1].scale.x = CUKE.r * lerp(1.15, 2.6, open);

    // the knife
    if (v < 1.1) { B0.set(LX, chopAt(0), 0.25); move(rest, FLAT, B0, ACROSS, EASE.smooth(between(v, 0.25, 1.05)), 0.12); if (v > 0.95) pos.z = lerp(0.25, 0.14, between(v, 0.95, 1.1)); }
    else if (v < 3.05) {
      const c = Math.min(N - 2, Math.floor((v - 1.1) / STEP)), f = Math.min(1, (v - 1.1 - c * STEP) / STEP);
      const y = c < N - 2 ? lerp(chopAt(c), chopAt(c + 1), EASE.smooth(between(f, 0.55, 1))) : chopAt(c);
      const z = f < 0.48 ? lerp(0.14, 0.012, EASE.smooth(between(f, 0, 0.48))) : lerp(0.012, 0.14, EASE.smooth(between(f, 0.52, 1)));
      pos.set(LX, y, z); quat.copy(ACROSS);
    } else if (v < 4.3) { A0.set(LX, chopAt(N - 2), 0.14); B0.set(RX, 0.4, 0.2); move(A0, ACROSS, B0, ALONG, EASE.smooth(between(v, 3.05, 4.1)), 0.14); }
    else if (v < 5.95) { const k = EASE.smooth(between(v, 4.55, 5.85)); pos.set(RX, lerp(0.4, -0.21, k), lerp(0.2, 0.078, EASE.smooth(between(v, 4.3, 4.6)))); quat.copy(ALONG); }
    else { A0.set(RX, -0.21, 0.078); A0.z = lerp(0.078, 0.22, between(v, 5.95, 6.1)); const k = EASE.smooth(between(v, 6.05, 6.85)); move(A0, ALONG, rest, FLAT, k, 0.1); }
    blade.position.copy(pos); blade.quaternion.copy(quat);

    // the line of light: from the top end down to where the knife has reached
    const from = CUKE.len / 2, to = Math.max(-CUKE.len / 2, lerp(0.4, -0.21, EASE.smooth(between(v, 4.55, 5.85))) - 0.14);
    const on = between(v, 4.55, 4.75) * (1 - between(v, 6.1, 6.5)), len = Math.max(0.001, from - to);
    [line, halo].forEach((m, i) => { m.position.set(RX, from - len / 2, Z + radius(0) + 0.006); m.scale.y = len; m.visible = v < 6.6 && on > 0.01 && len > 0.002; m.material.opacity = on * (i ? 0.35 : 1); });
    spark.position.set(RX, to, Z + radius(0) + 0.008); spark.visible = line.visible; spark.material.opacity = on * (1 - between(v, 5.8, 6.0)); spark.scale.setScalar(1 + 0.3 * bump(v, 5.7, 0.4));
    lamp.set(0.3, v / LOOP);
  } };
}
export const SCENES = { 'q-cut-lengthwise': make };
