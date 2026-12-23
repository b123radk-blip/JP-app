// Props of q-low-plane: a small high-wing propeller plane, the sea block (shader), a far coast and soft clouds.
// Everything is in plan units (u = 1); the plane faces +x, its origin is the middle of the fuselage.
import * as THREE from 'three';
import { still, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
const WHITE = 0xf6f4ee, CORAL = 0xe8584a, DARK = 0x222a33, GREY = 0x9aa4ad, HUB = 0xd8dde0;
export const SEA_Y = 0.05, SLOPE = 0.21;                           // water level at the front edge; it rises toward the back so its top shows
export const level = (z) => SEA_Y + SLOPE * (0.34 - z);
export const WHEEL = { y: -0.101, z: 0.058, x: 0.06 };             // lowest point of the main wheels

// the fuselage: a lathe round the x axis whose tail sweeps up
function body(pts, grow = 1, phi0 = 0, phiL = Math.PI * 2, seg = 48) {
  const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(Math.max(r * grow, 1e-4), x)), seg, phi0, phiL);
  g.rotateZ(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), up = 0.034 * Math.min(1, Math.max(0, (-x - 0.02) / 0.24)) ** 1.3;
    p.setY(i, p.getY(i) * 1.1 + up); p.setZ(i, p.getZ(i) * 0.95);
  }
  g.computeVertexNormals(); return g;
}
const PROFILE = [[-0.275, 0], [-0.268, 0.01], [-0.22, 0.018], [-0.15, 0.03], [-0.09, 0.044], [-0.03, 0.057], [0.03, 0.064],
  [0.09, 0.066], [0.14, 0.063], [0.18, 0.057], [0.21, 0.05], [0.235, 0.041], [0.25, 0.028], [0.253, 0]];
// the profile cut to x0..x1 (ends interpolated), for patches lying on the skin
function cut(x0, x1, n = 8) {
  const at = (x) => { let i = 1; while (i < PROFILE.length - 1 && PROFILE[i][0] < x) i++; const [a, ra] = PROFILE[i - 1], [b, rb] = PROFILE[i]; return ra + (rb - ra) * (x - a) / (b - a); };
  return Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, at(x)]; });
}

