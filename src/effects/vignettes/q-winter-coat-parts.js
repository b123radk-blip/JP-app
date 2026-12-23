// Props for コート: a long camel wool overcoat (body, lapels, collar and sleeves are one mesh whose shape is a function in
// the vertex shader: it opens, buttons shut from the top, raises its collar and swings in the wind), its belt and scarf as
// ribbons, horn buttons, a turned wooden coat stand, and the corner: wall, floor, brass lamp, window onto falling snow.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solid, mat, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

// ---- the coat's shape, the same in JS (for what sits on it) and in the shader. y is the height in u ----
const YS = [0.14, 0.34, 0.55, 0.64, 0.76, 0.86, 0.9, 0.945], WS = [0.235, 0.19, 0.142, 0.156, 0.18, 0.192, 0.16, 0.062], DS = [0.105, 0.085, 0.062, 0.072, 0.084, 0.07, 0.056, 0.045];
const step3 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const prof = (V, y) => { let v = V[0]; for (let i = 1; i < 8; i++) v += (V[i] - V[i - 1]) * Math.max(0, Math.min(1, (y - YS[i - 1]) / (YS[i] - YS[i - 1]))); return v; };
export const shutAt = (y, shut) => step3(0, 1, (shut * 1.2 - (0.86 - y)) / 0.16);
export const edge = (side, y, shut) => { const open = 0.2 + 0.5 * step3(0.75, 0.14, y) + 0.22 * step3(0.7, 0.9, y), closed = side < 0 ? -0.2 : 0.02; return open + (closed - open) * shutAt(y, shut); };
// a point on the body: th 0 = the front, + = the viewer's right; out = lifted off the cloth
export function body(th, y, S, out = 0) {
  const c = Math.cos(th), s = Math.sin(th), low = step3(0.56, 0.14, y), fold = 1 + low * (0.11 * Math.sin(th * 9 + y * 4) + 0.05 * Math.sin(th * 17 - y * 7)) + 0.025 * step3(0.2, 0, Math.abs(y - 0.55)) * Math.sin(th * 23);
  const h = Math.max(0, (0.88 - y) / 0.74), k = h * h;
  return [(prof(WS, y) * fold + out) * Math.sign(s) * Math.abs(s) ** 0.8 + S.sway * k, y + S.sway * k * 0.25 * s, (prof(DS, y) * fold + out) * Math.sign(c) * Math.abs(c) ** 0.75 + S.swing * k * (0.7 + 0.3 * Math.sin(th * 2.5))];
}
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v)), arr = (n, V) => `float ${n}[8] = float[8](${V.map(f).join(',')});`;
const SHAPE = `uniform float shut, up, sway, swing, u;
  float prof(float V[8], float y){ ${arr('Y', YS)} float v = V[0]; for (int i = 1; i < 8; i++) v += (V[i] - V[i-1]) * clamp((y - Y[i-1]) / (Y[i] - Y[i-1]), 0., 1.); return v; }
  float shutAt(float y){ return smoothstep(0., 1., (shut * 1.2 - (.86 - y)) / .16); }
  float edge(float side, float y){ float open = .2 + .5 * smoothstep(.75, .14, y) + .22 * smoothstep(.7, .9, y); return mix(open, side < 0. ? -.2 : .02, shutAt(y)); }
  float pw(float x, float e){ return sign(x) * pow(abs(x), e); }
  vec3 body(float th, float y, float out_){ ${arr('W', WS)} ${arr('D', DS)} float low = smoothstep(.56, .14, y), fold = 1. + low * (.11 * sin(th * 9. + y * 4.) + .05 * sin(th * 17. - y * 7.)) + .025 * smoothstep(.2, 0., abs(y - .55)) * sin(th * 23.);
    float h = max(0., (.88 - y) / .74), k = h * h;
    return vec3((prof(W, y) * fold + out_) * pw(sin(th), .8) + sway * k, y + sway * k * .25 * sin(th), (prof(D, y) * fold + out_) * pw(cos(th), .75) + swing * k * (.7 + .3 * sin(th * 2.5))); }
  // part: 0 body panel, 1 lapel, 2 collar, 3 sleeve. a across, b up, both 0..1
  vec3 coat(float part, float side, float a, float b){
    float lay = side < 0. ? .006 : 0.;
    if (part < .5) { float y = mix(.14, .945, b), e = edge(side, y); return body(side * mix(e, 3.14159, a), y, lay * (1. - smoothstep(.1, .5, a))); }
    if (part < 1.5) { float y = mix(.62, .925, b), w = (.62 * smoothstep(0., .72, b) - .3 * smoothstep(.74, .8, b) * smoothstep(.86, .8, b)) * (1. - .45 * smoothstep(.86, 1., b)) + .02, e = edge(side, y);
      return body(side * (e + a * w), y, lay + .007 + .016 * sin(a * 2.6) * smoothstep(0., .3, b)); }
    if (part < 2.5) { float th = side * mix(mix(.95, .74, up), 3.14159, a), r = mix(.0, mix(.075, .05, up), b) + .004, front = smoothstep(0., .35, a);
      vec3 p = vec3((.064 + r) * sin(th), .928 + b * mix(-.045, .108, up) * (.55 + .45 * front) - .012 * cos(th), (.047 + r) * cos(th)); return p; }
    float t = 1. - b, ang = a * 6.28318;
    vec3 c = vec3(side * (.15 + .09 * sin(t * 1.5708)) + sway * t * t * .8, .875 - .46 * t, .005 + .035 * t + swing * t * t * .6);
    float r = mix(.062, .04, t) * (1. + .09 * sin(t * 38. + ang * 2.) * smoothstep(.25, .5, t) * smoothstep(.75, .5, t)) * (t < .03 ? sqrt(t / .03) * .8 + .2 : 1.);
    if (t > .9) r += .0035;
    return c + vec3(cos(ang) * r, 0., sin(ang) * r * .8);
  }`;
