// 忘れ物 lost property (w1519230): a station's lost-property office, shelves full of tagged oddities. The clerk wheels in a
// stuffed crocodile; a man rushes in, claims his briefcase, lays his hat on the counter to bow and hurries off without it.
// The clerk looks at the hat, after him, sighs, ties a tag on it and holds it up (held 2.5 s). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still } from './toy-people-kit.js';
import { fader, shadow, glow } from './scene-kit.js';
import { office, things, bowl, umbrellas, counter, trolley, briefcase, hat, floorY, SHELVES, SZ } from './q-lost-property-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(office(u), 0, 0, 0); put(things(u), 0, 0, 0);
  const fishbowl = put(bowl(u), 1.27, 0.6, SZ);
  put(umbrellas(u), 1.34, floorY(-0.06), -0.06);
  const desk = 1.02, DZ = 0.11, TOP = floorY(DZ) + 0.278;
  put(counter(u), desk, floorY(DZ), DZ);
  const cart = put(trolley(u), 0.45, floorY(0.03), 0.03);
  const clerk = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: true, glasses: true, outfit: 'uniform', top: 0x2c4468, bottom: 0x24304a, cap: 0x1d2a48 });
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x9a7b58, bottom: 0x6a543c, tie: 0xb8332e });
  group.add(clerk.group, man.group);
  const guards = [-1, 1].map(() => { const g = still(u, [[new THREE.CylinderGeometry(0.031, 0.027, 0.085, 16), 0x141418]], 'sleeve-guard'); group.add(g); return g; });
  const bag = briefcase(u), his = hat(u); group.add(bag, his); bag.scale.setScalar(1.15); his.scale.setScalar(1.12);
  const lampGlow = put(glow(u, { color: 0xffd9a0, w: 0.9, h: 0.6 }), 0.7, 0.8, -0.39); lampGlow.rotation.x = Math.PI / 2;
  const shC = shadow(u, { w: 0.28, d: 0.16 }), shM = shadow(u, { w: 0.28, d: 0.16 }); group.add(shC, shM);
  const fadeMan = fader(man.group), fadeCart = fader(cart), fadeHat = fader(his), fadeBag = fader(bag);
  const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), d = new THREE.Vector3();
  const local = (who, p) => p.sub(who.group.position).applyAxisAngle(Y, -who.group.rotation.y);
  const reach = (who, side, p, k) => who.arm(side, local(who, tmp.copy(L(...p))), k);
  const mix = (a, b, k) => a.map((n, i) => lerp(n, b[i], k));
  const path = (v, keys) => {
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    return mix(a, b, EASE.smooth(between(v, t0, t1)));
  };
  const planOf = (who, side) => { const p = who.handPos(side).applyAxisAngle(Y, who.group.rotation.y).add(who.group.position).sub(L(0, 0, 0)).divideScalar(u); return [p.x, p.y, p.z]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { push: [0.3, 1.3], off: [2.9, 0.45], case: [3.05, 0.75, 'linear'], tag: [6.35, 0.3], lift: [6.8, 0.6] });

    // the trolley: appears, is wheeled to the left, fades away at the end of the loop
    const cx = lerp(0.62, 0.4, T.push);
    cart.position.copy(L(cx, floorY(0.03), 0.03));
    fadeCart(Math.min(between(v, 0, 0.35), 1 - between(v, 9.5, 9.92)));

    // the clerk: pushes, goes behind the counter, serves, notices, ties, holds
    const [kx, kz] = path(v, [[0, [0.89, 0.02]], [0.3, [0.89, 0.02]], [1.6, [0.69, 0.02]], [2.4, [0.93, -0.06]], [9.3, [0.93, -0.06]], [10, [0.89, 0.02]]]);
    clerk.reset(); clerk.idle(t, LOOP);
    clerk.group.position.copy(L(kx, floorY(kz), kz));
    const pushing = inOut(v, 0.05, 0.25, 1.65, 0.3), toMan = inOut(v, 2.3, 0.4, 4.8, 0.5);
    clerk.group.rotation.y = -0.75 * pushing + 0.75 * toMan;
    clerk.legs((0.89 - kx) / 0.3 + (0.02 - kz) * 4, Math.min(1, inOut(v, 0.3, 0.15, 1.45, 0.15) + inOut(v, 1.65, 0.15, 2.25, 0.15) + inOut(v, 9.35, 0.15, 9.8, 0.15)));
    const sigh = inOut(v, 5.3, 0.35, 5.7, 0.4);
    clerk.lean(0.12 * pushing + 0.18 * sigh + 0.15 * inOut(v, 5.9, 0.3, 6.6, 0.3), 0);
    clerk.hop(0.012 * inOut(v, 5.0, 0.3, 5.3, 0.3));
    clerk.face(v > 4.5 && v < 6.8 ? 'thinking' : 'neutral', 1); clerk.blink(bump(v, 1.8, 0.18) + bump(v, 5.45, 0.4) + bump(v, 8.3, 0.2));
    const atHat = inOut(v, 4.55, 0.25, 4.95, 0.2) + inOut(v, 5.75, 0.3, 6.9, 0.3), after = inOut(v, 5.0, 0.25, 5.5, 0.3);
    clerk.look(0.55 * atHat * 0.6 + 0.7 * after, -0.45 * atHat - 0.3 * sigh + 0.05);
    if (pushing > 0) { reach(clerk, 'R', [cx + 0.19, floorY(0.03) + 0.27, 0.0], pushing); reach(clerk, 'L', [cx + 0.19, floorY(0.03) + 0.27, 0.07], pushing); }

    // the man: in from the right, points, takes the case, lays down his hat, bows, gone
    const mx = path(v, [[0, [1.6]], [1.9, [1.6]], [2.75, [1.31]], [4.45, [1.31]], [5.25, [1.62]], [10, [1.6]]])[0], mz = 0.08;
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(mx, floorY(mz), mz));
    const leaving = between(v, 4.35, 4.55) * (1 - between(v, 6, 6.2));
    man.group.rotation.y = lerp(-1.0, 1.35, leaving);
    man.legs((1.6 - mx) / 0.22, Math.min(1, inOut(v, 1.95, 0.15, 2.65, 0.15) + inOut(v, 4.45, 0.15, 5.2, 0.1)));
    const bow = inOut(v, 3.85, 0.25, 4.15, 0.25);
    man.lean(0.55 * bow + 0.2 * leaving, 0); man.look(0, -0.25 * bow);
    man.face('smile', 1); man.blink(bump(v, 3.5, 0.18));
    const here = between(v, 1.9, 2.2) * (1 - between(v, 4.95, 5.25)); fadeMan(here);
    const point = inOut(v, 2.45, 0.25, 2.85, 0.25);
    if (point > 0) reach(man, 'L', [1.06, 0.5, 0.14], point);

    // the briefcase: up from under the counter, over to him, out with him
    const under = [1.02, TOP - 0.09, 0.06], above = [1.05, TOP + 0.17, 0.09], give = [1.18, TOP + 0.13, 0.17];
    const taken = v >= 3.6;
    const give1 = inOut(v, 2.85, 0.25, 3.6, 0.3);
    let bp = path(v, [[2.9, under], [3.25, above], [3.6, give]]);
    if (give1 > 0) reach(clerk, 'L', [bp[0] - 0.035, bp[1], bp[2] - 0.02], give1);
    const takeK = inOut(v, 3.25, 0.3, 3.75, 0.4);
    if (takeK > 0) reach(man, 'L', give, takeK);
    if (taken) { const h = planOf(man, 'L'); bp = mix(give, [h[0], h[1], h[2] + 0.04], between(v, 3.6, 3.95)); }
    bag.position.copy(L(...bp));
    fadeBag(v < 2.85 || v > 5.25 ? 0 : here);

    // his hat: on his head, then on the counter, then in the clerk's hand
    group.updateWorldMatrix(true, false); man.group.updateMatrixWorld(true);
    man.head.localToWorld(tmp.set(0, man.dims.headY + man.dims.headR * 0.68, 0)); group.worldToLocal(tmp);
    const onHead = tmp.sub(L(0, 0, 0)).divideScalar(u).toArray();
    const rest = [1.09, TOP + 0.004, 0.13], held = [0.95, TOP + 0.13, 0.18];
    const off = T.off, doff = inOut(v, 2.8, 0.2, 3.25, 0.25);
    let hp = mix(onHead, rest, off); hp[1] += Math.sin(Math.PI * off) * 0.1; hp[2] += Math.sin(Math.PI * off) * 0.12;
    if (doff > 0) reach(man, 'R', [hp[0] - 0.02, hp[1], hp[2] + 0.02], doff);
    const tie = inOut(v, 6.0, 0.3, 6.7, 0.2), hold = inOut(v, 6.6, 0.25, 9.3, 0.4);
    if (T.lift > 0 && v < 9.6) hp = mix(rest, held, T.lift);
    const grab = Math.max(tie, hold), swap = EASE.smooth(between(v, 6.6, 6.95));
    if (grab > 0) {
      reach(clerk, 'R', mix([rest[0] - 0.12, rest[1] + 0.03, 0.14], [hp[0] - 0.09, hp[1] + 0.01, hp[2]], swap), grab);
      reach(clerk, 'L', mix([rest[0] - 0.05, rest[1] + 0.02, 0.15], [hp[0] + 0.08, hp[1] + 0.01, hp[2] - 0.02], swap), grab);
    }
    if (v >= 9.6) hp = onHead;
    his.position.copy(L(...hp));
    his.rotation.set(0.35 * T.lift * (v < 9.6 ? 1 : 0), 0, -0.1 * (1 - off));
    his.userData.tag.visible = v >= 6.35 && v < 9.6; his.userData.tag.rotation.z = (1 - T.tag) * 1.2;
    fadeHat(v < 2.0 ? between(v, 1.9, 2.2) * 0 : v > 9.3 ? 1 - between(v, 9.3, 9.55) : 1);
    if (v < 2.8) fadeHat(here);

    guards.forEach((g, i) => {                                      // the clerk's black sleeve protectors
      const side = i ? 'L' : 'R', s = i ? 1 : -1;
      const hand = clerk.handPos(side).applyAxisAngle(Y, clerk.group.rotation.y).add(clerk.group.position);
      const sh = d.set(s * 0.17, 0.43, -0.05).multiplyScalar(u).applyAxisAngle(Y, clerk.group.rotation.y).add(clerk.group.position);
      g.position.copy(hand).lerp(sh, 0.3); g.quaternion.setFromUnitVectors(Y, sh.sub(hand).normalize());
    });

    const a = (t / LOOP) * Math.PI * 2 * 2;
    const fish = fishbowl.userData.fish;
    fish.position.set(Math.cos(a) * 0.038 * u, (0.058 + 0.01 * Math.sin(a * 2)) * u, Math.sin(a) * 0.038 * u);
    fish.rotation.y = -a - Math.PI / 2;
    shC.position.copy(L(kx, floorY(kz) + 0.004, kz)); shC.set(0.5, 0);
    shM.position.copy(L(mx, floorY(mz) + 0.004, mz)); shM.set(0.5 * here, 0);
  } };
}
export const SCENES = { 'q-lost-property': make };
