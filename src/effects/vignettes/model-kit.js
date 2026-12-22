// Gesture kit for the Quaternius people (Step 3a): actions their clips do not have (eat, drink, phone, wave, bow, nod,
// point, read, write, listen, look, sleep), layered on a clip. Every frame: a.pose(clip, t), then gestures, each with a
// 0..1 amount (0 = the clip's own pose). Arms reach with two-bone IK in world space, so a gesture works from any clip and
// any facing; heads and backs turn about the actor's own axes. pose() restores what was written, so nothing piles up.
//   const a = actor('guy', 0.85 * u); ...  a.pose('Idle', t); a.grip('R', cupMiddle, towardCup, cupRadius, k); a.hold(cup, 'R', group, cupRadius);
// Landmarks (a.at): mouth, earR / earL, eyes, chest, front (a hand held out), lap, over (above the head), in the actor's
// own frame, following the head. People share one rig, so this works on all 16 (docs/MODELS.md).
import * as THREE from 'three';
import { createModel } from '../models.js';

// the pack's people have near-black skin with white eye shapes; on the app's dark skies they read as silhouettes
export const SKIN = { Skin: 0xf0c49c, Face: 0x2a1c18 };
const SIDE = { R: -1, L: 1 };                   // the actor's right hand is on its -x side (it faces +z, the viewer)
// landmarks in heights, relative to the Head bone (head ones) or the feet; x is to the actor's left
const HEAD = { mouth: [0, 0.07, 0.17], eyes: [0, 0.15, 0.2], earR: [-0.2, 0.12, 0.02], earL: [0.2, 0.12, 0.02], over: [0, 0.42, 0.06] };
const BODY = { chest: [0, 0.5, 0.2], front: [0, 0.48, 0.34], lap: [0, 0.32, 0.22] };
// The fist is a flat paddle with no fingers: its middle sits FIST_MID (heights, in the Fist bone's frame) from the wrist
// bone, it is 2 * FIST_HALF thick from palm to back, and the palm faces the bone's -x (right hand) / +x (left hand), toward
// the thigh in the rest pose. A held thing rests against the palm (grip / hold), never inside the fist.
const FIST_MID = [0, 0.053, 0.015], FIST_HALF = 0.037, PALM = { R: -1, L: 1 };

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), qa = new THREE.Quaternion();
const MIDS = new WeakMap();                     // a phone's own middle (a.phoneAtEar), measured once
const SHAPES = new Map();                        // each model's head shape (a.shape), measured once

// what a scene asked of a hand that cannot be right, for scripts/motion.mjs to report (nothing is drawn or changed by it)
const note = (key, text) => { const n = (globalThis.__kitNotes ??= {}); n[key] ??= text; };

// turn `bone` by the WORLD rotation q (keeps its children attached)
function turnWorld(bone, q) {
  bone.getWorldQuaternion(q2); bone.parent.getWorldQuaternion(q3);
  bone.quaternion.copy(q3.invert().multiply(q).multiply(q2));
  bone.updateMatrixWorld(true);
}
// rotate bone so its child's direction (from the bone) goes from `from` to `to` (world vectors)
const aim = (bone, from, to) => turnWorld(bone, q1.setFromUnitVectors(from.normalize(), to.normalize()));