const LIGHT = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  vec3 wool(vec3 c, vec3 p, vec3 n){ float fib = n3(p * vec3(330., 110., 330.)) - .5, heather = n3(p * 140.) - .5, soft = n3(p * 16.) - .5;
    c *= 1. + fib * .24 + heather * .2 + soft * .12;
    vec3 K = normalize(vec3(-.6, .5, .62)), B = normalize(vec3(.95, .15, -.1)); float key = max(0., (dot(n, K) + .2) / 1.2), rim = pow(max(0., dot(n, B)), 1.3), fuzz = pow(1. - abs(n.z), 2.);
    return c * (vec3(1.2, .99, .76) * key * .95 + vec3(.2, .2, .27) + vec3(.3, .46, .8) * rim * .85) + c * fuzz * .3 * vec3(1., .85, .7); }`;

export function coatMesh(u) {
  const attr = [], idx = [];
  const grid = (part, side, na, nb) => {
    const base = attr.length / 4;
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) attr.push(part, side, i / na, j / nb);
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const p = base + j * (na + 1) + i; idx.push(p, p + 1, p + na + 2, p, p + na + 2, p + na + 1); }
  };
  for (const side of [-1, 1]) { grid(0, side, 72, 70); grid(1, side, 8, 30); grid(2, side, 22, 6); grid(3, side, 26, 44); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(attr.length / 4 * 3), 3)); g.setAttribute('at', new THREE.Float32BufferAttribute(attr, 4)); g.setIndex(idx);
  const U = { shut: { value: 0 }, up: { value: 0 }, sway: { value: 0 }, swing: { value: 0 }, u: { value: u } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 at; ${SHAPE} varying vec3 n, p; varying vec4 q; varying float flip;
      void main(){ float e = .004; vec3 c = coat(at.x, at.y, at.z, at.w);
        vec3 da = coat(at.x, at.y, min(1., at.z + e), at.w) - coat(at.x, at.y, max(0., at.z - e), at.w), db = coat(at.x, at.y, at.z, min(1., at.w + e)) - coat(at.x, at.y, at.z, max(0., at.w - e));
        flip = at.x > 2.5 ? -1. : at.y;   /* so that n points out of the cloth */
        n = normalize(mat3(modelMatrix) * (cross(da, db) * flip + vec3(0., 0., 1e-9))); p = c; q = at; gl_Position = projectionMatrix * modelViewMatrix * vec4(c * u, 1.); }`,
    fragmentShader: `uniform float shut; varying vec3 n, p; varying vec4 q; varying float flip; ${LIGHT}
      void main(){ vec3 N = normalize(n), camel = vec3(.37, .175, .055); vec3 v = vec3(0., 0., 1.);
        bool inside = dot(N, v) < -.05 && q.x < .5, under = q.x > 1.5 && q.x < 2.5 && dot(N, v) < -.05;
        if (dot(N, v) < 0.) N = -N;
        float ao = 1.;
        if (q.x < .5) { float th = q.z * 3.14159; ao = 1. - .42 * smoothstep(.56, .14, p.y) * max(0., -sin(th * 9. + p.y * 4.)) + .12 * smoothstep(.56, .14, p.y) * max(0., sin(th * 9. + p.y * 4.)) - .12 * smoothstep(.5, .9, p.y) * smoothstep(.06, 0., abs(q.z - .42));
          if (q.w < .03) ao *= .72; if (q.z < .02) ao *= .7;
          if (q.z < .05 && q.w < .9) ao *= .8; if (abs(q.z - .3) < .085 && abs(p.y - .42 - (q.z - .3) * .25) < .006) ao *= .45;                   /* pocket */
          if (abs(q.z - .3) < .09 && p.y < .416 + (q.z - .3) * .25 && p.y > .385 + (q.z - .3) * .25) ao *= 1.13; }
        if (q.x > .5 && q.x < 1.5) { ao = 1.28; if (q.z > .86 || q.w < .02) ao = .48; else if (q.z > .76 && q.z < .8) ao = .85; if (q.z < .06) ao = .7; }
        if (q.x > 1.5 && q.x < 2.5) ao = q.w > .86 ? .55 : q.w < .12 ? .7 : 1.22;
        if (q.x > 2.5) { float t = 1. - q.w; if (t > .9) ao = t < .92 ? .55 : .9; if (abs(q.z - .25) < .008) ao *= .75; }
        vec3 col = wool(camel * ao * (under ? .5 : 1.), p, N);
        if (inside) col = vec3(.085, .016, .025) * (.7 + 1.2 * max(0., N.z)) * (1. + .5 * pow(.5 + .5 * sin(p.x * 90. + p.y * 9.), 6.));
        gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'wool coat'; m.frustumCulled = false; return { mesh: m, U };
}

// ---- a flat strip along points (belt, scarf): set(points in u, half width, flat normal) ----
export function ribbon(u, n, color, name, stripes = []) {
  const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 5 * 3), C = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= n; i++) for (let j = 0; j < 5; j++) { c.set(color); if (stripes.some(([a, b]) => i / n >= a && i / n <= b)) c.multiplyScalar(0.55); C.push(c.r, c.g, c.b); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = i * 5 + j; idx.push(p, p + 1, p + 6, p, p + 6, p + 5); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 color; varying vec3 c, n, p; uniform float u; void main(){ c = color; p = position / u; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', uniforms: { u: { value: u } },
    fragmentShader: `varying vec3 c, n, p; ${LIGHT} void main(){ vec3 N = normalize(n); if (N.z < 0.) N = -N; gl_FragColor = vec4(wool(c, p, N), 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = name; m.frustumCulled = false;
  const at = Array.from({ length: n + 1 }, () => new THREE.Vector3()), T = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), O = new THREE.Vector3();
  return { mesh: m, at, set(half, across) {
    for (let i = 0; i <= n; i++) {
      T.subVectors(at[Math.min(n, i + 1)], at[Math.max(0, i - 1)]).normalize();
      W.copy(across ? across(i / n) : N).cross(T).normalize(); O.copy(T).cross(W).normalize();
      for (let j = 0; j < 5; j++) { const s = j / 2 - 1, k = (i * 5 + j) * 3, lift = (1 - s * s) * 0.006; P[k] = (at[i].x + W.x * s * half + O.x * lift) * u; P[k + 1] = (at[i].y + W.y * s * half + O.y * lift) * u; P[k + 2] = (at[i].z + W.z * s * half + O.z * lift) * u; }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  } };
}
export function buttons(u, n) {
  const horn = new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.3, clearcoat: 1, emissive: 0x120a06 });
  const geo = [new THREE.SphereGeometry(0.021, 20, 12).scale(1, 1, 0.38), G.torus(0.0145, 0.0035, Math.PI * 2, 0, 0, 0.007)];
  const holes = [-1, 1].map((s) => new THREE.SphereGeometry(0.0032, 8, 6).translate(s * 0.005, 0, 0.009));
  const all = new THREE.InstancedMesh(solid(u, horn, 'b', ...geo).geometry, horn, n), dots = new THREE.InstancedMesh(solid(u, horn, 'h', ...holes).geometry, new THREE.MeshBasicMaterial({ color: 0x8a6a48 }), n);
  for (const m of [all, dots]) { m.frustumCulled = false; m.userData.flies = true; }
  all.name = 'horn buttons'; dots.name = 'button holes';
  return { meshes: [all, dots], set(i, matrix) { all.setMatrixAt(i, matrix); dots.setMatrixAt(i, matrix); }, commit() { all.instanceMatrix.needsUpdate = dots.instanceMatrix.needsUpdate = true; } };
}

