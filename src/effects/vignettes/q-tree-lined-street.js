// 通り street (w1432920): an old town street running straight away to a fountain, two rows of plane trees meeting overhead.
// It breathes through a year, loop 10 s: 0-1.6 spring (tender green, blossom); 2-3.6 summer (deep shade, sun spots, a
// cyclist); 4.1-7.3 gold, leaves sail down, a sweeper heaps them (the long hold); 7.8-9 bare, lamps in blue dusk, snow;
// 9.5 green again. People walk and turn into doors; a dog carries a long loaf home.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader } from './scene-kit.js';
import { place, road, houses, trees, furniture, walker, dog, cyclist, broom, leafClump, branches, TREES, BLOCKS } from './q-tree-lined-street-parts.js';

const LOOP = 10, TAU = Math.PI * 2;
const col = (h) => new THREE.Color(h);
const SPRING = [col(0xa6dc5a), col(0x8fd04c), col(0xc2e86e)], SUMMER = [col(0x2f7d34), col(0x3f9440), col(0x226a32)], GOLD = [col(0xf0ae10), col(0xdf6c0c), col(0xf6c626)];
const PINK = [col(0xffc2d6), col(0xffe6ee), col(0xff9fc0)];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'street-world'; world.position.copy(L(0, 0, 0)); group.add(world);
  const still = [road(u), houses(u), trees(u), furniture(u)];
  world.add(...still);

  const dummy = new THREE.Object3D(), c = new THREE.Color();
  const swarm = (geo, mat, n, name) => {
    const m = new THREE.InstancedMesh(geo, mat, n); m.name = name; m.frustumCulled = false; m.userData.flies = true; world.add(m);
    m.put = (i, x, y, z, s, rx = 0, ry = 0, rz = 0, sy = s) => { dummy.position.set(x * u, y * u, z * u); dummy.rotation.set(rx, ry, rz); dummy.scale.set(s * u, sy * u, s * u); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); };
    return m;
  };
  const leafMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x000000, roughness: 0.8, side: THREE.DoubleSide });
  const glowing = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.3;'); }; return m; };

  // the canopy: clumps along the limbs of every tree
  const spots = [];
  let n = 0;
  for (const s of [-1, 1]) for (const d of TREES) for (let i = 0; i < 74; i++, n++) {
    const B = branches(s, d), b = B[[0, 0, 1, 2, 3, 0][i % 6]], f = 0.25 + 0.75 * rand(n, 1), k = Math.min(b.length - 2, Math.floor(f * (b.length - 1))), g = f * (b.length - 1) - k;
    const X = lerp(b[k][0], b[k + 1][0], g) + (rand(n, 2) - 0.5) * 0.13, Y = lerp(b[k][1], b[k + 1][1], g) + (rand(n, 3) - 0.42) * 0.14, D = Math.max(0.01, d + (rand(n, 4) - 0.5) * 0.13);
    const [x, y, z, sc] = place(X, Math.max(0.79, Math.min(1.12, Y)), D);
    spots.push({ x, y, z, sc, k: n % 3, r: rand(n, 5) * TAU, bloom: n % 4 === 0 });
  }
  const canopy = swarm(leafClump(), glowing(leafMat()), spots.length, 'canopy');

  const fallen = swarm(leafClump(), glowing(leafMat()), 150, 'falling-leaves');
  const ball = new THREE.SphereGeometry(1, 8, 6);
  const flakes = swarm(ball, new THREE.MeshBasicMaterial({ color: 0xffffff }), 80, 'snow');
  const bulbs = swarm(ball, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 5 * 11 + 4, 'lamp-chain');
  const halos = swarm(ball, new THREE.MeshBasicMaterial({ color: 0xffa93a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }), 5 * 11 + 4, 'lamp-halos');
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffc840, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const suns = swarm(ball, sunMat, 34, 'sun-spots');

  // the sky behind the far end turns to blue dusk
  const skyMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 q; uniform float k; void main(){ vec2 p = (q - 0.5) * 2.0; float a = 1.0 - smoothstep(0.15, 1.0, length(p * vec2(1.0, 0.92))); gl_FragColor = vec4(mix(vec3(0.16, 0.2, 0.42), vec3(0.05, 0.07, 0.2), q.y), a * k); }' });
  const dusk = new THREE.Mesh(new THREE.PlaneGeometry(2.1 * u, 1.9 * u), skyMat); dusk.name = 'dusk-sky'; dusk.position.set(0.84 * u, 0.6 * u, -0.43 * u); dusk.renderOrder = -1; world.add(dusk);

  const people = [
    { w: walker(u, 0xc8453c, 0x3a3f55, 0x3a2418, 'woman'), from: [-0.66, 0.02], mid: [-0.2, 0.1], end: [-0.2, 0.4], to: [-0.7, 0.48], off: 0.12 },
    { w: walker(u, 0x2f62a8, 0x54402c, 0x1e1a1a, 'man'), from: [0.66, 0.6], mid: [0.22, 0.5], end: [0.18, 0.14], to: [0.72, 0.1], off: 0.55 },
    { w: walker(u, 0x3f8a5a, 0x2d2d38, 0xb8b4ac, 'elder'), from: [-0.66, 0.75], mid: [-0.45, 0.62], end: [-0.45, 0.28], to: [-0.7, 0.2], off: 0.8 },
  ];
  for (const p of people) { world.add(p.w.g); p.fade = fader(p.w.g); }
  const pup = dog(u); world.add(pup.g); const fadePup = fader(pup.g);
  const bike = cyclist(u); world.add(bike.g); const fadeBike = fader(bike.g);
  const sweep = walker(u, 0xf0902a, 0x35507a, 0x3a2418, 'sweeper'); world.add(sweep.g); const fadeSweep = fader(sweep.g);
  const brush = broom(u); sweep.g.add(brush);

  const put = (obj, X, Y, d, grow = 1) => { const [x, y, z, s] = place(X, Y, d); obj.position.set(x * u, y * u, z * u); obj.scale.setScalar(s * grow); };
  const heading = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1]) * 1.6);
  const CUT = [0, 0.2, 0.8, 1], HOME = { from: [0.62, 0.05], mid: [0.36, 0.03], end: [-0.32, 0.04], to: [-0.56, 0.06] };
  const walk = (obj, p, q, Y, grow) => {                              // three legs of a walk, turning smoothly at the corners
    const path = [p.from, p.mid, p.end, p.to], i = q < CUT[1] ? 0 : q < CUT[2] ? 1 : 2, f = (q - CUT[i]) / (CUT[i + 1] - CUT[i]);
    put(obj, lerp(path[i][0], path[i + 1][0], f), Y, lerp(path[i][1], path[i + 1][1], f), grow);
    let h = heading(path[0], path[1]);
    for (let c = 1; c < 3; c++) {
      let turn = heading(path[c], path[c + 1]) - heading(path[c - 1], path[c]);
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      h += turn * EASE.smooth(between(q, CUT[c] - 0.04, CUT[c] + 0.04));
    }
    obj.rotation.y = h;
  };
  const tint = col(0xffffff), DUSK = col(0x6876b0), WHITE = col(0xffffff);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const S = (a, b) => EASE.smooth(between(v, a, b));
    // season weights, summing to 1
    const su = S(1.6, 2.2) * (1 - S(3.6, 4.3)), au = S(3.6, 4.3) * (1 - S(7.3, 7.9)), wi = S(7.3, 7.9) * (1 - S(9.0, 9.7)), sp = Math.max(0, 1 - su - au - wi);
    tint.copy(WHITE).lerp(DUSK, wi);
    for (const m of still) { m.material.color.copy(tint); m.material.emissiveIntensity = 1 - 0.55 * wi; }
    skyMat.uniforms.k.value = 0.96 * wi;

    const leafy = 1 - wi;
    spots.forEach((p, i) => {
      const sway = 0.12 * Math.sin(TAU * 3 * t / LOOP + p.r);
      const s = p.sc * (sp * 0.95 + su * 1.3 + au * 1.18) * 1.12 + 1e-4;
      canopy.put(i, p.x, p.y, p.z, s, 0, sway, p.r + sway * 0.5);
      c.setRGB(0, 0, 0);
      const mix = (col3, w) => { c.r += col3.r * w; c.g += col3.g * w; c.b += col3.b * w; };
      mix(p.bloom ? PINK[p.k] : SPRING[p.k], sp + (leafy < 0.5 ? wi : 0)); mix(SUMMER[p.k], su); mix(GOLD[p.k], au + (leafy >= 0.5 ? wi : 0));
      canopy.setColorAt(i, c);
    });
    canopy.instanceMatrix.needsUpdate = true; canopy.instanceColor.needsUpdate = true;

    // gold leaves sail down, then lie; the sweeper's heap grows
    const lie = S(4.0, 5.6) * (1 - S(7.4, 8.0));
    for (let i = 0; i < 150; i++) {
      let X = (rand(i, 7) - 0.5) * 1.1, d = 0.02 + rand(i, 8) ** 1.4 * 0.85, x, y, z, s, spin = rand(i, 9) * TAU, air = i < 70;
      if (air) {
        const p = (v / 2 + rand(i, 10)) % 1;
        [x, y, z, s] = place(X + 0.05 * Math.sin(p * 9 + spin), 0.98 * (1 - p), d);
        s *= S(4.1, 4.7) * (1 - S(6.9, 7.5)) * Math.min(1, p * 6, (1 - p) * 8);
        fallen.put(i, x, y, z, s * 0.62 + 1e-4, p * 7 + spin, p * 5, spin);
      } else {
        const heaped = i >= 110, g = S(4.8, 7.0);
        if (heaped) { X = -0.08 + (rand(i, 7) - 0.5) * 0.19; d = 0.14 + (rand(i, 8) - 0.5) * 0.07; }
        const h = heaped ? 0.01 + rand(i, 11) * 0.07 * g * (1 - Math.abs(X + 0.08) * 9) : 0.006;
        [x, y, z, s] = place(X, h, d);
        fallen.put(i, x, y, z, s * (heaped ? 0.85 * (0.3 + 0.7 * g) : 0.55) * lie + 1e-4, heaped ? spin : -1.25, 0, spin);
      }
      fallen.setColorAt(i, GOLD[i % 3]);
    }
    fallen.instanceMatrix.needsUpdate = true; fallen.instanceColor.needsUpdate = true;

    for (let i = 0; i < 80; i++) {
      const p = (v / 2.5 + rand(i, 12)) % 1, [x, y, z, s] = place((rand(i, 13) - 0.5) * 1.15 + 0.03 * Math.sin(p * 8 + i), 1.08 * (1 - p), rand(i, 14) * 0.8);
      flakes.put(i, x, y, z, 0.008 * s * wi * Math.min(1, p * 8) + 1e-5);
    }
    flakes.instanceMatrix.needsUpdate = true;
    // chains of warm lamps between the two rows, and the street lamps
    let b = 0;
    const lamp = (X, Y, d, r) => { const [x, y, z, s] = place(X, Y, d), on = EASE.smooth(wi); bulbs.put(b, x, y, z, r * s * on + 1e-5); halos.put(b, x, y, z, r * s * on * 3 + 1e-5); b++; };
    for (const d of TREES) for (let i = 0; i < 11; i++) { const q = i / 10 * 2 - 1; lamp(q * 0.41, 0.72 + 0.13 * q * q, d, 0.014); }
    for (const sd of [-1, 1]) for (const d of [0.15, 0.5]) lamp(sd * 0.365, 0.428, d - 0.028, 0.027);
    bulbs.instanceMatrix.needsUpdate = true; halos.instanceMatrix.needsUpdate = true;
    // sun spots wandering on the stones
    sunMat.opacity = 0.42 * su;
    for (let i = 0; i < 34; i++) {
      const X = (rand(i, 15) - 0.5) * 0.9 + 0.04 * Math.sin(TAU * t / LOOP * 2 + i), d = 0.02 + rand(i, 16) * 0.75 + 0.015 * Math.cos(TAU * t / LOOP * 2 + i * 3);
      const [x, y, z, s] = place(X, 0.014, d), r = (0.028 + rand(i, 17) * 0.03) * s;
      suns.put(i, x, y + 0.004, z, r, 0.25, 0, 0, r * 0.24);
    }
    suns.instanceMatrix.needsUpdate = true;

    // people: out of a door, along the pavement, into another door
    for (const [j, p] of people.entries()) {
      const q = (v / LOOP + p.off) % 1;
      walk(p.w.g, p, q, 0.014, 1.2);
      const step = Math.sin(TAU * (12 * v / LOOP + j / 3));
      p.w.legs[0].rotation.x = 0.55 * step; p.w.legs[1].rotation.x = -0.55 * step;
      const seen = Math.min(1, q * 16, (1 - q) * 16);
      p.fade(seen); p.w.g.visible = seen > 0.02;
    }
    // the dog trots home with the loaf, always along the same stones
    const q = (v / LOOP + 0.22) % 1;
    walk(pup.g, HOME, q, 0.004 + 0.008 * Math.abs(Math.sin(TAU * 16 * q)), 1.05); pup.g.rotation.y -= Math.PI / 2;
    const trot = 0.55 * Math.sin(TAU * 16 * q);
    pup.legs.forEach((l, i) => { l.rotation.z = (i === 0 || i === 3 ? 1 : -1) * trot; });
    const seenPup = Math.min(1, q * 14, (1 - q) * 14); fadePup(seenPup); pup.g.visible = seenPup > 0.02;
    // the cyclist, in summer
    const ride = between(v, 1.9, 4.0), bd = lerp(0.85, 0.0, ride);
    put(bike.g, -0.08 + 0.03 * Math.sin(ride * 5), 0, bd, 1.45);
    bike.legs[0].rotation.x = 0.3 * Math.sin(v * TAU * 1.6); bike.legs[1].rotation.x = -0.3 * Math.sin(v * TAU * 1.6);
    const seenBike = Math.min(between(v, 1.9, 2.3), 1 - between(v, 3.7, 4.0)); fadeBike(seenBike); bike.g.visible = seenBike > 0.02;
    // the sweeper, in autumn
    const work = 0.5 - 0.5 * Math.cos(TAU * v / 0.9);
    put(sweep.g, -0.25 + 0.025 * work, 0, 0.14, 1.4); sweep.g.rotation.y = 0.45;
    brush.position.set(0.048 * u, 0.118 * u, 0.016 * u); brush.rotation.set(-0.25, -0.3, -0.35 + 0.55 * work);
    sweep.legs[0].rotation.x = 0.2; sweep.legs[1].rotation.x = -0.15;
    const seenSweep = inOut(v, 4.2, 0.6, 7.3, 0.6); fadeSweep(seenSweep); sweep.g.visible = seenSweep > 0.02;
  } };
}
export const SCENES = { 'q-tree-lined-street': make };
