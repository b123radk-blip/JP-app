// 町 town (w1603990): the whole of a small town seen from a hill at dusk, a warm huddle in dark countryside. 10 s loop:
// 0-0.7 only the last blue light on the roofs; 0.7-3.3 street lamps come on lane after lane; 2.4-6 windows light in ones
// and twos, then the tower; cars creep along the streets all loop; smoke rises from two chimneys; 6-8 the whole town
// glows (hold); 8.2-9.8 the lights go down gently, and the loop closes.
import * as THREE from 'three';
import { acts, inOut, rand } from './timeline.js';
import { places } from './helpers.js';
import { HOUSES, LAMPS, STREETS, SQUARE, TOWER, ground, land, roads, houses, trees, tower, lampPosts, softDisc, additive, put, tint, std, flat } from './q-town-lights-parts.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { pillow, ball } from './toy-people-kit.js';

const LOOP = 10, TILT = 0.68;
const DARK = new THREE.Color(0x1a2338), WARM = new THREE.Color(0xffac48), PALE = new THREE.Color(0xffcc78), BULB = new THREE.Color(0xffe6b0), OFF = new THREE.Color(0x3a4256);
const CARS = [{ lane: 0, off: 0.12, dir: 1 }, { lane: 0, off: 0.62, dir: -1 }, { lane: 2, off: 0.3, dir: 1 }];

