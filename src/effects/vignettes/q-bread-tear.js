// パン bread (w1103090): a floured country loaf on an oak board, steaming. Two hands take it by the ends (0.3-1.4), press
// (1.5-2.0) and tear it in the middle (2.1-4.4): the crust cracks, flakes jump, white strands stretch and let go, the halves
// turn their open crumb to the viewer and steam rolls out. The hands set them down and leave (4.9-5.9). Held to 8.5; the bread
// fades and is whole again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, shadow, steam, fader } from './scene-kit.js';
import { half, board, linen, wheat } from './q-bread-tear-parts.js';

const LOOP = 10, UP = new THREE.Vector3(0, 1, 0);
// a light dusting of flour in patches on the skin
function flourSkin(mesh) {
  if (!mesh) return;
  const m = mesh.material.clone(), before = mesh.material.onBeforeCompile, key = mesh.material.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl; float fh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float patch1 = smoothstep(.1, .9, sin(vFl.x * 23.) * sin(vFl.y * 17. + 1.) + sin(vFl.z * 31.) * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .88, .78), patch1 * (.3 + .5 * step(.55, fh(vFl * 90.)))); }');
  };
  m.customProgramCacheKey = () => `${key.call(mesh.material)}-flour`; mesh.material = m;
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0.8, 0.14, 0)); set.rotation.x = 0.26; set.scale.setScalar(1.13); group.add(set);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const back = glow(u, { color: 0xc8661c, w: 1.0, h: 0.85, power: 1.8 }); back.position.copy(V(0.08, 0.26, -0.34)); back.set(0.5); set.add(back);
  set.add(board(u));
  const cloth = linen(u); cloth.position.copy(V(0.33, 0, -0.1)); cloth.rotation.y = 0.4; set.add(cloth);
  const ears = wheat(u); ears.position.copy(V(0.36, 0.035, -0.22)); ears.rotation.z = -0.35; set.add(ears);
  const bread = new THREE.Group(); bread.name = 'bread'; set.add(bread);
  const halves = [-1, 1].map((s) => { const h = half(u, s); bread.add(h); return h; });
  const under = [-1, 1].map(() => { const s = shadow(u, { w: 0.56, d: 0.44 }); set.add(s); return s; });
  const hands = [-1, 1].map((s) => { const h = realHand(u, { side: s < 0 ? 'R' : 'L', size: 0.34, skin: 'light', sleeve: 0x39434f, cuff: 0xd8d0c0, arm: s < 0 ? 0.46 : 0.6 }); flourSkin(h.mesh); set.add(h.group); return { h, fade: fader(h.group) }; });
  const fadeBread = fader(bread);
  // strands of crumb between the two faces
  const N = 34, prof = [0, 0.18, 0.36, 0.5, 0.64, 0.82, 1].map((y) => new THREE.Vector2(0.45 + 2.2 * (y - 0.5) ** 2, y - 0.5));
  const strands = new THREE.InstancedMesh(new THREE.LatheGeometry(prof, 7), new THREE.MeshStandardMaterial({ color: 0xfbeccb, emissive: 0xfbeccb, emissiveIntensity: 0.3, roughness: 0.6 }), N * 2);
  strands.name = 'strands'; strands.frustumCulled = false; strands.userData.flies = true; set.add(strands);
  const F = 46, flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(u, 1).scale(1, 0.35, 0.8), new THREE.MeshStandardMaterial({ color: 0xc88a3c, emissive: 0x6a3a10, emissiveIntensity: 0.4, roughness: 0.7 }), F);
  flakes.name = 'flakes'; flakes.frustumCulled = false; flakes.userData.flies = true; set.add(flakes);
  const puff = (w, h, n) => { const s = steam(u, { w, h, n }); set.add(s); return s; };
  const soft = puff(0.5, 0.34, 3), rolls = [puff(0.3, 0.5, 2), puff(0.34, 0.54, 2), puff(0.24, 0.38, 2)];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), sc = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { press: [1.45, 0.55], crack: [2.0, 0.9], pull: [2.4, 2.0], turn: [3.3, 1.5], come: [0.3, 1.1], leave: [4.9, 1.0] });
    const shut = v >= 8.95;                                   // behind the fade the loaf is whole again
    const crack = shut ? 0 : T.crack, pull = shut ? 0 : T.pull, turn = shut ? 0 : T.turn, press = shut ? 0 : bump(v, 1.45, 0.9);
    const shown = v < 8.5 ? 1 : v < 8.95 ? 1 - between(v, 8.5, 8.95) : between(v, 8.95, 9.5);
    fadeBread(shown);
    const breath = Math.sin(v / LOOP * Math.PI * 6) * 0.004 * turn;
    halves.forEach((h, i) => {
      const s = i ? 1 : -1, gap = 0.008 * crack + (i ? 0.19 : 0.17) * pull, down = shut ? 0 : T.leave, V0 = (0.16 * crack - 0.1 * pull) * (1 - down);
      h.position.set(s * gap * u, (lerp(0.05 * pull + 0.24 * Math.sin(V0), 0.003, down) + breath * (1 - down)) * u, 0.03 * pull * u);
      h.rotation.set(0, s * (i ? 0.98 : 0.8) * turn, -s * V0);
      h.scale.set(1 - 0.02 * press, 1 - 0.035 * press, 1);
      h.updateMatrix();
      under[i].position.set(h.position.x + s * 0.17 * u * (1 - 0.4 * turn), 0.003 * u, -0.1 * turn * u); under[i].set((0.9 - 0.3 * pull) * shown);
    });
    // hands on the two ends
    const near = v < 4.9 ? T.come : 1 - T.leave;
    hands.forEach(({ h, fade }, i) => {
      const s = i ? 1 : -1, hv = halves[i], yaw = shut ? 0 : hv.rotation.y * (i ? 0.45 : 0.15);
      a.set(s * 0.39 * u, 0.13 * u, -0.01 * u).applyMatrix4(hv.matrix);
      a.x += s * (0.024 + 0.12 * (1 - near)) * u; a.z -= 0.08 * (1 - near) * u;
      const fingers = new THREE.Vector3(-s * 0.16, -0.34, 0.92).applyAxisAngle(UP, yaw), palm = new THREE.Vector3(-s, 0, 0).applyAxisAngle(UP, yaw);
      h.pose('relaxed', h.grip(0.12 * u), near);
      h.place({ at: a, by: 'palm', fingers: fingers.toArray(), palm: palm.toArray() });
      fade(Math.min(1, near * 1.6));
    });
    // strands: join the two faces, sag, thin and part, then shrink back
    for (let i = 0; i < N; i++) {
      const r = Math.sqrt(rand(i, 1)) * 0.82, g = rand(i, 2) * Math.PI * 2, y = 0.13 + Math.sin(g) * r * 0.15, z = Math.cos(g) * r * 0.17;
      a.set(0.012 * u, y * u, z * u).applyMatrix4(halves[0].matrix);
      b.set(-0.012 * u, (y + (rand(i, 3) - 0.5) * 0.04) * u, (z + (rand(i, 4) - 0.5) * 0.05) * u).applyMatrix4(halves[1].matrix);
      const snap = 0.16 + rand(i, 5) * 0.2, over = between(pull, snap, snap + 0.3), thick = (0.006 + 0.011 * rand(i, 6) ** 2) * (1 - 0.65 * between(pull, 0, snap)) * (crack > 0.3 && !shut ? 1 : 0);
      const sag = 0.04 * between(pull, 0.05, snap) * rand(i, 7) * u;
      for (let k = 0; k < 2; k++) {
        const from = k ? b : a, to = d.copy(a).lerp(b, 0.5); to.y -= sag + (pull > snap ? over * 0.05 * u : 0);
        if (pull > snap) to.lerpVectors(from, to, (1 - over) * 0.7);
        const len = d.distanceTo(from), w = pull > snap ? thick * (1 - over) : thick;
        sc.set(w * u, len * 1.04, w * u);
        q.setFromUnitVectors(UP, d.clone().sub(from).normalize());
        strands.setMatrixAt(i * 2 + k, m.compose(d.add(from).multiplyScalar(0.5), q, sc));
      }
    }
    strands.instanceMatrix.needsUpdate = true; strands.visible = shown > 0.5 && crack > 0.3 && pull < 0.7;
    // flakes of crust jump from the crack and lie on the board
    for (let i = 0; i < F; i++) {
      const t0 = 2.05 + rand(i, 1) * 1.5, age = shut ? 0 : v - t0, x0 = (rand(i, 2) - 0.5) * 0.06, z0 = (rand(i, 3) - 0.35) * 0.34, y0 = 0.3 - Math.abs(z0) * 0.5;
      const vx = (rand(i, 4) - 0.5) * 0.45, vz = rand(i, 5) * 0.24, vy = 0.15 + rand(i, 6) * 0.4, land = (vy + Math.sqrt(vy * vy + 2 * 1.8 * y0)) / 1.8, k = Math.max(0, Math.min(age, land));
      a.set((x0 + vx * k) * u, Math.max(0.005, y0 + vy * k - 0.9 * k * k) * u, (z0 + vz * k) * u);
      e.set(k < land ? k * 9 + i : 0, i * 2.4, k < land ? k * 7 : 0);
      const s = age > 0 ? (0.006 + 0.01 * rand(i, 7) ** 2) * shown : 0;
      flakes.setMatrixAt(i, m.compose(a, q.setFromEuler(e), sc.set(s, s, s)));
    }
    flakes.instanceMatrix.needsUpdate = true;
    const ph = v / LOOP * 2;
    soft.position.set(0.02 * u, 0.3 * u, 0); soft.set(0.75 * (1 - crack) * shown, ph);
    const hot = between(v, 2.3, 3.2) * (1 - between(v, 8.2, 8.9));
    rolls.forEach((r, i) => {
      const x = [-0.17, 0.17, 0][i] * pull;
      r.position.set(x * u, (i === 2 ? 0.3 : 0.24) * u, (i === 2 ? -0.1 : 0.02) * u); r.set((i === 2 ? 2 : 1.7) * hot, (ph + i * 0.37) % 1);
    });
  } };
}
export const SCENES = { 'q-bread-tear': make };
