// Props for 鼻: a marble nose (a smooth distance field meshed once: bridge, tip, wings, two real nostrils, a flat cut back),
// a dark stone plinth with a brass mount, the gallery wall with its pool of light, a yellow daisy and its scent.
// The stone's own light (one spotlight from the upper right, a cool rim) is in the shader, so the look holds anywhere.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { solid } from './scene-kit.js';

// ---- the nose, in nose units (about 1 high; +z forward, back cut flat at z = 0) ----
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
function cone(x, y, z, ax, ay, az, bx, by, bz, ra, rb) {   // a round bar from a to b, radius ra -> rb
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - (ra + (rb - ra) * h);
}
const ell = (x, y, z, rx, ry, rz) => { const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / rx / rx, y / ry / ry, z / rz / rz); return k0 * (k0 - 1) / (k1 || 1); };
const nostril = (ax, y, z) => { const c = Math.cos(0.5), s = Math.sin(0.5), px = ax - 0.125, pz = z - 0.27; return ell(c * px + s * pz, y - 0.085, -s * px + c * pz, 0.052, 0.11, 0.105); };
function sdf(x, y, z) {
  const ax = Math.abs(x);
  let d = cone(x, y, z, 0, 1.0, -0.01, 0, 0.66, 0.17, 0.085, 0.082);                 // bridge, with a slight classical rise
  d = smin(d, cone(x, y, z, 0, 0.66, 0.17, 0, 0.33, 0.38, 0.082, 0.1), 0.06);
  d = smin(d, cone(ax, y, z, 0.06, 0.98, -0.05, 0.17, 0.3, 0.01, 0.07, 0.13), 0.16); // side walls
  d = smin(d, cone(x, y, z, 0, 0.93, -0.03, 0, 0.34, 0.17, 0.07, 0.16), 0.1);          // the solid body under the bridge
  d = smin(d, ell(x, y - 0.29, z - 0.4, 0.112, 0.112, 0.13), 0.1);                 // tip
  const wing = ell(ax - 0.17, y - 0.2, z - 0.17, 0.092, 0.1, 0.165);
  d = smin(d, wing, 0.075);
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  d += 0.012 * Math.exp(-((wing - 0.016) ** 2) / 0.0006) * sm(0.13, 0.24, y) * sm(0.1, 0.2, ax);   // the carved groove round each wing
  d = smin(d, cone(x, y, z, 0, 0.18, 0.4, 0, 0.15, 0.08, 0.055, 0.07), 0.05);        // the wall between the nostrils
  d = smax(d, -nostril(ax, y, z), 0.028);
  d = smax(d, 0.085 - y - z * 0.02, 0.035);
  // the piece of the face it belongs to: cheeks, the corners of the eyes, the upper lip and the mouth, broken off all round
  let f = ell(x, y - 0.42, z + 0.3, 0.66, 0.95, 0.36);
  f = smax(f, -ell(ax - 0.3, y - 0.84, z - 0.16, 0.18, 0.1, 0.13), 0.12);
  f = smin(f, ell(x, y + 0.07, z - 0.0, 0.27, 0.2, 0.1), 0.14);
  f = smax(f, -cone(x, y, z, 0, 0.07, 0.14, 0, -0.03, 0.155, 0.02, 0.028), 0.05);
  f = smin(f, cone(ax, y, z, 0.03, -0.075, 0.115, 0.2, -0.125, 0.035, 0.034, 0.01), 0.03);
  f = smin(f, cone(ax, y, z, 0, -0.19, 0.1, 0.15, -0.155, 0.04, 0.044, 0.014), 0.03);
  d = smin(d, f, 0.09);
  const edge = Math.max(ax - 0.44, y - 1.06, -0.31 - y) + 0.035 * Math.sin(y * 11 + x * 5) + 0.025 * Math.sin(x * 19 - y * 8);
  return smax(smax(d, edge, 0.02), -z - 0.1, 0.03);
}
function noseGeometry() {   // surface nets on a grid, vertices pulled onto the surface, normals from the field
  const s = 0.0195, lo = [-0.56, -0.42, -0.16], n = [58, 80, 38], [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz);
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let x = 0; x < nx; x++, i++) F[i] = sdf(lo[0] + x * s, lo[1] + j * s, lo[2] + k * s);
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], D = [], I = [], at = (x, y, z) => x + nx * (y + ny * z);
  const grad = (x, y, z) => { const e = 0.004, g = [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)], l = Math.hypot(...g) || 1; return g.map((v) => v / l); };
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let a = 0; a < 3; a++) for (let e = 0; e < 4; e++) {
      const p = [0, 0, 0]; p[(a + 1) % 3] = e & 1; p[(a + 2) % 3] = e >> 1; const q = p.slice(); q[a] = 1;
      const f = F[at(x + p[0], y + p[1], z + p[2])], g = F[at(x + q[0], y + q[1], z + q[2])];
      if ((f < 0) !== (g < 0)) { const t = f / (f - g); sx += p[0] + (q[0] - p[0]) * t; sy += p[1] + (q[1] - p[1]) * t; sz += p[2] + (q[2] - p[2]) * t; c++; }
    }
    if (!c) continue;
    let v = [lo[0] + (x + sx / c) * s, lo[1] + (y + sy / c) * s, lo[2] + (z + sz / c) * s];
    const g = grad(...v), d = sdf(...v); v = v.map((q, i) => q - g[i] * d);
    id[at(x, y, z)] = P.length / 3; P.push(...v); N.push(...grad(...v));
    D.push(Math.max(0, Math.min(1, 1 - (nostril(Math.abs(v[0]), v[1], v[2]) - 0.004) / 0.028)));
  }
  const step = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) for (let a = 0; a < 3; a++) {
    const f = F[at(x, y, z)], g = F[at(x + step[a][0], y + step[a][1], z + step[a][2])];
    if ((f < 0) === (g < 0)) continue;
    const b = step[(a + 1) % 3], c = step[(a + 2) % 3];
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => id[at(x - b[0] * (1 - i) - c[0] * (1 - j), y - b[1] * (1 - i) - c[1] * (1 - j), z - b[2] * (1 - i) - c[2] * (1 - j))]);
    if (f >= 0) q.reverse();
    I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('dark', new THREE.Float32BufferAttribute(D, 1)); geo.setIndex(I); geo.computeBoundingSphere();
  return geo;
}

