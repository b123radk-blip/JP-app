// 欲しい want (w1547330): night, a jeweller's lit window with one gold watch on velvet. A dark figure in a long coat cannot
// leave it. The loop (10 s) starts and ends on the fingertips resting on the glass beside the watch (8.8 s through to 1.6 s,
// the longest beat). 1.6 the hand comes down; 2.5-4.1 they step away; 4.3-5.6 they stop and look back over the shoulder;
// 5.6-7.3 they turn and come back; 7.2 lean in; 7.6-8.8 the hand rises to the glass.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { reach, frame, V3, smooth } from './toy-people-kit.js';
import { shop, stand, watch, ground, walker, soft, WATCH, GLASS_Z, BODY } from './q-want-watch-parts.js';
const LOOP = 10;
const NEAR = [0.63, 0.07], AWAY = [0.41, 0.15];
const TIP = V3(0.892, 0.618, GLASS_Z + 0.008), DIR = V3(0.42, 0.82, -0.38).normalize(), UP = V3(0, 1, 0);
const DIST = Math.hypot(NEAR[0] - AWAY[0], NEAR[1] - AWAY[1]);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const w = watch(u); w.group.position.copy(WATCH).multiplyScalar(u); w.group.rotation.set(-0.08, -0.16, 0); w.group.scale.setScalar(1.33);
  const man = walker(u);
  set.add(shop(u), stand(u), w.group, ground(u), man.root, man.limbs);
  const shadow = soft(u, 0.14, 0.09, 0x000000, 0.75, 'shadow', { add: false, flat: true });
  const fog = soft(u, 0.075, 0.055, 0xdce6ff, 1, 'breath'), touch = soft(u, 0.042, 0.042, 0xffe2b0, 1, 'touch');
  const glint = new THREE.Group(); glint.name = 'glint'; glint.add(soft(u, 0.075, 0.006, 0xffffff, 1, 'ray'), soft(u, 0.006, 0.075, 0xffffff, 1, 'ray2'));
  glint.position.set((WATCH.x + 0.095) * u, (WATCH.y + 0.09) * u, (WATCH.z + 0.06) * u);
  set.add(shadow, fog, touch, glint);
  fog.position.set(0.8 * u, 0.7 * u, (GLASS_Z + 0.002) * u); touch.position.set(TIP.x * u, TIP.y * u, (GLASS_Z + 0.001) * u);

  const M = new THREE.Matrix4();
  const place = (obj, pos, up, front, mirror) => { frame(pos, up, front, M, mirror); obj.quaternion.setFromRotationMatrix(M); obj.position.copy(pos).multiplyScalar(u); };
  const bone = (mesh, a, b, front) => place(mesh, a, V3().subVectors(b, a), front);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { down: [1.6, 0.9], turnOff: [2.4, 0.8], go: [2.7, 1.5, 'linear'], stop: [4.1, 0.6], turnBack: [5.5, 0.7], come: [5.9, 1.4, 'linear'], square: [7.1, 0.6], lean: [7.2, 0.9], raise: [7.6, 1.2] });
    const out = T.go, back = T.come;                                                    // 0..1 away, then 0..1 home
    const far = smooth(out) - smooth(back), x = lerp(NEAR[0], AWAY[0], far), z = lerp(NEAR[1], AWAY[1], far);
    const walk = inOut(v, 2.6, 0.35, 3.9, 0.35) + inOut(v, 5.8, 0.35, 7.0, 0.35);
    const phase = (smooth(out) + smooth(back)) * DIST / 0.3;
    // heading: at the glass 2.55, walking off 4.95, half turned to look 4.3, coming back 2.05
    let yaw = 2.55;
    yaw = lerp(yaw, 4.9, T.turnOff); yaw = lerp(yaw, 3.9, T.stop); yaw = lerp(yaw, 2.05, T.turnBack); yaw = lerp(yaw, 2.55, T.square);
    const lean = v < 5 ? 1 - T.down : T.lean, up = v < 5 ? 1 - T.down : T.raise;
    const looking = inOut(v, 4.15, 0.6, 5.5, 0.7);                                      // the look back over the shoulder
    const dip = walk * 0.008 * Math.abs(Math.sin(phase * Math.PI * 2)), breathe = Math.sin(t / LOOP * Math.PI * 2 * 3);

    const floor = 0.025 - 0.2 * z;                                               // the tipped pavement
    man.root.position.set(x * u, (floor - dip - 0.012 * lean) * u, z * u); man.root.rotation.y = yaw;
    man.torso.rotation.set(0.26 * lean + 0.05 * walk + 0.006 * breathe, -0.3 * looking, 0, 'YXZ');
    man.head.rotation.set(0.04 + 0.05 * lean - 0.06 * up, -0.34 * up - 0.12 * lean - 1.75 * looking + 0.18 * walk * (1 - looking), 0.13 * up, 'YXZ');
    man.root.updateMatrix(); man.torso.updateMatrix();
    const R = man.root.matrix, TM = new THREE.Matrix4().multiplyMatrices(R, man.torso.matrix);
    const fwd = V3(Math.sin(yaw), 0, Math.cos(yaw)), side = V3(Math.cos(yaw), 0, -Math.sin(yaw));
    const at = (m, px, py, pz) => V3(px * u, py * u, pz * u).applyMatrix4(m).divideScalar(u);

    for (const leg of man.legs) {
      const p = ((phase + (leg.sx > 0 ? 0.5 : 0)) % 1 + 1) % 1, stance = p < 0.5;
      const step = stance ? 0.075 - p * 0.3 : -0.075 + smooth((p - 0.5) * 2) * 0.15, lift = stance ? 0 : 0.035 * Math.sin((p - 0.5) * 2 * Math.PI);
      const hip = at(R, leg.sx * 0.042, BODY.hip - 0.002, 0);
      const foot = V3(x, floor + BODY.ankle + lift * walk, z).addScaledVector(side, leg.sx * 0.048).addScaledVector(fwd, step * walk + (1 - walk) * (leg.sx > 0 ? -0.025 : 0.018));
      const k = reach(hip, foot, BODY.thigh, BODY.shin, fwd);
      bone(leg.thigh, hip, k.mid, fwd); bone(leg.shin, k.mid, k.end, fwd);
      place(leg.shoe, k.end, UP, fwd);
    }
    for (const arm of man.arms) {
      const sh = at(TM, arm.sx * 0.089, 0.613 - BODY.hip, 0);
      const swing = walk * 0.07 * Math.sin(phase * Math.PI * 2) * arm.sx;
      let wrist = at(TM, arm.sx * 0.135, 0.35 - BODY.hip, 0.012).addScaledVector(fwd, swing), dir = V3(0, -1, 0).addScaledVector(fwd, 0.15), front = side.clone().multiplyScalar(-arm.sx);
      let pole = fwd.clone().multiplyScalar(-1).addScaledVector(side, arm.sx * 0.5);
      if (arm.sx < 0 && up > 0) {                                        // the right hand goes to the glass
        const goal = TIP.clone().addScaledVector(DIR, -BODY.hand);
        wrist = wrist.lerp(goal, up).addScaledVector(side, -0.05 * Math.sin(Math.PI * up));
        dir = dir.lerp(DIR, smooth(up)).normalize(); front = front.lerp(V3(0, 0, -1), smooth(up)).normalize();
        pole = pole.lerp(V3(0.5, -1, 0.35), up);
      }
      const k = reach(sh, wrist, BODY.upper, BODY.fore, pole);
      bone(arm.upper, sh, k.mid, side); bone(arm.fore, k.mid, k.end, side);
      place(arm.palm, k.end, dir.normalize(), front);
    }
    shadow.position.set(x * u, (floor + 0.008) * u, z * u);
    const on = between(up, 0.85, 1);
    fog.material.opacity = on * (0.12 + 0.1 * (0.5 - 0.5 * Math.cos(t / LOOP * Math.PI * 2 * 5)));
    touch.material.opacity = 0.6 * on;
    w.second.rotation.z = -(v / LOOP) * Math.PI * 2;
    const g = Math.max(inOut(v, 0.5, 0.35, 0.95, 0.4), inOut(v, 4.7, 0.35, 5.2, 0.4), inOut(v, 9.0, 0.3, 9.4, 0.4));
    glint.scale.setScalar(0.25 + 0.75 * g); glint.rotation.z = 0.5 * g;
    for (const c of glint.children) c.material.opacity = g;
  } };
}
export const SCENES = { 'q-want-watch': make };