// a small rounded car, nose toward +z, with its own lights and the light it throws on the road
function car(i, map) {
  const g = new THREE.Group(); g.name = `car-${i}`;
  const paint = [0x8fa6c8, 0xa85a50, 0xc8c4b8][i];
  const body = new THREE.Mesh(mergeColored([
    [pillow(0.042, 0.022, 0.078, 0.45).translate(0, 0.019, 0), paint], [pillow(0.038, 0.022, 0.042, 0.6).translate(0, 0.033, -0.006), paint],
    [pillow(0.0395, 0.012, 0.032, 0.4).translate(0, 0.036, -0.006), 0x1c2636],
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [ball(0.01, x * 0.019, 0.01, z * 0.024, 0.6, 1, 1, 10), 0x14161c])),
  ]), std({ vertexColors: true, roughness: 0.4 }));
  body.name = `car-body-${i}`; g.add(body);
  const lamps = new THREE.Mesh(mergeColored([-1, 1].flatMap((x) => [[ball(0.0065, x * 0.012, 0.021, 0.038, 1, 1, 0.7, 10), 0xfff0c0], [ball(0.0045, x * 0.013, 0.022, -0.039, 1, 1, 0.6, 8), 0xff4030]])), flat({ vertexColors: true }));
  lamps.name = `car-lamps-${i}`; g.add(lamps);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.15).rotateX(-Math.PI / 2), flat({ map, color: 0xffdc90, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.set(0, 0.006, 0.09); beam.name = `car-beam-${i}`; g.add(beam);
  return { group: g, lamps, beam };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const town = new THREE.Group(); town.name = 'town'; group.add(town);
  town.position.copy(L(0.82, 0.43, -0.03)); town.rotation.x = TILT; town.scale.setScalar(u);
  const H = houses(), T = tower(), P = lampPosts(), disc = softDisc();
  town.add(land(), ...roads(), ...H.meshes, trees(), T.group, P.posts, P.bulbs);
  // light: pools on the street, halos round the lanterns, a warm breath over the whole huddle
  const pools = additive('lamp-pools', new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), LAMPS.length, disc);
  const halos = additive('lamp-halos', new THREE.PlaneGeometry(1, 1), LAMPS.length, disc);
  LAMPS.forEach((l, i) => {
    const y = ground(l.x, l.z);
    put(pools, i, l.x, y + 0.009 + i * 0.00005, l.z, 0.16, 1, 0.16); put(halos, i, l.x, y + 0.064, l.z + 0.006, 0.062, 0.062, 1, 0, -TILT);
    tint(pools, i, 0); tint(halos, i, 0);
  });
  const glow = additive('town-glow', new THREE.PlaneGeometry(1.15, 0.95).rotateX(-Math.PI / 2), 1, disc);
  put(glow, 0, 0, 0.02, -0.02, 1, 1, 1); tint(glow, 0, 0);
  const panesGlow = additive('window-glow', new THREE.PlaneGeometry(0.07, 0.07), H.windows.length, disc);
  H.windows.forEach((w, i) => { put(panesGlow, i, w.x + Math.sin(w.ry) * 0.004, w.y, w.z + Math.cos(w.ry) * 0.004, 1, 1, 1, w.ry); tint(panesGlow, i, 0); });
  town.add(pools, halos, glow, panesGlow);
  const cars = CARS.map((c, i) => { const o = car(i, disc); town.add(o.group); return { ...o, ...c }; });
  // smoke from two chimneys (the ones nearest to these spots)
  const stacks = [[-0.42, -0.12], [0.46, 0.14]].map(([x, z]) => HOUSES.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a)).chimney);
  const smoke = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0x9aa4c0, transparent: true, opacity: 0.2, depthWrite: false }), 24);
  smoke.name = 'smoke'; smoke.frustumCulled = false; smoke.userData.flies = true; town.add(smoke);
  // when each window lights and goes dark: house by house, the two front ones apart
  const order = HOUSES.map((h, i) => i).sort((a, b) => rand(a, 31) - rand(b, 31)), rank = []; order.forEach((h, k) => { rank[h] = k / order.length; });
  const win = H.windows.map((w, i) => {
    const later = rand(i, 32), used = w.k % 8 < 2 ? later < 0.92 : later < 0.6;
    return { used, on: 2.4 + rank[w.house] * 3 + (w.k % 8 ? 0.35 + later * 0.5 : 0), off: 8.2 + rand(w.house, 33) * 0.8 + later * 0.2 };
  });
  const base = HOUSES.map((h, i) => { const c = new THREE.Color(); H.walls.getColorAt(i, c); return c; });
  const c = new THREE.Color(), p = new THREE.Vector3(), d = new THREE.Vector3(), dirty = (m) => { m.instanceColor.needsUpdate = true; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    let lit = 0;
    LAMPS.forEach((l, i) => {
      const k = inOut(v, l.on, 0.3, 8.6 + (l.on - 0.7) * 0.25, 0.6); lit += k / LAMPS.length;
      P.bulbs.setColorAt(i, c.copy(OFF).lerp(BULB, k));
      pools.setColorAt(i, c.set(0xffa040).multiplyScalar(0.62 * k));
      halos.setColorAt(i, c.set(0xffb458).multiplyScalar(0.8 * k));
    });
    const houseLit = new Array(HOUSES.length).fill(0);
    let home = 0;
    win.forEach((w, i) => {
      const k = w.used ? inOut(v, w.on, 0.22, w.off, 0.45) : 0;
      houseLit[H.windows[i].house] += k / 3; home += k / win.length;
      H.panes.setColorAt(i, c.copy(DARK).lerp(rand(i, 34) > 0.7 ? PALE : WARM, k));
      panesGlow.setColorAt(i, c.set(0xff9a30).multiplyScalar(0.45 * k));
    });
    base.forEach((b, i) => { const k = Math.min(1, houseLit[i]) * 0.6 + lit * 0.4; H.walls.setColorAt(i, c.setRGB(b.r * (1 + 0.45 * k), b.g * (1 + 0.14 * k), b.b * (1 - 0.18 * k))); });
    glow.setColorAt(0, c.set(0xff9030).multiplyScalar(0.11 * lit + 0.2 * home));
    for (const m of [P.bulbs, pools, halos, H.panes, H.walls, glow, panesGlow]) dirty(m);
    T.windows.material.color.copy(DARK).lerp(WARM, inOut(v, 5.4, 0.5, 8.9, 0.6));
    const night = inOut(v, 0.5, 1.2, 8.8, 1.0);
    for (const o of cars) {
      const s = STREETS[o.lane], f = (v / LOOP + o.off) % 1, at = 0.17 + 0.66 * (o.dir > 0 ? f : 1 - f);   // only inside the town: the streets run on into the dark
      s.getPointAt(at, p); s.getTangentAt(at, d).multiplyScalar(o.dir);
      const x = p.x - d.z * 0.013, z = p.z + d.x * 0.013, edge = Math.min(1, f / 0.08, (1 - f) / 0.08);
      o.group.position.set(x, ground(x, z) + 0.002, z); o.group.rotation.y = Math.atan2(d.x, d.z); o.group.scale.setScalar(Math.max(1e-3, edge));
      o.lamps.material.color.setScalar(0.45 + 0.55 * night); o.beam.material.opacity = 0.25 + 0.75 * night;
    }
    const puff = inOut(v, 3.2, 1.2, 8.4, 1.4);
    for (let i = 0; i < 24; i++) {
      const [x, y, z] = stacks[i < 12 ? 0 : 1], f = (v / 3.333 + (i % 12) / 12) % 1, s = puff * Math.sin(Math.PI * f) ** 0.5 * (0.008 + 0.018 * f);
      put(smoke, i, x + 0.07 * f * f + 0.008 * Math.sin(f * 9 + i), y + 0.17 * f, z - 0.02 * f, Math.max(1e-4, s), Math.max(1e-4, s * 0.85), Math.max(1e-4, s));
    }
    smoke.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-town-lights': make };
