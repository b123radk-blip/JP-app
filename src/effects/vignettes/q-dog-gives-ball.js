// くれる to give me (w1269130): through our own eyes on a beach, my open hand in front. The loop starts and ends with
// the wet dog's muzzle laying the ball into my palm. I close and throw (0..0.9), it races off (0.7..1.8), comes back
// with the ball and an old boot (2..3.1), lays the ball in my hand (3.2); I throw again (4.35); it returns with the
// ball and a whole branch (5.4..6.4), and very gently gives me the ball (7.0..7.4), held to the end.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toyDog } from './toy-people.js';
import { realHand } from '../pieces/real-hand.js';
import { gy, BALL_R, beach, ball, boot, branch } from './q-dog-gives-ball-parts.js';

const LOOP = 10;
const HOME = [0.7, -0.04], FAR = [0.62, -0.35], SIT_YAW = 0.42;
const BIG = 1.65;
const ramp = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const shore = beach(u); shore.group.position.copy(L(0, 0, 0)); group.add(shore.group);
  const dog = toyDog(u, { coat: 0xc47c38, cream: 0xf2ddba }); group.add(dog.group);
  const toyBall = ball(u), shoe = boot(u), stick = branch(u); group.add(toyBall, shoe, stick);
  const h = realHand(u, { side: 'R', size: 0.43, skin: 'light', sleeve: 0x2f5578, cuff: 0xe8e4da, arm: 0.55 }); group.add(h.group);
  const drops = many([[new THREE.SphereGeometry(0.011 * u, 8, 6), 0xf2fbff]], 16, 0.8); drops.userData.flies = true; group.add(drops);

  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const mouthAt = (y, z) => { dog.group.updateMatrixWorld(true); group.updateMatrixWorld(true); return group.worldToLocal(dog.head.localToWorld(V(0, y * u, z * u))); };
  const place = (x, z, yaw, s) => { dog.group.position.copy(L(x, gy(z) + 0.012, z)); dog.group.rotation.y = yaw; dog.group.scale.setScalar(s); };
  // where the muzzle lets go: measured once, the hand waits just under it
  place(HOME[0], HOME[1], SIT_YAW, BIG); dog.sit(1); dog.look(0.12, -0.32);
  const MUZZLE = mouthAt(0.012, 0.17);
  const PALM = MUZZLE.clone().add(V(0.035 * u, -(BALL_R + 0.012) * u, 0.005 * u));

  // the hand: [t, offset from PALM (u), fingers, palm, closed]
  const rest = [[0, 0, 0], [-0.86, 0.04, -0.45], [0, 0.75, 0.66]];
  const K = [[0, ...rest, 0], [0.15, ...rest, 0], [0.45, ...rest, 1], [0.68, [0.14, 0.16, 0.08], [-0.75, 0.65, -0.1], [-0.3, 0.3, 0.9], 1],
    [0.9, [-0.04, 0.27, -0.04], [-0.75, 0.45, -0.5], [-0.3, -0.1, 0.9], 0], [1.6, ...rest, 0],
    [3.55, ...rest, 0], [3.85, ...rest, 1], [4.12, [0.14, 0.16, 0.08], [-0.75, 0.65, -0.1], [-0.3, 0.3, 0.9], 1],
    [4.35, [-0.04, 0.27, -0.04], [-0.75, 0.45, -0.5], [-0.3, -0.1, 0.9], 0], [5.1, ...rest, 0], [LOOP, ...rest, 0]];
  const hand = (v) => {
    let i = 0; while (i < K.length - 2 && v >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], k = ramp(v, a[0], b[0]), mix = (n) => V(...a[n]).lerp(V(...b[n]), k);
    h.pose('flat', h.grip(BALL_R * u), lerp(a[4], b[4], k) * 0.92 + 0.08);
    const at = PALM.clone().addScaledVector(mix(1), u), to = { at, by: 'palm', fingers: mix(2).normalize(), palm: mix(3).normalize() };
    const up = Math.min(1, Math.max(0, mix(1).y / 0.2));
    h.place(to); h.place({ ...to, elbow: h.point('wrist').add(V(lerp(0.42, 0.34, up) * u, lerp(-0.22, -0.4, up) * u, 0.22 * u)) });
  };
  const inPalm = () => h.point('palm').add(V(0, 0.75, 0.66).multiplyScalar((BALL_R + 0.006) * u));
  const releaseAt = [0.9, 4.35].map((t) => { hand(t); return inPalm(); });
  hand(8); const REST = inPalm();

  // the dog's path: sitting at HOME, or somewhere between HOME and FAR
  function dogAt(v) {
    let d = 0, yaw = SIT_YAW, run = 0, sit = 1;
    for (const [off, turn, back, home] of [[0.55, 0.95, 1.75, 2.95], [3.9, 4.4, 5.25, 6.4]]) {
      if (v < off) continue;
      // one full turn each trip: away, about, and round to me again (whole turns add up to nothing seen)
      yaw = SIT_YAW + (Math.PI - 0.1 - SIT_YAW) * ramp(v, turn - 0.5, turn + 0.2) + (Math.PI + 0.16) * ramp(v, back - 0.2, back + 0.2) + (SIT_YAW - 0.06) * ramp(v, home - 0.25, home + 0.15);
      if (v > home + 0.4) { yaw = SIT_YAW; continue; }
      sit = 1 - ramp(v, off, off + 0.35) + ramp(v, home - 0.1, home + 0.35);
      d = v < back ? EASE.smooth(between(v, turn, back)) : 1 - between(v, back + 0.1, home) ** 0.85;
      run = inOut(v, turn - 0.1, 0.25, home - 0.15, 0.25);
    }
    return { d, yaw, run, sit };
  }

  const P = V(), Q = V(), sea = [L(0.42, gy(-0.38) + 0.04, -0.38), L(0.95, gy(-0.4) + 0.04, -0.4)];
  const bootDown = L(0.37, gy(0.1) + 0.222, 0.08), stickDown = L(0.52, gy(0.23) + 0.022, 0.23);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    shore.set(v / LOOP);
    const D = dogAt(v), x = lerp(HOME[0], FAR[0], D.d), z = lerp(HOME[1], FAR[1], D.d), s = lerp(BIG, 0.85, D.d);
    dog.reset(); dog.idle(t, LOOP);
    place(x, z, D.yaw, s);
    const gallop = D.run * (1 - D.sit);
    dog.walk(v * 3.2, gallop); dog.hop(0.045 * u * gallop * Math.abs(Math.sin(v * 3.2 * Math.PI * 2)));
    dog.sit(D.sit); dog.wag(v * 2.4, 0.8);
    // head: down to lay the ball in my hand, then up into my eyes
    const lay = Math.max(1 - ramp(v, 0.1, 0.5), inOut(v, 2.95, 0.3, 3.55, 0.35), ramp(v, 6.95, 7.35));
    const eyes = ramp(v, 8.4, 9.0) * (1 - ramp(v, 9.6, 10));
    dog.look(0.12 * lay, lerp(lerp(0.05, -0.32, lay), -0.05, eyes), -0.06 * eyes);
    dog.face(gallop > 0.5 ? 'happy' : 'neutral', 1); dog.blink(bump(v, 1.9, 0.2) + bump(v, 8.9, 0.22));
    dog.flush();

    hand(v);
    const mouth = mouthAt(0.012, 0.17);

    // the ball: in my hand, in the air, in the dog's mouth, or on its way from mouth to hand
    let seen = 1;
    if (v < 0.9 || (v >= 3.45 && v < 4.35) || v >= 7.4) P.copy(inPalm());
    else if ((v >= 0.9 && v < 1.85) || (v >= 4.35 && v < 5.3)) {
      const n = v < 3 ? 0 : 1, k = between(v, n ? 4.35 : 0.9, n ? 5.1 : 1.7);
      P.copy(releaseAt[n]).lerp(sea[n], k); P.y += 0.55 * u * Math.sin(Math.PI * k) * (1 - 0.3 * k); seen = k < 1 ? 1 : 0;
    } else P.copy(mouth);
    if (v >= 3.2 && v < 3.45) P.copy(mouth).lerp(inPalm(), ramp(v, 3.2, 3.45));
    if (v >= 7.0 && v < 7.4) P.copy(mouth).lerp(REST, ramp(v, 7.0, 7.4));
    toyBall.visible = seen > 0; toyBall.position.copy(P); toyBall.rotation.set(0.5 + Math.PI * 4 * (ramp(v, 0.9, 1.7) + ramp(v, 4.35, 5.1)), 0.6, 0.3);
    toyBall.scale.setScalar(v >= 1.85 && v < 3.0 || v >= 5.3 && v < 6.5 ? s / BIG : 1);

    // the boot: carried in from the sea, set down at the side; the branch likewise; both fade away as the loop turns
    const gift = (obj, from, down, place0, k, scale) => {
      Q.copy(mouth).add(from); obj.position.copy(Q).lerp(down, k); obj.position.y += 0.06 * u * Math.sin(Math.PI * k);
      obj.visible = scale > 0.02; obj.scale.setScalar(scale);
    };
    const gone = 1 - ramp(v, 0.9, 1.5);
    const bk = v < 1.5 ? 1 : ramp(v, 3.0, 3.4);
    gift(shoe, V(-0.1 * u * Math.cos(D.yaw), -0.01 * u, 0.1 * u * Math.sin(D.yaw)), bootDown, 0, bk, v < 1.5 ? gone : v < 1.8 ? 0 : lerp(s / BIG, 1, bk));
    shoe.rotation.set(0, lerp(D.yaw, 0.5, bk), 0.12 * Math.sin(v * 20) * gallop);
    const sk = v < 1.5 ? 1 : ramp(v, 6.5, 6.95);
    gift(stick, V(0, -0.045 * u, -0.01 * u), stickDown, 0, sk, v < 1.5 ? gone : v < 5.3 ? 0 : lerp(s / BIG, 1, sk));
    stick.rotation.set(0, lerp(D.yaw, 0.12, sk), 0.07 * Math.sin(v * 20) * gallop);

    // splashes where the ball lands
    for (let i = 0; i < 16; i++) {
      const n = i < 8 ? 0 : 1, k = between(v, n ? 5.08 : 1.68, n ? 5.6 : 2.2), a = (i % 8) * 0.79 + 0.3;
      const on = k > 0 && k < 1 ? 1 - k : 0;
      drops.set(i, sea[n].x + Math.cos(a) * 0.09 * u * k, sea[n].y + 0.14 * u * Math.sin(Math.PI * k) * (0.6 + 0.4 * ((i * 0.618) % 1)), sea[n].z + Math.sin(a) * 0.05 * u * k, on, 0);
    }
    drops.commit();
  } };
}

export const SCENES = { 'q-dog-gives-ball': make };
