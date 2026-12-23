// 頼む "to request; to beg" (w1548370): a neighbour's front door in early morning. A man off on a trip asks the woman
// in the door to mind his enormous dog. Loop 10 s: hat off and a deep bow (0.3-2.0), an open hand to the dog
// (2.0-3.0), then palms pressed together, bowing again and again with one eye open while the dog lifts a paw as if it
// begged too and she looks down at them (3.0-6.3, the key picture); she looks the dog up and down, breathes out,
// laughs, nods and takes the lead (6.3-7.9), the dog leans on her, he bows in relief, puts his hat on, takes up his
// suitcase (7.9-9.4), soft fade back to the start.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, SKINS } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { shadow, fader } from './scene-kit.js';
import { house, porch, bigDog, strawHat, suitcase, cup, turban, gown, palms, shutEye } from './q-please-mind-dog-parts.js';

const LOOP = 10, A = AGES.adult, T0 = A.neck - A.hip;
const gy = (z) => (0.2 - z) * 0.2, V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), actors = new THREE.Group(); actors.name = 'actors';
  const home = house(u, L); group.add(home.g, porch(u, L, gy), actors);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0xe9dcbc, bottom: 0xd6c49e, shoes: 0x7a4626, tie: 0x2f6a9a, mustache: true });
  const lady = toy(u, { age: 'adult', hair: 'short', hairColor: 'auburn', outfit: 'sweater', top: 0xb8406c, bottom: 0xb8406c, shoes: 0xf2b8c0 });
  actors.add(man.group, lady.group); lady.group.scale.set(1.22, 1, 1.18);
  const g = gown(u, 0xb8406c, 0xf3d9de, T0); lady.group.add(g.skirt); lady.head.parent.add(g.torso);
  lady.head.add(turban(u, A.R, A.hc));
  const dog = bigDog(u); actors.add(dog.g);
  const hat = strawHat(u); hat.scale.setScalar(0.86); const bag = suitcase(u), mug = cup(u), hands = palms(u, SKINS.light), lid = shutEye(u, A.R, A.hc, 1, SKINS.light);
  actors.add(hat, bag, mug, hands); man.head.add(lid);
  const N = 70, lead = many([[G.sphere(0.0085 * u), 0xc8342c]], N, 0.45), loop = many([[G.torus(0.026 * u, 0.0085 * u, Math.PI * 2, 0, 0, 0), 0xc8342c]], 1, 0.45);
  actors.add(lead, loop);
  const shades = [[man.group, 0.24], [dog.g, 0.42], [lady.group, 0.3], [bag, 0.2]].map(([o, w]) => { const s = shadow(u, { w, d: 0.15 }); actors.add(s); s.rotation.x += Math.atan(0.2); return [s, o]; });
  const fade = fader(actors);

  // a point of t's own frame (lengths x u) -> the scene group, and back again as a length-u point for arm()
  const out = (t, p) => { t.group.updateMatrix(); return V(p.x, p.y, p.z).multiplyScalar(u).applyMatrix4(t.group.matrix); };
  const inn = (t, p) => { t.group.updateMatrix(); return p.clone().applyMatrix4(t.group.matrix.clone().invert()); };
  const torsoAt = (t, x, y, z) => { const o = t.head.parent; o.updateMatrix(); return V(x * u, y * u, z * u).applyMatrix4(o.matrix).applyMatrix4((t.group.updateMatrix(), t.group.matrix)); };
  const torsoQ = (t) => t.group.quaternion.clone().multiply(t.head.parent.quaternion);
  const hand = (t, s) => t.handPos(s).applyMatrix4((t.group.updateMatrix(), t.group.matrix));
  const P = (x, y, z) => L(x, y + gy(z), z);

  return { group, step(time) {
    const Ac = acts(ctx, time, LOOP), raw = Ac.u < 0 ? 0 : Ac.v, v = raw >= 9.75 ? 0 : raw;
    fade(raw < 9.4 ? 1 : raw < 9.75 ? 1 - between(raw, 9.4, 9.75) : between(raw, 9.75, 10));
    const T = timeline(v, {
      doff: [0.25, 0.45], down: [0.7, 0.45], show: [2.05, 0.35], showEnd: [2.85, 0.3], beg: [2.95, 0.45], begEnd: [6.95, 0.45],
      give: [7.05, 0.45], take: [7.5, 0.3], giveEnd: [7.85, 0.4], don: [8.1, 0.4], donEnd: [8.5, 0.3], grab: [8.45, 0.4], lift: [8.9, 0.3],
      out: [6.9, 0.7], lean: [7.75, 0.6],
    });
    const beg = T.beg - T.begEnd, show = T.show - T.showEnd, give = T.give - T.giveEnd;
    // ---- the man
    const bows = bump(v, 3.6, 0.65) + bump(v, 4.45, 0.65) + bump(v, 5.45, 0.8);
    const lean = 0.85 * inOut(v, 0.85, 0.45, 1.6, 0.45) + 0.26 * beg + 0.34 * bows + 0.6 * inOut(v, 7.85, 0.35, 8.3, 0.3) + 0.28 * inOut(v, 8.45, 0.35, 8.9, 0.3) + 0.15 * give;
    const mx = 0.37 + 0.08 * give, mz = 0.09;
    man.reset(); man.idle(time, LOOP);
    man.group.position.copy(P(mx, 0, mz)); man.group.rotation.y = 0.95;
    man.lean(lean, 0); man.hop(-0.03 * Math.min(1, lean));
    man.legs(T.give * 1.2 + T.giveEnd * 0.8, Math.sin(Math.PI * between(v, 7.05, 7.5)));
    man.look(-0.42 * beg - 0.25 * T.grab * (1 - T.lift), -0.15 * lean + 0.62 * beg * (1 - 0.3 * bows) - 0.25 * show, 0.08 * beg);
    man.face(beg > 0.5 ? 'worried' : 'smile', beg > 0.5 ? 0.38 * beg : 1);
    man.blink(bump(v, 1.95, 0.18) + bump(v, 8.0, 0.18));
    lid.visible = beg > 0.6;
    // hat: on the head, taken off in the right hand, tucked under the arm, put on again
    const headTop = () => { man.head.updateMatrix(); return V(0, A.hc + A.R * 0.86, -0.012).applyEuler(man.head.rotation); };
    const ht = headTop(), neck = man.head.position.y / u;
    const worn = torsoAt(man, ht.x, neck + ht.y, ht.z), wornQ = torsoQ(man).multiply(man.head.quaternion);
    const low = torsoAt(man, -0.2, T0 - 0.2, 0.08), lowQ = torsoQ(man).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.25, 0, 0.3)));
    const tuck = torsoAt(man, -0.128, T0 - 0.16, -0.035), tuckQ = torsoQ(man).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.85, 0, 0.45)));
    const tk = T.beg - T.don, off = T.down - T.don;
    hat.position.copy(worn).lerp(low, off).lerp(tuck, Math.max(0, tk)); hat.quaternion.copy(wornQ).slerp(lowQ, off).slerp(tuckQ, Math.max(0, tk));
    // hands
    const reachHat = T.doff * (1 - T.down) + T.don * (1 - T.donEnd);
    const atBrim = hat.position.clone().add(V(-0.13 * u, 0, 0.06 * u).applyQuaternion(man.group.quaternion));
    const joined = torsoAt(man, 0, T0 + 0.035, 0.22);
    const handle0 = P(0.2, 0.25, 0.1), handle1 = P(0.23, 0.33, 0.13);
    // right: hat, then pressed palm, then the suitcase
    const rHat = Math.max(reachHat, off * (1 - Math.max(0, tk)));
    if (rHat > 0.001) man.arm('R', inn(man, atBrim), Math.min(1, rHat + T.doff * (1 - T.beg)));
    const press = (s) => joined.clone().add(V(s * 0.024 * u, -0.012 * u, 0).applyQuaternion(man.group.quaternion));
    if (beg > 0.001) man.arm('R', inn(man, press(-1)), beg);
    if (T.grab > 0) man.arm('R', inn(man, handle0.clone().lerp(handle1, T.lift)), T.grab);
    // left: the lead, then the open hand to the dog, pressed palm, offering the lead
    const hold = torsoAt(man, 0.13, T0 - 0.2, 0.16);
    const toDog = torsoAt(man, 0.04, T0 - 0.02, 0.3).lerp(P(0.66, 0.5, 0.1), 0.5);
    const offer = P(0.76, 0.58, 0.08);
    const lt = hold.clone().lerp(toDog, show).lerp(press(1), beg).lerp(offer, give);
    man.arm('L', inn(man, lt), 1 - 0.8 * T.lean);
    hands.position.copy(joined).add(V(0, 0.012 * u, 0)); hands.quaternion.copy(man.group.quaternion); hands.rotateX(0.25);
    hands.scale.setScalar(1.35 * Math.max(0.001, between(beg, 0.6, 1))); hands.visible = beg > 0.6;
    bag.position.copy(handle0).lerp(hand(man, 'R'), T.lift); bag.rotation.y = 0.35;
    // ---- the neighbour
    const step = T.out, sigh = bump(v, 6.35, 0.55), laugh = inOut(v, 6.75, 0.2, 7.3, 0.25), nod = bump(v, 6.85, 0.32) + bump(v, 7.2, 0.32);
    const lx = 1.21 - 0.09 * step, lz = -0.08 + 0.02 * step, sway = T.lean * Math.sin((v - 7.9) * 5.2) * Math.exp(-Math.max(0, v - 8.1) * 1.2);
    lady.reset(); lady.idle(time, LOOP);
    lady.group.position.copy(P(lx, lerp(0.05, 0.01, step), lz)); lady.group.rotation.y = -0.62;
    lady.hop(0.012 * u * sigh + 0.008 * u * laugh * Math.abs(Math.sin(v * 14)));
    lady.lean(0.1 * inOut(v, 2.9, 0.5, 6.2, 0.4) - 0.05 * sigh, -0.13 * sway - 0.07 * T.lean);
    lady.legs(step * 1.3, Math.sin(Math.PI * between(v, 6.9, 7.6)) * 0.8);
    const scan = inOut(v, 4.9, 0.5, 6.2, 0.35), updown = scan * Math.sin(between(v, 5.1, 6.2) * Math.PI * 2);
    lady.look(-0.1 - 0.12 * scan, -0.22 - 0.08 * scan + 0.22 * updown - 0.4 * nod + 0.15 * sigh + 0.1 * laugh, 0.06 * inOut(v, 3.4, 0.5, 4.8, 0.4));
    lady.face(laugh > 0.3 ? 'happy' : v > 2 && v < 6.5 ? 'neutral' : 'smile', laugh > 0.3 ? laugh : 1);
    lady.blink(bump(v, 1.5, 0.18) + bump(v, 4.6, 0.18) + bump(v, 8.5, 0.18) + sigh);
    lady.arm('L', [0.14 * u, 0.44 * u, 0.14 * u], 1);
    const theirs = hand(man, 'L');
    const takeK = inOut(v, 7.05, 0.45, 9.6, 0.1), mine = offer.clone().add(V(0.035 * u, 0, 0)).lerp(P(lx - 0.19, 0.45, lz + 0.14), T.giveEnd);
    lady.arm('R', inn(lady, mine), takeK);
    mug.position.copy(hand(lady, 'L')).add(V(0, 0.028 * u, 0.045 * u));
    // ---- the dog
    const paw = inOut(v, 3.25, 0.45, 6.9, 0.5), tilt = inOut(v, 3.1, 0.5, 7.0, 0.5);
    dog.g.position.copy(P(0.89 + 0.04 * T.lean, 0, -0.14 + 0.19 * T.lean)); dog.g.rotation.set(0, 0.28, -0.17 * T.lean + 0.03 * sway);
    dog.paw.rotation.x = -(1.85 + 0.14 * Math.sin(v * 7) * inOut(v, 3.8, 0.3, 6.4, 0.3)) * paw; dog.paw.rotation.z = 0.08 * paw;
    dog.head.rotation.set(-0.12 * paw + 0.05 * Math.sin((2 * Math.PI * 4 * v) / LOOP), -0.42 + 0.75 * T.lean, 0.3 * tilt);
    // ---- the lead: from the collar to whoever holds it
    dog.g.updateMatrix();
    const from = V(0.05 * u, 0.335 * u, 0.12 * u).applyMatrix4(dog.g.matrix), end = theirs.clone().add(V(-0.01 * u, -0.075 * u * beg, 0.02 * u * beg)).lerp(hand(lady, 'R'), T.take);
    const mid = from.clone().add(end).multiplyScalar(0.5); mid.y -= 0.2 * u * (1 - 0.6 * T.take); mid.z += 0.07 * u;
    for (let i = 0; i < N; i++) { const k = i / (N - 1), a = 1 - k; lead.set(i, a * a * from.x + 2 * a * k * mid.x + k * k * end.x, a * a * from.y + 2 * a * k * mid.y + k * k * end.y, a * a * from.z + 2 * a * k * mid.z + k * k * end.z, 1, 0); }
    lead.commit(); loop.set(0, end.x, end.y - 0.012 * u, end.z + 0.02 * u, 1, 0); loop.commit();
    for (const [s, o] of shades) { s.position.set(o.position.x, L(0, gy(o === bag ? 0.1 : (o === dog.g ? -0.14 + 0.19 * T.lean : o === lady.group ? lz : mz)) + 0.012 + (o === lady.group ? 0.04 * (1 - step) : 0), 0).y, o.position.z); s.set(0.55); }
    home.shine.set(0.55 + 0.04 * Math.sin((2 * Math.PI * 5 * time) / LOOP));
  } };
}
export const SCENES = { 'q-please-mind-dog': make };
