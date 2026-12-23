// The acoustic guitar for q-guitar-strum. Built in guitar space (units of u): +y up the neck from the bottom of the body,
// +x toward the bass strings, +z out of the top. Lit by one baked spotlight from the upper left, so it needs no lamps.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const TOP = 0.06, SADDLE = 0.2, NUT = 0.965, HOLE = 0.36;
export const saddleX = (i) => 0.05 - 0.02 * i, nutX = (i) => 0.03 - 0.012 * i;
export const stringX = (i, y) => saddleX(i) + (nutX(i) - saddleX(i)) * (y - SADDLE) / (NUT - SADDLE);
export const stringZ = (y) => 0.094 - 0.006 * (y - SADDLE) / (NUT - SADDLE);
export const uni = { uRing: { value: 0 }, uTime: { value: 0 } };

// varnished surface: one warm spot from the upper left, a soft gloss that trembles while the strings ring
function lacquer(color, { gloss = 0.5, sharp = 24, kind = 0, color2 = 0x000000 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uni, uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(color2) }, uGloss: { value: gloss }, uSharp: { value: sharp }, uKind: { value: kind } },
    side: THREE.DoubleSide,
    vertexShader: `attribute float aK; varying float vK; varying vec3 vP, vN, vW;
      void main(){ vK = aK; vP = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uA, uB; uniform float uGloss, uSharp, uKind, uRing, uTime; varying float vK; varying vec3 vP, vN, vW;
      float h(float n){ return fract(sin(n * 91.7) * 4375.5); }
      float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h(i), h(i+1.), f); }
      void main(){
        vec3 N = normalize(vN), Vw = normalize(cameraPosition - vW); if (dot(N, Vw) < 0.) N = -N;
        vec3 L = normalize(vec3(-.55, .65, .55)); vec3 base = uA; float x = vP.x, y = vP.y;
        if (uKind > .5 && uKind < 1.5) {            // spruce: straight fine grain, amber sunburst at the rim
          float wx = x + .0022 * sin(y * 17. + x * 30.);
          float g = n1(wx * 190.) * .6 + n1(wx * 470.) * .4;
          base = mix(uA, uA * vec3(.62, .5, .36), smoothstep(.45, .85, g) * .8);
          base *= 1. + .12 * n1(wx * 42.) - .06 + .05 * n1(y * 120. + x * 900.);
          base = mix(base, uB, smoothstep(.62, 1., vK));
        } else if (uKind > 1.5) {                   // rosewood, mahogany: dark wandering streaks
          float s = n1((x + vP.z * 1.3) * 130. + 2.5 * sin(y * 13.) + n1(y * 8.) * 4.);
          base = mix(uA, uB, smoothstep(.35, .8, s));
        }
        float d = length(vec2(x + .1, y - .46));
        float spot = 1.12 - .5 * smoothstep(.1, .62, d);
        vec3 c = base * (.34 + .78 * max(dot(N, L), 0.)) * spot;
        float spec = pow(max(dot(reflect(-L, N), Vw), 0.), uSharp);
        float sh = x * .8 + y * .55 - .24 + uRing * .01 * sin(uTime * 14.137 + y * 18.);
        float band = exp(-sh * sh / .0022) + .4 * exp(-(sh + .14) * (sh + .14) / .0005);
        c += vec3(1., .86, .62) * uGloss * (spec * .6 + band * .13 * spot * (1. + uRing * .18 * sin(uTime * 10.996)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

// the body outline, seen from the front
function outline(n = 180) {
  const half = [[0.085, 0.008], [0.168, 0.048], [0.218, 0.115], [0.232, 0.17], [0.218, 0.238], [0.17, 0.3], [0.142, 0.35], [0.146, 0.4], [0.17, 0.455], [0.175, 0.5], [0.152, 0.542], [0.1, 0.565]];
  const pts = [V(0, 0, 0), ...half.map(([x, y]) => V(x, y, 0)), V(0, 0.572, 0), ...half.slice().reverse().map(([x, y]) => V(-x, y, 0))];
  const c = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  return c.getSpacedPoints(n).slice(0, n);
}
// rings of the outline, each [scale toward the middle, z, k]; closed with a fan if asked
function rings(out, list) {
  const n = out.length, pos = [], ks = [], idx = [], cy = 0.29;
  for (const [s, z, k] of list) for (const p of out) { pos.push(p.x * s, cy + (p.y - cy) * s, z); ks.push(k ?? s); }
  for (let r = 0; r < list.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(ks, 1));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function withK(g) { g.setAttribute('aK', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; }
function plate(pts, z, depth, bevel, smooth = true) {
  const s = new THREE.Shape();
  if (smooth) { s.moveTo(...pts[0]); s.splineThru([...pts.slice(1), pts[0]].map((p) => new THREE.Vector2(...p))); }
  else pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  return withK(g.translate(0, 0, z - depth - bevel));
}

export function guitar() {
  const g = new THREE.Group(); g.name = 'guitar';
  const add = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; g.add(m); return m; };
  const metal = lacquer(0x8d9096, { gloss: 1.5, sharp: 12 }), ivory = lacquer(0xe8dcbc, { gloss: 0.4 }), ebony = lacquer(0x1c100a, { gloss: 0.18, kind: 2, color2: 0x2c1a10 });
  const rose = lacquer(0x6a3018, { gloss: 0.8, kind: 2, color2: 0x2a1008 }), neck = lacquer(0x9a5226, { gloss: 0.6, kind: 2, color2: 0x6e3416 }), black = new THREE.MeshBasicMaterial({ color: 0x0a0503 });
  const out = outline();
  add(rings(out, [[1, TOP - 0.008], [1.012, TOP - 0.022], [1.012, -0.04], [0.985, -0.055], [0.4, -0.062], [0.001, -0.062]]), rose, 'body-sides');
  add(rings(out, [[1, TOP - 0.008], [0.985, TOP], [0.9, TOP, 0.9], [0.75, TOP, 0.72], [0.55, TOP], [0.25, TOP], [0.001, TOP]]), lacquer(0xe7a847, { gloss: 0.7, kind: 1, color2: 0x8a3a0e }), 'body-top');
  const edge = (s, z, r, mat, name) => add(withK(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out.map((p) => V(p.x * s, 0.29 + (p.y - 0.29) * s, z)), true), 240, r, 6, true)), mat, name);
  edge(0.999, TOP - 0.004, 0.0062, ivory, 'binding'); edge(0.955, TOP, 0.0022, ebony, 'purfling'); edge(1.006, -0.045, 0.0045, ivory, 'binding-back');
  // sound hole and the ring of inlay round it
  const flat = (r0, r1, z, mat, name) => add(withK(new THREE.RingGeometry(r0, r1, 64).translate(0, HOLE, z)), mat, name);
  add(new THREE.CircleGeometry(0.062, 48).translate(0, HOLE, TOP + 0.0008), black, 'soundhole');
  flat(0.062, 0.066, TOP + 0.001, ivory, 'rim'); flat(0.07, 0.074, TOP + 0.001, ebony, 'ring-1');
  flat(0.077, 0.087, TOP + 0.001, lacquer(0x6fb6a4, { gloss: 1.2, sharp: 8 }), 'inlay'); flat(0.09, 0.094, TOP + 0.001, ebony, 'ring-2'); flat(0.096, 0.099, TOP + 0.001, ivory, 'ring-3');
  add(plate([[-0.035, 0.262], [-0.08, 0.29], [-0.101, 0.34], [-0.104, 0.395], [-0.118, 0.375], [-0.132, 0.31], [-0.126, 0.24], [-0.104, 0.205], [-0.075, 0.2], [-0.045, 0.228]], TOP + 0.003, 0.002, 0.001), lacquer(0x6a2a0e, { gloss: 1, kind: 2, color2: 0x1a0804 }), 'pickguard');
  // bridge, saddle, pins
  add(plate([[-0.105, SADDLE - 0.018], [-0.06, SADDLE - 0.034], [0, SADDLE - 0.038], [0.06, SADDLE - 0.034], [0.105, SADDLE - 0.018], [0.07, SADDLE + 0.008], [0, SADDLE + 0.012], [-0.07, SADDLE + 0.008]], TOP + 0.015, 0.011, 0.004), ebony, 'bridge');
  add(withK(G.capsule(0.0045, 0.11, 0, SADDLE, TOP + 0.022, Math.PI / 2)), ivory, 'saddle');
  for (let i = 0; i < 6; i++) add(withK(G.sphere(0.0068, saddleX(i) * 1.15, SADDLE - 0.022, TOP + 0.017)), ivory, `pin-${i}`);
  // neck, fretboard, frets, dots
  add(plate([[-0.043, 0.52], [0.043, 0.52], [0.0345, NUT + 0.005], [-0.0345, NUT + 0.005]], TOP + 0.004, 0.04, 0.008, false), neck, 'neck');
  add(plate([[-0.051, 0.43], [0.051, 0.43], [0.036, NUT], [-0.036, NUT]], TOP + 0.014, 0.01, 0.0015, false), ebony, 'fretboard');
  const fret = (n) => NUT - (NUT - SADDLE) * (1 - Math.pow(2, -n / 12)), wide = (y) => 0.072 + 0.03 * (NUT - y) / (NUT - 0.43);
  for (let n = 1; n <= 19; n++) add(withK(G.capsule(0.0026, wide(fret(n)) - 0.004, 0, fret(n), TOP + 0.0145, Math.PI / 2)), metal, `fret-${n}`);
  for (const [n, x] of [[3, 0], [5, 0], [7, 0], [9, 0], [12, -0.018], [12, 0.018], [15, 0]]) add(withK(new THREE.CircleGeometry(0.0085, 20).translate(x, (fret(n) + fret(n - 1)) / 2, TOP + 0.0165)), ivory, `dot-${n}-${x}`);
  add(withK(G.capsule(0.006, 0.066, 0, NUT + 0.002, TOP + 0.016, Math.PI / 2)), ivory, 'nut');
  // headstock and six tuners
  const head = [[-0.036, NUT], [0.036, NUT], [0.052, 1.06], [0.058, 1.165], [0.03, 1.182], [0, 1.172], [-0.03, 1.182], [-0.058, 1.165], [-0.052, 1.06]];
  add(plate(head, TOP + 0.008, 0.024, 0.005, false), ebony, 'headstock');
  for (let i = 0; i < 6; i++) {
    const s = i < 3 ? 1 : -1, j = i < 3 ? i : 5 - i, y = 1.022 + 0.049 * j, x = s * 0.031;
    add(withK(G.cyl(0.0115, 0.0115, 0.006, x, y, TOP + 0.011, Math.PI / 2, 0, 0, 20)), metal, `washer-${i}`);
    add(withK(G.cyl(0.0058, 0.0058, 0.026, x, y, TOP + 0.022, Math.PI / 2, 0, 0, 12)), metal, `post-${i}`);
    add(withK(G.cyl(0.0048, 0.0048, 0.045, s * 0.07, y, 0.035, 0, 0, Math.PI / 2, 10)), metal, `shaft-${i}`);
    add(withK(G.sphere(0.019, s * 0.103, y, 0.035, 0.95, 0.72, 0.5)), metal, `key-${i}`);
    const a = V(nutX(i), NUT, TOP + 0.024), b = V(x - s * 0.005, y, TOP + 0.028);
    add(withK(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.0016, 5)), metal, `tail-${i}`);
  }
  return joined(g);
}

// all parts of one material as one mesh (88 draw calls -> about 20)
function joined(g) {
  const by = new Map(); for (const m of [...g.children]) by.set(m.material, [...(by.get(m.material) ?? []), m]);
  for (const [mat, list] of by) {
    if (list.length < 2) continue;
    const geos = list.map((m) => m.geometry), names = Object.keys(geos[0].attributes).filter((n) => geos.every((x) => x.attributes[n])), geo = new THREE.BufferGeometry(), idx = []; let base = 0;
    for (const x of geos) { const n = x.attributes.position.count; if (x.index) for (const i of x.index.array) idx.push(i + base); else for (let i = 0; i < n; i++) idx.push(i + base); base += n; }
    for (const n of names) { const size = geos[0].attributes[n].itemSize, out = new Float32Array(base * size); let o = 0; for (const x of geos) { out.set(x.attributes[n].array, o); o += x.attributes[n].array.length; } geo.setAttribute(n, new THREE.BufferAttribute(out, size)); }
    geo.setIndex(idx); list.forEach((m) => g.remove(m)); const m = new THREE.Mesh(geo, mat); m.name = list[0].name.replace(/-?\d.*$/, '') + '-set'; g.add(m);
  }
  return g;
}

// six strings and their blurred spindles: two meshes, bent in the vertex shader
export function strings() {
  const g = new THREE.Group(); g.name = 'strings';
  const amp = { value: new Float32Array(6) }, off = { value: new Float32Array(6) };
  const make = (spindle) => {
    const pos = [], ai = [], as = [], side = [], idx = [], M = 48, R = spindle ? 2 : 7;
    for (let i = 0; i < 6; i++) {
      const r = 0.0027 - 0.00024 * i, first = pos.length / 3;
      for (let j = 0; j <= M; j++) {
        const s = j / M, y = SADDLE + (NUT - SADDLE) * s;
        for (let k = 0; k < R; k++) {
          const t = k / (R - 1) * Math.PI * 2, q = spindle ? 0 : r;
          pos.push(stringX(i, y) + q * Math.cos(t), y, stringZ(y) + q * Math.sin(t) - (spindle ? 0.001 : 0)); ai.push(i); as.push(s); side.push(spindle ? k * 2 - 1 : 0);
        }
      }
      for (let j = 0; j < M; j++) for (let k = 0; k < R - 1; k++) { const a = first + j * R + k, b = a + R; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
    for (const [n, a, c] of [['position', pos, 3], ['aI', ai, 1], ['aS', as, 1], ['aSide', side, 1]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, c));
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uAmp: amp, uOff: off, uSpin: { value: spindle ? 1 : 0 } }, transparent: spindle, depthWrite: !spindle, side: THREE.DoubleSide,
      vertexShader: `attribute float aI, aS, aSide; uniform float uAmp[6], uOff[6]; varying float vSide, vI, vA, vS;
        void main(){ int i = int(aI + .5); float env = sin(3.14159 * aS); vec3 p = position; float A = uAmp[i] * env;
          p.x += aSide != 0. ? aSide * (A + .0022) : uOff[i] * env; vSide = aSide; vI = aI; vA = uAmp[i]; vS = aS;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform float uSpin; varying float vSide, vI, vA, vS;
        void main(){ vec3 bronze = mix(vec3(.93, .66, .34), vec3(.92, .93, .95), smoothstep(2.4, 3.2, vI));
          float a = 1.; vec3 c = bronze;
          if (uSpin > .5) { float e = abs(vSide); a = (.26 + .66 * pow(e, 3.)) * (1. - smoothstep(.9, 1., e)) * smoothstep(.0004, .004, vA); c = bronze * 1.15; }
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    }));
    m.name = spindle ? 'string-blur' : 'string-wires'; m.frustumCulled = false; g.add(m);
  };
  make(false); make(true);
  return { group: g, amp: amp.value, off: off.value };
}

