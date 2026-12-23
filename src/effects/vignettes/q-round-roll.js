// 丸い round (w1604230): on a tilted round track a vermilion ball rolls calmly along the back. A big ink-blue cube in front
// wants to follow: it tips over its edge and thuds (land 1.3, 2.5, 3.5 s), its corners swelling at every landing until it
// is a perfect sphere (3.9). Rings, a plate and a coin on the wall go from square to circle at that moment. The two balls
// then roll round the circle together (4.0 - 8.4), slow, and the blue one's corners grow back where it started (8.5 - 9.4).
// The rounded box rolls without slipping: a quarter turn covers 2(a - r) + r*pi/2 for a half size a and corner radius r.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { WHITE, VERM, INK, mat, morphSolid, morphFlat, ringProfile, plateProfile, coinProfile, slab, shadow } from './q-round-roll-parts.js';

const LOOP = 9.6, A = 0.15, R = 0.3, TILT = 0.55, Q = Math.PI / 2;
const O0 = 4.0, O1 = 8.4;
const TIPS = [[0.45, 0.85, 0.1], [1.75, 0.75, 0.4], [2.85, 0.65, 0.72]];          // start, length, roundness while tipping
const quarter = (k) => A * (2 * (1 - k) + k * Q);
const STEP = TIPS.map(([, , k]) => 2 * Math.asin(quarter(k) / (2 * R)));           // the angle each tip covers on the circle
const TURN = STEP[0] + STEP[1] + STEP[2], A0 = Q - TURN / 2, A3 = A0 + TURN;
const ORBIT = 4 * Math.PI - TURN, W = TURN / (LOOP - (O1 - O0));
const onCircle = (a) => [R * Math.cos(a), R * Math.sin(a)];
// 0..1 with a gentle start and stop and a long even middle
const glide = (f) => { const e = 0.18, s = 1 / (1 - e); return f < e ? s * f * f / (2 * e) : f > 1 - e ? 1 - s * (1 - f) * (1 - f) / (2 * e) : s * (f - e / 2); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const white = mat(WHITE), verm = mat(VERM), ink = mat(INK);

  // the back wall with its flat shapes
  const wall = slab(1.28 * u, 0.82 * u, 0.09 * u, 0.04 * u, mat(WHITE, { emissiveIntensity: 0.1 })); wall.name = 'wall';
  wall.position.copy(L(0.79, 0.75, -0.43)); group.add(wall);
  const shapes = [
    [ringProfile(0.11), verm, 0.3, 0.93, 0.095], [plateProfile, ink, 0.55, 0.81, 0.11], [ringProfile(0.1), ink, 0.8, 0.98, 0.105],
    [coinProfile, verm, 1.05, 0.83, 0.095], [ringProfile(0.12), verm, 1.28, 0.96, 0.09],
  ].map(([profile, m, x, y, r], i) => {
    const s = morphFlat(profile, m); s.name = 'shape' + i; s.scale.setScalar(r * u); s.position.copy(L(x, y, -0.405)); group.add(s);
    return s;
  });

  // the tilted stage: x along the word, y up out of its face, z down its slope toward the viewer
  const floor = new THREE.Group(); floor.name = 'floor'; floor.rotation.x = TILT; group.add(floor);
  const home = L(0.79, 0.28, 0);
  const top = slab(1.3 * u, 0.98 * u, 0.2 * u, 0.06 * u, white); top.rotation.x = -Q; top.name = 'stage'; floor.add(top);
  const track = new THREE.Mesh(new THREE.TorusGeometry(R * u, 0.011 * u, 8, 96), ink); track.name = 'track';
  track.rotation.x = -Q; track.position.y = 0.001 * u; floor.add(track);
  const blue = morphSolid(INK, WHITE), red = morphSolid(VERM, WHITE); blue.name = 'cube'; red.name = 'ball';
  red.userData.set(1);
  const shB = shadow(A * 1.45 * u), shR = shadow(A * 1.45 * u);
  floor.add(blue, red, shB, shR);
  // a thin ring that spreads from each landing
  const thuds = TIPS.map((_, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(u, 0.035 * u, 6, 48), new THREE.MeshBasicMaterial({ color: VERM, transparent: true, depthWrite: false }));
    m.rotation.x = -Q; m.name = 'thud' + i; floor.add(m); return m;
  });

  const yawQ = new THREE.Quaternion(), rollQ = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const turn = (mesh, yaw, roll) => mesh.quaternion.copy(yawQ.setFromAxisAngle(Y, yaw)).multiply(rollQ.setFromAxisAngle(X, roll));
  // the pointed end of each tip on the circle, and the chord's direction
  const corner = [A0, A0 + STEP[0], A0 + STEP[0] + STEP[1], A3].map(onCircle);
  const mid = STEP.map((s, i) => A0 + STEP.slice(0, i).reduce((p, q) => p + q, 0) + s / 2);

  return { group, step(t) {
    const T = acts(ctx, t, LOOP), v = T.u < 0 ? 0 : T.v;
    const f = between(v, O0, O1), g = glide(f);
    const back = EASE.smooth(between(v, 8.45, 9.35));
    // roundness of the blue one: up a notch at each landing, back at the end
    let k = 0.1, swell = 0, shake = 0;
    TIPS.forEach(([at, len], i) => {
      const land = at + len, next = i < 2 ? TIPS[i + 1][2] : 1;
      k += (next - TIPS[i][2]) * EASE.smooth(between(v, land + 0.02, land + 0.4));
      swell += bump(v, land, 0.45);
      shake += wobble(v, land, 0.45, 7);
    });
    k = lerp(k, 0.1, back);

    // where the blue one is, on the floor
    let px, pz, py = A, yaw, roll;
    if (v < O0) {
      let i = 0; while (i < 2 && v >= TIPS[i + 1][0]) i++;
      const [at, len, kk] = TIPS[i], p = between(v, at, at + len), phi = Q * p * p * (0.45 + 0.55 * p);
      const b = A * (1 - kk), rho = A * kk, go = b * (1 - Math.cos(phi) + Math.sin(phi)) + rho * phi;
      const [x0, z0] = corner[i], [x1, z1] = corner[i + 1], len2 = Math.hypot(x1 - x0, z1 - z0);
      px = x0 + (x1 - x0) / len2 * go; pz = z0 + (z1 - z0) / len2 * go;
      if (p > 0 && p < 1) py = b * (Math.cos(phi) + Math.sin(phi)) + rho;
      yaw = lerp(i ? -mid[i - 1] : -mid[0], -mid[i], EASE.smooth(p));
      roll = i * Q + phi;
      if (v > 3.6) yaw = lerp(-mid[2], -A3, EASE.smooth(between(v, 3.6, O0)));
    } else {
      const a = A3 + ORBIT * g;
      [px, pz] = onCircle(a);
      // a whole number of half turns over the loop (3 in the tips, 5 on the way round): the blue one ends square to the floor, as it began
      const all = 8 * Math.PI - 3 * Q;
      yaw = -a; roll = 3 * Q + all * g;
      if (v > O1) yaw = lerp(-A0, -mid[0], back) - 4 * Math.PI;
    }
    const grow = 1 + 0.07 * swell;
    blue.userData.set(k); blue.scale.setScalar(A * u * grow);
    blue.position.set(px * u, (py + A * (grow - 1)) * u, pz * u);
    turn(blue, yaw, roll);

    // the vermilion one never stops: slow along the back, then opposite the blue one all the way round
    const ar = v < O0 ? A0 + Math.PI + W * (v + LOOP - O1)
      : v > O1 ? A0 + Math.PI + W * (v - O1)
        : A3 + Math.PI + W * (v - O0) + g * (ORBIT - W * (O1 - O0));
    const [rx, rz] = onCircle(ar);
    red.scale.setScalar(A * u); red.position.set(rx * u, A * u, rz * u);
    turn(red, -ar, ar * R / A);

    shB.position.set(px * u, 0.004 * u, pz * u); shR.position.set(rx * u, 0.005 * u, rz * u);
    thuds.forEach((m, i) => {
      const land = TIPS[i][0] + TIPS[i][1], q = between(v, land, land + 0.6);
      m.visible = q > 0 && q < 1;
      m.position.set(corner[i + 1][0] * u, 0.006 * u, corner[i + 1][1] * u);
      m.scale.setScalar(lerp(0.15, 0.3, EASE.out(q))); m.scale.z *= 0.3;
      m.material.opacity = 0.9 * (1 - q);
    });
    floor.position.copy(home); floor.position.y += 0.014 * u * shake;

    // the wall's shapes: square until the cube becomes a ball, round while the two roll
    const flat = lerp(lerp(0.1, 1, EASE.smooth(between(v, 3.5, 4.05))), 0.1, back);
    const pop = inOut(v, 3.45, 0.3, 3.8, 0.45);
    shapes.forEach((s, i) => { s.userData.set(flat); s.scale.setScalar([0.095, 0.11, 0.105, 0.095, 0.09][i] * u * (1 + 0.12 * pop)); });
  } };
}
export const SCENES = { 'q-round-roll': make };
