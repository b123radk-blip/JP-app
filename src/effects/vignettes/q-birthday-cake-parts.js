// Props for 誕生日: the two-tier cake and its candles, table, presents, glasses, garland, confetti, crown and the
// candle-light tone that every material of the scene follows. All lengths x u.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';

export const TOP = 0.2, CAKE = { x: 0.755, z: 0.04, y1: 0.33, y2: 0.42, stick: 0.08 };
const PAPER = [0xe8707c, 0xf0b44c, 0x6fb0d8, 0x8cc49a, 0xb49ad6];

export const CANDLES = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * 6.283; return [CAKE.x + Math.cos(a) * 0.105, CAKE.z + Math.sin(a) * 0.075]; }).sort((a, b) => a[0] - b[0]);

export function cake(u) {
  const g = new THREE.Group(); g.name = 'cake';
  const { x, z, y1, y2 } = CAKE, y0 = TOP + 0.022, list = [];
  const lathe = (pts, px, py, pz, n) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n).translate(px, py, pz);
  const bead = (r, px, py, pz, sx = 1, sy = 1, sz = 1, n = 8) => new THREE.SphereGeometry(r, n, Math.max(4, n - 2)).scale(sx, sy, sz).translate(px, py, pz);
  const tier = (r, a, b) => [lathe([[0, a], [r - 0.004, a], [r, a + 0.006], [r, b - 0.012], [r - 0.004, b - 0.004], [r - 0.014, b], [0, b]], x, 0, z, 56), 0xf7eedc];
  list.push([lathe([[0, TOP], [0.09, TOP], [0.085, TOP + 0.006], [0.04, TOP + 0.014], [0.24, TOP + 0.016], [0.248, TOP + 0.022], [0.236, y0 + 0.002], [0, y0]], x, 0, z, 56), 0xb9c4d4]);
  list.push(tier(0.215, y0, y1), tier(0.14, y1, y2));
  // dark glaze over both rims, with drips
  const glaze = (r, y, n, long, seed) => {
    list.push([lathe([[0, y + 0.007], [r - 0.02, y + 0.007], [r - 0.004, y + 0.004], [r + 0.0035, y - 0.006], [r + 0.001, y - 0.014], [r - 0.006, y - 0.012]], x, 0, z, 56), 0x3a1710]);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(seed, i) * 0.2, l = 0.008 + rand(seed + 1, i) * long, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      list.push([new THREE.CapsuleGeometry(0.0065, l, 3, 8).translate(px, y - 0.01 - l / 2, pz), 0x3a1710], [bead(0.0085, px, y - 0.012 - l, pz, 1, 1.15, 1), 0x3a1710]); }
  };
  glaze(0.14, y2, 24, 0.038, 3); glaze(0.215, y1, 34, 0.042, 5);
  // piped cream: little swirls round both feet and the lower rim
  const dollop = (px, py, pz, s) => list.push([lathe([[0, 0], [0.012 * s, 0.001], [0.013 * s, 0.006 * s], [0.008 * s, 0.009 * s], [0.0085 * s, 0.013 * s], [0.0035 * s, 0.017 * s], [0, 0.023 * s]], px, py, pz, 10), 0xfffaf0]);
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; dollop(x + Math.cos(a) * 0.218, y0, z + Math.sin(a) * 0.218, 1.15); }
  for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; dollop(x + Math.cos(a) * 0.142, y1 + 0.004, z + Math.sin(a) * 0.142, 1.05); }
  const berry = (px, py, pz, s) => {
    list.push([lathe([[0, 0], [0.014 * s, 0.002], [0.025 * s, 0.015 * s], [0.023 * s, 0.028 * s], [0.012 * s, 0.043 * s], [0, 0.049 * s]], px, py, pz, 14), 0xd91c2e]);
    for (let k = 0; k < 9; k++) { const a = k * 2.4, h = 0.012 + (k % 3) * 0.009, r = h < 0.026 ? 0.0242 : 0.019; list.push([bead(0.0022 * s, px + Math.cos(a) * r * s, py + h * s, pz + Math.sin(a) * r * s, 1, 1, 1, 4), 0xffd98a]); }
    for (let k = 0; k < 5; k++) { const a = k * 1.256; list.push([bead(0.008 * s, px + Math.cos(a) * 0.019 * s, py + 0.004, pz + Math.sin(a) * 0.019 * s, 1.4, 0.4, 0.8, 6), 0x3f8a3a]); }
  };
  for (let i = 0; i < 11; i++) { const a = (i + 0.3) / 11 * 6.283; berry(x + Math.cos(a) * 0.178, y1 + 0.005, z + Math.sin(a) * 0.178, 0.95); }
  berry(x, y2 + 0.006, z, 1.15); berry(x - 0.042, y2 + 0.006, z + 0.022, 0.85); berry(x + 0.043, y2 + 0.006, z + 0.016, 0.85);
  g.add(still(u, list, 'cake-body', { glow: 0.2, roughness: 0.5 }));
  const sticks = []; CANDLES.forEach(([cx, cz], i) => {
    const c = PAPER[[0, 2, 1, 3][i % 4]];
    sticks.push([G.cyl(0.0075, 0.0075, CAKE.stick, cx, y2 + CAKE.stick / 2, cz, 0, 0, 0, 12), c], [G.cyl(0.0012, 0.0012, 0.012, cx, y2 + CAKE.stick + 0.005, cz, 0, 0, 0, 6), 0x1a1210]);
    for (let k = 0; k < 3; k++) sticks.push([new THREE.TorusGeometry(0.0076, 0.0016, 6, 14).rotateX(1.25).translate(cx, y2 + 0.018 + k * 0.022, cz), 0xfffaf0]);
  });
  g.add(still(u, sticks, 'candles', { glow: 0.35 }));
  return g;
}

