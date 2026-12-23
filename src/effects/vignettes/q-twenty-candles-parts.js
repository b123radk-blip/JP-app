// Props for q-twenty-candles: the snowy slope with its stepping stones, twenty stone lanterns (instanced), soft lights,
// a dim torii and snowy pines, and the young woman's furisode (painted red and gold, fur collar, flower in her hair).
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { rand, lerp } from './timeline.js';
import { still, pillow } from './toy-people-kit.js';

// the path: k = 0 at the first pair of lanterns, 1 at the last
export const f = (k) => 1.04 * k - 0.04 * k * k;
export const along = (k) => ({ y: 0.012 + 0.48 * f(k), z: lerp(0.27, -0.2, f(k)), w: lerp(0.52, 0.255, f(k)), s: lerp(1.34, 1.0, f(k)) });
export const CX = 0.8;

export function ground(u) {
  const N = 30, M = 24, pos = [], col = [], idx = [], a = new THREE.Color(0x7e93bd), b = new THREE.Color(0x4f6496), c = new THREE.Color();
  for (let j = 0; j <= N; j++) {
    const k = -0.12 + 1.34 * j / N, P = along(k), half = P.w + 0.12 + 0.012 * Math.sin(j * 1.7);
    for (let i = 0; i <= M; i++) {
      const e = i / M * 2 - 1, x = CX + e * half;
      pos.push(x * u, (P.y - 0.006 - 0.05 * Math.pow(Math.abs(e), 8) + 0.004 * Math.sin(i * 2.3 + j)) * u, (P.z - 0.02) * u);
      c.copy(a).lerp(b, Math.min(1, Math.max(0, k * 0.55 + 0.3 * Math.abs(e)))); col.push(c.r, c.g, c.b);
      if (i < M && j < N) { const v = j * (M + 1) + i; idx.push(v, v + 1, v + M + 2, v, v + M + 2, v + M + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: 0x141c33, side: THREE.DoubleSide })); m.name = 'snowground';
  const stones = [];
  for (let i = 0; i < 12; i++) { const P = along(-0.06 + i * 0.105), s = P.s; stones.push([pillow((0.12 + 0.05 * rand(i, 3)) * s, 0.012, (0.07 + 0.02 * rand(i, 4)) * s, 0.9).rotateX(0.5).rotateY((rand(i, 6) - 0.5) * 0.5).translate(CX + (rand(i, 2) - 0.5) * 0.09 * s, P.y - 0.008, P.z - 0.012), 0x5d6d98]); }
  const group = new THREE.Group(); group.add(m, still(u, stones, 'stones', { glow: 0.18 })); return group;
}

// soft round lights, one per instance; black is nothing
function lights(u, n, w, h, name) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; varying vec3 c; void main(){ q = uv; c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; varying vec3 c; void main(){ float a = pow(max(0., 1. - length(q - .5) * 2.), 2.); gl_FragColor = vec4(c * a, 1.); }' });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(w * u, h * u), mat, n); m.name = name; m.frustumCulled = false; m.userData.flies = true;
  const d = new THREE.Object3D(), c = new THREE.Color(0, 0, 0);
  for (let i = 0; i < n; i++) m.setColorAt(i, c);
  m.put = (i, x, y, z, s = 1, rx = 0) => { d.position.set(x * u, y * u, z * u); d.rotation.set(rx, 0, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
  return m;
}
export const sparkles = (u, n) => lights(u, n, 0.035, 0.035, 'sparkles');

// twenty stone lanterns: 0, 2, 4 ... on the left, odd on the right; set(i, k) lights one
export function lanterns(u) {
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 18);
  const stone = [lathe([[0.001, 0], [0.033, 0], [0.034, 0.008], [0.026, 0.014], [0.015, 0.018], [0.012, 0.04], [0.015, 0.058], [0.03, 0.064], [0.032, 0.072], [0.024, 0.076], [0.001, 0.076]]),
    lathe([[0.001, 0.107], [0.037, 0.114], [0.038, 0.118], [0.022, 0.125], [0.01, 0.129], [0.007, 0.133], [0.011, 0.14], [0.006, 0.148], [0.0005, 0.152]])];
  for (const a of [-0.9, 0.9, Math.PI - 0.9, Math.PI + 0.9]) stone.push(new THREE.CylinderGeometry(0.0035, 0.0035, 0.042, 8).translate(Math.sin(a) * 0.0255, 0.0945, Math.cos(a) * 0.0255));
  const cap = lathe([[0.035, 0.119], [0.032, 0.125], [0.022, 0.13], [0.012, 0.135], [0.0005, 0.137]]);
  const win = new THREE.CylinderGeometry(0.0245, 0.0245, 0.04, 18).translate(0, 0.0945, 0);
  const make = (geo, mat, name) => { geo.scale(u, u, u); const m = new THREE.InstancedMesh(geo, mat, 20); m.name = name; m.frustumCulled = false; return m; };
  const body = make(mergeGeometries(stone), new THREE.MeshStandardMaterial({ color: 0x8b93a6, roughness: 0.9, emissive: 0x1a2035 }), 'lantern-stone');
  const snow = make(cap, new THREE.MeshStandardMaterial({ color: 0xeef4ff, roughness: 0.8, emissive: 0x3c4a70 }), 'lantern-snow');
  const glass = make(win, new THREE.MeshBasicMaterial({ color: 0xffffff }), 'lantern-light');
  const halo = lights(u, 20, 0.12, 0.11, 'halos'), pool = lights(u, 20, 0.22, 0.1, 'pools');
  const d = new THREE.Object3D(), c = new THREE.Color(), off = new THREE.Color(0x1b2238), on = new THREE.Color(0xffc562), where = [];
  for (let i = 0; i < 20; i++) {
    const k = Math.floor(i / 2) / 9, P = along(k), x = CX + (i % 2 ? 1 : -1) * P.w, s = P.s;
    d.position.set(x * u, (P.y - 0.008) * u, P.z * u); d.scale.setScalar(s); d.updateMatrix();
    for (const m of [body, snow, glass]) m.setMatrixAt(i, d.matrix);
    glass.setColorAt(i, off);
    halo.put(i, x, P.y - 0.008 + 0.092 * s, P.z + 0.03, s); pool.put(i, x, P.y + 0.004, P.z + 0.02, s, -0.6);
    where.push({ x, y: P.y - 0.008 + 0.092 * s, z: P.z, s });
  }
  const group = new THREE.Group(); group.name = 'lanterns'; group.add(body, snow, glass, halo, pool);
  return { group, where,
    set(i, k, flare = 0) {
      glass.setColorAt(i, c.copy(off).lerp(on, k).multiplyScalar(1 + 0.15 * flare * k));
      halo.setColorAt(i, c.setRGB(0.8, 0.38, 0.09).multiplyScalar(k * (0.85 + 0.35 * flare)));
      pool.setColorAt(i, c.setRGB(0.55, 0.26, 0.05).multiplyScalar(k));
    },
    commit() { for (const m of [glass, halo, pool]) m.instanceColor.needsUpdate = true; } };
}

export function backdrop(u) {
  const red = [], P = along(1.2), y0 = P.y - 0.03, z = -0.33;
  for (const s of [-1, 1]) red.push([new THREE.CylinderGeometry(0.02, 0.026, 0.62, 16).translate(CX + s * 0.27, y0 + 0.31, z), 0x56242e]);
  red.push([pillow(0.74, 0.04, 0.05, 0.4).translate(CX, y0 + 0.62, z), 0x1d1a28], [pillow(0.66, 0.026, 0.035, 0.4).translate(CX, y0 + 0.585, z), 0x56242e]);
  const pines = [];
  [[0.4, 0.34, 0.6], [0.54, 0.44, 0.42], [1.24, 0.32, 0.64], [1.08, 0.44, 0.45]].forEach(([x, y, h], n) => {
    for (let i = 0; i < 4; i++) { const r = 0.13 * h / 0.6 * (1 - i * 0.19), yy = y + i * h * 0.2;
      const tier = (dy, k) => new THREE.LatheGeometry([[0.001, 0], [r * 0.8 * k, -0.006], [r * k, 0.004], [r * 0.55 * k, h * 0.11], [r * 0.2 * k, h * 0.23], [0.0005, h * 0.3]].map(([a, b]) => new THREE.Vector2(a, b)), 20).scale(1, 1, 0.5).translate(x, yy + dy, -0.4 - 0.01 * n);
      pines.push([tier(0, 1), 0x172845], [tier(h * 0.1, 0.62), 0x44598a]); }
  });
  const group = new THREE.Group(); group.add(still(u, red, 'torii', { glow: 0.2 }), still(u, pines, 'pines', { glow: 0.25 })); return group;
}

// red silk with gold and white blossoms, drifting gold cloud bands near the lower edge
function silk() {
  const N = 256, d = new Uint8Array(N * N * 4);
  const flowers = []; for (let i = 0; i < 26; i++) { const x = rand(i, 11), y = i < 17 ? rand(i, 12) * 0.5 : 0.35 + rand(i, 12) * 0.6; if (flowers.every((q) => Math.hypot(q[0] - x, q[1] - y) > 0.15)) flowers.push([x, y, 0.045 + 0.04 * rand(i, 13) * (1 - y), i]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N; let c = [202 - 40 * (1 - y), 16, 36];
    const wave = y - 0.14 - 0.05 * Math.sin(x * 12.6) - 0.025 * Math.sin(x * 31);
    if (Math.abs(wave) < 0.028 || Math.abs(wave - 0.085) < 0.011) c = [238, 184, 62];
    if (y < 0.035) c = [242, 196, 80];
    for (const [fx, fy, r, n] of flowers) { const dx = x - fx, dy = y - fy, q = Math.hypot(dx, dy); if (q > r) continue;
      const a = Math.atan2(dy, dx) + n, edge = r * (0.68 + 0.32 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.5));
      if (q < edge) c = q < r * 0.26 ? (n % 3 ? [240, 180, 40] : [200, 40, 50]) : n % 3 === 0 ? [255, 236, 224] : [250, 198, 76]; }
    d.set([c[0], c[1], c[2], 255], (j * N + i) * 4);
  }
  const t = new THREE.DataTexture(d, N, N); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// the furisode on a toy adult `p`, everything in her own units u
export function kimono(u, p) {
  const tex = silk(), cloth = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.28, side: THREE.DoubleSide });
  const torso = p.group.getObjectByName('torso'), HIP = 0.32;
  const lathe = (pts, name, mat = cloth) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * u, y * u)), 40); g.scale(1, 1, 0.85); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.name = name; return m; };
  // the long skirt, wide enough to hold the legs, and the bodice that bows with her
  p.group.add(lathe([[0.128, 0.022], [0.13, 0.04], [0.112, 0.12], [0.102, 0.24], [0.11, 0.33], [0.098, 0.37]], 'skirt'));
  torso.add(lathe([[0.11, -0.015], [0.098, 0.06], [0.113, 0.15], [0.116, 0.2], [0.09, 0.238], [0.045, 0.262]], 'bodice'));
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9b23c, roughness: 0.35, metalness: 0.45, emissive: 0x5a3c08 });
  torso.add(lathe([[0.108, 0.02], [0.116, 0.035], [0.112, 0.07], [0.12, 0.112], [0.11, 0.122]], 'obi', gold));
  torso.add(still(u, [[pillow(0.1, 0.075, 0.04, 0.8).rotateZ(0.5).translate(-0.045, 0.085, -0.11), 0xe9b23c], [pillow(0.1, 0.075, 0.04, 0.8).rotateZ(-0.5).translate(0.045, 0.085, -0.11), 0xe9b23c],
    [pillow(0.04, 0.05, 0.05, 0.9).translate(0, 0.07, -0.12), 0xfff0d8], [new THREE.TorusGeometry(0.108, 0.008, 8, 48).rotateX(Math.PI / 2).scale(1.09, 1, 0.94).translate(0, 0.07, 0), 0xc4182c]], 'obi-bow'));
  // white fur collar: many soft tufts round the neck, dipping in front
  const fur = [];
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; fur.push([new THREE.SphereGeometry(0.028 + 0.005 * rand(i, 5), 10, 8).translate(Math.sin(a) * 0.082, 0.235 - 0.026 * Math.max(0, Math.cos(a)) ** 2 + 0.005 * rand(i, 6), Math.cos(a) * 0.074), 0xffffff]); }
  torso.add(still(u, fur, 'fur', { glow: 0.3 }));
  // the flower in her hair with two hanging strings
  const bloom = [], at = [0.112, 0.2, 0.06];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bloom.push([new THREE.SphereGeometry(0.024, 12, 8).scale(1, 1, 0.5).translate(at[0] + Math.cos(a) * 0.028, at[1] + Math.sin(a) * 0.028, at[2]), i % 2 ? 0xfff2ee : 0xff8fa4]); }
  bloom.push([new THREE.SphereGeometry(0.018, 12, 8).translate(at[0], at[1], at[2] + 0.012), 0xf0b830]);
  for (const dx of [0.008, 0.032]) for (let j = 1; j < 5; j++) bloom.push([new THREE.SphereGeometry(0.0075, 8, 6).translate(at[0] + dx, at[1] - 0.025 - j * 0.017, at[2]), j === 4 ? 0xf0b830 : 0xffd9d0]);
  p.head.add(still(u, bloom, 'kanzashi', { glow: 0.4 }));
  // sandals that peep out as she walks
  const zori = [-1, 1].map((s) => { const m = still(u, [[pillow(0.05, 0.022, 0.08, 0.6), 0xf4ecdc], [pillow(0.044, 0.008, 0.05, 0.6).translate(0, 0.014, 0.004), 0xc4182c]], 'zori'); m.position.set(s * 0.046 * u, 0.012 * u, 0.09 * u); p.group.add(m); return m; });

  // the long sleeves: shoulder to wrist along the top, the silk hanging from it; rebuilt from where the hand is
  const NS = 14, NT = 16, sleeves = [1, -1].map((s) => {
    const g = new THREE.PlaneGeometry(1, 1, NS, NT); g.getAttribute('position').usage = THREE.DynamicDrawUsage;
    const m = new THREE.Mesh(g, cloth); m.name = `sleeve${s > 0 ? 'L' : 'R'}`; m.frustumCulled = false; p.group.add(m); return { s, g };
  });
  const S = new THREE.Vector3(), H = new THREE.Vector3();
  return {
    // after the person is posed: spread 0..1, step -1..1 (which sandal is ahead)
    update(spread, step, sway) {
      zori[0].position.z = (0.09 + 0.035 * step) * u; zori[1].position.z = (0.09 - 0.035 * step) * u;
      for (const { s, g } of sleeves) {
        S.set(s * 0.086 * u, (0.54 - HIP) * u, 0).applyEuler(torso.rotation).add(torso.position);
        H.copy(p.handPos(s > 0 ? 'L' : 'R'));
        const P = g.getAttribute('position'), uv = g.getAttribute('uv');
        for (let n = 0; n < P.count; n++) {
          const a = uv.getX(n), b = 1 - uv.getY(n);                       // a: shoulder -> wrist, b: top -> bottom
          const round = 1 - Math.pow(Math.max(0, a - 0.7) / 0.3, 2) * 0.16 * b - Math.pow(Math.max(0, 0.25 - a) / 0.25, 2) * 0.3 * b;
          const drop = lerp(0.19, 0.29, spread) * u * b * round, out = lerp(0.085, 0.01, spread) * u * b * s * (0.4 + 0.6 * a);
          const k = a * 0.93;
          P.setXYZ(n, lerp(S.x, H.x, k) + out + sway * u * 0.012 * b * b,
            lerp(S.y, H.y, k) + (0.04 - 0.012 * a) * u * (1 - b) - drop,
            lerp(S.z, H.z, k) + (0.012 * Math.sin(a * 9 + 1) * b + 0.02 * (1 - b) - 0.015 * b) * u);
        }
        P.needsUpdate = true; g.computeVertexNormals();
      }
    },
  };
}
