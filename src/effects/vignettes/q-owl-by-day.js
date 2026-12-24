// 昼間 (w1581710): high noon over a meadow and a village; a round tawny owl sleeps in the hollow of an old oak, a leaf over
// its eyes, while the day goes on loudly (woodpecker, bees, kite, squirrel, cow). 1.4 it lifts the leaf, opens one eye a
// hair, shuts it, pulls the leaf down (to 3.2). 3.4 dusk, stars, moon: both eyes spring open (3.9). 5.0 the sun rises:
// yawn (5.6), eyes shut, leaf down (6.9). The long hold in broad daylight runs on over the loop's end (10 s).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { floor, TRUNK, meadow, oak, owl, maskLeaf, woodpecker, squirrel, bee, kite, cow } from './q-owl-by-day-parts.js';

const LOOP = 10, OX = 0.69, OY = 0.52, OZ = 0.035;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), TAU = Math.PI * 2;
  const add = (o) => { group.add(o); return o; };
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); return o; };
  put(add(meadow(u)), 0, 0, 0); put(add(oak(u)), 0, 0, 0);
  const hz = TRUNK.z + TRUNK.r * 0.85;
  const O = owl(u); add(O.group); O.group.scale.setScalar(1.12);
  const leaf = add(maskLeaf(u));

  // the sun with its halo and rays
  const sun = add(new THREE.Group()); sun.name = 'sun';
  const rays = still(u, [[new THREE.CircleGeometry(0.118, 48), 0xffe246], ...[...Array(12)].map((_, i) => [ball(1, 0, 0.166, 0, 0.011, i % 2 ? 0.022 : 0.033, 0.004).rotateZ(i / 12 * TAU), 0xffd020])], 'sun', { glow: 1 }); sun.add(rays);
  const halo = add(glow(u, { color: 0xffe890, w: 0.46, power: 1.6 }));
  const moon = add(new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.065 * u, -1.9, 1.9, false); s.absarc(-0.04 * u, 0, 0.0635 * u, 1.45, -1.45, true); return s; })(), 24), new THREE.MeshBasicMaterial({ color: 0xf4f2d8, transparent: true }))); moon.name = 'moon'; moon.renderOrder = 7;
  const stars = add(new THREE.InstancedMesh(new THREE.CircleGeometry(0.008 * u, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }), 16)); stars.name = 'stars'; stars.renderOrder = 7; stars.frustumCulled = false;
  const M = new THREE.Matrix4();
  for (let i = 0; i < 16; i++) { const p = L(0.17 + ((i * 0.7549) % 1) * 1.22, 0.5 + ((i * 0.5698) % 1) * 0.64, 0.3), s = 0.45 + rand(i, 4) * 0.7; stars.setMatrixAt(i, M.makeScale(s, s, s).setPosition(p)); }
  // the dusk: a soft blue shade laid over everything but the eyes, the moon and the stars
  const veil = add(new THREE.Mesh(new THREE.PlaneGeometry(2.7 * u, 2.5 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; varying vec2 q; void main(){ float a = 1. - smoothstep(.38, 1., length(q - .5) * 2.); gl_FragColor = vec4(.008, .012, .09, a * k);\n#include <colorspace_fragment>\n}' })));
  veil.name = 'dusk-veil'; veil.renderOrder = 5; veil.userData.flies = true; put(veil, 0.82, 0.56, 0.3);

  const CLOUDS = [[0.55, 0.9, 1], [1.2, 0.9, 0.85], [1.1, 0.53, 0.6]], puff = still(u, [[0, 0, 0.06], [-0.065, -0.012, 0.043], [0.065, -0.012, 0.047], [0.025, 0.026, 0.045], [-0.03, 0.022, 0.038], [0.115, -0.024, 0.028]].map(([a, b, r]) => [ball(r, a, b, 0, 1, 0.8, 0.35), 0xffffff]), 'cloud', { glow: 0.75 });
  const many = (m, n, name) => { const x = add(new THREE.InstancedMesh(m.geometry, m.material, n)); x.name = name; x.frustumCulled = false; return x; };
  const clouds = many(puff, 3, 'clouds');
  const W = woodpecker(u); add(W.group); W.group.scale.setScalar(1.15);
  const chips = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.014 * u, 0.008 * u, 0.006 * u), new THREE.MeshBasicMaterial({ color: 0xf0c888 }), 6)); chips.name = 'chips'; chips.frustumCulled = false;
  const Sq = squirrel(u); add(Sq.group); Sq.group.scale.setScalar(1.15);
  const bees = many(bee(u), 2, 'bees'); bees.userData.flies = true;
  const kt = add(kite(u));
  const tail = add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.012 * u).scale(1.6, 0.7, 0.4), new THREE.MeshBasicMaterial({ color: 0x2868e0 }), 5)); tail.name = 'kite-tail'; tail.frustumCulled = false;
  const string = add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(12)].map(() => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xffffff }))); string.name = 'string'; string.frustumCulled = false; string.userData.flies = true;
  const p = u * 0.4, boy = toy(p, { age: 'child', hair: 'short', hairColor: 'brown', outfit: 'tee', shorts: true, top: 0xe0582a, bottom: 0x2a4a8a }); add(boy.group);
  const Cw = cow(u); add(Cw.group);

  const sh = add(new THREE.InstancedMesh(new THREE.CircleGeometry(0.5 * u, 32).rotateX(-Math.PI / 2 + 0.2), new THREE.MeshBasicMaterial({ color: 0x0a2808, transparent: true, opacity: 0.4, depthWrite: false }), 3)); sh.name = 'shadows'; sh.frustumCulled = false;

  const Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const night = between(v, 3.35, 4.0) - between(v, 4.95, 5.75), N = EASE.smooth(Math.max(0, night)), day = 1 - N;
    veil.material.uniforms.k.value = 0.78 * N;
    // the sun sinks for the short night and climbs again
    const sx = 0.3, sy = lerp(0.97, 0.3, N);
    put(sun, sx, sy, -0.34); rays.rotation.z = 0.2 * Math.sin(v / LOOP * TAU); sun.scale.setScalar(1 + 0.025 * Math.sin(v / LOOP * TAU * 4));
    sun.visible = N < 0.96; put(halo, sx, sy, -0.36); halo.set(0.85 * day);
    put(moon, 0.33, lerp(0.75, 0.98, N), 0.3); moon.material.opacity = N; moon.visible = N > 0.02;
    stars.material.opacity = N * (0.85 + 0.15 * Math.sin(v * 3)); stars.visible = N > 0.02;
    CLOUDS.forEach(([x, y, k], i) => { clouds.setMatrixAt(i, M.compose(P.copy(L(x + 0.045 * Math.sin(v / LOOP * TAU + i * 2), y, -0.39)), Q.identity(), S.setScalar(k))); });
    clouds.instanceMatrix.needsUpdate = true;

    // the owl
    const breathe = Math.sin(v / LOOP * TAU * 4), yawn = inOut(v, 5.55, 0.35, 6.15, 0.3);
    put(O.group, OX, OY + 0.004 * breathe, OZ);
    O.body.scale.set(1 + 0.012 * breathe - 0.02 * yawn, 1 + 0.025 * breathe + 0.05 * yawn, 1);
    O.group.rotation.z = wobble(v, 1.3, 0.5, 4) * 0.06 + 0.07 * inOut(v, 7.0, 0.8, 9.6, 0.4) * day;
    O.group.rotation.x = -0.14 * yawn;
    const peek = inOut(v, 1.9, 0.25, 2.55, 0.15) * 0.24, wide = EASE.back(between(v, 3.95, 4.2)) * (1 - between(v, 5.25, 5.55));
    O.eyes.forEach((e, i) => { const k = Math.max(wide, i === 1 ? peek : 0); e.scale.set(1 + 0.12 * wide, Math.max(0.001, k * (1 + 0.12 * wide)), 1); e.visible = k > 0.03; e.position.x = (i ? 1 : -1) * 0.047 * u + (i === 1 ? -0.006 * u * inOut(v, 2.15, 0.15, 2.45, 0.1) : 0); });
    O.lids.visible = wide < 0.05;
    O.jaw.position.y = (-0.026 - 0.024 * yawn) * u;
    // the leaf mask: up while it peeks and all night, down to sleep
    const up = inOut(v, 1.35, 0.4, 2.8, 0.4) + between(v, 3.75, 4.05) * (1 - between(v, 6.55, 7.05));
    const flap = wobble(v, 3.2, 0.5, 4) + wobble(v, 7.05, 0.6, 3);
    put(leaf, OX + 0.012 * up, OY + 0.09 + 0.153 * up + 0.004 * breathe - 0.012 * (1 - up), OZ + 0.145 - 0.01 * up);
    leaf.rotation.set(-0.2 * up, 0, lerp(-0.09, 0.3, up) + flap * 0.09 + O.group.rotation.z); leaf.renderOrder = 0;
    O.wings[0].rotation.z = -0.1 * bump(v, 5.55, 0.9) - 0.5 * yawn;
    O.wings[1].rotation.z = Math.max(2.45 * (inOut(v, 1.1, 0.3, 1.75, 0.35) + inOut(v, 2.65, 0.25, 3.15, 0.35) + inOut(v, 6.35, 0.3, 6.95, 0.4)), 0.5 * yawn);

    // the woodpecker hammers in bursts just above the owl
    const burst = Math.max(0, Math.min(1, Math.sin(v / LOOP * TAU * 5) * 3)) * day, peck = Math.abs(Math.sin(v * Math.PI * 7)) * burst;
    put(W.group, 0.855, 0.765, hz + 0.03); W.head.rotation.z = lerp(-0.35, 0.3, peck); W.head.position.x = (0.045 - 0.014 * peck) * u;
    for (let i = 0; i < 6; i++) { const k = (v * 1.7 + i / 6) % 1; P.copy(L(0.82 + (i % 2 ? 0.1 : -0.06) * k * (0.5 + rand(i, 2)), 0.805 - 0.2 * k * k + 0.05 * k, hz + 0.07)); Q.setFromEuler(E.set(0, 0, k * 9 + i)); S.setScalar(burst > 0.5 ? 1 - k : 0.001); chips.setMatrixAt(i, M.compose(P, Q, S)); }
    chips.instanceMatrix.needsUpdate = true;
    // the squirrel on its branch, cracking a nut
    put(Sq.group, 1.12, 0.755, -0.05); const chew = Math.sin(v / LOOP * TAU * 28) * day;
    Sq.head.rotation.z = 0.12 + 0.09 * chew; Sq.nut.position.y = (0.074 + 0.004 * chew + 0.015 * bump(v, 8.2, 0.4)) * u;
    Sq.group.scale.set(1.15, 1.15 * (1 - 0.04 * Math.max(0, chew)), 1.15);
    // two bees arguing
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, a = v / LOOP * TAU * 6 + i * Math.PI, push = Math.sin(v / LOOP * TAU * 11);
      P.copy(L(1.07 + s * (0.075 + 0.028 * push * s) + 0.012 * Math.cos(a), 0.485 + 0.028 * Math.sin(a * 2) * s, 0.08)); Q.setFromEuler(E.set(0, i ? 0 : Math.PI, Math.sin(a * 2) * 0.2));
      bees.setMatrixAt(i, M.compose(P, Q, S.setScalar(Math.max(0.001, day * 1.15))));
    }
    bees.instanceMatrix.needsUpdate = true;
    // the kite, its tail and string, and the boy running under it
    const sw = v / LOOP * TAU, kx = 1.22 + 0.09 * Math.sin(sw), ky = 0.93 + 0.035 * Math.sin(sw * 3);
    put(kt, kx, ky, 0.0); kt.rotation.z = -0.25 + 0.16 * Math.sin(sw * 4);
    for (let i = 0; i < 5; i++) { const k = i + 1; P.copy(L(kx + 0.014 * k + 0.012 * Math.sin(sw * 8 - k), ky - 0.085 - 0.024 * k + 0.01 * Math.sin(sw * 9 - k * 1.3), 0)); Q.setFromEuler(E.set(0, 0, Math.sin(sw * 8 - k) * 0.6 - 0.5)); tail.setMatrixAt(i, M.compose(P, Q, S.setScalar(1))); }
    tail.instanceMatrix.needsUpdate = true;
    const bx = 1.27 + 0.055 * Math.sin(sw - 0.5), bz = 0.14;
    boy.reset(); boy.idle(t, LOOP); put(boy.group, bx, floor(bz), bz); boy.group.rotation.y = -0.4 + 0.3 * Math.cos(sw - 0.5);
    boy.legs(v * 1.5, 0.45 * day); boy.face('smile', 1); boy.look(-0.1, 0.55); boy.arm('R', new THREE.Vector3(-0.17 * p, 0.55 * p, 0.12 * p), 1);
    Q.identity();
    [[0.33, 0.05, 0.16], [bx, bz, 0.09], [OX + 0.01, -0.06, 0.52]].forEach(([x, z, w], i) => sh.setMatrixAt(i, M.compose(P.copy(L(x, floor(z) + 0.012, z)), Q, S.set(w, 1, w * 0.42))));
    sh.instanceMatrix.needsUpdate = true;
    const h = boy.handPos('R').clone().applyEuler(boy.group.rotation).add(boy.group.position), end = L(kx, ky - 0.03, 0), sp = string.geometry.attributes.position;
    for (let i = 0; i < 12; i++) { const k = i / 11; sp.setXYZ(i, lerp(h.x, end.x, k), lerp(h.y, end.y, k) - 0.07 * u * 4 * k * (1 - k), lerp(h.z, end.z, k)); }
    sp.needsUpdate = true;
    // the cow and its bell
    put(Cw.group, 0.33, floor(0.05), 0.05); Cw.head.rotation.z = Math.sin(sw * 5) * 0.16 * day - 0.18 * N;
  } };
}
export const SCENES = { 'q-owl-by-day': make };
