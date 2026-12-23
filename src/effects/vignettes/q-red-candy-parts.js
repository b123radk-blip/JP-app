// Props of q-red-candy: the glassy red candy (swirl, bubbles and sugar dust inside its own shader), the small
// candies in the jars, glass jars with ground lids, the brass scoop, white paper with the red light falling
// through the candy, and the clear wrapper that folds and twists in the vertex shader. Lengths x u.
import * as THREE from 'three';
import { merge, G } from '../pieces/shape-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const R = 0.145;                                          // the big candy
export const JARS = [                                            // x, z, radius, height, candy colour
  { x: 0.4, z: -0.26, r: 0.155, h: 0.52, c: 0x2fae58, lid: true },
  { x: 0.79, z: -0.29, r: 0.16, h: 0.57, c: 0xf2a012, lid: true },
  { x: 1.19, z: -0.25, r: 0.155, h: 0.5, c: 0x8a48d8, lid: true },
  { x: 0.46, z: 0.05, r: 0.2, h: 0.43, c: 0xd3122c, lid: false },
];
const hash = 'float h3(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }';

export function bigCandy(u) {
  const uni = { uR: { value: R * u }, uGlow: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(R * u, 56, 40), new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: `varying vec3 vO, vCam, vKey, vBack;
      void main(){ vO = position; mat4 inv = inverse(modelMatrix); vCam = (inv * vec4(cameraPosition, 1.)).xyz;
        vKey = normalize(mat3(inv) * vec3(-.45, .7, .55)); vBack = normalize(mat3(inv) * vec3(.25, .55, -.8));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uR, uGlow; varying vec3 vO, vCam, vKey, vBack; ${hash}
      void main(){
        vec3 q = vO / uR, rd = normalize(vO - vCam), n = normalize(vO);
        float len = max(0., -2. * dot(q, rd));
        vec3 ex = q + rd * len;
        // light from behind gathers in the lower front, like in a drop of glass
        float through = pow(max(0., dot(ex, vBack) * .5 + .5), 2.2);
        float low = smoothstep(.1, 1., dot(n, -vKey) * .5 + .5);
        vec3 col = mix(vec3(.3, .0, .045), vec3(.83, .02, .09), through);
        col = mix(col, vec3(1., .2, .16), low * low * (.55 + .25 * uGlow));
        float a = 0., bub = 0.;
        for (int i = 0; i < 26; i++) {
          vec3 p = q + rd * len * (float(i) + .5) / 26.;
          float rr = length(p.xz), an = atan(p.z, p.x) + p.y * 3.2 + rr * 3.6;
          float s = abs(sin(an * 1.5));
          float mk = (1. - smoothstep(.07, .24, s)) * (1. - smoothstep(.5, .74, length(p))) * smoothstep(.05, .2, rr);
          a += (1. - a) * mk * .24;
        }
        for (int i = 0; i < 9; i++) {
          float f = float(i);
          vec3 c = .72 * vec3(sin(f * 2.4), sin(f * 4.1 + 1.), cos(f * 3.3));
          float d = length(cross(c - q, rd)), r = .028 + .03 * fract(f * .37);
          bub += (1. - smoothstep(r * .8, r, d)) * (.25 + .75 * smoothstep(.35, .9, d / r));
        }
        col = mix(col, vec3(1., .86, .84), a * .9);
        col += vec3(1., .65, .6) * min(1., bub) * .55;
        float fres = pow(1. - max(0., dot(n, -rd)), 3.);
        col += vec3(1., .28, .3) * fres * .55;
        vec3 rf = reflect(rd, n);
        col += vec3(1., .96, .92) * (pow(max(0., dot(rf, vKey)), 70.) * 1.1 + pow(max(0., dot(rf, vBack)), 24.) * .5);
        col += vec3(.35, .12, .12) * smoothstep(.55, .9, rf.y * .5 + .5) * .35;
        vec3 cell = floor(q * 34.);
        col += vec3(1., .9, .88) * step(.965, h3(cell)) * (.22 + .5 * pow(max(0., dot(n, vKey)), 2.));
        gl_FragColor = vec4(col, 1.);
      }` }));
  m.name = 'candy'; m.userData.glow = (k) => { uni.uGlow.value = k; };
  return m;
}