// ---- the stand and the corner ----
export function stand(u) {
  const wood = mat.wood(u, 0x5a3018, { along: 'y', gloss: 0.55 }), parts = [new THREE.LatheGeometry([[0, 0.06], [0.032, 0.07], [0.022, 0.1], [0.018, 0.5], [0.024, 0.55], [0.018, 0.6], [0.018, 0.98], [0.028, 1.0], [0.016, 1.03], [0.014, 1.07], [0.03, 1.1], [0.026, 1.13], [0, 1.14]].map((p) => new THREE.Vector2(...p)), 24)];
  const bend = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, r, 10);
  for (const a of [0.3, 2.4, 4.5]) parts.push(bend([[0, 0.13, 0], [0.05, 0.09, 0], [0.11, 0.05, 0], [0.16, 0.012, 0]], 0.014).rotateY(a), G.sphere(0.017, Math.cos(a) * 0.16, 0.014, -Math.sin(a) * 0.16));
  for (const a of [0, Math.PI, -1.0, -2.1]) parts.push(bend([[0, 0.98, 0], [0.06, 0.985, 0], [0.11, 1.01, 0], [0.12, 1.05, 0]], 0.01).rotateY(a), G.sphere(0.016, Math.cos(a) * 0.12, 1.055, -Math.sin(a) * 0.12));
  return solid(u, wood, 'coat stand', ...parts);
}
export function corner(u) {   // wall with a warm lamp pool and panelling, fading at its edges; a plank floor
  const sheet = (w, h, name, body) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; ${LIGHT} void main(){ vec3 col; float a; ${body} gl_FragColor = vec4(col, a);\n#include <colorspace_fragment>\n}` })); m.name = name; m.renderOrder = -2; return m; };
  const wall = sheet(1.66, 1.56, 'hall wall', `vec2 d = (q - vec2(.36, .66)) * vec2(2.2, 1.9); float pool = exp(-dot(d, d) * 1.4), low = step(q.y, .34), x = fract(q.x * 9.);
    col = mix(vec3(.022, .036, .038), vec3(.012, .009, .008), low) * (.85 + .3 * n3(vec3(q * 60., 1.)));
    col *= 1. - low * .5 * step(.93, x) - .1 * (1. - low) * step(.9, fract(q.x * 22.)); if (abs(q.y - .345) < .008) col = vec3(.05, .025, .012);
    col += pool * vec3(.11, .06, .022) * (.6 + col * 8.);
    a = smoothstep(0., .14, q.x) * smoothstep(1., .9, q.x) * smoothstep(0., .05, q.y) * smoothstep(1., .8, q.y);`);
  const floor = sheet(1.5, 0.66, 'plank floor', `float x = q.x * 13. + (q.y - .5) * (q.x - .5) * 3.; col = vec3(.1, .045, .018) * (.6 + .5 * n3(vec3(floor(x) * 7.3, q.y * 9., 2.)) + .3 * n3(vec3(x * 6., q.y * 3., 0.))) * (1. - .5 * step(.94, fract(x)));
    col *= .45 + 1.1 * exp(-pow((q.x - .34) * 2.6, 2.)); a = smoothstep(0., .14, q.x) * smoothstep(1., .9, q.x) * smoothstep(0., .1, q.y);`);
  return { wall, floor };
}
export function outside(u, w, h) {   // blue dusk with roofs and two layers of heavy snow
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; ${LIGHT} void main(){ vec3 col = mix(vec3(.09, .17, .33), vec3(.015, .035, .12), q.y);
      float roof = .24 + .12 * abs(fract(q.x * 1.7 + .2) - .5) ; if (q.y < roof) col = vec3(.012, .022, .06); if (q.y < roof && q.y > roof - .03) col = vec3(.3, .42, .62);
      if (abs(q.x - .28) < .025 && abs(q.y - .13) < .022) col = vec3(.9, .5, .15);
      for (int i = 0; i < 3; i++) { float fi = float(i), s = 9. + fi * 6.; vec2 g = vec2(q.x * s * .7 + sin(ph * 6.28318 + q.y * 5. + fi) * .35, q.y * s + ph * s * (5. - fi)); g.y = mod(g.y, s * 2.); g.x += q.y * (2. - fi);
        vec2 id = floor(g); float r = h3(vec3(id, fi)); vec2 c = vec2(.25 + .5 * r, .25 + .5 * h3(vec3(id, fi + 9.))); float d = length((fract(g) - c) * vec2(1.4, 1.)); col += smoothstep(.2 - fi * .03, .06, d) * step(.3, r) * (.75 - fi * .2); }
      gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'snowy dusk'; return { mesh: m, U };
}
// one casement: 2 x 3 panes, hinged at x = 0, reaching toward -x
export function casement(u, w, h) {
  const bar = (bw, bh, x, y, d = 0.022) => rbox(bw, bh, d, 0.004, 1).translate(x, y, 0);
  const g = new THREE.Group();
  g.add(solid(u, mat.wood(u, 0xb08a62, { along: 'y', light: 0.08 }), 'sash', bar(0.028, h, -0.014, 0), bar(0.028, h, -w + 0.014, 0), bar(w, 0.03, -w / 2, h / 2 - 0.015), bar(w, 0.042, -w / 2, -h / 2 + 0.021),
    bar(0.011, h - 0.04, -w / 2, 0, 0.014), bar(w - 0.03, 0.011, -w / 2, h / 6, 0.014), bar(w - 0.03, 0.011, -w / 2, -h / 6, 0.014), G.sphere(0.012, -w + 0.016, -0.04, 0.02)));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), mat.glass(0x9cc4f0, 0.1)); glass.position.set(-w / 2 * u, 0, -0.004 * u); glass.name = 'glass'; g.add(glass);
  return g;
}
export function surround(u, w, h) {
  const b = (bw, bh, d, x, y, z = 0) => rbox(bw, bh, d, 0.006, 1).translate(x, y, z);
  const frame = solid(u, mat.wood(u, 0x6a4024, { along: 'y' }), 'window frame', b(0.04, h + 0.07, 0.06, -w / 2 - 0.018, 0), b(0.04, h + 0.07, 0.06, w / 2 + 0.018, 0), b(w + 0.1, 0.045, 0.065, 0, h / 2 + 0.02), b(w + 0.12, 0.028, 0.11, 0, -h / 2 - 0.014, 0.025));
  const snow = solid(u, new THREE.MeshStandardMaterial({ color: 0xdfeaff, roughness: 0.9, emissive: 0x6a7fae }), 'sill snow', ...Array.from({ length: 9 }, (_, i) => G.sphere(0.022 + rand(i, 3) * 0.012, -w / 2 + 0.03 + i * (w - 0.06) / 8, -h / 2 + 0.004, -0.012, 1.3, 0.55, 0.8)));
  return [frame, snow];
}
export function lamp(u) {
  const g = new THREE.Group();
  g.add(solid(u, mat.metal(0x9a7a3a), 'lamp arm', G.cyl(0.028, 0.028, 0.012, 0, -0.04, -0.03, Math.PI / 2), G.tube([[0, -0.04, -0.03], [0, -0.05, 0.02], [0, -0.025, 0.035]], 0.007)));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xf0d8a8, emissive: 0xc88a40, emissiveIntensity: 0.8, roughness: 0.8, side: THREE.DoubleSide }), 'lamp shade', new THREE.CylinderGeometry(0.035, 0.065, 0.075, 28, 1, true).translate(0, 0.015, 0.035)));
  return g;
}