// flames: a teardrop, its bright core and a soft halo per candle. set(i, size, bend toward +z, sideways)
export function flames(u) {
  const n = CANDLES.length, g = new THREE.Group(); g.name = 'flames';
  const drop = (r, h) => new THREE.LatheGeometry([[0, 0], [r * 0.7, h * 0.08], [r, h * 0.26], [r * 0.75, h * 0.5], [r * 0.3, h * 0.78], [0, h]].map(([a, b]) => new THREE.Vector2(a * u, b * u)), 16);
  const make = (geo, color, more) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color, ...more }), n); m.frustumCulled = false; g.add(m); return m; };
  const outer = make(drop(0.0125, 0.055), 0xff9a24); outer.name = 'flame';
  const core = make(drop(0.0075, 0.033).translate(0, 0.002 * u, 0.007 * u), 0xfff1b0); core.name = 'flame-core';
  const data = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, 1 - d) ** 2; data.set([255, 255, 255, a * 255], (y * 64 + x) * 4); }
  const tex = new THREE.DataTexture(data, 64, 64); tex.needsUpdate = true; tex.magFilter = tex.minFilter = THREE.LinearFilter;
  const halo = make(new THREE.PlaneGeometry(0.11 * u, 0.13 * u), 0xff8a20, { map: tex, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }); halo.name = 'flame-halo';
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  g.set = (i, size, bend, side) => {
    const [x, z] = CANDLES[i], y = CAKE.y2 + CAKE.stick + 0.008;
    p.set(x * u, y * u, z * u); q.setFromEuler(e.set(bend, 0, -side)); s.set(size, size * (1 + 0.35 * bend), size);
    M.compose(p, q, s); outer.setMatrixAt(i, M); core.setMatrixAt(i, M);
    p.y += 0.025 * u; q.identity(); s.setScalar(size); halo.setMatrixAt(i, M.compose(p, q, s));
  };
  g.commit = () => { for (const m of [outer, core, halo]) m.instanceMatrix.needsUpdate = true; };
  return g;
}

