// 交通 "traffic; transportation" (w1272280): a round model town, cut open at the front. Everything runs at once like
// clockwork: a yellow tram round the plaza, a red double-decker over two stone bridges, a white train on the viaduct,
// a ferry on the river, cars and bicycles that wait at a zebra (2.4-4.8) while people cross, and a metro that glides into
// the tiled station below ground (in by 3.0, out from 6.6). Five coloured lines draw themselves into the plaza at 0.8,
// 1.7, 2.6, 3.5, 4.4 and all glow together until 8.2, then fade. Loop 9 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { base, ground, vehicle, curve, rounded, bridgeY, viaductPts, TILT, FRONT, TOP } from './q-town-transport-parts.js';

const LOOP = 9, mod = (a, n = 1) => ((a % n) + n) % n;
// a vehicle may only show between two places along its way (in the town group's x)
function clipped(mesh, lo, hi, u) {
  const shift = { value: 0 };
  mesh.material = mesh.material.clone();
  mesh.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uShift: shift, uLo: { value: lo * u }, uHi: { value: hi * u } });
    s.vertexShader = 'uniform float uShift; varying float vCx;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCx = position.z + uShift;');
    s.fragmentShader = 'uniform float uLo, uHi; varying float vCx;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n if (vCx < uLo || vCx > uHi) discard;');
  };
  return (x) => { shift.value = x * u; };
}
function chain(list) {
  const pos = [], idx = []; let base = 0;
  for (const g of list) { pos.push(...g.attributes.position.array); for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(idx); return out;
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const model = new THREE.Group(); model.name = 'model'; model.position.copy(L(0.85, 0, 0)); model.scale.setScalar(1.12); group.add(model);
  const town = new THREE.Group(); town.name = 'town'; town.position.set(0, TOP * u, FRONT * u); town.rotation.x = TILT; model.add(town);
  model.add(base(u)); town.add(ground(u));
  const add = (kind, colour, parent = town) => { const m = vehicle(u, kind, colour); m.rotation.order = 'YXZ'; parent.add(m); return m; };
  const tramWay = curve([...Array(16).keys()].map((i) => [0.07 + Math.cos(i / 16 * 6.283) * 0.165, -0.3 - Math.sin(i / 16 * 6.283) * 0.12]));
  const busWay = curve(rounded(-0.44, -0.17, -0.44, -0.13)), carWay = curve(rounded(-0.135, 0.38, -0.475, -0.07, 0.08));
  const trams = [add('tram'), add('tram')], bus = add('bus');
  const queue = [add('car', 0x2868d8), add('bike', 0xe86820), add('car', 0x22a070)], others = [add('car', 0xf2f0ea), add('bike', 0x8844c0)];
  const trainWay = curve(viaductPts(), 0.112, false), train = [add('train'), add('train'), add('train')];
  const ferry = add('ferry');
  const metro = [add('metro', 0, model), add('metro', 0, model)].map((m) => ({ m, set: clipped(m, -0.43, 0.43, u) }));
  // where the car way crosses the zebra (x 0.2 on the front side)
  let zebra = 0; for (let i = 0, best = 9; i < 600; i++) { const p = carWay.getPointAt(i / 600), d = Math.hypot(p.x - 0.2, p.z + 0.07); if (d < best) { best = d; zebra = i / 600; } }
  const dir = Math.sign(carWay.getTangentAt(zebra).x) || 1, len = carWay.getLength();
  const tan = new THREE.Vector3(), pos = new THREE.Vector3();
  const drive = (mesh, way, s, lift = 0, back = 1, hump = false) => {
    way.getPointAt(mod(s), pos); way.getTangentAt(mod(s), tan).multiplyScalar(back);
    const h = hump ? bridgeY(pos.x) : 0, slope = hump ? (bridgeY(pos.x + 0.01) - bridgeY(pos.x - 0.01)) / 0.02 * Math.sign(tan.x) * Math.min(1, Math.abs(tan.x) * 2) : 0;
    mesh.position.set(pos.x * u, (pos.y + lift + h) * u, pos.z * u); mesh.rotation.set(-Math.atan(slope), Math.atan2(tan.x, tan.z), 0);
  };
  // the five lines, each ending in the plaza
  const hubY = 0.018, P = [0.07, -0.3];
  const lineDefs = [
    { c: 0xffd000, at: 0.8, paths: [tramWay.getSpacedPoints(48).map((p) => [p.x, p.z]).concat([[0.235, -0.3], P])] },
    { c: 0xff2a20, at: 1.7, paths: [busWay.getSpacedPoints(48).map((p) => [p.x, p.z]), [[-0.17, -0.27], [-0.09, -0.285], P]] },
    { c: 0xc040ff, at: 2.6, paths: [viaductPts().map(([x, z]) => [x, z, 0.158]), [[0.0, -0.615, 0.158], [0.005, -0.52, 0.06], [0.04, -0.4], P]] },
    { c: 0xff2fa8, at: 3.5, paths: [[[-0.315, -0.04], [-0.315, -0.2], [-0.315, -0.36], [-0.315, -0.54]], [[-0.315, -0.36], [-0.14, -0.37], [-0.03, -0.34], P]] },
    { c: 0x00e858, at: 4.4, paths: [[[-0.4, 0.004, 'u'], [0.07, 0.004, 'u']], [[0.55, 0.004, 'u'], [0.07, 0.004, 'u']], [[0.07, 0.004, 'u'], [0.07, -0.001, 'e'], [0.07, -0.1], [0.07, -0.2], P]] },
  ];
  const s = Math.sin(TILT), c = Math.cos(TILT);
  const lines = lineDefs.map((d, n) => {
    const mat = new THREE.MeshBasicMaterial({ color: d.c, transparent: true, toneMapped: false }), halo = new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
    const ways = d.paths.map((pts) => {
      // 'u': under ground, on the cut face; the others lie on the tilted town
      const v = pts.map(([x, z, h]) => {
        if (h === 'u') return new THREE.Vector3(x > 0.45 ? 0.43 : x, 0.206, FRONT + 0.012);
        const y = h === 'e' ? hubY : h ?? hubY + n * 0.0012 + (n === 1 ? bridgeY(x) : 0);
        return new THREE.Vector3(x, TOP + y * c - z * s, FRONT + y * s + z * c);
      });
      return new THREE.CatmullRomCurve3(v.map((p) => p.multiplyScalar(u)), false, 'centripetal');
    });
    // one mesh for all of a line's paths: they draw one after the other
    const parts = [[0.0082, mat], [0.017, halo]].map(([r, m]) => { const mesh = new THREE.Mesh(chain(ways.map((w) => new THREE.TubeGeometry(w, 90, r * u, 6))), m); mesh.name = `line-${n}`; model.add(mesh); return mesh; });
    return { at: d.at, mat, halo, parts };
  });
  // little people: in the plaza, and two groups that change places over the zebra
  const skin = many([[G.sphere(0.012 * u, 0, 0.052 * u, 0), 0xf0c4a0]], 14, 0.4);
  const coats = [0xe0483c, 0x3468d0, 0xf0a828, 0x8a50b8].map((col) => many([[G.capsule(0.0115 * u, 0.022 * u, 0, 0.022 * u, 0), col]], 14, 0.45));
  [skin, ...coats].forEach((m, i) => { m.name = `folk-${i}`; town.add(m); });
  const person = (i, x, y, z) => { skin.set(i, x * u, y * u, z * u, 1); coats.forEach((m, k) => m.set(i, x * u, y * u, z * u, i % 4 === k ? 1 : 0)); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, f = v / LOOP;
    trams.forEach((m, i) => drive(m, tramWay, f - i * 0.142, 0.006));
    drive(bus, busWay, f + 0.6, 0.005, 1, true);
    // the queue waits at the zebra from 2.4 to 4.8, then goes once round
    const go = EASE.smooth(between(mod(v - 4.8, LOOP), 0, 6.6)) * 0.55 + between(mod(v - 4.8, LOOP), 0, 6.6) * 0.45;
    queue.forEach((m, i) => drive(m, carWay, zebra + dir * (go - (0.06 + i * 0.125) / len), 0.005, dir));
    others.forEach((m, i) => drive(m, carWay, zebra + dir * (go - (0.06 + 0.45 * len + i * 0.15) / len), 0.005, dir));
    train.forEach((m, i) => { const q = mod(f * 2 + 0.3) * 1.7 - 0.1 - i * 0.155; m.visible = q > 0.02 && q < 0.98; if (m.visible) drive(m, trainWay, q, 0.004); });
    const z = -0.3 + 0.22 * Math.cos(f * Math.PI * 2);
    ferry.position.set(-0.315 * u, (0.004 + Math.sin(f * 6.283 * 6) * 0.0015) * u, z * u); ferry.rotation.set(0, 0, 0);
    // the metro: glides in from the left, waits, leaves to the right
    const mx = v < 6.6 ? lerp(-0.66, 0.07, EASE.out(between(v, 0.6, 3.2))) : lerp(0.07, 0.8, EASE.in(between(v, 6.6, 8.6)));
    metro.forEach(({ m, set }, i) => { const x = mx + (i ? -0.087 : 0.087); m.position.set(x * u, 0.042 * u, (FRONT - 0.05) * u); m.rotation.set(0, Math.PI / 2, 0); set(x); m.visible = x > -0.58 && x < 0.58; });
    const fade = 1 - EASE.smooth(between(v, 8.2, 8.95));
    for (const l of lines) {
      const k = EASE.smooth(between(v, l.at, l.at + 0.85));
      l.mat.opacity = fade; l.halo.opacity = fade * (0.28 + 0.1 * Math.sin(f * 6.283 * 6));
      for (const p of l.parts) { p.visible = k > 0 && fade > 0.01; p.geometry.setDrawRange(0, Math.floor(k * p.geometry.index.count / 36) * 36); }
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.283 + f * 6.283 * (i % 2 ? 1 : -1), r = i % 2 ? 0.078 : 0.048;
      person(i, 0.07 + Math.cos(a) * r, 0.005 + Math.abs(Math.sin(f * 6.283 * 14 + i)) * 0.003, -0.3 + Math.sin(a) * r * 0.75);
    }
    // two groups swap sides over the zebra; the pairs look alike, so the loop closes
    const cross = EASE.smooth(between(v, 2.6, 4.6)), hop = Math.abs(Math.sin(v * 11)) * 0.005 * inOut(v, 2.6, 0.2, 4.4, 0.2);
    skin.set(6, 0, 0, 0, 0); skin.set(7, 0, 0, 0, 0); coats.forEach((m) => { m.set(6, 0, 0, 0, 0); m.set(7, 0, 0, 0, 0); });
    for (let i = 0; i < 6; i++) { const near = i < 3, x = 0.17 + (i % 3) * 0.03; person(8 + i, x + (near ? 0 : 0.012) * (1 - cross) + (near ? 0.012 : 0) * cross, 0.008 + hop, near ? lerp(-0.012, -0.13, cross) : lerp(-0.13, -0.012, cross)); }
    [skin, ...coats].forEach((m) => m.commit());
  } };
}
export const SCENES = { 'q-town-transport': make };
