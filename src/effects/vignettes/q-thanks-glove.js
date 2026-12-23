// どうも (w1009000): "thank you". A snowy shop street at blue hour. 0.6 a lady with parcels drops one red mitten; she
// walks on (-1.9). A young man picks it up (1.6-2.6), runs after her, slips and catches himself (2.6-3.6), taps her
// shoulder (3.8). She turns; he holds the mitten out on both palms (4.6); she looks at her bare hand, the hand flies to
// her heart (5.3), she takes it and bows (6.0); he waves it off; she bows deeper, the top parcel tips, he catches it
// (7.3); hold: her deep bow, the red mitten pressed to her chest, his small bow (7.8-9.6); soft fade. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { shops, windows, ground, glove, parcel, coat, scarf, snowflake } from './q-thanks-glove-parts.js';

const LOOP = 10, V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
const ease = (v, a, b) => { const k = between(v, a, b); return k * k * (3 - 2 * k); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(shops(u), 0, 0, -0.4); put(windows(u), 0, 0, -0.4);
  for (const x of [0.6, 1.2]) { const g = glow(u, { color: 0xffb050, w: 0.6, h: 0.5 }); put(g, x, 0.38, -0.3); g.set(0.35, 0); }
  const gr = put(ground(u), 0.8, 0, 0.0); gr.rotation.x = 0.17;

  const lady = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'dress', top: 0xc7955c, trim: 0xf3ead8, shoes: 0x3a2a28 });
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x2f7d8c, bottom: 0x2a2f48, shoes: 0x5a4030 });
  group.add(lady.group, man.group);
  const skirt = coat(u, 0xc7955c); lady.group.add(skirt);
  const torso = lady.group.getObjectByName('torso');
  torso.add(scarf(u, 0xf3ead8)); man.group.getObjectByName('torso').add(scarf(u, 0xe0b23c));
  const boxes = [[0.16, 0.08, 0x3f7fb8, 0xf3ead8], [0.14, 0.072, 0x5d9a5e, 0xf0c95a]].map(([w, h, c, r]) => { const p = parcel(u, w, h, c, r); torso.add(p); return p; });
  const top = parcel(u, 0.115, 0.066, 0x8e6bb8, 0xf7e7b0); group.add(top);
  const mitt = glove(u); group.add(mitt);
  const other = glove(u); other.scale.setScalar(0.72); group.add(other);
  const red = glow(u, { color: 0xff3030, w: 0.24, h: 0.2 }); group.add(red);
  const shade = [0, 1].map(() => { const s = shadow(u, { w: 0.3, d: 0.2 }); group.add(s); return s; });
  const fades = [lady.group, man.group, top, mitt, other].map(fader);
  const snow = many([snowflake(u)], 76, 0.9); snow.userData.flies = true; group.add(snow);

  const gq = new Q(), tq = new Q(), a = new V(), tmp = new V();
  const quat = (x, y, z) => new Q().setFromEuler(new E(x, y, z, 'YXZ'));
  const local = (o, x, y, z) => group.worldToLocal(o.localToWorld(tmp.set(x * u, y * u, z * u))).clone();
  const toT = (t, p) => t.group.worldToLocal(group.localToWorld(p.clone()));
  const hand = (t, side) => group.worldToLocal(t.group.localToWorld(tmp.copy(t.handPos(side)))).clone();
  const blend = (from, ...layers) => { for (const [p, k] of layers) if (k > 0) from.lerp(p, Math.min(1, k)); return from; };
  const walk = (keys, v) => { let x = keys[0][1], run = 0; for (let i = 1; i < keys.length; i++) { const k = ease(v, keys[i - 1][0], keys[i][0]), d = keys[i][1] - keys[i - 1][1]; x += d * k; run += Math.abs(d) * k; } return { x, run }; };
  const stepping = (v, spans) => Math.max(0, ...spans.map(([p, q]) => ease(v, p, p + 0.2) - ease(v, q - 0.2, q)));

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const seen = ease(v, 0, 0.35) - ease(v, 9.6, 10);

    // the lady: walks on, turns round to him, thanks
    const w = walk([[0, 0.7], [1.9, 1.17]], v), turn = ease(v, 3.95, 4.55);
    const heart = ease(v, 5.25, 5.55), took = ease(v, 5.6, 5.95);
    const bow1 = inOut(v, 6.05, 0.4, 6.65, 0.35), deep = ease(v, 7.0, 7.55);
    const bow = 0.52 * bow1 + 0.74 * deep - 0.07 * bump(v, 8.0, 0.7) + 0.05 * bump(v, 8.8, 0.7);
    const look = inOut(v, 4.95, 0.25, 5.25, 0.25);
    lady.reset(); lady.idle(time, LOOP);
    lady.group.position.copy(L(w.x, 0, -0.02)); lady.group.rotation.y = lerp(1.25, -1.0, turn);
    lady.legs(w.run / 0.36 + turn, Math.max(stepping(v, [[0, 1.9]]), bump(v, 3.95, 0.6) * 0.6));
    lady.lean(0.06 + bow, 0);
    lady.look(0.45 * look, -0.5 * look - 0.28 * bow, 0);
    lady.face(v > 7.3 ? 'happy' : 'smile', v > 7.3 ? 0.55 * deep : 0.7);
    lady.blink(bump(v, 1.2, 0.18) + bump(v, 4.7, 0.18) + 0.9 * Math.min(1, deep + bow1));
    group.updateWorldMatrix(true, true); group.getWorldQuaternion(gq);
    // bare left hand: swings, is looked at, flies to the heart, takes the mitten and holds it to the chest
    lady.arm('L', toT(lady, blend(hand(lady, 'L'), [local(lady.group, 0.14, 0.5, 0.2), ease(v, 4.9, 5.2)], [local(torso, 0.055, 0.125, 0.14), heart])), 1);
    // her right arm hugs the parcels
    lady.group.updateWorldMatrix(true, true);
    const tip = ease(v, 7.0, 7.35);
    boxes[0].position.set(-0.115 * u, 0.04 * u, 0.135 * u); boxes[1].position.set((-0.11 + 0.012 * tip) * u, 0.118 * u, (0.135 + 0.01 * tip) * u);
    boxes[1].rotation.z = -0.12 * tip;
    lady.arm('R', toT(lady, local(torso, -0.13, -0.01, 0.17)), 1);

    // the young man: comes, stoops, runs, slips, taps, offers, waves it off, catches, bows
    const m = walk([[0, 0.3], [1.0, 0.3], [1.7, 0.52], [2.7, 0.52], [3.65, 0.9], [4.0, 0.9], [4.55, 0.66], [6.95, 0.66], [7.45, 0.5]], v);
    const stoop = inOut(v, 1.65, 0.45, 2.3, 0.45), slip = bump(v, 2.95, 0.55), skid = wobble(v, 3.2, 0.5, 3);
    const offer = ease(v, 4.45, 4.8) - ease(v, 5.75, 6.1), wave = inOut(v, 6.45, 0.2, 6.95, 0.2);
    const catchIt = ease(v, 7.1, 7.38), scratch = inOut(v, 7.7, 0.3, 8.4, 0.3);
    const mbow = 0.34 * inOut(v, 6.55, 0.3, 6.85, 0.3) + 0.32 * ease(v, 8.45, 9.0) + 0.08 * catchIt - 0.1 * ease(v, 7.6, 7.9);
    man.reset(); man.idle(time + 2, LOOP);
    man.group.position.copy(L(m.x, 0, 0.04)); man.group.rotation.y = 0.95;
    man.legs(m.run / 0.3, stepping(v, [[1.0, 1.7], [2.7, 3.65], [4.0, 4.55], [6.95, 7.45]]));
    man.hop(-0.09 * u * stoop + 0.035 * u * slip);
    man.lean(0.95 * stoop - 0.42 * slip + 0.08 * skid + 0.12 * offer + mbow, 0.12 * skid);
    man.look(0, -0.3 * stoop - 0.12 * offer - 0.55 * mbow + 0.1 * scratch, 0.18 * scratch);
    man.face('smile', 0.7); man.blink(bump(v, 3.9, 0.18) + bump(v, 6.75, 0.3) + 0.8 * ease(v, 8.5, 9.0));

    // the mitten on the snow, and in his hands
    group.updateWorldMatrix(true, true);
    const lies = L(0.67, 0.05, 0.14);
    const carry = ease(v, 2.2, 2.6) - ease(v, 4.45, 4.8), tap = bump(v, 3.62, 0.22) + bump(v, 3.84, 0.22), tapping = inOut(v, 3.45, 0.2, 4.0, 0.2);
    const give = (s) => local(man.group, s * 0.045, 0.46, 0.27), grab = (s) => local(man.group, s * 0.055, 0.37, 0.22);
    const restR = hand(man, 'R'), restL = hand(man, 'L');
    man.arm('R', toT(man, blend(restR, [local(man.group, -0.13, 0.43, 0.19), carry], [lies, stoop], [local(man.group, -0.26, 0.36, 0.14), slip], [give(-1), offer],
      [local(man.group, -0.17 + 0.055 * Math.sin((v - 6.45) * 19), 0.56, 0.2), wave], [grab(-1), catchIt], [local(man.head, -0.09, 0.07 + 0.012 * Math.sin(v * 22), -0.09), scratch])), 1);
    man.arm('L', toT(man, blend(restL, [local(man.group, 0.3, 0.62, 0.02), slip], [local(torso, 0.085, 0.19 + 0.02 * (1 - tap), -0.06), tapping], [give(1), offer], [grab(1), catchIt])), 1);

    // the top parcel: rides on her stack, tips off, is caught
    man.group.updateWorldMatrix(true, true);
    const on = local(torso, -0.105 + 0.02 * tip, 0.19, 0.14 + 0.03 * tip);
    torso.getWorldQuaternion(tq).premultiply(gq.clone().invert()).multiply(quat(0.5 * tip, 0, -0.25 * tip));
    const got = local(man.group, 0.03, 0.405, 0.25);
    top.position.lerpVectors(on, got, catchIt); top.position.y += Math.sin(Math.PI * catchIt) * 0.05 * u;
    top.quaternion.slerpQuaternions(tq, quat(0.1, 0.5, 0.1), catchIt);

    // the mitten: falls, lies, is picked up, offered on both palms, taken
    const fall = ease(v, 0.55, 1.35), pick = ease(v, 2.1, 2.35), out = ease(v, 4.45, 4.8);
    a.lerpVectors(L(0.8, 0.36, 0.12), lies, fall); a.x += Math.sin(fall * 7) * 0.035 * u * (1 - fall);
    const q = quat(-1.05 * fall, 0, 0.7 * fall + Math.sin(fall * 9) * 0.5 * (1 - fall));
    const held = hand(man, 'R').add(L(0, 0.045, 0.06).sub(L(0, 0, 0)));
    a.lerp(held, pick); q.slerp(quat(-0.2, 0.2, -0.3), pick);
    const palms = hand(man, 'R').add(hand(man, 'L')).multiplyScalar(0.5).add(L(0, 0.05, 0.05).sub(L(0, 0, 0)));
    a.lerp(palms, out); q.slerp(quat(-0.5, 0, -1.35), out);
    const hers = hand(lady, 'L').add(L(-0.015, 0.03, 0.085).sub(L(0, 0, 0)));
    a.lerp(hers, took); q.slerp(quat(0, -0.25, 0.25), took);
    mitt.position.copy(a); mitt.quaternion.copy(q); mitt.scale.setScalar(1.12);
    red.position.copy(a); red.position.z -= 0.02 * u; red.set(0.55 + 0.25 * deep, v / LOOP);
    other.position.copy(hand(lady, 'R')); other.position.z += 0.035 * u; other.quaternion.copy(quat(0, 0, 2.6));

    [lady, man].forEach((t, i) => { const s = shade[i]; s.position.copy(t.group.position); s.position.y += 0.012 * u; s.rotation.x = 0.17; s.set(0.5 * seen, 0); });
    for (const f of fades) f(seen);
    for (let i = 0; i < 76; i++) {
      const k = 2 + (i % 2), y = 1.15 * (1 - ((v / LOOP * k + rand(i, 1)) % 1));
      const p = L(0.22 + rand(i, 2) * 1.3 + Math.sin(v / LOOP * Math.PI * 4 + i) * 0.025, y, -0.28 + rand(i, 3) * 0.6);
      snow.set(i, p.x, p.y, p.z, 0.45 + rand(i, 4) * 0.65, 0);
    }
    snow.commit();
  } };
}
export const SCENES = { 'q-thanks-glove': make };