export function actor(name, h, { tint = SKIN } = {}) {
  const m = createModel(name, { height: h, tint }), g = m.group, bones = {};
  for (const n of ['Head', 'Neck', 'Torso', 'Abdomen', 'Hips', 'UpperArmR', 'LowerArmR', 'FistR', 'UpperArmL', 'LowerArmL', 'FistL']) bones[n] = m.node(n);
  const ok = !!bones.Head && !!bones.FistR;
  const axis = (x, y, z) => v5.set(x, y, z).applyQuaternion(g.getWorldQuaternion(qa)).normalize();
  const refresh = () => g.updateWorldMatrix(true, true);
  const scale = () => g.getWorldScale(v4).y * h;           // the actor's height in world units
  // the head's rest turn in the actor's frame (landmarks on the head follow it from there)
  const headRest = new THREE.Quaternion();
  if (ok) { refresh(); bones.Head.getWorldQuaternion(headRest).premultiply(g.getWorldQuaternion(qa).invert()); }
  // the way each elbow folds, in its upper arm's own frame: at rest (arms down, palms in) the forearm folds forward
  const fold = {};
  if (ok) for (const sd of ['R', 'L']) fold[sd] = axis(0, 0, 1).clone().applyQuaternion(bones[`UpperArm${sd}`].getWorldQuaternion(new THREE.Quaternion()).invert());
  // the head's turn since its rest pose, in world space (nods, shakes, bows, the actor's own turn excluded)
  const headTurn = (out) => { const rest = q3.copy(g.getWorldQuaternion(qa)).multiply(headRest); return bones.Head.getWorldQuaternion(out).multiply(rest.invert()); };

  const a = {
    ...m, h, ok,
    // the clip pose; always first
    pose(clip, t, loop) { m.pose(clip, t, loop); if (ok) refresh(); },
    // two clips mixed (0: clip a, 1: clip b): ease from one clip into the next over ~0.3 s instead of switching in a frame
    poseBlend(a, ta, b, tb, k, loop) { m.poseBlend(a, ta, b, tb, k, loop); if (ok) refresh(); },
    // a landmark in world space (out: a Vector3); offsets in heights
    at(name, out = new THREE.Vector3(), dx = 0, dy = 0, dz = 0) {
      const o = HEAD[name] ?? BODY[name], s = scale(), gq = g.getWorldQuaternion(qa);
      v1.set((o[0] + dx) * s, (o[1] + dy) * s, (o[2] + dz) * s).applyQuaternion(gq);
      if (!ok || !HEAD[name]) return g.getWorldPosition(out).add(v1);
      // follows the head: its turn since the rest pose (nods and bows carry the landmark along)
      const rest = q3.copy(gq).multiply(headRest), rot = bones.Head.getWorldQuaternion(q2).multiply(rest.invert());
      return bones.Head.getWorldPosition(out).add(v1.applyQuaternion(rot));
    },
    // a point in the actor's own frame (heights; x to its left, z toward its front) -> world
    local(x, y, z, out = new THREE.Vector3()) { g.getWorldPosition(out); const s = scale(); return out.add(v1.set(x * s, y * s, z * s).applyQuaternion(g.getWorldQuaternion(qa))); },
    // two-bone IK: the fist of `side` ('R' / 'L') reaches world point `target` (amount k); the elbow bends out and down
    handTo(side, target, k = 1, { out = 0.6, down = 0.8 } = {}) {
      if (!ok || k <= 0) return;
      const up = bones[`UpperArm${side}`], lo = bones[`LowerArm${side}`], fist = bones[`Fist${side}`];
      const s0 = up.quaternion.clone(), l0 = lo.quaternion.clone();
      const S = up.getWorldPosition(new THREE.Vector3()), E = lo.getWorldPosition(new THREE.Vector3()), W = fist.getWorldPosition(new THREE.Vector3());
      const la = S.distanceTo(E), lb = E.distanceTo(W), T = target.clone(), d = T.clone().sub(S);
      if (!(la > 0 && lb > 0)) return;
      const who = `${name}'s ${side === 'R' ? 'right' : 'left'} hand`;
      if (![target.x, target.y, target.z, k].every(Number.isFinite)) { note(`${who} nan`, `${who} is sent to a place that is not a number (NaN), so it was left alone: look for a .lerp(point) with no amount, an undefined name or a missing array entry in that target`); return; }
      if (d.length() > 6 * (la + lb)) note(`${who} far`, `${who} is sent ${Math.round(d.length() / (la + lb))} arm lengths away: the target is a point in the scene group, and hands need world points. Make it with W from places(stage, group) (helpers.js), or wrap it: toWorld(point)`);
      const maxBend = 155 * Math.PI / 180; // match the existing body check
      const near = Math.sqrt(la * la + lb * lb + 2 * la * lb * Math.cos(maxBend));
      const dist = THREE.MathUtils.clamp(d.length(), near, (la + lb) * 0.999);
      if (d.lengthSq() < 1e-16) d.copy(axis(0, 0, 1));
      d.setLength(dist);
      // elbow: law of cosines, bent toward the pole (out to the side and down)
      const pole = axis(SIDE[side] * out, -down, -0.15).clone(), n = d.clone().normalize();
      pole.addScaledVector(n, -pole.dot(n));
      if (pole.lengthSq() < 1e-10) {
        pole.copy(axis(0, 0, 1));
        if (Math.abs(pole.dot(n)) > 0.9) pole.copy(axis(0, 1, 0));
        pole.addScaledVector(n, -pole.dot(n));
      }
      pole.normalize();
      const cosA = (la * la + dist * dist - lb * lb) / (2 * la * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      const Ew = S.clone().add(n.clone().multiplyScalar(la * cosA)).add(pole.multiplyScalar(la * sinA));
      aim(up, v2.copy(E).sub(S), v3.copy(Ew).sub(S));
      // a real elbow is a hinge: roll the upper arm about itself so its forearm folds the way an elbow can (never sideways
      // or backward), toward where the hand must go
      const ua = Ew.clone().sub(S).normalize(), want = S.clone().add(d).sub(Ew);
      want.addScaledVector(ua, -want.dot(ua));
      if (want.lengthSq() > 1e-10) {
        const cur = fold[side].clone().applyQuaternion(up.getWorldQuaternion(q2)); cur.addScaledVector(ua, -cur.dot(ua));
        if (cur.lengthSq() > 1e-10) turnWorld(up, q1.setFromAxisAngle(ua, Math.atan2(ua.dot(new THREE.Vector3().crossVectors(cur, want)), cur.dot(want))));
      }
      lo.getWorldPosition(E); fist.getWorldPosition(W);
      aim(lo, v2.copy(W).sub(E), v3.copy(S).add(d).sub(E));
      if (k < 1) { up.quaternion.slerpQuaternions(s0, up.quaternion.clone(), k); lo.quaternion.slerpQuaternions(l0, lo.quaternion.clone(), k); }
      refresh();
    },
    // turn a bone about the actor's own axis (x: its left, so +x tips the head / back forward; y: up; z: front), radians
    turn(bone, ax, ay, az) {
      const b = bones[bone] ?? m.node(bone); if (!b) return;
      if (ax) turnWorld(b, q1.setFromAxisAngle(axis(1, 0, 0), ax));
      if (ay) turnWorld(b, q1.setFromAxisAngle(axis(0, 1, 0), ay));
      if (az) turnWorld(b, q1.setFromAxisAngle(axis(0, 0, 1), az));
      refresh();
    },
    fist(side, out = new THREE.Vector3()) { return ok ? bones[`Fist${side}`].getWorldPosition(out) : g.getWorldPosition(out); },
    // the middle of the fist and the way its palm faces (world)
    fistMid(side, out = new THREE.Vector3()) {
      if (!ok) return g.getWorldPosition(out);
      const f = bones[`Fist${side}`];
      return f.getWorldPosition(out).add(v1.set(...FIST_MID).multiplyScalar(scale()).applyQuaternion(f.getWorldQuaternion(q2)));
    },
    palm(side, out = new THREE.Vector3()) { return ok ? out.set(PALM[side], 0, 0).applyQuaternion(bones[`Fist${side}`].getWorldQuaternion(q2)) : out.set(0, 0, 1); },
    // the palm against a thing: the hand reaches so its palm faces `toward` (world unit vector, from the hand to the thing)
    // and touches a thing of radius r (world units) whose middle is `centre`; the forearm and wrist twist to turn the palm
    grip(side, centre, toward, r, k = 1, opts) {
      if (!ok || k <= 0) return;
      const fist = bones[`Fist${side}`], want = centre.clone().addScaledVector(toward, -(r + FIST_HALF * scale()));
      const chain = [bones[`UpperArm${side}`], bones[`LowerArm${side}`], fist];
      const base = chain.map((bone) => bone.quaternion.clone());
      for (let i = 0; i < 2; i++) {                        // the wrist sits a little off the fist's middle: aim twice
        const off = a.fistMid(side, new THREE.Vector3()).sub(fist.getWorldPosition(v3));
        if (i) {
          chain.forEach((bone, j) => bone.quaternion.copy(base[j]));
          refresh();
        }
        a.handTo(side, want.clone().sub(off), k, opts);
        a.twist(side, toward, k);
      }
    },
    // turn the forearm (half) and wrist (half) about the forearm so the palm faces `toward` as far as it can
    twist(side, toward, k = 1) {
      const lo = bones[`LowerArm${side}`], fist = bones[`Fist${side}`];
      const f = fist.getWorldPosition(new THREE.Vector3()).sub(lo.getWorldPosition(v3)).normalize();
      const p = a.palm(side, new THREE.Vector3()), d = toward.clone();
      p.addScaledVector(f, -p.dot(f)); d.addScaledVector(f, -d.dot(f));
      if (p.lengthSq() < 1e-8 || d.lengthSq() < 1e-8) return;
      // (a forearm and wrist turn about 100° each way from the rest, palm-in, at most)
      const ang = THREE.MathUtils.clamp(Math.atan2(f.dot(v2.crossVectors(p, d)), p.dot(d)), -1.75, 1.75) * k;
      turnWorld(lo, q1.setFromAxisAngle(f, ang / 2)); turnWorld(fist, q1.setFromAxisAngle(f, ang / 2));
      refresh();
    },
    // a prop resting against the palm: its middle r (world units) out from the palm's surface. Returns the palm direction.
    hold(prop, side, space, r, out = new THREE.Vector3()) {
      const n = a.palm(side, out), p = a.fistMid(side, new THREE.Vector3()).addScaledVector(n, FIST_HALF * scale() + r);
      prop.position.copy(space.worldToLocal(p));
      return n;
    },
    // ---- worn on the head (hats, caps, helmets): sized and placed from the head's real shape, not by eye ----
    // the head's shape: the skin weighted to the Head bone (hair included), in heights, relative to the Head bone, in the
    // actor's frame with the head at rest; measured once per model. top: its highest point; mid: the middle of its crown
    shape() {
      if (SHAPES.has(name)) return SHAPES.get(name);
      g.updateMatrixWorld(true);                       // (a skinned mesh's bind matrices update only here)
      const pts = [], face = [], skin = [], s = scale(), gq = g.getWorldQuaternion(qa).clone(), hp = bones.Head.getWorldPosition(new THREE.Vector3());
      const back = headTurn(new THREE.Quaternion()).invert(), toActor = gq.clone().invert();
      g.traverse((o) => {
        if (!o.isSkinnedMesh) return;
        const hi = o.skeleton.bones.indexOf(bones.Head), si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
        if (o.material?.name === 'Face') for (let i = 0; i < si.count; i++) face.push(o.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(o.matrixWorld).sub(hp).applyQuaternion(back).applyQuaternion(toActor).divideScalar(s));
        for (let i = 0; i < si.count; i++) {
          let best = 0; for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c;
          if (si.getComponent(i, best) !== hi) continue;
          const p = o.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(o.matrixWorld).sub(hp).applyQuaternion(back).applyQuaternion(toActor).divideScalar(s);
          pts.push(p); if (o.material?.name === 'Skin') skin.push(p);
        }
      });
      const top = Math.max(...pts.map((p) => p.y)), crown = pts.filter((p) => p.y > top - 0.08);
      const pc = (arr, f) => { const v = arr.slice().sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(f * v.length))]; };
      const mid = { x: (pc(crown.map((p) => p.x), 0.05) + pc(crown.map((p) => p.x), 0.95)) / 2, z: (pc(crown.map((p) => p.z), 0.05) + pc(crown.map((p) => p.z), 0.95)) / 2 };
      // the head's radius at a height: most of the skin there lies within it (a stray hair tip doesn't count)
      const radius = (y) => { const sl = pts.filter((p) => Math.abs(p.y - y) < 0.012); return sl.length < 6 ? 0 : pc(sl.map((p) => Math.hypot(p.x - mid.x, p.z - mid.z)), 0.9); };
      // the eyes: the lower part of the Face mesh (the brows are above it); their middle on the face's surface, and how far apart
      const lo = Math.min(...face.map((p) => p.y)), hi = Math.max(...face.map((p) => p.y)), ey = face.filter((p) => p.y < lo + 0.55 * (hi - lo));
      const eb = new THREE.Box3().setFromPoints(ey), ec = eb.getCenter(new THREE.Vector3());
      const row = skin.filter((p) => Math.abs(p.y - ec.y) < 0.02 && p.z > eb.max.z - 0.1).map((p) => Math.abs(p.x - ec.x));
      const eyes = face.length ? { x: ec.x, y: ec.y, z: eb.max.z, apart: eb.max.x - eb.min.x, half: row.length ? pc(row, 0.95) : 0 } : null;
      const r = { pts, top, mid, radius, eyes };
      SHAPES.set(name, r); return r;
    },
    // the head's radius (heights) `depth` below its top
    headR(depth) { const h = a.shape(); return h.radius(h.top - depth); },
    // a worn thing whose rim has inner radius r (heights) slides down the head until the head is as wide as its rim; its
    // pivot (the middle of its rim) goes there, turned with the head, `sink` lower. space: the thing's parent
    wear(prop, space, r, { sink = 0 } = {}) {
      const h = a.shape(); let y = h.top;
      while (y > h.top - 0.3 && h.radius(y) < r) y -= 0.004;
      const s = scale(), gq = g.getWorldQuaternion(qa), rot = headTurn(q2);
      const p = bones.Head.getWorldPosition(new THREE.Vector3()).add(v1.set(h.mid.x * s, (y - sink) * s, h.mid.z * s).applyQuaternion(gq).applyQuaternion(rot));
      prop.position.copy(space.worldToLocal(p));
      prop.quaternion.copy(space.getWorldQuaternion(q1).invert().multiply(rot.multiply(gq)));
    },
    // worn on the face (glasses, a mask): its pivot goes to the middle of the eyes, `out` heights in front of the face's
    // surface, turned with the head. a.shape().eyes: apart (outer edge of one eye to the other's) and half (half the face's
    // width at the eyes, in front of the ears; skin only: hair can puff out wider), in heights
    onEyes(prop, space, { out = 0 } = {}) {
      const e = a.shape().eyes, s = scale(), gq = g.getWorldQuaternion(qa), rot = headTurn(q2);
      const p = bones.Head.getWorldPosition(new THREE.Vector3()).add(v1.set(e.x * s, e.y * s, (e.z + out) * s).applyQuaternion(gq).applyQuaternion(rot));
      prop.position.copy(space.worldToLocal(p));
      prop.quaternion.copy(space.getWorldQuaternion(q1).invert().multiply(rot.multiply(gq)));
    },
    // a phone at the ear: the phone lies flat against the side of the head (hair included), its screen (+z) to the ear and
    // its lower end toward the mouth, and the palm holds it from outside. Sets the phone's place and turn itself (k: 0 = the
    // clip's arm and the phone where the scene put it). prop: any upright phone or handset, screen or earpiece toward +z.
    // Use the red `handset` (scale 1.7) with the person facing the learner (turn within 20 degrees): its side view is what
    // says "on the phone". A smartphone there vanishes behind the hand.
    phoneAtEar(side, prop, space, k = 1) {
      if (!ok || k <= 0) return;
      const h = a.shape(), e = h.eyes ?? { x: 0, y: 0.14 }, y = e.y - 0.045, z = 0.05, sd = SIDE[side];
      const near = h.pts.filter((p) => p.x * sd > 0 && Math.abs(p.y - y) < 0.07 && Math.abs(p.z - z) < 0.07).map((p) => p.x * sd).sort((p, q) => p - q);
      const half = near.length ? near[Math.floor(0.92 * (near.length - 1))] : 0.17, s = scale();
      if (!MIDS.has(prop)) {                          // the prop's own middle and half depth, measured once, unturned
        const keep = [prop.position.clone(), prop.quaternion.clone(), prop.parent]; prop.removeFromParent();
        prop.position.set(0, 0, 0); prop.quaternion.identity(); prop.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(prop); MIDS.set(prop, { mid: b.getCenter(new THREE.Vector3()), deep: (b.max.z - b.min.z) / 2 });
        prop.position.copy(keep[0]); prop.quaternion.copy(keep[1]); keep[2]?.add(prop);
      }
      a.turn('Head', 0, 0, -sd * 0.1 * k);            // the head leans into it a little
      const { mid, deep } = MIDS.get(prop), wk = space.getWorldScale(new THREE.Vector3()).y, r = deep * wk;
      const gq = g.getWorldQuaternion(new THREE.Quaternion()), rot = headTurn(new THREE.Quaternion()).multiply(gq);
      const out = new THREE.Vector3(sd, 0, 0).applyQuaternion(rot);
      const at = bones.Head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(sd * half * s, y * s, z * s).applyQuaternion(rot)).addScaledVector(out, r);
      const q = rot.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, -sd * Math.PI / 2, 0, 'XYZ')));
      a.grip(side, at, out.clone().negate(), r, k);
      const pq = space.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q), pp = space.worldToLocal(at.clone()).sub(mid.clone().applyQuaternion(pq));
      prop.position.lerp(pp, k); prop.quaternion.slerp(pq, k); prop.updateMatrixWorld(true);
    },
    // (older) a prop at the wrist bone plus an offset in heights in the actor's frame; prefer grip + hold
    carry(prop, side, space, grip = [0, 0, 0]) {
      const k = scale(), p = a.fist(side, new THREE.Vector3()).add(v1.set(grip[0], grip[1], grip[2]).multiplyScalar(k).applyQuaternion(g.getWorldQuaternion(qa)));
      prop.position.copy(space.worldToLocal(p));
    },
  };
  // ---- gestures (amount k: 0 = the clip's pose, 1 = full) ----
  Object.assign(a, {
    // eat / drink: the hand comes up to the mouth; the head dips to meet it a little
    toMouth(side, k) { a.turn('Head', 0.12 * k); a.handTo(side, a.at('mouth', new THREE.Vector3(), SIDE[side] * 0.02, -0.02, 0.06), k); },
    // drink from a cup: the head tips back as the cup tips
    sip(side, k) { a.turn('Head', -0.3 * k); a.handTo(side, a.at('mouth', new THREE.Vector3(), SIDE[side] * 0.02, -0.03, 0.07), Math.min(1, k * 1.6)); },
    // a phone or cupped hand at the ear
    toEar(side, k) { a.turn('Head', 0, 0, -SIDE[side] * 0.15 * k); a.handTo(side, a.at(`ear${side}`, new THREE.Vector3(), SIDE[side] * 0.03, 0, 0.03), k); },
    cupEar(side, k) { a.turn('Head', 0, SIDE[side] * 0.25 * k, -SIDE[side] * 0.12 * k); a.handTo(side, a.at(`ear${side}`, new THREE.Vector3(), SIDE[side] * 0.06, 0, -0.01), k); },
    // a hand flat over the eyes, looking into the distance (the head turns toward `look`, radians)
    shadeEyes(side, k, look = 0) { a.turn('Head', -0.1 * k, look * k); a.handTo(side, a.at('eyes', new THREE.Vector3(), 0, 0.06, 0.04), k); },
    // wave: the hand up beside the head, swinging (phase: seconds)
    wave(side, k, phase = 0) { a.handTo(side, a.local(SIDE[side] * (0.32 + 0.07 * Math.sin(phase * 9)), 0.98, 0.12), k, { out: 0.9, down: 0.4 }); },
    // point the arm straight at a world point
    point(side, target, k) {
      const S = bones[`UpperArm${side}`].getWorldPosition(new THREE.Vector3()), d = target.clone().sub(S).setLength(0.42 * scale());
      a.handTo(side, S.add(d), k, { out: 0.3, down: 1 });
    },
    // both hands in front of the chest, apart (holding a book open, a bowl, a box)
    holdOut(k, { apart = 0.2, y = 0.44, z = 0.3 } = {}) {
      a.handTo('R', a.local(-apart / 2, y, z), k); a.handTo('L', a.local(apart / 2, y, z), k);
    },
    // bow (お辞儀): the back and head tip forward; hands stay at the sides
    // alive: what a living person does all the time, on top of any clip: breathes (the chest rises and falls), shifts
    // weight (the hips sway), glances about, and LOOKS at what matters: look = a world point (the cup she sets down, the
    // friend he calls) turns the head (and a little of the chest) toward it, up to 70° aside and 35° up or down, amount
    // lookK (0..1: ease it in and out with the beat). loop: the scene's loop (every sway repeats a whole number of times
    // in it, so the loop closes); seed: a different rhythm per person. Call it right after pose(), before bows, reaches
    // and grips (they start from where it leaves the body), and before onEyes / wear.
    alive(t, { loop = 8, look = null, lookK = 1, seed = 0, k = 1, glanceK = null } = {}) {
      if (!ok || k <= 0 || !(loop > 0 && Number.isFinite(loop))) return;
      k = THREE.MathUtils.clamp(k, 0, 1);
      lookK = THREE.MathUtils.clamp(lookK, 0, 1);
      const w = (period, ph = 0) => Math.sin(2 * Math.PI * (t / (loop / Math.max(1, Math.round(loop / period))) + ph + seed * 0.37));
      a.turn('Torso', 0.035 * k * w(3.2));                                   // a breath
      a.turn('Hips', 0, 0.04 * k * w(loop, 0.25), 0.035 * k * w(loop / 2, 0.1));   // weight from foot to foot
      const free = glanceK == null ? (look ? 1 - lookK : 1) : THREE.MathUtils.clamp(glanceK, 0, 1);
      a.turn('Head', 0.05 * k * w(5.3, 0.6) * free, 0.14 * k * w(loop / 1.5, 0.3) * free);   // glances
      if (look && lookK > 0) a.lookAt(look, k * lookK);
    },
    // May also be called after a bow and before IK, with the final head position.
    lookAt(look, amount = 1) {
      if (!ok || !look || amount <= 0) return;
      const hp = bones.Head.getWorldPosition(new THREE.Vector3()), d = look.clone().sub(hp).applyQuaternion(g.getWorldQuaternion(qa).invert());
      if (d.lengthSq() < 1e-14) return;
      const yaw = THREE.MathUtils.clamp(Math.atan2(d.x, d.z), -1.22, 1.22), pitch = THREE.MathUtils.clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.6, 0.6);
      const direction = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch),
        -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(g.getWorldQuaternion(qa));
      const face = new THREE.Vector3(0, 0, 1).applyQuaternion(headRest.clone().invert())
        .applyQuaternion(bones.Head.getWorldQuaternion(q2)).normalize();
      const delta = new THREE.Quaternion().setFromUnitVectors(face, direction);
      const weight = THREE.MathUtils.clamp(amount, 0, 1);
      const turn = (part, share) => turnWorld(part, new THREE.Quaternion().slerp(delta, weight * share));
      if (bones.Torso) turn(bones.Torso, 0.25);
      turn(bones.Head, bones.Torso ? 0.75 : 1);
      refresh();
    },
    bow(k) { a.turn('Abdomen', 0.55 * k); a.turn('Torso', 0.4 * k); a.turn('Head', 0.2 * k); },
    nod(k, t = 0) { a.turn('Head', 0.28 * k * Math.max(0, Math.sin(t * 7))); },
    shake(k, t = 0) { a.turn('Head', 0, 0.45 * k * Math.sin(t * 9)); },
    // a writing hand: the fist scribbles over a point on a table or page
    write(side, target, k, t = 0) { a.turn('Head', 0.3 * k); a.handTo(side, target.clone().add(a.local(0.03 * Math.sin(t * 11), 0.01 * Math.abs(Math.sin(t * 5.5)), 0.02 * Math.sin(t * 3)).sub(a.local(0, 0, 0))), k); },
  });
  return a;
}