// ---- polished stone, with the nose's changes of shape in the vertex shader ----
const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return n3(p) * .55 + n3(p * 2.1) * .3 + n3(p * 4.3) * .15; }`;
export function stone({ base, vein, veinK = 1, speck = 0, shine = 1, nose = false }) {
  const U = { base: { value: new THREE.Color(base) }, vein: { value: new THREE.Color(vein) }, flare: { value: 0 }, wr: { value: 0 }, tw: { value: 0 } };
  return new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `${nose ? 'attribute float dark;' : ''} uniform float flare, wr, tw; varying vec3 vAt, vN, vW; varying float vDark, vFold;
      void main(){ vec3 p = position, n = normal; vDark = ${nose ? 'dark' : '0.'}; vAt = position; vFold = 0.;
      ${nose ? `float low = exp(-pow((p.y - .17) / .17, 2.)), side = smoothstep(.04, .17, abs(p.x)) * (1. - smoothstep(.27, .34, abs(p.x))) * smoothstep(.02, .12, p.z);
        p.x += sign(p.x) * flare * .06 * low * side; p.z += flare * .025 * low * side; p.y -= flare * .018 * exp(-pow((abs(p.x) - .14) / .08, 2.)) * exp(-pow((p.y - .1) / .08, 2.));
        float r = step(0., p.x) * low * smoothstep(.08, .2, p.x) * (1. - smoothstep(.27, .34, p.x)) * smoothstep(.02, .12, p.z); p.x += tw * .035 * r; p.y += tw * .028 * r;
        float win = exp(-pow((p.y - .66) / .14, 2.)) * smoothstep(-.02, .1, p.z), a = (p.y + p.x * p.x * 1.8) * 66., h = sin(a);
        vFold = wr * win * h; p += normal * vFold * .016; n = normalize(n - vec3(n.x * 0., 1., 0.) * cos(a) * wr * win * .75);` : ''}
      vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 base, vein; varying vec3 vAt, vN, vW; varying float vDark, vFold; ${NOISE}
      void main(){ vec3 p = vAt, n = normalize(vN) * (gl_FrontFacing ? 1. : -1.), v = normalize(cameraPosition - vW);
        float warp = fbm(p * 2.6), v1 = abs(sin((p.x * 2.3 + p.y * 1.4 - p.z * 1.1) * 3.1 + fbm(p * 5. + warp * 3.) * 6.)), v2 = abs(fbm(p * 7. + warp * 4.) - .5);
        float veins = (pow(1. - v1, 16.) * .8 + smoothstep(.035, 0., v2) * .3) * smoothstep(.38, .68, fbm(p * 2.3 + 4.));
        vec3 col = mix(base * (.92 + .14 * fbm(p * 5.)), vein, clamp(veins * ${veinK.toFixed(2)}, 0., 1.));
        col *= 1. + ${speck.toFixed(2)} * (step(.8, n3(p * 90.)) - .2);
        vec3 K = normalize(vec3(.55, .62, .55)), R = normalize(vec3(-.85, .25, -.35));
        float key = max(0., (dot(n, K) + .12) / 1.12), rim = pow(max(0., dot(n, R)), 1.5), up = .5 + .5 * n.y;
        vec3 lit = vec3(1.04, .96, .84) * key * .78 + vec3(.34, .42, .6) * rim * .3 + mix(vec3(.11, .1, .13), vec3(.24, .25, .29), up);
        float spec = pow(max(0., dot(n, normalize(K + v))), 60.) * .4 + pow(max(0., dot(n, normalize(R + v))), 30.) * .18 + pow(1. - max(0., dot(n, v)), 4.) * .14;
        col = col * lit * (1. - .2 * max(0., -vFold)) * (1. + .1 * vFold) + spec * ${shine.toFixed(2)} * vec3(1., .97, .92);
        col *= 1. - .9 * vDark;
        gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}` });
}
export function nose() {
  const material = stone({ base: 0xe9e5dc, vein: 0x6d727c, nose: true }), m = new THREE.Mesh(noseGeometry(), material);
  m.name = 'marble nose'; return { mesh: m, U: material.uniforms, sdf };
}

// ---- the gallery ----
export function plinth(u) {
  const g = new THREE.Group();
  const block = (w, h, d, y, b) => G.slab(new THREE.Shape([new THREE.Vector2(-w / 2 + b, -d / 2 + b), new THREE.Vector2(w / 2 - b, -d / 2 + b), new THREE.Vector2(w / 2 - b, d / 2 - b), new THREE.Vector2(-w / 2 + b, d / 2 - b)]), h - 2 * b, b).rotateX(-Math.PI / 2).translate(0, y + h / 2, 0);
  const geo = merge([block(0.62, 0.035, 0.36, 0, 0.007), block(0.52, 0.13, 0.29, 0.035, 0.006), block(0.6, 0.04, 0.34, 0.165, 0.008)]).scale(u, u, u);
  const body = new THREE.Mesh(geo, stone({ base: 0x696a73, vein: 0xb9b0a0, veinK: 0.55, speck: 0.3, shine: 0.7 })); body.name = 'plinth'; g.add(body);
  return g;
}
export const mount = (u) => solid(u, new THREE.MeshStandardMaterial({ color: 0x9a7a40, roughness: 0.35, metalness: 0.55, emissive: 0x2a1e0c }), 'brass mount',
  G.cyl(0.075, 0.085, 0.022, 0, 0.011, 0, 0, 0, 0, 32), G.cyl(0.017, 0.017, 0.3, 0, 0.16, 0, 0, 0, 0, 16));
export function wall(u) {   // a dark gallery wall that fades out at its edges, with the spotlight's pool on it
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9 * u, 1.55 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; ${NOISE} void main(){ vec2 d = (q - vec2(.5, .53)) * vec2(2.1, 1.75); float pool = exp(-dot(d, d) * 2.6), grain = fbm(vec3(q * 38., 1.));
      vec3 col = mix(vec3(.008, .011, .016), vec3(.085, .095, .092), pool) * (.9 + .2 * grain);
      float a = smoothstep(0., .2, q.x) * smoothstep(1., .8, q.x) * smoothstep(0., .12, q.y) * smoothstep(1., .78, q.y);
      gl_FragColor = vec4(col, a);\n#include <colorspace_fragment>\n}` }));
  m.name = 'gallery wall'; m.renderOrder = -1; return m;
}

