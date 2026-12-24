// 医学 medicine (w1159810): late at night, rain on the window, a medical student in a white coat studies at her desk between a
// brass microscope and a beating model heart, a bone in her hand; the teaching skeleton beside her leans over her shoulder to
// read along (held 9..10 and 0..2.7). She looks round (2.9), it is suddenly upright and still; she counts her ribs (4.0..5.4)
// and behind her it counts its own; her head sinks on to the page (5.6); it rolls up, takes the blanket off her chair and lays
// it round her shoulders (5.9..7.8); she wakes, the blanket goes back, it leans in to read again (8.4..9.6).
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import { gy, DESK, room, desk, books, openBook, lamp, microscope, stethoscope, heart, skeleton, blanket, rod, glow } from './q-skeleton-study-parts.js';
const LOOP = 10, HX = 0.63, HZ = -0.11;
const ease = (v, a, b) => { const x = between(v, a, b); return x * x * (3 - 2 * x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const R = room(u); put(R, 0, 0, 0); put(desk(u), 0, 0, 0); put(books(u), 0, 0, 0);
  put(openBook(u), HX - 0.01, DESK + 0.028, 0.16).rotation.x = 0.72;
  put(lamp(u), 0.33, DESK, -0.09);
  put(microscope(u), 0.3, DESK, 0.17).scale.setScalar(1.3);
  put(stethoscope(u), 0.46, DESK, 0.235);
  const hrt = heart(u); put(hrt.group, 0.89, DESK, 0.17); hrt.group.scale.setScalar(1.15);
  const pool = glow(u, { color: 0xffd48a, w: 0.75, h: 0.3 }); pool.rotation.x = -1.35; put(pool, 0.45, DESK + 0.012, 0.11); pool.set(0.55, 0);
  const halo = glow(u, { color: 0x58c890, w: 0.6, h: 0.5 }); put(halo, 0.4, 0.63, -0.44); halo.set(0.35, 0);

  const girl = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'black', outfit: 'sweater', top: 0xf6f6f2, bottom: 0x2c3448, glasses: true });
  put(girl.group, HX, gy(HZ), HZ);
  const chest = (girl.dims.neck - girl.dims.hip) / u;
  girl.group.getObjectByName('torso').add(still(u, [[pillow(0.07, 0.15, 0.022, 0.7).translate(0, chest - 0.08, 0.071), 0x2f8f8a], ...[-1, 1].flatMap((s) => [
    [pillow(0.032, 0.11, 0.016, 0.5).rotateZ(s * -0.3).translate(s * 0.038, chest - 0.052, 0.08), 0xffffff], [ball(0.007, 0.022, chest - 0.1 - s * 0.035, 0.09), 0xb8bcc4]])], 'coat-front', { glow: 0.35 }));
  const femur = new THREE.Group(); femur.name = 'bone-in-hand'; group.add(femur);
  femur.add(still(u, [[rod([0, -0.05, 0], [0, 0.07, 0], 0.011), 0xeee4c6], ...[[-0.012, -0.055], [0.012, -0.055], [0.016, 0.075], [-0.006, 0.08]].map(([x, y]) => [ball(0.017, x, y, 0), 0xeee4c6])], 'bone', { glow: 0.45 }));
  const pen = new THREE.Group(); pen.name = 'pen'; group.add(pen);
  pen.add(still(u, [[rod([0, -0.015, 0], [0, 0.085, 0], 0.0065), 0x2858c8], [rod([0, -0.035, 0], [0, -0.015, 0], 0.003), 0xd8dce0]], 'pen-body', { glow: 0.4 }));

  const sk = skeleton(u); group.add(sk.root); sk.root.scale.setScalar(1.1);
  const chair = [0.82, 0.49, -0.24], up = [0.7, 0.9, -0.15], sh = [HX, gy(HZ) + 0.47, -0.02];
  const cloth = blanket(u, chair, up, sh); put(cloth, 0, 0, 0);

  // a point of the skeleton's trunk (its spine frame) in root space
  const trunk = (x, y, z) => V(x, y, z).multiplyScalar(u).applyEuler(sk.spine.rotation).add(sk.spine.position);
  const reach = (arm, S, T, low = 0, ribs = null) => {
    const a = arm.a * u, b = (arm.b + 0.012) * u, D = T.clone().sub(S), d = Math.min(D.length(), a + b - 1e-4 * u); D.normalize();
    const along = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - along * along));
    // the elbow turns with the aim (from a resting aim forward and down), so it never flips over
    const turn = new THREE.Quaternion().setFromUnitVectors(V(0, -0.45, 1).normalize(), D);
    const bend = V(arm.s, 0, 0).applyQuaternion(turn).lerp(V(arm.s * 0.25, -1, 0.35), low); bend.addScaledVector(D, -bend.dot(D)).normalize();
    const E = S.clone().addScaledVector(D, along).addScaledVector(bend, h), W = S.clone().addScaledVector(D, d);
    // both bones lie in the elbow's plane: its normal fixes their twist, so a hanging bone never spins
    const n = V(0, 0, 0).crossVectors(bend, D).normalize(), m = new THREE.Matrix4();
    const point = (mesh, from, to) => { const y = to.clone().sub(from).normalize(), x = n.clone().addScaledVector(y, -n.dot(y)).normalize(); mesh.position.copy(from); mesh.quaternion.setFromRotationMatrix(m.makeBasis(x, y, x.clone().cross(y))); };
    point(arm.upper, S, E); point(arm.fore, E, ribs ? W.lerp(ribs, low) : W);
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    R.userData.rain(v / LOOP);
    const b = (v % 1); hrt.beat.scale.setScalar(1 + 0.085 * bump(b, 0.05, 0.2) + 0.055 * bump(b, 0.3, 0.2));

    // ---- the student ----
    girl.reset(); girl.idle(t, LOOP); girl.sit(1, 0.255 * u);
    const yawn = inOut(v, 2.3, 0.4, 3.0, 0.4), away = inOut(v, 2.8, 0.45, 3.6, 0.45), count = inOut(v, 3.9, 0.35, 5.2, 0.35);
    const sleep = ease(v, 5.45, 6.3) - ease(v, 8.25, 8.9);
    girl.lean(0.12 * (1 - yawn) * (1 - sleep) * (1 - count) + 0.55 * sleep, -0.05 * sleep);
    girl.look(lerp(0.12, 0.75, away) * (1 - sleep) - 0.1 * sleep, lerp(-0.22, 0.05, Math.max(away, yawn)) * (1 - sleep) - 0.2 * count - 0.38 * sleep, 0.5 * sleep);
    if (sleep > 0.02) girl.face('asleep', sleep); else if (yawn > 0.3) girl.face('surprised', 0.6 * yawn); else girl.face(away > 0.3 ? 'neutral' : 'thinking', 0.6);
    girl.blink(Math.max(sleep, yawn, bump(v, 1.2, 0.18), bump(v, 9.4, 0.18)));
    // her left hand holds the bone up beside her; the right one writes, covers the yawn, counts ribs
    const writing = (1 - yawn) * (1 - away) * (1 - count) * (1 - sleep);
    const n = between(v, 4.05, 5.25) * 4, step = Math.floor(n) + ease(n % 1, 0.45, 1), tick = bump(n % 1, 0.02, 0.45);
    const put2 = count * (1 - sleep);                             // the bone lies on the desk while she counts
    const to = (side, base, ...moves) => { const p = V(...base); for (const [q, k] of moves) p.lerp(V(...q), k); girl.arm(side, p.multiplyScalar(u), 1); };
    to('L', [0.22, 0.5 + 0.012 * Math.sin(v * 2.51), 0.13], [[0.12, 0.33, 0.21], put2], [[0.17, 0.33, 0.2], sleep]);
    to('R', [-0.075 + 0.02 * Math.sin(v * 9) * writing, 0.385 + 0.004 * Math.sin(v * 18) * writing, 0.21],
      [[-0.025, 0.55, 0.15], yawn], [[-0.05, 0.48 - step * 0.024, 0.14 - 0.02 * tick], count], [[-0.15, 0.33, 0.2], sleep]);
    const at = (side) => girl.handPos(side).add(girl.group.position);
    femur.position.copy(at('L')).add(V(0, 0.01 * u, 0.035 * u)).lerp(L(0.78, DESK + 0.02, 0.25), ease(v, 4.1, 4.5) - ease(v, 5.2, 5.6));
    femur.rotation.z = -0.55 + 1.9 * Math.max(sleep, ease(v, 4.1, 4.5) - ease(v, 5.2, 5.6));
    pen.position.copy(at('R')).add(V(0, 0, 0.035 * u)); pen.rotation.set(-0.5, 0, -0.5);
    pen.scale.setScalar(Math.max(1e-3, 1 - Math.min(1, 2.5 * Math.max(yawn, count))));

    // ---- the skeleton: leans in to read, snaps upright when she looks, counts, tucks her in ----
    const still1 = ease(v, 2.75, 3.1), again = ease(v, 8.7, 9.6), read = 1 - still1 + again;
    const roll = ease(v, 5.7, 6.4) - ease(v, 7.9, 8.6), grab = ease(v, 6.2, 6.6) - ease(v, 7.6, 8.0);
    const lift = ease(v, 6.55, 7.0), lay = ease(v, 7.0, 7.55), undo = ease(v, 8.3, 8.95);
    sk.root.position.copy(L(1.29 - 0.28 * roll, gy(-0.21), -0.22));
    sk.root.rotation.y = -0.22 * read - 0.35 * roll;
    sk.spine.rotation.set(0.2 * read + 0.22 * grab, 0, 0.62 * read + 0.42 * grab);
    sk.skull.rotation.set(0.28 * read + 0.2 * grab + 0.05 * Math.sin(v * 2.5) * read * (1 - still1), -0.25 * read, -0.12 * read + 0.14 * bump(v, 1.2, 1.0) - 0.2 * count);
    cloth.morphTargetInfluences[0] = lift * (1 - lay) ;
    cloth.morphTargetInfluences[1] = lay * (1 - undo);
    const corner = (s) => {                                        // where the blanket's top corners are now, scene space
      const c = [chair[0] + s * 0.07, chair[1], chair[2] + 0.02], h = [up[0] + s * 0.16, up[1], up[2]], w = [sh[0] + s * 0.09, sh[1], sh[2] + 0.02];
      const k0 = lift * (1 - lay), k1 = lay * (1 - undo);
      return L(...c.map((x, i) => x + (h[i] - x) * k0 + (w[i] - x) * k1));
    };
    sk.root.updateMatrix(); const inv = sk.root.matrix.clone().invert();
    for (const arm of sk.arms) {
      const S = trunk(arm.s * 0.11, 0.264, 0);
      // always aimed from the shoulder, so a change of pose never passes through it
      const off = V(arm.s * 0.05, -0.31, 0.05);                    // hanging
      if (arm.s < 0) off.lerp(V(-0.1, -0.17, 0.22), Math.min(1, read) * (1 - grab));
      const T = S.clone().add(off.multiplyScalar(u));
      if (count > 0 && arm.s < 0) T.lerp(trunk(-0.045, 0.245 - step * 0.035, 0.09 - 0.014 * tick).add(V(-0.045 * u, -0.005 * u, 0)), count);
      if (grab > 0) {                                              // swung round the shoulder to the blanket, not through it
        const from = T.clone().sub(S), to = corner(arm.s).applyMatrix4(inv).sub(S), l = lerp(from.length(), to.length(), grab);
        const q = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.normalize()), grab);
        T.copy(from.applyQuaternion(q).setLength(l).add(S));
      }
      reach(arm, S, T, arm.s < 0 ? count : 0, count > 0 && arm.s < 0 ? trunk(-0.03, 0.245 - step * 0.035, 0.06) : null);
    }
  } };
}
export const SCENES = { 'q-skeleton-study': make };