export function table(u) {
  const g = new THREE.Group(); g.name = 'table';
  const N = 160, rows = 8, pos = [], idx = [], cx = 0.76, rx = 0.55, rz = 0.26;
  for (let j = 0; j <= rows; j++) { const k = j / rows; for (let i = 0; i <= N; i++) {
    const a = i / N * 6.283, fold = 1 + Math.sin(a * 18) * 0.04 * k + Math.sin(a * 7 + 1) * 0.015 * k, flare = 1 + 0.05 * k;
    const y = j === 0 ? TOP : TOP - 0.008 - (TOP - 0.012) * Math.max(0, k - 0.06) / 0.94;
    pos.push((cx + Math.cos(a) * rx * fold * flare) * u, y * u, Math.sin(a) * rz * fold * flare * u);
  } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const c = pos.length / 3; pos.push(cx * u, TOP * u, 0); for (let i = 0; i < N; i++) idx.push(c, i + 1, i);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.85, side: THREE.DoubleSide, emissive: 0x141210 })); cloth.name = 'tablecloth'; g.add(cloth);
  return g;
}

// presents, their ribbons and bows, and the confetti lying on the cloth
export function presents(u) {
  const list = [];
  const chip = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const gift = (x, z, w, h, d, turn, paper, ribbon) => {
    const put = (geo, c) => list.push([geo.rotateY(turn).translate(x, TOP, z), c]);
    put(rbox(w, h, d, 0.008, 2).translate(0, h / 2, 0), paper); put(rbox(w + 0.006, 0.022, d + 0.006, 0.006, 2).translate(0, h - 0.008, 0), paper);
    put(rbox(0.024, h + 0.012, d + 0.012, 0.003, 1).translate(0, h / 2 + 0.002, 0), ribbon); put(rbox(w + 0.012, h + 0.008, 0.024, 0.003, 1).translate(0, h / 2, 0), ribbon);
    for (const s of [-1, 1]) put(new THREE.TorusGeometry(0.022, 0.0075, 8, 20).scale(1.25, 0.75, 1).rotateZ(s * 0.45).translate(s * 0.026, h + 0.022, 0), ribbon);
    put(new THREE.SphereGeometry(0.012, 10, 8).translate(0, h + 0.012, 0), ribbon);
  };
  gift(0.34, 0.07, 0.14, 0.13, 0.11, 0.3, 0x3f66b8, 0xf2d27a);
  gift(1.17, 0.06, 0.16, 0.1, 0.12, -0.3, 0xc2485a, 0xf4ead8);
  gift(1.145, 0.05, 0.09, 0.075, 0.08, 0.2, 0x4d9a78, 0xf2d27a);
  list.slice(-7).forEach(([geo]) => geo.translate(0.012, 0.112, 0));
  for (let i = 0; i < 70; i++) { const a = rand(i, 1) * 6.283, r = Math.sqrt(rand(i, 2)); list.push([new THREE.BoxGeometry(0.018, 0.003, 0.01).rotateY(rand(i, 3) * 3).translate(0.76 + Math.cos(a) * r * 0.5, TOP + 0.002, Math.sin(a) * r * 0.23), PAPER[i % 5]]); }
  return still(u, list, 'presents-and-confetti', { glow: 0.2, roughness: 0.45 });
}

export function glasses(u) {
  const g = new THREE.Group(); g.name = 'glasses';
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe4ff, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, emissive: 0x303844 });
  const wine = new THREE.MeshStandardMaterial({ color: 0xe8b04a, roughness: 0.15, emissive: 0x4a3008 });
  for (const [x, z] of [[0.47, 0.15], [1.04, 0.16]]) {
    const at = (pts) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a * u, (b + TOP) * u)), 28);
    const m = new THREE.Mesh(at([[0, 0.002], [0.026, 0.002], [0.026, 0.006], [0.004, 0.012], [0.004, 0.05], [0.018, 0.062], [0.027, 0.09], [0.026, 0.13]]), glass); m.position.set(x * u, 0, z * u); m.name = 'glass'; g.add(m);
    const w = new THREE.Mesh(at([[0, 0.053], [0.016, 0.063], [0.024, 0.09], [0.0245, 0.104], [0, 0.104]]), wine); w.position.copy(m.position); w.name = 'drink'; g.add(w);
  }
  return g;
}