// All the little candies in the four jars: one instanced mesh.
export function jarCandies(u) {
  const list = [], rnd = (i) => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
  JARS.forEach((j, n) => {
    const r = 0.047, fill = j.lid ? j.h * 0.76 : 0.17;
    let i = 0;
    for (let y = r + 0.02; y < fill; y += r * 1.45, i++) {
      for (const [ring, cnt] of [[j.r - r - 0.012, 9], [j.r - r * 2.8, 4]]) {
        for (let k = 0; k < cnt; k++) {
          const a = (k + (i % 2) * 0.5 + rnd(list.length) * 0.25) / cnt * 6.283;
          list.push({ p: [j.x + Math.cos(a) * ring, y + rnd(list.length + 7) * 0.018, j.z + Math.sin(a) * ring], r: r * (0.88 + rnd(list.length + 3) * 0.2), c: j.c, rot: [rnd(list.length + 1) * 6, rnd(list.length + 2) * 6, 0], n });
        }
      }
    }
  });
  const geo = new THREE.SphereGeometry(1, 14, 10), tint = new Float32Array(list.length * 3), col = new THREE.Color();
  list.forEach((s, i) => { col.set(s.c).convertLinearToSRGB().toArray(tint, i * 3); });
  geo.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3));
  const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
    vertexShader: `attribute vec3 tint; varying vec3 vT, vN, vV, vO;
      void main(){ vT = tint; vO = position; vec4 w = modelViewMatrix * instanceMatrix * vec4(position, 1.); vV = -w.xyz;
        vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * w; }`,
    fragmentShader: `varying vec3 vT, vN, vV, vO;
      void main(){ vec3 n = normalize(vN), v = normalize(vV);
        float down = smoothstep(-.9, .7, -n.y * .8 + n.x * .3);
        vec3 c = vT * (.24 + .75 * down) ;
        c += vT * pow(1. - max(0., dot(n, v)), 2.) * .6;
        c = mix(c, vec3(1.), (1. - smoothstep(.04, .16, abs(sin(atan(vO.z, vO.x) + vO.y * 3.)))) * .3);
        c += vec3(1., .95, .9) * pow(max(0., dot(reflect(-v, n), normalize(vec3(-.4, .7, .5)))), 40.);
        gl_FragColor = vec4(c, 1.); }` }), list.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  list.forEach((c, i) => m.setMatrixAt(i, M.compose(p.fromArray(c.p).multiplyScalar(u), q.setFromEuler(e.fromArray(c.rot)), s.setScalar(c.r * u))));
  m.name = 'jar-candies'; m.frustumCulled = false;   return m;
}

