// そう: the hall (paper screens, a scroll of ink rings) and a toy with poseable arms and a knee that lifts to the side.
import * as THREE from 'three';
import { still, ball, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export function screens(u, w = 1.14, h = 0.98) {
  const g = new THREE.Group(); g.name = 'screens';
  const paper = new THREE.MeshStandardMaterial({ color: 0xf3e8d0, emissive: 0xf3e2c0, emissiveIntensity: 0.3, roughness: 0.95 });
  g.add(solid(u, paper, 'paper', rbox(w, h, 0.012, 0.004).translate(0, h / 2, 0)));
  const bars = [];
  for (let i = 0; i <= 3; i++) bars.push(rbox(0.028, h, 0.03, 0.006).translate(-w / 2 + (i * w) / 3, h / 2, 0.012));
  for (let i = 0; i < 9; i++) bars.push(rbox(0.008, h - 0.14, 0.012, 0.002).translate(-w / 2 + ((Math.floor(i / 3) + ((i % 3) + 1) / 4) * w) / 3, h / 2 + 0.06, 0.012));
  for (const [y, t] of [[0.015, 0.03], [0.15, 0.022], [0.4, 0.008], [0.65, 0.008], [h - 0.02, 0.04]]) bars.push(rbox(w, t, 0.026, 0.004).translate(0, y, 0.012));
  g.add(solid(u, mat.wood(u, 0x8a5c34), 'lattice', ...bars));
  return g;
}
// a long sweep along a curve with its own radius and colour along the way, rewritten when asked
function sweep(N, M, sets, material, name) {
  const pos = new Float32Array(sets * (N + 1) * M * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = [];
  for (let s = 0; s < sets; s++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = s * (N + 1) * M + i * M + j, b = a + M, c = s * (N + 1) * M + i * M + ((j + 1) % M), d = c + M;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material); mesh.name = name; mesh.frustumCulled = false;
  const curve = new THREE.CatmullRomCurve3([], false, 'centripetal'), p = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  mesh.write = (s, points, radius, color) => {
    curve.points = points; curve.updateArcLengths();
    for (let i = 0; i <= N; i++) {
      const f = i / N, r = radius(f), c = color(f);
      curve.getPointAt(f, p); curve.getTangentAt(f, t); a.crossVectors(t, Z).normalize(); b.crossVectors(a, t);
      for (let j = 0; j < M; j++) {
        const o = (s * (N + 1) * M + i * M + j) * 3, q = (j / M) * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q);
        const nx = a.x * cs + b.x * sn, ny = a.y * cs + b.y * sn, nz = a.z * cs + b.z * sn;
        pos[o] = p.x + nx * r; pos[o + 1] = p.y + ny * r; pos[o + 2] = p.z + nz * r; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
  return mesh;
}
// Takes over a toy's limbs: its own sleeves and hands are hidden, arms(L, R) draws both from [elbow, wrist] (in u, torso
// frame), line(L, R, k) runs a thread of light from hand to hand over them (k 0..1 along), knee(left, right) lifts a knee.
export function poser(t, u, top, skin) {
  const torso = t.group.getObjectByName('torso'), limbs = t.group.getObjectByName('toy-limbs');
  const uni = { uK: { value: 1 / u }, uU: { value: u }, uL: { value: 0 }, uR: { value: 0 }, uTop: { value: new THREE.Color(top) }, uSkin: { value: new THREE.Color(skin) } };
  const base = limbs.material, prev = base.onBeforeCompile, mt = base.clone();
  mt.userData.glow = base.userData.glow;
  mt.onBeforeCompile = (s, r) => {
    prev(s, r); Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uK, uU, uL, uR;
      vec2 turnAbout(vec2 p, vec2 c, float a){ vec2 d = p - c; return c + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec2 p = transformed.xy * uK; float side = p.x > 0. ? 1. : -1., a = (p.x > 0. ? uL : uR) * side;
        float shin = 1. - smoothstep(.15, .2, p.y), thigh = 1. - smoothstep(.27, .33, p.y);
        p = turnAbout(p, vec2(.051 * side, .175), -a * .95 * shin); p = turnAbout(p, vec2(.049 * side, .32), a * thigh); transformed.xy = p * uU; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTop, uSkin;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (distance(diffuseColor.rgb, uTop) < 0.02 || distance(diffuseColor.rgb, uSkin) < 0.02) discard;');
  };
  mt.customProgramCacheKey = () => 'so-limbs'; limbs.material = mt;
  const am = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, emissive: 0xffffff, emissiveIntensity: 0 });
  am.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = diffuseColor.rgb * 0.3;'); };
  const arms = sweep(34, 12, 2, am, 'arms'); torso.add(arms);
  const core = sweep(70, 6, 1, new THREE.MeshBasicMaterial({ color: 0xfff2a0, toneMapped: false }), 'light-line');
  const halo = sweep(70, 8, 1, new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.4, depthWrite: false }), 'light-halo');
  torso.add(core, halo);
  const C = new THREE.Color(top), S = new THREE.Color(skin), V = (x, y, z = 0) => new THREE.Vector3(x * u, y * u, z * u);
  const radius = (f) => u * (f < 0.8 ? 0.041 - 0.014 * (f / 0.8) : f < 0.9 ? 0.027 + 0.11 * (f - 0.8) : 0.038 * Math.sqrt(Math.max(0.02, 1 - ((f - 0.9) / 0.1) ** 2)));
  const points = (s, [ex, ey, wx, wy]) => {
    const d = Math.hypot(wx - ex, wy - ey) || 1, z = 0.02 + 0.11 * Math.max(0, Math.min(1, (0.14 - Math.abs(wx)) / 0.09));   // a hand before the chest comes forward
    return [V(0.08 * s, 0.205), V(ex, ey, 0.015), V(wx, wy, z), V(wx + ((wx - ex) / d) * 0.062, wy + ((wy - ey) / d) * 0.062, z)];
  };
  return {
    arms(L, R) { [L, R].forEach((q, i) => arms.write(i, points(i ? -1 : 1, q), radius, (f) => (f > 0.82 ? S : C))); },
    line(L, R, k) {
      core.visible = halo.visible = k > 0.01; if (!core.visible) return;
      const l = points(1, L), r = points(-1, R), pts = [r[3], r[2], r[1], r[0], V(0, 0.215), l[0], l[1], l[2], l[3]].map((p) => p.clone().setZ(0.085 * u));
      for (const [m, w] of [[core, 0.0065], [halo, 0.017]]) { m.write(0, pts, (f) => w * u * Math.min(1, 12 * f + 0.2, 12 * (1 - f) + 0.2), () => S); m.geometry.setDrawRange(0, Math.floor(70 * k) * (m === core ? 36 : 48)); }
    },
    knee(left, right) { uni.uL.value = left; uni.uR.value = right; },
  };
}
export function vase(u) {
  return still(u, [[lathe([[0.001, 0], [0.032, 0], [0.055, 0.04], [0.048, 0.1], [0.022, 0.135], [0.028, 0.15], [0.001, 0.15]]), 0x3a5a58],
    [new THREE.CylinderGeometry(0.004, 0.004, 0.2, 8).rotateZ(-0.25).translate(0.025, 0.23, 0), 0x5a3a26], [new THREE.CylinderGeometry(0.003, 0.003, 0.11, 8).rotateZ(0.5).translate(-0.025, 0.21, 0), 0x5a3a26],
    ...[[0.05, 0.33], [0.03, 0.29], [-0.05, 0.255], [0.065, 0.3]].map(([x, y]) => [ball(0.018, x, y, 0, 1, 1, 0.6), 0xe86a7a])], 'vase', { glow: 0.25 });
}
export { rbox };
