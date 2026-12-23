// Props of q-again-hat: the bowler, the long coat skirt, the fence, the headland with its grass, the sea, the gust, the trail.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, ball } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const GROUND = 0.055;
// origin: the middle of the brim; crown up
export function bowler(u) {
  const g = new THREE.Group(); g.name = 'bowler';
  g.add(still(u, [[lathe([[0.001, 0.142], [0.055, 0.137], [0.096, 0.119], [0.121, 0.086], [0.13, 0.048], [0.129, 0.004], [0.12, 0.004], [0.115, 0.075], [0.001, 0.12]]), 0x26242c],
    [lathe([[0.125, 0.008], [0.155, -0.002], [0.174, 0.006], [0.182, 0.022], [0.174, 0.026], [0.168, 0.012], [0.153, 0.008], [0.126, 0.018]]), 0x2e2c36],
    [lathe([[0.1315, 0.008], [0.1325, 0.022], [0.1315, 0.042], [0.128, 0.044]]), 0xa83a2c],
    [rbox(0.012, 0.04, 0.05, 0.005).translate(0.133, 0.026, 0), 0xc4503a]], 'hat', { glow: 0.3, roughness: 0.4 }));
  return g;
}

// the tails of a long coat: a bell from the waist to the knee, open in front, lifted by the wind (vertex shader)
export function coat(u, color) {
  const g = new THREE.LatheGeometry([[0.152, 0.13], [0.14, 0.2], [0.122, 0.27], [0.101, 0.34], [0.096, 0.37]].map(([r, y]) => new THREE.Vector2(r, y)), 48, 0.42, Math.PI * 2 - 0.84).scale(u, u, u);
  const U = { wind: { value: new THREE.Vector3() }, ph: { value: 0 }, k: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.22, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 wind; uniform float ph, k;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n{ float h = clamp((${(0.37 * u).toFixed(5)} - position.y) / ${(0.24 * u).toFixed(5)}, 0., 1.), side = max(0., dot(normalize(position.xz), normalize(wind.xz + 1e-5)));
        float f = sin(ph * 6.2831853 * 22. + uv.x * 17.) * .25 + .85;
        transformed += wind * h * h * side * f; transformed.y += length(wind) * h * h * side * f * .45; }`);
  };
  const x = new THREE.Mesh(g, m); x.name = 'coat-tails'; x.userData.U = U; return x;
}

export function fence(u) {
  const g = new THREE.Group(); g.name = 'fence';
  const post = (x, z, h, r) => [new THREE.CylinderGeometry(r * 0.88, r, h, 14).translate(x, GROUND + h / 2 - 0.01, z), new THREE.SphereGeometry(r * 0.88, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1).translate(x, GROUND + h - 0.01, z)];
  const wood = mat.wood(u, 0x8a7052, { along: 'y', gloss: 0.1 });
  g.add(solid(u, wood, 'posts', ...post(1.15, 0, 0.475, 0.034), ...post(1.33, -0.13, 0.31, 0.028), ...post(1.46, -0.25, 0.27, 0.025)));
  const rail = (a, b, y0, y1) => {
    const A = new THREE.Vector3(a[0], y0, a[1]), B = new THREE.Vector3(b[0], y1, b[1]), d = B.clone().sub(A);
    return rbox(d.length(), 0.028, 0.016, 0.006).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize())).translate(...A.add(d.multiplyScalar(0.5)).toArray());
  };
  g.add(solid(u, mat.wood(u, 0x7c6448, { gloss: 0.1 }), 'rails', ...[0.14, 0.26].flatMap((h) => [rail([1.15, 0], [1.33, -0.13], GROUND + h, GROUND + h - 0.02), rail([1.33, -0.13], [1.46, -0.25], GROUND + h - 0.02, GROUND + h - 0.04)])));
  return g;
}

export function headland(u) {
  const g = new THREE.Group(); g.name = 'headland';
  const top = new THREE.Shape(); top.moveTo(0.17, -0.31); top.lineTo(1.42, -0.31); top.quadraticCurveTo(1.54, -0.28, 1.5, -0.06); top.quadraticCurveTo(1.56, 0.14, 1.44, 0.3); top.quadraticCurveTo(0.9, 0.38, 0.2, 0.32); top.quadraticCurveTo(0.13, 0, 0.17, -0.31);
  const lay = (depth, y, bevel, color, name) => solid(u, mat.stone(u, color), name, new THREE.ExtrudeGeometry(top, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 }).rotateX(Math.PI / 2).translate(0, y, 0));
  g.add(lay(0.012, GROUND - 0.01, 0.01, 0x6f8c3a, 'turf'), lay(0.025, GROUND - 0.028, 0.006, 0x8c7256, 'cliff'));
  // a trodden path from where he stands to the post
  g.add(solid(u, mat.stone(u, 0xa89064), 'path', new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(0.42, 1, 0.085).translate(0.72, GROUND + 0.0015, 0.05)));
  return g;
}
// grass blades that lean with the gust
export function grass(u, N = 700) {
  const blade = new THREE.PlaneGeometry(0.008, 1, 1, 3).translate(0, 0.5, 0), p = blade.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) * 0.9));
  blade.scale(u, u, u);
  const U = { g: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
    vertexShader: `uniform float g, ph; varying float h; varying vec3 c; void main(){ vec4 q = instanceMatrix * vec4(position, 1.); h = uv.y; c = instanceColor;
      float s = instanceMatrix[1][1], seed = instanceMatrix[3][0] / ${u.toFixed(5)}; float sway = .14 * sin(ph * 6.2831853 * 3. + seed * 9.) + g * (.85 + .25 * sin(ph * 6.2831853 * 26. + seed * 21.));
      q.x += sway * h * h * s * ${u.toFixed(5)}; q.y -= abs(sway) * h * h * h * s * .35 * ${u.toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * q; }`,
    fragmentShader: 'varying float h; varying vec3 c; void main(){ gl_FragColor = vec4(c * (.55 + .7 * h), 1.);\n#include <colorspace_fragment>\n}' });
  const x = new THREE.InstancedMesh(blade, m, N), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const clump = Math.floor(i / 5), a = rand(clump, 1), z = -0.29 + 0.6 * rand(clump, 2);
    let px = 0.2 + 1.27 * a, pz = z; if (Math.abs(pz - 0.05) < 0.09 && px < 1.1) pz += pz < 0.05 ? -0.09 : 0.09;
    const h = (0.03 + 0.05 * rand(i, 3)) * (pz > 0.18 ? 0.75 : 1);
    mx.compose(P.set((px + (rand(i, 4) - 0.5) * 0.03) * u, (GROUND - 0.004) * u, (pz + (rand(i, 5) - 0.5) * 0.02) * u), q.setFromAxisAngle(S.set(0, 1, 0), (rand(i, 6) - 0.5) * 2), S.set(1, h, 1));
    x.setMatrixAt(i, mx); x.setColorAt(i, col.setHex([0x7fa040, 0x94b048, 0x6c8c34, 0xb0ac5c][clump % 4]));
  }
  x.name = 'grass'; x.frustumCulled = false; x.userData.U = U; return x;
}
export function sea(u) {
  const U = { ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; const float T = 6.2831853; void main(){
      vec3 c = mix(vec3(.05, .22, .36), vec3(.32, .58, .70), pow(q.y, 1.6));
      float w = sin(q.y * 70. / (1.15 - q.y) + sin(q.x * 31. + T * ph) * 1.6 - T * ph * 2.) * sin(q.x * 57. + q.y * 23. + T * ph);
      c += vec3(.38, .45, .48) * smoothstep(.55, .95, w) * (1. - q.y * .5);
      float a = smoothstep(0., .12, q.x) * smoothstep(1., .88, q.x) * smoothstep(1., .985, q.y) * smoothstep(0., .2, q.y);
      gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}` });
  const x = solid(u, m, 'sea', new THREE.PlaneGeometry(1.7, 0.34).translate(0, 0.17, 0)); x.renderOrder = -1; x.userData.U = U; return x;
}
// three puffy clouds on one sheet, drifting a little
export function clouds(u) {
  const U = { ph: { value: 0 } };
  const puffs = [[-0.11, 0, 0.095], [0, 0.035, 0.12], [0.1, 0.008, 0.1], [0.19, -0.015, 0.065], [-0.19, -0.018, 0.06]];
  const list = [[-0.44, 0.3, 1], [0.46, 0.08, 0.8], [0.11, -0.3, 0.62]];
  const n = (v) => v.toFixed(4);
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = (uv - .5) * vec2(1.7, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ float a = 0.;
      ${list.map(([x, y, s], i) => `{ vec2 p = (q - vec2(${n(x)} + .06 * sin(ph * 6.2831853 + ${n(i * 2)}), ${n(y)})) / ${n(s)};
        ${puffs.map(([dx, dy, r]) => `a += .3 * pow(max(0., 1. - length((p - vec2(${n(dx)}, ${n(dy)})) / vec2(${n(r)}, ${n(r * 0.75)}))), 1.1);`).join(' ')} }`).join('\n')}
      gl_FragColor = vec4(.73, .82, 1., min(a, .6));\n#include <colorspace_fragment>\n}` });
  const x = solid(u, m, 'clouds', new THREE.PlaneGeometry(1.7, 1)); x.renderOrder = -1; x.userData.U = U; return x;
}
// pale streaks of wind: each lights up as a comet running along it
export function gust(u) {
  const g = new THREE.Group(); g.name = 'gust';
  const U = { s: { value: 0 }, k: { value: 0 } };
  const lines = [[0.93, -0.06, 0.0], [0.8, -0.14, 0.16], [0.56, -0.17, 0.05], [1.03, -0.1, 0.24], [0.33, -0.15, 0.1], [0.14, 0.24, 0.2]];
  lines.forEach(([y, z, lag], i) => {
    const pts = Array.from({ length: 9 }, (_, j) => { const k = j / 8; return new THREE.Vector3(0.14 + k * 1.3, y + 0.035 * Math.sin(k * 5 + i * 2) + k * 0.05, z); });
    if (i % 2 === 0) pts.splice(6, 0, pts[5].clone().add(new THREE.Vector3(0.03, 0.06, 0)), pts[5].clone().add(new THREE.Vector3(-0.03, 0.05, 0)));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: U.s, k: U.k, lag: { value: lag } },
      vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float s, k, lag; varying vec2 q; void main(){ float d = (s - lag) * 1.7 - q.x; float a = d > 0. ? smoothstep(.55, 0., d) : smoothstep(-.03, 0., d); gl_FragColor = vec4(1., 1., 1., a * k * .85 * smoothstep(0., .1, q.x) * smoothstep(1., .85, q.x));\n#include <colorspace_fragment>\n}' });
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0042, 5).scale(u, u, u), m); line.name = 'streak'; line.userData.flies = true; line.renderOrder = 3; g.add(line);
  });
  g.U = U; return g;
}
// dots along the hat's way: a faint set that stays (the last time) and a bright set drawn over it
export function dots(u, path, N, color, opacity, r) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r * u, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), N), mx = new THREE.Matrix4();
  const at = Array.from({ length: N }, (_, i) => path((i + 0.6) / (N + 0.4)));
  const set = (k) => { for (let i = 0; i < N; i++) { const s = Math.min(1, Math.max(0, (k * N - i) * 0.8)); m.setMatrixAt(i, mx.makeScale(s, s, s).setPosition(at[i])); } m.instanceMatrix.needsUpdate = true; };
  set(1); m.name = 'trail'; m.frustumCulled = false; m.userData.flies = true; m.renderOrder = 4; m.show = set; return m;
}
