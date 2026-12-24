// Props for 足りる: a bare board fence that takes paint, a meadow, a glass jar, a broad brush.
import * as THREE from 'three';
import { still, pillow, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

export const N = 12, X0 = 0.2, BW = 0.078, Y0 = 0.09, Y1 = 0.84, FZ = -0.04, BLUE = 0x1b6fe0;
export const boardX = (i) => X0 + (i + 0.5) * BW;

// twelve boards in one mesh; uniforms p[i] (how much is painted), down[i] (from the top or from the foot)
export function fence(u) {
  const list = [], ids = [], uni = { p: { value: new Array(N).fill(0) }, down: { value: new Array(N).fill(1) }, fade: { value: 1 } };
  for (let i = 0; i < N; i++) {
    const w = BW - 0.009, top = Y1 - 0.02 + rand(i, 2) * 0.02, s = new THREE.Shape();
    s.moveTo(-w / 2, Y0); s.lineTo(w / 2, Y0); s.lineTo(w / 2, top - 0.035); s.quadraticCurveTo(w / 2, top, 0, top); s.quadraticCurveTo(-w / 2, top, -w / 2, top - 0.035); s.closePath();
    const g = G.slab(s, 0.022, 0.004).translate(boardX(i), 0, FZ);
    const c = g.index ? g.toNonIndexed() : g; c.computeBoundingBox(); list.push(c);
  }
  const pos = [], nor = [];
  list.forEach((g, i) => { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let k = 0; k < g.attributes.position.count; k++) ids.push(i); });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('board', new THREE.Float32BufferAttribute(ids, 1));
  geo.scale(u, u, u);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute float board; varying float vB; varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vB = board; vP = position / ${u.toFixed(6)};`);
    sh.fragmentShader = `uniform float p[12]; uniform float down[12]; uniform float fade; varying float vB; varying vec3 vP;\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        int b = int(vB + 0.5);
        float g = sin(vP.x * 520.0 + sin(vP.y * 13.0 + vB * 7.0) * 2.2) * 0.5 + sin(vP.x * 1370.0 + vB * 3.0 + sin(vP.y * 31.0) * 1.5) * 0.3;
        float knot = smoothstep(0.022, 0.008, length(vec2(vP.x - (${X0.toFixed(3)} + (vB + 0.5) * ${BW.toFixed(3)}), (vP.y - 0.2 - fract(vB * 0.618) * 0.5) * 0.45)));
        vec3 wood = mix(vec3(0.33, 0.30, 0.26), vec3(0.47, 0.44, 0.39), 0.5 + 0.5 * g) * (0.9 + 0.2 * fract(vB * 0.7549)) * (1.0 - knot * 0.55);
        float h = (vP.y - ${Y0.toFixed(3)}) / ${(Y1 - Y0).toFixed(3)};
        float from = down[b] > 0.5 ? 1.0 - h : h;
        float edge = p[b] * 1.14 - 0.07 + sin(vP.x * 610.0) * 0.022 + sin(vP.x * 230.0 + vB) * 0.02;
        float wet = smoothstep(edge + 0.008, edge - 0.008, from) * step(0.001, p[b]) * fade;
        vec3 blue = vec3(0.012, 0.155, 0.75) * (0.93 + 0.09 * g);
        diffuseColor.rgb = mix(wood, blue, wet);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.9, 0.28, wet);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * 0.16;`);
  };
  const m = new THREE.Mesh(geo, mat); m.name = 'fence'; m.userData.uni = uni;
  return m;
}
export function frame(u) {
  const list = [];
  for (const y of [0.22, 0.68]) list.push([pillow(N * BW + 0.03, 0.045, 0.025, 0.3).translate(X0 + N * BW / 2, y, FZ - 0.025), 0x6d655a]);
  for (const x of [X0 + 0.01, X0 + N * BW / 2, X0 + N * BW - 0.01]) list.push([pillow(0.05, 0.8, 0.04, 0.3).translate(x, 0.4, FZ - 0.055), 0x5f574d]);
  return still(u, list, 'posts');
}
export function meadow(u) {
  const g = new THREE.Group(); g.name = 'meadow';
  const list = [[pillow(1.3, 0.05, 0.62, 0.9).rotateX(0.16).translate(0.82, -0.02, 0.02), 0x4f8f34]];
  const clumps = [];
  for (let i = 0; i < 13; i++) clumps.push([0.36 + i * 0.079, 0.77 + rand(i, 3) * 0.15, -0.34 - rand(i, 4) * 0.04, 0.11 + rand(i, 1) * 0.04]);
  for (let i = 0; i < 24; i++) clumps.push([0.34 + (i % 12) * 0.091, 0.14 + (i < 12 ? 0 : 0.3) + rand(i, 2) * 0.08, -0.3, 0.13]);
  for (const [x, y, z, r] of clumps) list.push([ball(r, x, y, z, 1, 1.05, 0.45), 0x2f6428]);
  const leaf = new THREE.SphereGeometry(0.019 * u, 7, 5).scale(1, 0.55, 0.3);
  const leaves = many([[leaf, 0xffffff]], 700, 0.35); leaves.name = 'leaves';
  const tint = [0x3d7a33, 0x4f9139, 0x68a843];
  for (let i = 0; i < 700; i++) {
    const [x, y, z, r] = clumps[i % clumps.length], a = ((i * 0.7549) % 1) * Math.PI * 2, d = Math.sqrt((i * 0.5698) % 1) * r * 1.04;
    leaves.set(i, (x + Math.cos(a) * d) * u, (y + Math.sin(a) * d) * u, (z + 0.45 * Math.sqrt(Math.max(0, r * r - d * d)) + 0.005) * u, 0.8 + rand(i, 8) * 0.6, rand(i, 9) * 6.3);
    leaves.setColorAt?.(i, new THREE.Color(tint[i % 3]));
  }
  leaves.commit(); g.add(leaves);
  g.add(still(u, list, 'ground', { glow: 0.18 }));
  const blade = G.cyl(0.0004 * u, 0.0045 * u, 0.05 * u, 0, 0.025 * u, 0, 0, 0, 0, 5);
  const grass = many([[blade, 0x74b843]], 300, 0.4); grass.name = 'grass';
  for (let i = 0; i < 300; i++) {
    const a = (i * 0.7549) % 1, b = (i * 0.5698) % 1, z = -0.14 + b * 0.44;
    grass.set(i, (0.2 + a * 1.22) * u, (0.004 - z * 0.14) * u, z * u, 0.6 + rand(i, 5) * 0.7, (rand(i, 6) - 0.5) * 0.6);
  }
  grass.commit(); g.add(grass);
  const flowers = [];
  for (let i = 0; i < 16; i++) { const a = (i * 0.7549 + 0.1) % 1, z = 0.02 + ((i * 0.5698) % 1) * 0.26; flowers.push([ball(0.011, 0.22 + a * 1.18, 0.032 - z * 0.14, z, 1, 0.6, 1), i % 3 ? 0xf4f1e4 : 0xf2cc3a]); }
  g.add(still(u, flowers, 'flowers'));
  return g;
}

export const JR = 0.122, JH = 0.37;
// origin at the middle of the bottom. paint.scale.y = how much is left
export function jar(u) {
  const g = new THREE.Group(); g.name = 'jar';
  const prof = [[0.001, 0.004], [JR - 0.012, 0.004], [JR, 0.022], [JR, JH - 0.055], [JR - 0.016, JH - 0.028], [JR - 0.016, JH]].map(([r, y]) => new THREE.Vector2(r * u, y * u));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshPhysicalMaterial({ color: 0xd8f0f4, roughness: 0.06, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, emissive: 0x304850 }));
  glass.name = 'glass'; glass.renderOrder = 4; g.add(glass);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false });
  const lines = new THREE.Group(); lines.name = 'shine';
  for (const [a, w, o] of [[-0.75, 0.16, 0], [-0.45, 0.05, 0], [0.95, 0.07, 0]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry((JR + 0.001) * u, (JR + 0.001) * u, (JH - 0.11) * u, 8, 1, true, a + o, w), shine);
    m.position.y = (JH / 2 - 0.012) * u; m.renderOrder = 5; m.name = 'glint'; lines.add(m);
  }
  g.add(lines);
  g.add(still(u, [[G.torus(JR - 0.015, 0.006, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, JH, 0), 0xe6f4f6], [G.torus(JR - 0.008, 0.005, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.008, 0), 0xc4dfe4], [G.torus(JR - 0.012, 0.0035, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, JH - 0.045, 0), 0xcfe6ea]], 'jar-rims', { glow: 0.35 }));
  const pg = new THREE.CylinderGeometry((JR - 0.008) * u, (JR - 0.008) * u, (JH - 0.075) * u, 40).translate(0, (JH - 0.075) * u / 2, 0);
  const paint = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.2, emissive: BLUE, emissiveIntensity: 0.3 })); paint.name = 'paint'; paint.position.y = 0.012 * u; g.add(paint);
  const drop = still(u, [[ball(0.016, 0, 0, 0, 1, 1.25, 0.6), BLUE], [ball(0.005, -0.005, 0.007, 0.01), 0xbfe0ff]], 'drop', { glow: 0.5, roughness: 0.2 });
  g.add(drop);
  return { group: g, paint, drop };
}
// a broad flat brush along +y: origin in the handle where the fist closes, bristle tip at y = TIP
export const TIP = 0.165;
export function brush(u) {
  const g = new THREE.Group(); g.name = 'brush';
  g.add(still(u, [
    [G.capsule(0.017, 0.11, 0, -0.01, 0), 0xc99555], [pillow(0.052, 0.05, 0.022, 0.6).translate(0, 0.062, 0), 0xc99555],
    [pillow(0.084, 0.033, 0.028, 0.2).translate(0, 0.095, 0), 0xaab0b6], [pillow(0.086, 0.006, 0.03, 0.2).translate(0, 0.088, 0), 0x7d848c],
    [pillow(0.082, 0.028, 0.024, 0.4).translate(0, 0.12, 0), 0x4a3524],
  ], 'brush-body', { glow: 0.2, roughness: 0.45 }));
  const s = new THREE.Shape(); s.moveTo(-0.04, 0.125); s.lineTo(0.04, 0.125); s.lineTo(0.037, TIP); s.quadraticCurveTo(0, TIP + 0.009, -0.037, TIP); s.closePath();
  const tip = new THREE.Mesh(G.slab(s, 0.018, 0.004).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.3, emissive: 0x000000 })); tip.name = 'bristles'; g.add(tip);
  return { group: g, tip };
}