// ---- the daisy: head at the group's origin, facing +y; the stem runs off down to +x ----
export const PETALS = 17;
export function daisy(u) {
  const g = new THREE.Group(), head = new THREE.Group(); g.add(head);
  const m = (color, e = 0.25, rough = 0.7) => new THREE.MeshStandardMaterial({ color, roughness: rough, emissive: color, emissiveIntensity: e, side: THREE.DoubleSide });
  const dots = [G.dome(0.043, 0.028, 0, 0, 0)];
  for (let i = 0; i < 60; i++) { const r = 0.04 * Math.sqrt((i + 0.5) / 60), a = i * 2.39996; dots.push(G.sphere(0.0055, Math.cos(a) * r, 0.028 * Math.sqrt(1 - (r / 0.046) ** 2), Math.sin(a) * r)); }
  head.add(solid(u, m(0xc0680f, 0.2), 'daisy heart', ...dots));
  head.add(solid(u, m(0x3f7a2c), 'daisy cup', new THREE.SphereGeometry(0.036, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.8, 1)));
  const curve = new THREE.CatmullRomCurve3([[0, -0.02, 0], [0.03, -0.09, 0], [0.11, -0.17, 0], [0.22, -0.22, 0]].map((p) => new THREE.Vector3(...p)));
  const leaf = (x, y, rz) => new THREE.SphereGeometry(1, 16, 8).scale(0.055, 0.006, 0.022).translate(0.05, 0, 0).rotateZ(rz).translate(x, y, 0);
  g.add(solid(u, m(0x4f9236), 'daisy stem', new THREE.TubeGeometry(curve, 40, 0.0095, 10), leaf(0.07, -0.135, 0.5), leaf(0.14, -0.19, -1.3)));
  const pg = new THREE.SphereGeometry(1, 16, 10).scale(0.052, 0.0045, 0.0175).translate(0.05, 0, 0), q = pg.attributes.position;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setY(i, q.getY(i) + (x - 0.05) ** 2 * 3); }
  pg.scale(u, u, u); pg.computeVertexNormals();
  const petals = new THREE.InstancedMesh(pg, m(0xffd21f, 0.35, 0.55), PETALS);
  petals.name = 'petals'; petals.frustumCulled = false; petals.userData.flies = true;
  return { group: g, head, petals };
}

// a golden thread of scent along a curve; set(head, tail, phase): the lit stretch, 0..1 along it
export function thread(u, pts) {
  const U = { a: { value: 0 }, b: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.017 * u, 8), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; varying vec3 n, e; void main(){ q = uv; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float a, b, ph; varying vec2 q; varying vec3 n, e; void main(){ float on = smoothstep(a, a - .12, q.x) * smoothstep(b, b + .25, q.x), beads = .75 + .25 * sin(q.x * 34. - ph * 6.2831853 * 14.);
      float soft = pow(abs(dot(normalize(n), normalize(e))), 2.); gl_FragColor = vec4(1., .66, .16, on * beads * soft * 1.4);\n#include <colorspace_fragment>\n}` }));
  m.name = 'scent'; m.userData.flies = true; m.renderOrder = 5;
  m.set = (head, tail, phase) => { U.a.value = head; U.b.value = tail; U.ph.value = phase; m.visible = head > 0.005 && tail < 0.99; };
  return m;
}