export function glassMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN, vV, vW; void main(){ vec4 w = modelViewMatrix * vec4(position, 1.); vV = -w.xyz; vW = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * w; }',
    fragmentShader: `varying vec3 vN, vV, vW;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = 1. - abs(dot(n, v));
        float s = smoothstep(.05, .0, abs(n.x + .62)) + .55 * smoothstep(.03, .0, abs(n.x - .74)) + .3 * smoothstep(.02, .0, abs(n.x + .42));
        float a = .035 + .6 * pow(f, 3.) + .5 * s * (1. - abs(n.y));
        vec3 c = mix(vec3(.62, .8, .8), vec3(1., .93, .8), min(1., s + pow(f, 5.)));
        gl_FragColor = vec4(c, min(.8, a)); }` });
}
const lathe = (pts, x, y, z, seg = 40) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(Math.max(1e-4, a), b)), seg).translate(x, y, z);
// lid: a flat ground stopper with a ball knob
const lid = (r) => [[0, -0.02], [r * 0.7, -0.02], [r * 0.72, 0.008], [r * 0.9, 0.012], [r * 0.92, 0.032], [r * 0.3, 0.05], [r * 0.14, 0.062], [r * 0.24, 0.085], [r * 0.2, 0.11], [0, 0.118]];
export function jars(u) {
  const list = [], rims = [];
  for (const j of JARS) {
    const { r, h } = j;
    list.push(lathe([[0, 0.006], [r * 0.9, 0.006], [r, 0.035], [r, h * 0.78], [r * 0.95, h * 0.86], [r * 0.82, h * 0.93], [r * 0.82, h], [r * 0.91, h + 0.008], [r * 0.82, h + 0.018]], j.x, 0, j.z));
    rims.push(G.torus(r * 0.855, 0.008, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(j.x, h + 0.012, j.z), G.torus(r * 0.96, 0.006, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(j.x, 0.02, j.z));
    if (j.lid) list.push(lathe(lid(r), j.x, h + 0.032, j.z));
  }
  list.push(lathe(lid(0.16), 0, 0, 0).rotateZ(0.12).translate(0.31, 0.022, 0.29));   // the red jar's lid, set down
  const gr = new THREE.Group(); gr.name = 'jars';  const glass = new THREE.Mesh(merge(list).scale(u, u, u), glassMat()); glass.name = 'jar-glass'; glass.renderOrder = 3;
  gr.add(glass, solid(u, new THREE.MeshStandardMaterial({ color: 0xcfe4dc, roughness: 0.15, metalness: 0.4, emissive: 0x30261a }), 'jar-rims', ...rims));
  return gr;
}

// A brass ladle-scoop: origin at the bottom of its bowl, the handle rising steeply and then out to the right.
export function scoop(u) {
  const brass = new THREE.MeshStandardMaterial({ color: 0xe4b458, roughness: 0.24, metalness: 0.55, emissive: 0x4a3008, side: THREE.DoubleSide });
  const bowl = new THREE.LatheGeometry([[1e-4, 0], [0.06, 0.004], [0.11, 0.022], [0.146, 0.056], [0.162, 0.098], [0.17, 0.102], [0.162, 0.106], [0.152, 0.096], [0.135, 0.062], [0.1, 0.032], [1e-4, 0.014]].map(([a, b]) => new THREE.Vector2(a, b)), 44);
  const path = new THREE.CatmullRomCurve3([[0.158, 0.095, 0], [0.172, 0.22, 0], [0.175, 0.37, 0], [0.205, 0.45, 0], [0.265, 0.5, 0]].map((p) => new THREE.Vector3(...p)));
  const gr = new THREE.Group(); gr.name = 'scoop';
  gr.add(solid(u, brass, 'scoop-brass', bowl, new THREE.TubeGeometry(path, 40, 0.012, 10), G.sphere(0.018, 0.16, 0.098, 0)));
  const grip = solid(u, mat.wood(u, 0x6a3418, { along: 'x' }), 'scoop-grip', new THREE.CapsuleGeometry(0.026, 0.09, 6, 16).rotateZ(-0.95).translate(0.315, 0.532, 0));
  return gr.add(grip);
}

// The counter and the shelf behind it, dark old wood.
export function counter(u) {
  const gr = new THREE.Group(); gr.name = 'counter';
  gr.add(solid(u, mat.wood(u, 0x4a2412, { along: 'x' }), 'counter-top', rbox(1.2, 0.045, 0.82, 0.012).translate(0.8, -0.023, 0)));
  gr.add(solid(u, mat.wood(u, 0x2c140a, { along: 'x' }), 'counter-front', rbox(1.16, 0.12, 0.74, 0.008).translate(0.8, -0.105, -0.02), rbox(1.12, 0.012, 0.012, 0.004).translate(0.8, -0.075, 0.352), rbox(1.12, 0.012, 0.012, 0.004).translate(0.8, -0.135, 0.352)));
  return gr;
}

// White paper on the counter; the red light the candy throws on it is drawn here (spot = [x, z] in u).
export function paper(u) {
  const uni = { uSpot: { value: new THREE.Vector2() }, uK: { value: 0 }, uTurn: { value: 0 } };
  const g = new THREE.PlaneGeometry(0.66, 0.42, 24, 16).rotateX(-Math.PI / 2).translate(0.93, 0.004, 0.17), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = (p.getX(i) - 0.93) / 0.33, z = (p.getZ(i) - 0.17) / 0.2; p.setY(i, 0.004 + 0.035 * Math.max(0, x * z - 0.55) ** 1.5 + 0.002 * Math.sin(x * 7 + z * 5)); }
  g.scale(u, u, u);   const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = vec2(uv.x * .66 + .6, (1. - uv.y) * .4 - .03); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 uSpot; uniform float uK, uTurn; varying vec2 vP; ${hash}
      void main(){
        vec3 c = mix(vec3(.86, .8, .68), vec3(.66, .58, .48), smoothstep(.1, .55, distance(vP, vec2(.8, .05))));
        c *= .96 + .06 * h3(vec3(floor(vP * 420.), 1.));
        vec2 d = (vP - uSpot) / vec2(.23, .15); float r = length(d), a = atan(d.y, d.x);
        float spot = (1. - smoothstep(.45, 1.05, r)) * uK;
        c = mix(c, c * vec3(1.05, .2, .2), spot * .92);
        float l1 = 1. - smoothstep(.0, .14, abs(r - .62 - .09 * sin(a * 3. + uTurn)));
        float l2 = 1. - smoothstep(.0, .22, abs(sin(a * 2. + r * 5. - uTurn) ));
        c += vec3(.55, .2, .14) * l1 * uK * (1. - smoothstep(.8, 1., r));
        c += vec3(.4, .12, .09) * l2 * (1. - smoothstep(.2, .6, r)) * uK;
        c += vec3(.35, .16, .1) * (1. - smoothstep(.0, .3, length(d - vec2(0., .25)))) * uK;
        c += vec3(.35) * step(.996, h3(vec3(floor(vP * 260.), 3.))) * (1. - smoothstep(.1, .3, distance(vP, uSpot)));
        gl_FragColor = vec4(c, 1.);
      }` }));
  m.name = 'paper'; m.userData.set = (x, z, k, turn) => { uni.uSpot.value.set(x, z); uni.uK.value = k; uni.uTurn.value = turn; };
  return m;
}

// Clear crackling paper: flat square under the candy -> round it -> ends twisted. Origin at the candy's middle.
export function wrapper(u) {
  const uni = { uWrap: { value: 0 }, uTwist: { value: 0 }, uA: { value: 0 }, uR: { value: R }, uU: { value: u } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 60, 44), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform float uWrap, uTwist, uR, uU; varying vec3 vV; varying vec2 vS;
      void main(){
        float s = position.x, t = position.y; vS = position.xy;
        vec3 flat_ = vec3(s * .25, -uR + .006 + .006 * sin(s * 13. + t * 7.) * sin(t * 11.), -t * .2);
        float b = .56, e = clamp((abs(s) - b) / (1. - b), 0., 1.);
        float x = abs(s) < b ? s / b * uR : sign(s) * (uR + e * .15);
        float rad = abs(s) < b ? sqrt(max(0., uR * uR * 1.09 - x * x * .97)) : mix(uR * .34, .016, smoothstep(0., .25, e)) + .1 * smoothstep(.25, 1., e) * uTwist + uR * .2 * (1. - uTwist) * e;
        rad *= 1. + e * .32 * sin(t * 25.) + .012 * sin(s * 31. + t * 23.);
        float an = t * 3.1416 + 3.1416 + sign(s) * smoothstep(0., .45, e) * 3.4 * uTwist;
        vec3 round_ = vec3(x, rad * cos(an), rad * sin(an));
        float k = smoothstep(0., 1., clamp(uWrap * 1.5 - abs(t) * .5, 0., 1.));
        vec3 p = mix(flat_, round_, k); p.y += sin(k * 3.1416) * .03;
        vec4 w = modelViewMatrix * vec4(p * uU, 1.); vV = -w.xyz; gl_Position = projectionMatrix * w; }`,
    fragmentShader: `uniform float uA; varying vec3 vV; varying vec2 vS; ${hash}
      void main(){
        vec3 n = normalize(cross(dFdx(vV), dFdy(vV))), v = normalize(vV);
        float f = 1. - abs(dot(n, v));
        vec2 g = vS * vec2(9., 7.); g += .7 * sin(g.yx * 1.7);
        float crease = 1. - smoothstep(.0, .1, abs(fract(g.x + g.y * .6) - .5) * (1. - h3(vec3(floor(g), 2.)) * .6));
        float shine = pow(abs(dot(reflect(-v, n), normalize(vec3(-.4, .6, .6)))), 9.);
        float edge = step(.965, max(abs(vS.x), abs(vS.y)));
        float a = .1 + .4 * f * f + .3 * crease + .55 * shine + .45 * edge + .22 * smoothstep(.56, .66, abs(vS.x));
        gl_FragColor = vec4(mix(vec3(.82, .9, .95), vec3(1.), shine + crease), min(.82, a) * uA); }` }));
  m.name = 'wrapper'; m.frustumCulled = false; m.renderOrder = 4;   m.userData.set = (wrap, twist, a) => { uni.uWrap.value = wrap; uni.uTwist.value = twist; uni.uA.value = a; };
  return m;
}
