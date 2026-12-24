// 真面目 serious (w1364360): a guard in a tall white hat stands before a palace gate, looking straight ahead. A tourist
// puts pink sunglasses on him and takes a photo (0-2.8). A girl makes wild faces (2.6-7.8) while two pigeons nest on his
// hat, a butterfly sits on his nose (only his eyes move), snow falls and a dog copies him: held 5.6-7.8. When all have
// gone he looks left and right, does one tiny dance step, and is stone again (8.0-9.8).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy, toyDog } from './toy-people.js';
import { palace, pavement, sentryBox, bearskin, trim, pigeon, nest, butterfly, sunglasses, camera } from './q-serious-guard-parts.js';

const LOOP = 10, GX = 0.69, GZ = 0.02, GS = 1.06;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0.04, 0)); W.rotation.x = 0.15; group.add(W);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  W.add(palace(u), pavement(u));
  const box = sentryBox(u); box.position.copy(P(1.2, 0, -0.18)); box.rotation.y = -0.18; W.add(box);

  const guard = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: 0x1f5c3c, bottom: 0x232834, shoes: 0x14141a, mustache: 0x4a2a18 });
  guard.group.position.copy(P(GX, 0, GZ)); guard.group.scale.setScalar(GS); W.add(guard.group);
  const R = guard.dims.headR / u, hy = guard.dims.headY;
  const hat = bearskin(u, R); hat.position.y = hy; guard.head.add(hat);
  const tr = trim(u); guard.group.add(tr);
  const glove = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.8 });
  const gloves = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.043 * u, 16, 12), glove); m.name = 'glove'; m.scale.set(0.9, 1.15, 0.9); guard.group.add(m); return m; });

  // people who come and go fade with their own materials
  const own = (obj) => { const made = []; obj.traverse((o) => { if (o.material) { const src = o.material, c = src.clone(); c.onBeforeCompile = src.onBeforeCompile; c.customProgramCacheKey = src.customProgramCacheKey; o.material = c; made.push(c); } }); return (k) => { obj.visible = k > 0.02; for (const m of made) { const see = k < 0.99; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = k; } }; };
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'auburn', outfit: 'dress', top: 0xe8483c, shoes: 0x7a2a20 }); W.add(girl.group); const girlK = own(girl.group);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(girl.dims.headR * 0.17, 20, 14), new THREE.MeshStandardMaterial({ color: 0xf2606e, roughness: 0.6 }));
  tongue.name = 'tongue'; tongue.position.set(0, girl.dims.headY - girl.dims.headR * 0.55, girl.dims.headR * 0.93); girl.head.add(tongue);
  const tourist = toy(u, { age: 'adult', hair: 'short', hairColor: 'honey', outfit: 'tee', top: 0xf5a623, bottom: 0x3a7ab0, cap: 0x2a9ab0, shorts: true }); W.add(tourist.group); const touristK = own(tourist.group);
  const dog = toyDog(u); dog.group.scale.setScalar(0.72); W.add(dog.group); const dogK = own(dog.group);
  const shades = sunglasses(u, R); W.add(shades);
  const cam = camera(u); W.add(cam); const camK = own(cam);
  const birds = [0, 1].map((i) => { const b = pigeon(u, i); W.add(b.group); return b; });
  const twigs = nest(u); W.add(...twigs);
  const bf = butterfly(u); W.add(bf.group);
  const snow = many([[new THREE.SphereGeometry(0.0085 * u, 8, 6), 0xffffff]], 70, 0.8); snow.userData.flies = true; snow.name = 'snow'; W.add(snow);

  const HEAD = P(GX, 0, GZ).add(P(0, (guard.dims.neck / u + hy / u) * GS, 0));      // the middle of his head
  const TOP = HEAD.y / u + R * 0.56 + 0.2;                                          // the top of the hat
  const walk = (t, from, to, v, a, b, per) => {
    const k = EASE.smooth(between(v, a, b)), x = lerp(from[0], to[0], k), z = lerp(from[1], to[1], k), moving = Math.sin(Math.PI * between(v, a, b));
    t.group.position.copy(P(x, 0.002, z));
    if (moving > 0.01) t.legs(k * Math.hypot(to[0] - from[0], to[1] - from[1]) / per, Math.min(1, moving * 2));
    return moving;
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;

    // the guard: stone. Only eyes and lids move, until the square is empty
    const eyesDown = inOut(v, 5.3, 0.5, 6.4, 0.6);
    const lookL = inOut(v, 8.05, 0.25, 8.45, 0.2), lookR = inOut(v, 8.5, 0.25, 8.85, 0.2), yaw = 0.42 * (lookR - lookL);
    const dance = between(v, 8.95, 9.65), hop = Math.abs(Math.sin(dance * Math.PI * 2)) * 0.035, sway = Math.sin(dance * Math.PI * 2);
    guard.reset();
    guard.group.position.copy(P(GX + sway * 0.03, hop, GZ)); guard.group.rotation.z = -sway * 0.07;
    if (dance > 0 && dance < 1) guard.legs(dance, Math.min(1, Math.sin(dance * Math.PI) * 1.6));
    for (const [side, s] of [['L', 1], ['R', -1]]) guard.arm(side, [s * (0.135 + 0.09 * Math.abs(sway)) * u, (0.315 + 0.11 * Math.abs(sway)) * u, 0.012 * u], 1);
    gloves.forEach((m, i) => m.position.copy(guard.handPos(i ? 'L' : 'R')));
    guard.face('neutral', 1); guard.blink(bump(v, 0.5, 0.3) + bump(v, 4.3, 0.3) + bump(v, 7.2, 0.35) + bump(v, 9.75, 0.22));
    guard.look(yaw * 0.9, -0.42 * eyesDown, 0); guard.head.rotation.set(0, yaw, 0);
    tr.position.y = 0;

    // the tourist: in from the right, sunglasses on him, one photo, sunglasses off, away
    tourist.reset(); tourist.idle(t, LOOP);
    const out = v > 2.5, moving = out ? walk(tourist, [0.99, 0.12], [1.38, 0.2], v, 2.5, 3.1, 0.36) : walk(tourist, [1.38, 0.2], [0.99, 0.12], v, 0.05, 0.8, 0.36);
    const putting = inOut(v, 0.75, 0.35, 1.3, 0.25) + inOut(v, 2.05, 0.25, 2.45, 0.25), pose = inOut(v, 1.35, 0.25, 2.05, 0.2);
    tourist.group.rotation.y = lerp(lerp(-0.25, -1.0, putting), out ? 1.4 : -1.4, Math.min(1, moving * 1.4));
    tourist.face('smile', 1); tourist.look(lerp(0, -0.35, putting), 0.1 * putting);
    const local = (p) => p.clone().sub(tourist.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -tourist.group.rotation.y);
    const face = HEAD.clone().add(P(0, -0.004, R * 1.1)); face.y += guard.group.position.y;
    tourist.arm('R', local(face.clone().add(P(0.09, -0.02, 0.03))), putting);
    if (pose > 0) { tourist.arm('L', local(P(1.14, 0.62, 0.24)), pose); tourist.arm('R', local(P(0.9, 0.6, 0.26)), Math.max(pose, putting)); }
    touristK(Math.min(between(v, 0.05, 0.3), 1 - between(v, 2.8, 3.1)));
    cam.position.copy(tourist.handPos('L').applyAxisAngle(new THREE.Vector3(0, 1, 0), tourist.group.rotation.y).add(tourist.group.position)).add(P(0, 0.025, 0.045));
    cam.rotation.set(0, -0.5, 0); camK(Math.min(between(v, 0.05, 0.3), 1 - between(v, 2.8, 3.1)));
    const held = tourist.handPos('R').applyAxisAngle(new THREE.Vector3(0, 1, 0), tourist.group.rotation.y).add(tourist.group.position).add(P(0, 0.02, 0.05));
    const on = EASE.smooth(between(v, 0.95, 1.3)) - EASE.smooth(between(v, 2.2, 2.5));
    shades.position.lerpVectors(held, face, on); shades.visible = v > 0.3 && v < 2.9;
    shades.scale.setScalar(Math.min(1, between(v, 0.3, 0.55)) * (1 - between(v, 2.65, 2.9)) || 0.001);

    // the girl: cheeks pulled, hands as antlers with her tongue out, a jumping shout
    girl.reset(); girl.idle(t, LOOP);
    const leaving = v > 7.7, gm = leaving ? walk(girl, [0.36, 0.2], [0.3, -0.2], v, 7.75, 8.35, 0.2) : walk(girl, [0.27, -0.15], [0.36, 0.2], v, 2.55, 3.15, 0.2);
    girl.group.rotation.y = lerp(0.14, leaving ? 2.9 : 0.25, Math.min(1, gm * 1.3));
    const cheeks = inOut(v, 3.15, 0.25, 4.1, 0.2) + inOut(v, 6.3, 0.25, 7.0, 0.2), antlers = inOut(v, 4.25, 0.25, 5.2, 0.2) + inOut(v, 7.05, 0.2, 7.55, 0.2), shout = inOut(v, 5.3, 0.25, 6.15, 0.2);
    const gh = girl.dims.neck / u + girl.dims.headY / u, pull = Math.sin(v * 9) * 0.012;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      if (cheeks > 0.01) girl.arm(side, [s * (0.125 + pull) * u, (gh - 0.055) * u, 0.11 * u], cheeks);
      else if (antlers > 0.01) girl.arm(side, [s * 0.24 * u, (gh + 0.1 + pull * s) * u, 0.02 * u], antlers);
      else if (shout > 0.01) girl.arm(side, [s * 0.25 * u, (gh - 0.02 + pull * 3 * s) * u, 0.06 * u], shout);
    }
    girl.face(cheeks > 0.3 ? 'angry-effort' : antlers > 0.3 ? 'happy' : shout > 0.3 ? 'surprised' : 'smile', 1);
    girl.hop(shout * Math.abs(Math.sin(v * 9)) * 0.06 * u);
    girl.look(0.06 * (1 - gm), 0.1, Math.sin(v * 5) * 0.14 * (antlers + cheeks));
    tongue.visible = antlers > 0.5;
    girlK(Math.min(between(v, 2.55, 2.85), 1 - between(v, 8.0, 8.35)));

    // two pigeons come down on the hat and build
    birds.forEach((b, i) => {
      const t0 = 3.2 + i * 0.7, s = i ? 1 : -1, come = EASE.out(between(v, t0, t0 + 0.8)), go = EASE.in(between(v, 7.8 + i * 0.1, 8.5 + i * 0.1));
      const air = 1 - come + go, flap = between(v, t0, t0 + 0.8) < 1 || go > 0 ? Math.sin(v * 22) * 0.9 + 1 : bump(v, 5.6 + i * 0.5, 0.35) * 0.8;
      b.group.visible = v > t0 && go < 0.98;
      const perch = P(GX + s * 0.062, TOP + 0.005, GZ + 0.01);
      b.group.position.copy(perch).add(P(s * air * 0.42, air * (go > 0 ? 0.3 : 0.14) + Math.sin(come * Math.PI) * 0.04, air * 0.1));
      b.group.rotation.set(bump(v, 4.9 + i * 0.4, 0.4) * 0.5 + bump(v, 6.3 + i * 0.3, 0.4) * 0.5, -s * 0.55, 0);
      b.group.scale.setScalar(1.05 * (1 - between(go, 0.6, 1)) * between(v, t0, t0 + 0.2) || 0.001);
      b.wings.forEach((w, j) => { w.rotation.z = (j ? 1 : -1) * flap; });
    });
    twigs.forEach((n, i) => { const k = EASE.back(between(v, 4.2 + i * 0.55, 4.5 + i * 0.55)) * (1 - between(v, 7.9, 8.3)); n.visible = k > 0.01; n.position.copy(P(GX, TOP - 0.008, GZ + 0.01)); n.scale.setScalar(Math.max(0.01, k) * 1.25); });

    // the butterfly to his nose
    const come = EASE.smooth(between(v, 4.2, 5.3)), go = EASE.in(between(v, 7.7, 8.4)), away = 1 - come;
    const nose = HEAD.clone().add(P(0, -0.05, R * 1.02 + 0.016));
    bf.group.visible = v > 4.2 && go < 0.98;
    bf.group.position.copy(nose).add(P(-away * 0.35 + go * 0.4 + Math.sin(v * 9) * 0.03 * (away + go), away * 0.12 + go * 0.25 + Math.sin(v * 13) * 0.025 * (away + go), away * 0.1 + go * 0.1));
    const beat = away + go > 0.02 ? 0.6 + 0.6 * Math.sin(v * 20) : 0.25 + 0.25 * Math.sin(v * 3.5);
    bf.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * beat; });
    bf.group.scale.setScalar(0.62 * (1 - between(go, 0.6, 1)) || 0.001);

    // the dog sits down beside him and lifts its nose as he does
    dog.reset(); dog.idle(t, LOOP);
    const dk = EASE.smooth(between(v, 5.2, 6.0)), dg = EASE.smooth(between(v, 7.75, 8.35)), trot = Math.sin(Math.PI * between(v, 5.2, 6.0)) + Math.sin(Math.PI * between(v, 7.75, 8.35));
    dog.group.position.copy(P(lerp(1.36, 0.98, dk) + dg * 0.4, 0.002, 0.2));
    dog.group.rotation.y = (dg > 0 ? 1.4 : -1.4) * Math.min(1, trot * 1.4);
    if (trot > 0.01) { dog.walk((dk + dg) * 3, Math.min(1, trot * 2)); dog.wag(v * 2, 1); }
    dog.sit(EASE.smooth(between(v, 6.0, 6.35)) * (1 - between(v, 7.55, 7.75)));
    dog.look(0, 0.3 * inOut(v, 6.3, 0.35, 7.5, 0.25));
    dogK(Math.min(between(v, 5.2, 5.45), 1 - between(v, 8.1, 8.35)));

    // a little snow
    const fall = inOut(v, 5.6, 0.5, 7.2, 0.6);
    for (let i = 0; i < 70; i++) {
      const f = (rand(i, 2) + (v - 5.4) * (0.28 + 0.1 * rand(i, 4))) % 1, yy = 1.14 - ((f + 1) % 1) * 1.1;
      snow.set(i, (0.24 + rand(i, 1) * 1.14 + Math.sin(v * 2 + i) * 0.015) * u, yy * u, (-0.28 + rand(i, 3) * 0.55) * u, fall * (0.7 + 0.6 * rand(i, 5)));
    }
    snow.commit();
  } };
}
export const SCENES = { 'q-serious-guard': make };
