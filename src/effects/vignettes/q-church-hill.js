// 教会 church (w1237030): a small white wooden church on a green hill by the sea, late in the day after rain. The grey
// clouds move away and the sun strikes the hill (0.6-2.2); the bell begins to swing (1.8, full by 3); doves fly out of the
// belfry, circle the tower once and go back (2.6-7.4); the doors open and candle light falls down the steps (3-4); the side
// windows throw red, blue and gold onto the grass, wandering with the sun (3.6-7.8, held). Then dusk: the windows glow
// (7.8-9), the doors close and the cloud comes back (9-10). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, beam, mist } from './scene-kit.js';
import { palette, land, church, doves, cloud, drape, ground, PEAK } from './q-church-hill-parts.js';

const LOOP = 10, TILT = 0.1, V = (x, y, z) => new THREE.Vector3(x, y, z);
const YAW = -0.62;                                                       // the church turns so that front and side both show
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0.035, 0)); set.rotation.x = TILT; group.add(set);
  const P = (x, y, z) => V(x * u, y * u, z * u);
  const pal = palette();
  const hill = land(u, pal); set.add(hill);
  const sea = hill.getObjectByName('sea').material;
  const ch = church(u, pal); ch.group.position.copy(P(PEAK.x, PEAK.h - 0.006, PEAK.z)); ch.group.rotation.y = YAW; ch.group.scale.set(1.22 * 1, 1.1, 1.22); set.add(ch.group);

  // coloured light on the grass, thrown by the three side windows: long slanting patches laid on the hill
  const patches = [0xff2440, 0x2458ff, 0xffc61c].map((color, i) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    const x0 = 0.91 + i * 0.09, z0 = 0.07 + i * 0.035;
    const geo = drape(16, 6, (a, b) => { const w = (b - 0.5) * 0.095 * Math.min(1, 1.9 * Math.sin(Math.PI * (0.12 + a * 0.76))); return [x0 + a * 0.2 + w * 0.3, z0 + a * 0.22 - w * 0.9]; }, 0.012).scale(u, u, u);
    const mesh = new THREE.Mesh(geo, m); mesh.name = 'window-light'; mesh.renderOrder = 2; set.add(mesh);
    return { mesh, m, x: x0 + 0.1, z: z0 + 0.11 };
  });
  const spill = glow(u, { color: 0xffb454, w: 0.3, h: 0.3 }); set.add(spill);
  const turn = (x, y, z) => V(x * 1.22, 0, z * 1.22).applyAxisAngle(V(0, 1, 0), YAW).add(V(PEAK.x, PEAK.h + y * 1.1, PEAK.z)).multiplyScalar(u);
  spill.position.copy(turn(0, 0.07, 0.25));
  const halo = glow(u, { color: 0xffc468, w: 0.4, h: 0.24 }); halo.position.copy(turn(0.17, 0.11, -0.035)); set.add(halo);

  const dm = pal.paint(0xffffff, { emissiveIntensity: 0.45 });
  const flock = doves(u, dm, 6); set.add(...flock);
  const one = new THREE.Object3D(), wing = new THREE.Object3D(); one.add(wing);
  const cm = new THREE.MeshStandardMaterial({ color: 0x6c7686, emissive: 0x6c7686, emissiveIntensity: 0.35, roughness: 1, transparent: true });
  const clouds = [[0.66, 0.95, 0.34, 1.0], [1.04, 0.82, 1.37, 0.95], [0.84, 0.66, 0.37, 0.8], [1.0, 1.06, 1.27, 0.7]].map(([x, y, away, s], i) => {
    const c = cloud(u, cm, i + 1); c.scale.setScalar(s); set.add(c); return { c, x, y, away };
  });
  const sun = beam(u, { len: 0.8, r0: 0.03, r1: 0.22, color: 0xffe2a0 }); sun.position.copy(P(1.34, 1.08, -0.2)); sun.rotation.z = Math.PI + 0.85; set.add(sun);
  const haze = mist(u, { color: 0xc4d4e0, w: 1.0, h: 0.16 }); haze.position.copy(P(0.85, 0.12, -0.42)); set.add(haze);

  const DIM = new THREE.Color(0.5, 0.57, 0.68), SUN = new THREE.Color(1.08, 1.0, 0.9), DUSK = new THREE.Color(0.42, 0.36, 0.58), tint = new THREE.Color();
  const warm = new THREE.Color(0xffc870), dark = new THREE.Color(0x2a1c14), cWhite = new THREE.Color(0x6c7686), cLit = new THREE.Color(0xfff0da);
  const GLASS = ch.glass.map((m) => m.color.clone());

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, k = v / LOOP;
    const clear = EASE.smooth(between(v, 0.5, 2.3)) - EASE.smooth(between(v, 8.7, 10));
    const shine = EASE.smooth(between(v, 0.9, 2.2)) - EASE.smooth(between(v, 7.7, 8.8));
    const dusk = inOut(v, 7.8, 1.1, 9.1, 0.9);
    tint.copy(DIM).lerp(SUN, shine).lerp(DUSK, dusk * 0.85);
    for (const q of pal.lit) { q.m.color.copy(q.base).multiply(tint); if (!q.m.vertexColors) q.m.emissive.copy(q.m.color); }
    sea.uniforms.k.value = k; sea.uniforms.tint.value.copy(tint);
    const candle = inOut(v, 3.0, 0.8, 9.1, 0.8), evening = EASE.smooth(between(v, 7.8, 8.8)) + 1 - EASE.smooth(between(v, 0, 1.0));
    ch.glass.forEach((m, i) => { m.color.copy(GLASS[i]).multiply(tint).lerp(warm, Math.min(1, evening) * 0.55).multiplyScalar(1 + 0.25 * shine); });
    ch.inside.color.copy(dark).lerp(warm, candle);
    halo.set(Math.min(1, evening) * 0.6, 0);
    const open = EASE.smooth(between(v, 3.0, 4.0)) - EASE.smooth(between(v, 9.0, 9.8));
    for (const { hinge, s } of ch.doors) hinge.rotation.y = s * 1.95 * open;
    spill.set(open * (0.45 + 0.4 * dusk), 0);
    // the bell: a slow start, full swing, dying away (a whole number of swings a second)
    const swing = EASE.smooth(between(v, 1.8, 3.2)) - EASE.smooth(between(v, 7.9, 9.4));
    ch.bell.rotation.z = 0.85 * swing * Math.sin((v - 1.8) * Math.PI * 1.6);
    // coloured light, wandering with the sun
    const colour = inOut(v, 3.4, 1.0, 7.7, 0.9), drift = (between(v, 3.4, 8.6) - 0.5) * 0.07;
    patches.forEach((p, i) => {
      p.m.opacity = 0.85 * colour * (0.93 + 0.07 * Math.sin(v * 2.4 + i * 2)); p.mesh.visible = p.m.opacity > 0.01;
      p.mesh.position.set(drift * u, (ground(p.x + drift, p.z) - ground(p.x, p.z)) * u, 0);
    });
    // doves: out of the belfry, once round the tower, back in
    for (let i = 0; i < 6; i++) {
      const start = 2.6 + i * 0.16, f = between(v, start, start + 4.2), out = Math.sin(Math.PI * f) ** 0.45, way = i % 2 ? 1 : -1;
      const a = Math.PI / 2 + EASE.smooth(f) * Math.PI * 2 * way + (i - 2.5) * 0.12, r = (0.3 + 0.035 * (i % 3)) * out;
      one.position.copy(P(PEAK.x + Math.cos(a) * r, PEAK.h + 0.54 + out * (0.14 + 0.055 * ((i * 2) % 5) - 0.09), PEAK.z + 0.05 + Math.sin(a) * r * 0.55));
      one.rotation.y = Math.atan2(-Math.cos(a) * 0.55 * way, -Math.sin(a) * way);
      one.scale.setScalar(f > 0 && f < 1 ? 1.25 * Math.min(1, f * 12, (1 - f) * 12) : 0);
      for (let j = 0; j < 3; j++) {
        wing.rotation.x = j ? (j === 1 ? 1 : -1) * (0.25 + 0.8 * Math.sin(v * 13 + i * 1.7)) : 0;
        one.updateMatrixWorld(true); flock[j].setMatrixAt(i, wing.matrixWorld);
      }
    }
    for (const m of flock) m.instanceMatrix.needsUpdate = true;
    cm.color.copy(cWhite).lerp(cLit, shine).lerp(DUSK, dusk * 0.6); cm.emissive.copy(cm.color); cm.opacity = lerp(0.97, 0.8, clear);
    clouds.forEach(({ c, x, y, away }, i) => c.position.copy(P(lerp(x, away, clear) + 0.012 * Math.sin(k * Math.PI * 2 + i), y, -0.3 - i * 0.012)));
    sun.set(0.5 * shine * (1 - dusk), k); haze.set(0.5, k);
  } };
}
export const SCENES = { 'q-church-hill': make };