export function pick() {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.008, 0.004, 0.026, 0.03, 0.022, 0.042); s.bezierCurveTo(0.017, 0.056, -0.017, 0.056, -0.022, 0.042); s.bezierCurveTo(-0.026, 0.03, -0.008, 0.004, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 10 });
  const m = new THREE.Mesh(withK(geo), lacquer(0xc22a1c, { gloss: 1 })); m.name = 'pick'; return m;       // its tip is at its origin
}

// the dark room: a pool of warm light round the guitar and a faint beam coming down from the upper left
export function light(u) {
  const soft = (w, h, color, k, beam) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: k }, uBeam: { value: beam } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 uC; uniform float uK, uBeam; varying vec2 vUv;
        void main(){ vec2 p = vUv * 2. - 1.; float a = pow(max(0., 1. - length(p)), 1.6);
          if (uBeam > .5) { float w = mix(.95, .25, vUv.y); a = max(0., 1. - abs(p.x) / w); a = a * a * smoothstep(0., .45, vUv.y) * (1. - smoothstep(.6, 1., vUv.y)); }
          gl_FragColor = vec4(uC, a * uK);
          #include <colorspace_fragment>
        }`,
    })); m.name = beam ? 'beam' : 'glow'; return m;
  };
  return { pool: soft(1.25, 1.2, 0xa35a26, 0.5, 0), beam: soft(0.62, 1.15, 0xffd29a, 0.13, 1) };
}
