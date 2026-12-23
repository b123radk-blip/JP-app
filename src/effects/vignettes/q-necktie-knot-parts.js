// Props for q-necktie-knot: a man's chest (shirt, collar, buttons, jacket) and a silk tie that is rebuilt as it moves.
// Everything is in u, with x measured from the chest's middle line (the group is placed there by the scene).
import * as THREE from 'three';
import { mat, solid } from './scene-kit.js';

const { lerp, clamp, smoothstep: sm } = THREE.MathUtils;
// the front of the chest: a shallow barrel
export const chestZ = (x, y = 0.5) => -0.05 - 0.32 * x * x - 0.05 * Math.max(0, y - 0.8);
const topY = (x) => 0.945 - 0.3 * sm(Math.abs(x), 0.14, 0.62) - 0.5 * Math.max(0, Math.abs(x) - 0.45);

function grid(nu, nv, fn) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...fn(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const tube = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8);
const flat = (pts, depth, z, bevel = 0.006) => {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) s.quadraticCurveTo(...p); else s.lineTo(...p); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + z + chestZ(p.getX(i), p.getY(i)));
  g.computeVertexNormals(); return g;
};

// the picture ends in soft darkness below
function dusk(m) {
  const before = m.onBeforeCompile; m.onBeforeCompile = (s) => { before(s); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(vec3(.001, .001, .004), gl_FragColor.rgb, smoothstep(0., .2, vAt.y));'); };
  m.customProgramCacheKey = () => 'kit-cloth-dusk'; return m;
}

export function bust(u) {
  const group = new THREE.Group(); group.name = 'bust';
  const shirtM = dusk(mat.cloth(u, 0xf6f6f4, { light: 0.34 })), suitM = dusk(mat.cloth(u, 0x3b404c, { light: 0.16 })), lapelM = dusk(mat.cloth(u, 0x474d5a, { light: 0.18 }));
  suitM.side = THREE.DoubleSide;
  const shirt = grid(40, 30, (i, j) => { const x = lerp(-0.4, 0.4, i), y = j * (topY(x) - 0.035); return [x, y, chestZ(x, y) + 0.004 * Math.sin(y * 23 + x * 31) * sm(Math.abs(x), 0.1, 0.3)]; });
  const placket = flat([[-0.028, 0.12], [0.028, 0.12], [0.028, 0.87], [-0.028, 0.87]], 0.008, -0.002, 0.003);
  // collar: the band round the neck, and the two leaves folded down
  const band = grid(40, 3, (i, j) => { const a = lerp(-1, 1, i), x = 0.155 * a, y = 0.868 + 0.092 * a * a + 0.05 * j; return [x, y, chestZ(x, y) + 0.016 - 0.012 * j]; });
  const leaves = [-1, 1].map((s) => flat([[s * 0.012, 0.895], [s * 0.082, 0.748], [s * 0.185, 0.815], [s * 0.19, 0.9, s * 0.172, 0.985], [s * 0.1, 0.972], [s * 0.05, 0.945, s * 0.012, 0.895]], 0.012, 0.03, 0.006));
  group.add(solid(u, shirtM, 'shirt', shirt, placket, band, ...leaves));
  const stitch = [-1, 1].flatMap((s) => [tube([[s * 0.023, 0.89], [s * 0.084, 0.764], [s * 0.172, 0.821]].map(([x, y]) => [x, y, chestZ(x, y) + 0.05]), 0.0018, 30)]);
  group.add(solid(u, dusk(mat.cloth(u, 0xb9bfcc)), 'stitching', ...stitch, ...[-1, 1].map((s) => tube([0.13, 0.2, 0.4, 0.6, 0.87].map((y) => [s * 0.022, y, chestZ(0.022, y) + 0.008]), 0.0016, 30))));
  // the dark inside of the collar
  group.add(solid(u, new THREE.MeshBasicMaterial({ color: 0x07070b, side: THREE.DoubleSide }), 'neck-dark', grid(30, 4, (i, j) => { const a = lerp(-1, 1, i), x = 0.155 * a, y = 0.916 + 0.092 * a * a + j * 0.085 * (1 - a * a * a * a); return [x, y, chestZ(x, y) + 0.002 - 0.02 * j]; })));
  const button = (y) => new THREE.SphereGeometry(0.019, 20, 14).scale(1, 1, 0.42).translate(0, y, chestZ(0, y) + 0.014);
  group.add(solid(u, mat.china(0xf6f3ea), 'buttons', button(0.89)));
  group.add(solid(u, new THREE.MeshBasicMaterial({ color: 0x6a6660 }), 'holes', ...[0.89].flatMap((y) => [-1, 1].map((s) => new THREE.SphereGeometry(0.003, 8, 6).translate(s * 0.006, y, chestZ(0, y) + 0.023)))));
  // jacket: two fronts, their lapels, and rounded edges
  const inner = (y) => 0.135 + 0.075 * y + 0.05 * sm(y, 0.7, 0.95);
  const fronts = [-1, 1].map((s) => grid(24, 36, (i, j) => { const y0 = j * 0.94, x = s * lerp(inner(y0), 0.57, i), y = Math.min(y0, topY(x)); return [x, y, chestZ(x, y) + 0.022 + 0.005 * Math.sin(y * 13 + x * 19) * i]; }));
  group.add(solid(u, suitM, 'jacket', ...fronts, ...[-1, 1].map((s) => tube([0.2, 0.3, 0.38, 0.45, 0.52, 0.57].map((x) => [s * x, topY(x), chestZ(x, topY(x)) + 0.02]), 0.012)),
    ...[-1, 1].map((s) => tube([0, 0.2, 0.45, 0.7, 0.85, 0.91].map((y) => [s * inner(y), y, chestZ(inner(y), y) + 0.022]), 0.009))));
  const lapel = (s) => flat([[s * inner(0.91), 0.91], [s * inner(0.7), 0.7], [s * inner(0.45), 0.45], [s * inner(0.22), 0.2], [s * 0.3, 0.45, s * 0.355, 0.66], [s * 0.29, 0.69], [s * 0.34, 0.74], [s * 0.3, 0.84, s * 0.235, 0.915]], 0.012, 0.028, 0.006);
  group.add(solid(u, lapelM, 'lapels', lapel(-1), lapel(1)));
  return group;
}

// ---- the tie ----
// One mesh of four lofted pieces of silk. Each row of a piece is a flattened ring round its middle line.
const RING = 20;
function silk(u) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x9c0f1f, roughness: 0.42, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.4, emissive: 0x9c0f1f, emissiveIntensity: 0.16 });
  const uni = { uRun: { value: -1 }, uShine: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 st; varying vec4 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = st;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSt; uniform float uRun, uShine; float stripe = 0.;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float d = (vSt.x * vSt.z + vSt.y * .9) / .062, f = fract(d), w = fwidth(d);
          stripe = smoothstep(.0, w, f) * (1. - smoothstep(.2, .2 + w, f)) + .55 * smoothstep(.3, .3 + w, f) * (1. - smoothstep(.35, .35 + w, f));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .2, .2), stripe * .75); diffuseColor.rgb *= .94 + .12 * sin(vSt.x * 900. + vSt.y * 900.) * clamp(1. - w * 6., 0., 1.); diffuseColor.rgb *= vSt.w; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance = diffuseColor.rgb * .2; { float g = (vSt.y - uRun + vSt.x * .5) / .06; totalEmissiveRadiance += (diffuseColor.rgb * 1.1 + vec3(.09, .03, .03)) * exp(-g * g) * uShine; }`);
  };
  m.customProgramCacheKey = () => 'tie-silk';
  return { m, uni };
}

export function necktie(u) {
  const { m, uni } = silk(u), ROWS = { bandL: 18, bandR: 18, narrow: 30, blade: 46, knot: 16 };
  const total = Object.values(ROWS).reduce((a, n) => a + (n + 3) * (RING + 1), 0);
  const pos = new Float32Array(total * 3), st = new Float32Array(total * 4), idx = [], base = {};
  let o = 0;
  for (const [k, n] of Object.entries(ROWS)) {
    base[k] = o;
    for (let j = 0; j < n + 2; j++) for (let i = 0; i < RING; i++) { const a = o + j * (RING + 1) + i, b = a + RING + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    o += (n + 3) * (RING + 1);
  }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('st', new THREE.BufferAttribute(st, 4));
  const mesh = new THREE.Mesh(g, m); mesh.name = 'tie'; mesh.frustumCulled = false; mesh.scale.setScalar(u);

  // fn(t) -> [x, y, z, halfWidth, halfDepth, turn, along, dimple]; rows 0 and n+2 close the ends
  function loft(key, dir, fn) {
    const n = ROWS[key]; let k = base[key];
    for (let j = 0; j <= n + 2; j++) {
      const t = clamp((j - 1) / n, 0, 1), [x, y, z, w, d, a, s, dim = 0, shade = 1] = fn(t), shut = j === 0 || j === n + 2 ? 0.05 : 1;
      const [x2, y2] = fn(Math.min(1, t + 0.01)), [x1, y1] = fn(Math.max(0, t - 0.01)), len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const nx = -(y2 - y1) / len, ny = (x2 - x1) / len, side = ny > 0 || (ny === 0 && nx > 0) ? 1 : -1, ax = a === null ? nx * side : Math.cos(a), ay = a === null ? ny * side : Math.sin(a);
      const turn = (x2 - x1) * ay - (y2 - y1) * ax > 0 ? -1 : 1;                       // so that the silk faces outward
      for (let i = 0; i <= RING; i++, k++) {
        const q = i / RING * Math.PI * 2, c = Math.cos(q), sn = turn * Math.sin(q), cx = Math.sign(c) * Math.pow(Math.abs(c), 0.7), cz = Math.sign(sn) * Math.pow(Math.abs(sn), 0.8);
        const hollow = sn > 0 ? dim * Math.exp(-((cx / 0.3) ** 2)) : 0;
        pos[3 * k] = x + ax * cx * w * shut; pos[3 * k + 1] = y + ay * cx * w * shut; pos[3 * k + 2] = z + cz * d * shut - hollow;
        st[4 * k] = cx * w; st[4 * k + 1] = s; st[4 * k + 2] = dir; st[4 * k + 3] = shade * (1 - (sn > 0 ? Math.min(0.5, dim * 48) * Math.exp(-((cx / 0.42) ** 2)) : 0)) * (1 - (dir < 0 ? 0.35 : 0.2) * cx * cx * cx * cx);
      }
    }
  }
  const bez = (p0, p1, p2, t) => p0 * (1 - t) * (1 - t) + 2 * p1 * t * (1 - t) + p2 * t * t;
  // s: { tight 0..1, ky, kx, tilt, tuck 0..1 (narrow end behind the blade), smooth 0..1 (stroked flat), run, shine }
  function set(s) {
    const loose = 1 - s.tight, H = 0.072, c = Math.cos(s.tilt), sn = Math.sin(s.tilt);
    const at = (dx, dy) => [s.kx + dx * c - dy * sn, s.ky + dx * sn + dy * c];
    for (const [key, side] of [['bandL', -1], ['bandR', 1]]) {
      const from = at(side * 0.04, H * 0.45), to = [side * lerp(0.085, 0.125, loose), lerp(0.88, 0.935, loose)], mid = [side * (0.055 + 0.075 * loose), (from[1] + to[1]) / 2 - 0.035 * loose];
      loft(key, side, (t) => { const x = bez(from[0], mid[0], to[0], t), y = bez(from[1], mid[1], to[1], t); return [x, y, chestZ(x, y) + lerp(0.052, 0.012, sm(t, 0, 0.35)), lerp(0.02, 0.03, loose), 0.007, null, y, 0, 0.75]; });
    }
    const top = at(0, -H * 0.7), tipY = s.ky - 0.6, tipX = lerp(0.018, 0, s.tight);
    const line = (t) => [lerp(top[0], tipX, sm(t, 0, 0.8)) + 0.016 * loose * Math.sin(t * Math.PI * 1.6), lerp(top[1], tipY, t)];
    loft('blade', 1, (t) => {
      const [x, y] = line(t), w = lerp(0.031, 0.083, sm(t, 0, 0.83) * 0.5 + t * 0.6) * (t > 0.85 ? Math.max(0.03, (1 - t) / 0.15) : 1) / (t > 0.85 ? 1.02 : 1);
      const rumple = (1 - s.smooth * sm(1 - t, 0, 0.05)) * 0.014 * Math.sin(t * 19) * Math.sin(Math.PI * t);
      return [x, y, chestZ(x, y) + 0.043 + rumple, Math.min(w, 0.083), 0.009, rumple * 6, t * 0.6, (0.014 * Math.max(s.tight - 0.6, 0) / 0.4) * (1 - sm(t, 0.08, 0.36)), lerp(0.6, 1, sm(t, 0, 0.09))];
    });
    const end = narrowTip(s), from = at(0, -H * 0.5);
    loft('narrow', 1, (t) => {
      const x = bez(from[0], lerp(end[0] * 0.55, 0, s.tuck), end[0], t), y = bez(from[1], (from[1] + end[1]) / 2, end[1], t);
      return [x, y, chestZ(x, y) + 0.022, lerp(0.022, 0.036, t) * (t > 0.9 ? Math.max(0.05, (1 - t) / 0.1) : 1), 0.006, null, t * 0.6 + 0.02, 0, 0.8];
    });
    loft('knot', -1, (t) => {
      // t 0 top .. 1 bottom: a three-cornered knot, broad and round above
      const dy = H - t * H * 2, [x, y] = at(0, dy), w = lerp(0.094, 0.04, sm(t, 0, 1) * 0.4 + t * 0.6) * (1 - 0.22 * (1 - sm(t, 0, 0.16))) * lerp(1.07, 1, s.tight);
      const d = 0.033 * (1 - 0.45 * (1 - sm(t, 0, 0.22))) * (1 - 0.2 * sm(t, 0.8, 1));
      return [x, y, chestZ(x, y) + 0.065, w, d, s.tilt, s.ky + dy * 1.1, 0.013 * sm(s.tight, 0.6, 1) * sm(t, 0.65, 1), lerp(1.3, 0.95, sm(t, 0, 0.35)) * (1 - 0.35 * sm(t, 0.82, 1))];
    });
    g.attributes.position.needsUpdate = true; g.attributes.st.needsUpdate = true; g.computeVertexNormals();
    uni.uRun.value = s.run; uni.uShine.value = s.shine;
  }
  return { mesh, set };
}
// where the narrow end's point is (u, from the chest's middle)
export const narrowTip = (s) => [lerp(-0.135, -0.004, s.tuck), lerp(0.115, s.ky - 0.5, s.tuck)];