export function plane(u) {
  const g = new THREE.Group(); g.name = 'plane';
  const fin = new THREE.Shape();
  fin.moveTo(-0.165, 0.045); fin.bezierCurveTo(-0.21, 0.065, -0.225, 0.145, -0.245, 0.158); fin.quadraticCurveTo(-0.262, 0.166, -0.28, 0.158);
  fin.bezierCurveTo(-0.284, 0.11, -0.278, 0.07, -0.272, 0.03); fin.closePath();
  const list = [[body(PROFILE), WHITE]];
  // cheat lines along both sides, and the coral cowl
  list.push([body(cut(-0.25, 0.213, 24), 1.015, -0.06, 0.36, 8), CORAL], [body(cut(-0.25, 0.213, 24), 1.015, Math.PI - 0.3, 0.36, 8), CORAL]);
  list.push([body(cut(0.208, 0.2525, 8), 1.02), CORAL]);
  // high wing with coral tips, tailplane, fin
  list.push([pillow(0.118, 0.022, 0.6, 0.28).translate(0.045, 0.079, 0), WHITE], [pillow(0.075, 0.014, 0.24, 0.35).translate(-0.232, 0.04, 0), WHITE]);
  for (const s of [-1, 1]) {
    list.push([pillow(0.06, 0.022, 0.016, 0.7).translate(0.06, 0.079, s * 0.299), CORAL]);
    list.push([G.tube([[0.05, -0.035, s * 0.05], [0.045, 0.072, s * 0.17]], 0.006), GREY]);
    // main gear: leg, tyre, hub
    list.push([G.tube([[0.05, -0.045, s * 0.03], [WHEEL.x, -0.082, s * WHEEL.z]], 0.0065), GREY]);
    list.push([new THREE.TorusGeometry(0.0135, 0.0075, 12, 24).translate(WHEEL.x, -0.08, s * WHEEL.z), DARK]);
    list.push([new THREE.SphereGeometry(0.009, 16, 12).scale(1, 1, 0.8).translate(WHEEL.x, -0.08, s * WHEEL.z), HUB]);
  }
  list.push([G.tube([[0.185, -0.04, 0], [0.19, -0.082, 0]], 0.0055), GREY], [new THREE.TorusGeometry(0.0125, 0.007, 12, 24).translate(0.19, -0.0815, 0), DARK],
    [new THREE.SphereGeometry(0.008, 14, 10).translate(0.19, -0.0815, 0), HUB]);
  list.push([new THREE.ExtrudeGeometry(fin, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -0.004), CORAL]);
  // a registration light on the fin, the spinner
  list.push([pillow(0.02, 0.012, 0.008, 0.6).translate(-0.25, 0.115, 0.009), WHITE]);
  list.push([new THREE.LatheGeometry([[0.022, 0], [0.019, 0.014], [0.011, 0.027], [0.0001, 0.033]].map(([r, y]) => new THREE.Vector2(r, y)), 32).rotateZ(-Math.PI / 2).translate(0.25, 0, 0), 0xc9ced3]);
  g.add(still(u, list, 'airframe', { glow: 0.22, roughness: 0.4 }));   // glazing: windscreen and two side windows each side, lying on the skin
  const glass = [], frame = [];
  for (const [a, b] of [[-0.035, 0.038], [0.05, 0.108]]) for (const s of [0, 1]) {
    const phi = s ? Math.PI + 0.24 : -0.93;
    glass.push([body(cut(a, b), 1.025, phi, 0.69, 12), 0x1d4a70]);
    frame.push([body(cut(a + 0.008, a + 0.017, 2), 1.033, phi + (s ? 0.36 : 0.1), 0.22, 6), 0x9fd0ea]);
  }
  glass.push([body(cut(0.12, 0.178), 1.025, -Math.PI + 0.3, Math.PI - 0.6, 32), 0x1d4a70]);
  g.add(still(u, glass, 'glass', { glow: 0.3, roughness: 0.12 }), still(u, frame, 'glint', { glow: 0.45, roughness: 0.2 }));
  // the spinning propeller: a soft disc with two faint blades
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA; varying vec2 vP;
      void main(){ float r = length(vP); if (r > 1.0) discard; float a = atan(vP.y, vP.x) - uA;
        float blade = pow(abs(cos(a)), 14.0) * smoothstep(0.16, 0.4, r);
        float rim = smoothstep(0.82, 0.94, r) * (1.0 - smoothstep(0.94, 1.0, r));
        gl_FragColor = vec4(mix(vec3(0.10, 0.13, 0.17), vec3(0.7), rim), 0.18 + 0.55 * blade + 0.45 * rim);
        #include <colorspace_fragment>
      }`,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.092 * u, 48), mat); disc.rotation.y = Math.PI / 2; disc.position.x = 0.263 * u; disc.name = 'prop';
  g.add(disc); return { group: g, spin: (a) => { mat.uniforms.uA.value = a; } };
}

// The sea: a slab with a moving top and a deep-blue cut edge. Plan x 0.13..1.54, z -0.44..0.34.
export const SEA = { x0: 0.14, x1: 1.45, z0: -0.44, z1: 0.34 };
const WAVES = `
  uniform float uPh, uFlatK; uniform vec2 uFlat;
  #define TAU 6.2831853
  // every wave repeats along x every 1.05 u, and uPh (0..3 per loop) slides the whole sea past
  float waveH(vec2 p){
    float x = (p.x / 1.05 + uPh) * TAU, z = p.y * TAU;
    float h = 0.0065 * sin(2.0 * x + 1.7 * z) + 0.0042 * sin(3.0 * x - 3.1 * z + 1.3) + 0.0024 * sin(5.0 * x + 4.3 * z + 0.6 * sin(x)) + 0.0012 * sin(9.0 * x - 7.0 * z + 2.0);
    vec2 d = (p - uFlat) / vec2(0.24, 0.13);
    return h * (1.0 - 0.85 * uFlatK * exp(-dot(d, d)));
  }`;
export function sea(u) {
  const nx = 120, nz = 70, { x0, x1, z0, z1 } = SEA, R = 0.12, pos = [], kind = [], idx = [];
  const at = (i, j) => {
    let x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz;
    const cx = Math.min(Math.max(x, x0 + R), x1 - R), cz = Math.min(Math.max(z, z0 + R), z1 - R);
    const d = Math.hypot(x - cx, z - cz); if (d > R) { x = cx + (x - cx) * R / d; z = cz + (z - cz) * R / d; }
    return [x, z];
  };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const [x, z] = at(i, j); pos.push(x, level(z), z); kind.push(0); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const ring = [];
  for (let i = 0; i < nx; i++) ring.push([i, nz]);
  for (let j = nz; j > 0; j--) ring.push([nx, j]);
  for (let i = nx; i > 0; i--) ring.push([i, 0]);
  for (let j = 0; j <= nz; j++) ring.push([0, j]);
  const base = kind.length;
  ring.forEach(([i, j]) => { const [x, z] = at(i, j); pos.push(x, level(z), z, x, 0.004, z); kind.push(1, 2); });
  for (let k = 0; k < ring.length - 1; k++) { const a = base + 2 * k; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1)); geo.setIndex(idx);
  const un = { uPh: { value: 0 }, uFlat: { value: new THREE.Vector2() }, uFlatK: { value: 0 }, uSh: { value: new THREE.Vector4() }, uWake: { value: 0 }, uWheel: { value: new THREE.Vector3() } };
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: un,
    vertexShader: `${WAVES} attribute float aKind; varying vec3 vP; varying float vK;
      void main(){ vec3 p = position; if (aKind < 1.5) p.y += waveH(p.xz); vP = p; vK = aKind;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `${WAVES} uniform vec4 uSh; uniform float uWake; uniform vec3 uWheel; varying vec3 vP; varying float vK;
      void main(){
        vec3 col;
        if (vK > 0.001) {                                   // the cut edge: clear water going dark
          float d = clamp(vP.y / (${SEA_Y} + ${SLOPE} * (0.34 - vP.z)), 0.0, 1.0);
          col = mix(vec3(0.004, 0.030, 0.075), vec3(0.015, 0.14, 0.24), d * d);
          col += vec3(0.25, 0.5, 0.55) * smoothstep(0.9, 1.0, d) * 0.5;
        } else {
          vec2 p = vP.xz; float e = 0.004;
          float h = waveH(p), hx = (waveH(p + vec2(e, 0.0)) - h) / e, hz = (waveH(p + vec2(0.0, e)) - h) / e;
          vec3 n = normalize(vec3(-hx * 1.6, 1.0, -hz * 1.6));
          float light = dot(n, normalize(vec3(-0.35, 0.8, 0.45)));
          col = mix(vec3(0.004, 0.038, 0.11), vec3(0.015, 0.155, 0.30), smoothstep(0.55, 1.0, light));
          col += vec3(0.35, 0.55, 0.65) * pow(max(dot(n, normalize(vec3(-0.2, 0.75, -0.6))), 0.0), 40.0) * 0.35;
          float x = (p.x / 1.05 + uPh) * 6.2831853;
          float fleck = smoothstep(0.82, 0.98, sin(4.0 * x + 23.0 * p.y + 2.0 * sin(x)) * sin(3.0 * x - 31.0 * p.y + 1.0));
          col = mix(col, vec3(0.45, 0.65, 0.75), fleck * 0.45);
          col = mix(col, vec3(0.16, 0.36, 0.52), smoothstep(0.0, -0.44, p.y) * 0.75);       // haze toward the far edge
          // the low plane's shadow, sharper and darker as it comes down
          vec2 s = (p - uSh.xy) / vec2(uSh.w, uSh.w * 0.42);
          vec2 sw = (p - uSh.xy - vec2(0.03, 0.0)) / vec2(uSh.w * 0.34, uSh.w * 1.15);
          float shade = max(1.0 - smoothstep(0.55, 1.25, length(s)), 1.0 - smoothstep(0.55, 1.25, length(sw)));
          col *= 1.0 - uSh.z * shade;
          // two foam lines behind the wheels
          float back = uWheel.x - p.x;
          if (back > 0.0) {
            float w = 0.005 + back * 0.028;
            float l = exp(-pow((p.y - uWheel.y - back * 0.04) / w, 2.0)) + exp(-pow((p.y - uWheel.z + back * 0.04) / w, 2.0));
            float broken = 0.75 + 0.25 * sin(8.0 * x + 40.0 * p.y);
            col = mix(col, vec3(0.82, 0.92, 0.95), clamp(l * broken * uWake * (1.0 - smoothstep(0.2, 0.62, back)) * smoothstep(0.0, 0.02, back), 0.0, 1.0));
          }
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.name = 'sea'; m.scale.setScalar(u); m.frustumCulled = false; return { mesh: m, un };
}

// a far strip of coast at each end, hazy, with a lighthouse and two white houses
export function coast(u) {
  const list = [], Z = -0.4, Y = level(-0.4) - 0.01;
  const hill = (x0, x1, h, col, z, peaks) => {
    const s = new THREE.Shape(), w = x1 - x0;
    s.moveTo(x0, 0); peaks.forEach(([f, k], i) => { const p = i ? peaks[i - 1][0] : 0; s.bezierCurveTo(x0 + w * (p + (f - p) * 0.5), h * (i ? peaks[i - 1][1] : 0.1), x0 + w * (p + (f - p) * 0.5), h * k, x0 + w * f, h * k); });
    s.bezierCurveTo(x1 - w * 0.04, h * 0.3, x1, h * 0.1, x1, 0); s.closePath();
    list.push([new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 }).translate(0, Y, z), col]);
  };
  hill(0.2, 0.66, 0.092, 0x6f94a4, Z - 0.025, [[0.3, 1], [0.55, 0.6], [0.78, 0.8]]);
  hill(0.27, 0.58, 0.048, 0x557f6e, Z, [[0.35, 1], [0.65, 0.55], [0.82, 0.7]]);
  hill(0.93, 1.47, 0.11, 0x6f94a4, Z - 0.025, [[0.25, 0.55], [0.6, 1], [0.82, 0.65]]);
  hill(1.02, 1.45, 0.056, 0x557f6e, Z, [[0.25, 0.7], [0.55, 0.5], [0.75, 1]]);
  list.push([G.capsule(0.006, 0.004, 0, 0, 0).scale(30, 0.5, 1).translate(0.43, Y + 0.008, Z + 0.02), 0xd9cba6], [G.capsule(0.006, 0.004, 0, 0, 0).scale(34, 0.5, 1).translate(1.23, Y + 0.008, Z + 0.02), 0xd9cba6]);
  list.push([G.cyl(0.008, 0.012, 0.085, 1.33, Y + 0.085, Z + 0.012), 0xf2efe6], [G.cyl(0.0105, 0.0105, 0.014, 1.33, Y + 0.09, Z + 0.012), CORAL],
    [G.cyl(0.009, 0.009, 0.012, 1.33, Y + 0.134, Z + 0.012), 0x33404c], [G.dome(0.011, 0.012, 1.33, Y + 0.14, Z + 0.012), CORAL]);
  for (const [x, y] of [[0.41, 0.048], [0.455, 0.044], [1.14, 0.038]]) {
    list.push([pillow(0.03, 0.022, 0.02, 0.25).translate(x, Y + y, Z + 0.02), 0xf2efe6], [new THREE.CylinderGeometry(0.0001, 0.022, 0.015, 4).rotateY(Math.PI / 4).scale(1.1, 1, 0.8).translate(x, Y + y + 0.018, Z + 0.02), 0xb8604e]);
  }
  return still(u, list, 'coast', { glow: 0.42, roughness: 0.9 });
}

// one soft cloud: a flat card shaded in the shader (flat base, rounded puffs)
export function cloud(u, w, h, seed, strength = 0.95) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uS: { value: seed }, uK: { value: strength } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uS, uK; varying vec2 vP;
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        #define H(q) fract(sin(dot(q, vec2(127.1, 311.7)) + uS) * 43758.5)
        return mix(mix(H(i), H(i + vec2(1, 0)), f.x), mix(H(i + vec2(0, 1)), H(i + vec2(1, 1)), f.x), f.y); }
      float blob(vec2 c, float r){ vec2 d = (vP - c) / vec2(r * 0.55, r); return 1.0 - length(d); }
      void main(){
        float d = max(max(blob(vec2(0.3, 0.42), 0.27), blob(vec2(0.5, 0.52), 0.4)), max(blob(vec2(0.7, 0.42), 0.29), blob(vec2(0.5, 0.36), 0.22)));
        d += (n2(vP * vec2(11.0, 7.0)) - 0.5) * 0.45 + (n2(vP * vec2(25.0, 15.0)) - 0.5) * 0.2;
        float a = smoothstep(-0.05, 0.4, d) * smoothstep(0.14, 0.34, vP.y);
        if (a < 0.01) discard;
        vec3 col = mix(vec3(0.50, 0.62, 0.78), vec3(1.0, 0.98, 0.95), smoothstep(0.25, 0.75, vP.y + d * 0.2));
        gl_FragColor = vec4(col, a * uK);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), mat); m.name = 'cloud'; return m;
}