export function garland(u) {
  const list = [], y = (x) => 1.05 + 0.13 * ((x - 0.76) / 0.55) ** 2, z = -0.36;
  const pts = []; for (let i = 0; i <= 16; i++) { const x = 0.23 + i * 0.0665; pts.push([x, y(x), z]); }
  list.push([tube(pts, 0.004), 0xbda878]);
  for (let i = 0; i < 12; i++) {
    const x = 0.275 + i * 0.087, s = new THREE.Shape(); s.moveTo(-0.033, 0); s.lineTo(0.033, 0); s.lineTo(0.003, -0.07); s.quadraticCurveTo(0, -0.075, -0.003, -0.07); s.lineTo(-0.033, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 });
    list.push([geo.rotateZ(Math.atan(0.26 * (x - 0.76) / 0.3025)).translate(x, y(x) - 0.002, z), PAPER[i % 5]]);
  }
  return still(u, list, 'garland', { glow: 0.3 });
}

export function crown(u, R) {
  const N = 60, pos = [], idx = [], r = R * 0.6;
  for (let i = 0; i <= N; i++) { const a = i / N * 6.283, tooth = 1 - Math.abs(((i / N * 6) % 1) * 2 - 1); for (const [h, k] of [[0, 1], [0.035 + 0.05 * tooth, 1.12]]) pos.push(Math.cos(a) * r * k, h, Math.sin(a) * r * k); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffcc33, roughness: 0.35, metalness: 0.35, side: THREE.DoubleSide, emissive: 0x5a3c00 })); m.name = 'paper-crown';
  return m;
}

export function falling(u, N = 110) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.022 * u, 0.013 * u), new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide, emissive: 0x242424 }), N); m.name = 'confetti-falling'; m.frustumCulled = false; m.userData.flies = true;
  const c = new THREE.Color(); for (let i = 0; i < N; i++) m.setColorAt(i, c.setHex(PAPER[i % 5]));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  m.run = (v, from) => {
    for (let i = 0; i < N; i++) {
      const f = v - from - rand(i, 1) * 1.3, y = 1.14 - f * (0.2 + rand(i, 2) * 0.12), on = f > 0 && y > TOP ? Math.min(1, f * 4, (9.0 - v) * 2, (y - TOP) * 12) : 0;
      p.set((0.24 + rand(i, 3) * 1.08 + 0.025 * Math.sin(f * 3 + i)) * u, y * u, (-0.42 + rand(i, 4) * 0.2 + (Math.abs(rand(i, 3) - 0.47) > 0.4 ? 0.4 : 0)) * u);
      q.setFromEuler(e.set(f * (2 + rand(i, 5) * 2) + i, f * 1.5 + i, i)); s.setScalar(Math.max(0, on)); m.setMatrixAt(i, M.compose(p, q, s));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// the room's light: every lit material under `root` is multiplied by amb + candle light falling off round `pos`
export function toned(root) {
  const U = { uAmb: { value: new THREE.Color(1, 1, 1) }, uFire: { value: new THREE.Color(0, 0, 0) }, uAt: { value: new THREE.Vector3() }, uR: { value: 1 } };
  const done = new Map();
  const patch = (m) => {
    if (!m.isMeshStandardMaterial) return m;
    if (done.has(m)) return done.get(m);
    const c = m.clone(), before = m.onBeforeCompile, key = m.customProgramCacheKey(); c.userData = { ...m.userData };
    c.onBeforeCompile = (s, r) => {
      before.call(c, s, r); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 wp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp;\n#endif\nvTone = (modelMatrix * wp).xyz; }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone; uniform vec3 uAmb, uFire, uAt; uniform float uR;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{ vec3 d = vTone - uAt; gl_FragColor.rgb *= uAmb + uFire / (1. + dot(d, d) / (uR * uR)); }');
    };
    c.customProgramCacheKey = () => `${key}|toned`; done.set(m, c); return c;
  };
  root.traverse((o) => { if (o.isMesh) o.material = patch(o.material); });
  return U;
}
