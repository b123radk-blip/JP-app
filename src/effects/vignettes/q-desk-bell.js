// ベル bell (w1120010): on a grand hotel's mahogany desk a huge brass bell, the lobby mirrored in its dome. 10 s: a gloved
// finger rings it (1.0), drums on the wood (1.85..2.7), rings again (3.25, 4.0, 4.4) while a key swings, the fern moves and an
// old page boy's cap comes up and goes down; at 5.2 six pigeon-hole doors open and mice in red caps bow (5.9..6.8); the
// finger draws back, then rests on the button (7.2..9.0) while the dome trembles with rings of light.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { DOORS, LEAN, deskY, bell, desk, holes, lamp, fern, pageBoy, mice, doors } from './q-desk-bell-parts.js';
const LOOP = 10, BX = 0.78, BZ = 0.03, SIZE = 1.2;
const DINGS = [1.0, 3.32, 4.0, 4.42, 5.2, 7.15, 7.75, 8.35, 8.95];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = (o, p) => { o.position.copy(L(...p)); group.add(o); return o; };
  const b = set(bell(u), [BX, deskY(BZ), BZ]); b.scale.setScalar(SIZE); const { dome, button, env } = b.userData;
  set(desk(u, env), [0, 0, 0]);
  const wall = set(holes(u, env), [0, 0, 0]);
  set(lamp(u, env), [1.4, deskY(-0.08), -0.08]);
  const plant = set(fern(u), [0.31, deskY(-0.13), -0.13]); plant.scale.setScalar(0.68);
  const boy = set(pageBoy(u), [0.54, 0, -0.24]);
  const folk = mice(u), door = doors(u); group.add(folk, door);
  const shade = set(shadow(u, { w: 0.62, d: 0.3 }), [BX, deskY(BZ) + 0.004, BZ]); shade.rotation.x = LEAN;
  const lampGlow = set(glow(u, { color: 0x9fffc0, w: 0.4, h: 0.26 }), [1.4, deskY(-0.08) + 0.17, -0.03]);
  const shine = set(glow(u, { color: 0xffd27a, w: 0.85 }), [BX, deskY(BZ) + 0.17, -0.05]);
  // rings of light: flat ones run out over the wood, thin ones ring round the dome
  const light = () => new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const flat = new THREE.RingGeometry(0.9 * u, u, 64).rotateX(-Math.PI / 2), thin = new THREE.TorusGeometry(u, 0.016 * u, 6, 72);
  const rings = [0, 1, 2].map(() => [flat, thin].map((g, i) => { const m = new THREE.Mesh(g, light()); m.name = i ? 'halo' : 'ripple'; m.userData.flies = true; group.add(m); return m; }));
  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0x1f2c52, cuff: 0xf4f2ee, arm: 0.5 }); group.add(hand.group);
  hand.group.traverse((o) => { if (o.name === 'skin-R') { o.material.color?.set(0xffffff); o.material.map = null; o.material.vertexColors = false; o.material.emissive?.set(0x77787e); } });
  const press = [BX, deskY(BZ) + 0.314 * SIZE, BZ + 0.02], rest = [1.32, 0.74, 0.2];
  const play = handPlay(hand, { u, L, rest, fingers: [-0.45, -0.85, -0.25], palm: [0.1, -0.35, -0.9], moves: [
    { t: 1.0, do: 'tap', at: press },
    { t: 1.72, do: 'tap', at: [1.13, deskY(0.12) + 0.004, 0.12], n: 3 },
    { t: 3.32, do: 'tap', at: press },
    { t: 4.0, do: 'tap', at: press, n: 2 },
    { t: 5.2, do: 'tap', at: press },
    { t: 5.95, do: 'rest', at: [1.42, 0.72, 0.22], pose: 'open', quick: 0.35 },
    { t: 7.15, do: 'touch', at: press, until: 9.0 },
  ] });
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3();
  const put = (mesh, i, p, rx, ry, s) => mesh.setMatrixAt(i, M.compose(P.copy(p), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), S.setScalar(s)));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    play(v);
    let dip = 0, shake = 0;
    for (const d of DINGS) { dip += bump(v, d - 0.04, 0.22) * 0.022 - wobble(v, d + 0.18, 0.45, 6) * 0.02; shake += wobble(v, d, 0.6, 13); }
    button.position.y = -dip * u; dome.scale.set(1 + shake * 0.022, 1 - shake * 0.015, 1 + shake * 0.022); dome.rotation.z = shake * 0.025;
    const last = DINGS.filter((d) => v >= d).slice(-3);
    rings.forEach(([a, h], i) => {
      const age = last[i] == null ? 9 : v - last[i], k = age < 1.1 ? (1 - age / 1.1) * between(age, 0, 0.12) : 0, r = 0.24 + age * 0.42;
      a.visible = h.visible = k > 0.01;
      a.position.copy(L(BX, deskY(BZ) + 0.006, BZ)); a.rotation.x = LEAN; a.scale.set(Math.min(r, 0.6), 1, Math.min(r * 0.42, 0.22)); a.material.opacity = k * 0.9;
      h.position.copy(L(BX, deskY(BZ) + 0.15, BZ)); h.scale.setScalar(0.23 + Math.min(age, 1.1) * 0.16); h.scale.y *= 0.82; h.material.opacity = k * 0.6;
    });
    shine.set(0.22 + Math.min(0.3, Math.abs(shake) * 0.5) + 0.12 * inOut(v, 7.2, 0.4, 9.2, 0.5)); lampGlow.set(0.45);
    wall.userData.swing.rotation.z = wobble(v, 3.3, 2.6, 1.6) * 0.55 + wobble(v, 5.25, 1.6, 1.8) * 0.3;
    const rustle = inOut(v, 3.4, 0.2, 4.9, 0.3);
    plant.userData.plant.rotation.z = Math.sin(v * 13) * 0.05 * rustle;
    const up = EASE.smooth(between(v, 3.5, 4.3)) * (1 - EASE.smooth(between(v, 4.85, 5.4)));
    boy.position.copy(L(0.45 + 0.05 * up, lerp(0.06, 0.66, up), -0.2)); boy.visible = up > 0.02; boy.rotation.y = 0.25 * up;
    DOORS.forEach(([x, y], i) => {
      const at = 5.3 + i * 0.06, open = EASE.back(between(v, at, at + 0.35)) * (1 - EASE.smooth(between(v, 6.95 + i * 0.03, 7.3 + i * 0.03)));
      put(door, i, L(x - 0.083, y, -0.318), 0, -1.85 * open, 1);
      const pop = EASE.back(between(v, at + 0.12, at + 0.5)) * (1 - between(v, 6.85, 7.1)), bow = bump(v, 6.1 + i * 0.05, 0.7);
      put(folk, i, L(x, y - 0.104 - (1 - pop) * 0.02, -0.345), bow * 0.65, (BX - x) * 0.6, pop > 0.01 ? 0.85 + 0.45 * pop : 0.001);
    });
    door.instanceMatrix.needsUpdate = folk.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-desk-bell': make };
