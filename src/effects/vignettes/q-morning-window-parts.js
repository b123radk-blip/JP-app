// Props of 朝 morning: the kitchen window, sky, rooftops, counter, toaster, kettle, cup. All in plan units (u = 1).
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { pillow, lathe, tube, ball } from './toy-people-kit.js';

export const SUN = { x: 1.04, low: 0.4, high: 0.85, r: 0.056 };
export const WIN = { x0: 0.45, x1: 1.33, y0: 0.37, y1: 1.1, mull: 0.75, transom: 0.985 };
const box = (w, h, d, x, y, z, e = 0.14) => pillow(w, h, d, e).translate(x, y, z);

// one material per group: the room's tint follows the time of day, and a warm rim catches the edges
export function lit(roughness = 0.6, metalness = 0) {
  const rim = { value: new THREE.Color(0, 0, 0) };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness });
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = rim;
    s.fragmentShader = `uniform vec3 uRim;\n${s.fragmentShader}`.replace('#include <opaque_fragment>',
      'outgoingLight += uRim * pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.5);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'q-morning-rim';
  m.userData.rim = rim.value;
  return m;
}
export function mesh(list, material, name) { const m = new THREE.Mesh(mergeColored(list), material); m.name = name; return m; }

export function room(mat) {
  const { x0, x1, y0, y1, mull, transom } = WIN, shape = new THREE.Shape();
  shape.moveTo(0.13, 0.0); shape.lineTo(1.43, 0.0); shape.lineTo(1.43, 1.17); shape.lineTo(0.13, 1.17); shape.closePath();
  const hole = new THREE.Path(); hole.moveTo(x0, y0); hole.lineTo(x0, y1); hole.lineTo(x1, y1); hole.lineTo(x1, y0); hole.closePath(); shape.holes.push(hole);
  const wall = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).translate(0, 0, -0.27);
  const W = 0xf4f1ea, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
  const list = [[wall, 0x8f9a94],
    [box(w + 0.08, 0.055, 0.07, cx, y1 + 0.01, -0.2), W], [box(w + 0.08, 0.05, 0.07, cx, y0, -0.2), W],
    [box(0.055, h + 0.06, 0.07, x0 - 0.005, cy, -0.2), W], [box(0.055, h + 0.06, 0.07, x1 + 0.005, cy, -0.2), W],
    [box(0.04, h, 0.045, mull, cy, -0.21), W], [box(w, 0.026, 0.04, cx, transom, -0.215), W],
    [box(w + 0.14, 0.038, 0.13, cx, y0 - 0.03, -0.175), W]];                      // the sill
  // counter: oak top over white cupboard fronts
  list.push([box(1.34, 0.045, 0.47, 0.78, 0.19, 0.01, 0.1), 0xa8713f], [box(1.3, 0.17, 0.4, 0.78, 0.085, -0.02, 0.08), 0xd9d5cc]);
  for (const x of [0.36, 0.78, 1.2]) list.push([box(0.38, 0.13, 0.015, x, 0.085, 0.182), 0xe9e6de], [G.capsule(0.007, 0.09, x, 0.125, 0.197, Math.PI / 2), 0x8d8f93]);
  for (let i = 0; i < 6; i++) list.push([box(1.28, 0.0025, 0.002, 0.78, 0.2125, -0.17 + i * 0.075 + 0.01 * Math.sin(i * 7), 0.5), 0x8a5a30]);
  return mesh(list, mat, 'window-room');
}

// the sky: k = time of day (0 blue hour .. 1 gold), the sun a sharp disc drawn in it
export function sky() {
  const uniforms = { k: { value: 0 }, sun: { value: new THREE.Vector2(SUN.x, SUN.low) }, alpha: { value: 1 },
    top: { value: [0x070d2a, 0x2a2a70, 0x4f6ab4, 0x5c9bd8].map((c) => new THREE.Color(c)) },
    mid: { value: [0x14214a, 0x5a3f8a, 0xd07c98, 0xf0b878].map((c) => new THREE.Color(c)) },
    low: { value: [0x243a68, 0x9a5288, 0xff8a58, 0xf7b24a].map((c) => new THREE.Color(c)) } };
  const m = new THREE.ShaderMaterial({ uniforms,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float k, alpha; uniform vec2 sun; uniform vec3 top[4], mid[4], low[4]; varying vec2 p;
      vec3 pick(vec3 c[4]){ float s = k * 3.0; return s < 1.0 ? mix(c[0], c[1], s) : s < 2.0 ? mix(c[1], c[2], s - 1.0) : mix(c[2], c[3], s - 2.0); }
      void main(){ float h = clamp((p.y - 0.45) / 0.62, 0.0, 1.0);
        vec3 a = pick(low), b = pick(mid), c = pick(top);
        vec3 col = h < 0.42 ? mix(a, b, h / 0.42) : mix(b, c, (h - 0.42) / 0.58);
        float d = distance(p, sun), up = smoothstep(0.38, 0.62, sun.y);
        col += vec3(1.0, 0.45, 0.1) * exp(-d * 8.0) * 0.3 * alpha * (0.35 + 0.65 * up);
        col = mix(col, vec3(1.0, 0.36, 0.04), exp(-max(d - ${SUN.r}, 0.0) * 38.0) * 0.8 * alpha);
        float disc = 1.0 - smoothstep(${SUN.r} - 0.002, ${SUN.r} + 0.002, d);
        col = mix(col, vec3(1.3, 1.22, 0.86), disc * alpha);
        // thin clouds that catch the light
        float cl = smoothstep(0.02, 0.0, abs(p.y - 0.73 - 0.012 * sin(p.x * 13.0))) * smoothstep(0.16, 0.0, abs(p.x - 0.6))
                 + smoothstep(0.016, 0.0, abs(p.y - 0.93 - 0.01 * sin(p.x * 17.0))) * smoothstep(0.2, 0.0, abs(p.x - 1.12));
        col = mix(col, mix(b * 0.8, vec3(1.0, 0.82, 0.6), k), cl * 0.55);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
  const w = WIN.x1 - WIN.x0, h = WIN.y1 - WIN.y0;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.06, h + 0.06).translate(WIN.x0 + w / 2, WIN.y0 + h / 2, 0), m);
  s.position.z = -0.3; s.geometry.translate(0, 0, 0); s.name = 'sky';
  return { mesh: s, uniforms };
}

// a row of low houses: walls, pitched roofs with a soft ridge, chimneys, two or three windows lit
export function roofs() {
  const parts = [], lamps = [], house = (x, w, eave, ridge, col, roof) => {
    parts.push([box(w, eave - 0.34, 0.012, x, (eave + 0.34) / 2, -0.283), col]);
    const s = new THREE.Shape(); s.moveTo(x - w / 2 - 0.015, eave - 0.008); s.lineTo(x - w * 0.18, ridge); s.lineTo(x + w * 0.18, ridge); s.lineTo(x + w / 2 + 0.015, eave - 0.008); s.closePath();
    parts.push([new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.004 }).translate(0, 0, -0.282), roof]);
  };
  house(0.53, 0.17, 0.53, 0.6, 0x2a3148, 0x1a2036); house(0.7, 0.16, 0.48, 0.535, 0x333a52, 0x222840);
  house(0.87, 0.19, 0.505, 0.57, 0x293046, 0x191f34); house(1.06, 0.19, 0.49, 0.55, 0x303750, 0x20263c); house(1.25, 0.18, 0.52, 0.59, 0x2a3148, 0x1b2137);
  parts.push([box(0.025, 0.07, 0.012, 0.56, 0.6, -0.285), 0x1d2338], [box(0.022, 0.055, 0.012, 1.24, 0.6, -0.285), 0x1d2338],
    [G.cyl(0.003, 0.003, 0.09, 0.81, 0.59, -0.28), 0x171c2e], [box(0.05, 0.004, 0.004, 0.81, 0.62, -0.28), 0x171c2e]);
  for (const [x, y] of [[0.5, 0.48], [0.9, 0.455], [1.22, 0.47]]) lamps.push([box(0.022, 0.028, 0.004, x, y, -0.272), 0xffc566]);
  return { parts, lamps };
}

export function toaster(mat, chrome) {
  const g = new THREE.Group(); g.name = 'toaster';
  g.add(mesh([[box(0.29, 0.15, 0.14, 0, 0.09, 0, 0.28), 0xc9ccd2]], chrome, 'toaster-body'));
  g.add(mesh([[box(0.27, 0.028, 0.13, 0, 0.012, 0, 0.3), 0x22242a], [box(0.115, 0.006, 0.04, -0.065, 0.165, 0), 0x0c0c10], [box(0.115, 0.006, 0.04, 0.065, 0.165, 0), 0x0c0c10],
    [G.cyl(0.016, 0.016, 0.014, 0.08, 0.065, 0.072, Math.PI / 2, 0, 0, 28), 0x23252b], [box(0.004, 0.016, 0.004, 0.08, 0.072, 0.081), 0xe8e8e8], [box(0.008, 0.08, 0.004, -0.09, 0.085, 0.07), 0x22242a]], mat, 'toaster-trim'));
  const lever = mesh([[box(0.05, 0.022, 0.03, 0, 0, 0, 0.4), 0x1d1f25]], mat, 'toaster-lever'); g.add(lever);
  const slices = [-0.065, 0.065].map((x, i) => {
    const bread = (s, d) => { const sh = new THREE.Shape(); sh.moveTo(-0.05 * s, -0.06); sh.lineTo(0.05 * s, -0.06); sh.lineTo(0.05 * s, 0.028);
      sh.bezierCurveTo(0.072 * s, 0.05, 0.05 * s, 0.074 * s, 0, 0.07 * s); sh.bezierCurveTo(-0.05 * s, 0.074 * s, -0.072 * s, 0.05, -0.05 * s, 0.028); sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 16 }).translate(0, 0, -d / 2); };
    const t = mesh([[bread(1, 0.018), 0x8a4a1c], [bread(0.82, 0.024).translate(0, 0.002, 0), 0xe3a752]], mat, `toast-${i}`);
    t.position.x = x; g.add(t); return t;
  });
  return { group: g, lever, slices };
}

export function kettle(mat, chrome) {
  const g = new THREE.Group(); g.name = 'kettle';
  g.add(mesh([[lathe([[0, 0], [0.095, 0], [0.108, 0.018], [0.104, 0.07], [0.082, 0.128], [0.05, 0.152], [0, 0.156]]), 0xc4c8cf],
    [tube([[0.07, 0.05, 0], [0.13, 0.075, 0], [0.145, 0.135, 0], [0.172, 0.165, 0]], 0.016), 0xc4c8cf]], chrome, 'kettle-body'));
  g.add(mesh([[ball(0.02, 0, 0.167, 0), 0x17181c], [tube([[-0.075, 0.115, 0], [-0.085, 0.225, 0], [0, 0.262, 0], [0.072, 0.228, 0], [0.066, 0.135, 0]], 0.012), 0x17181c]], mat, 'kettle-handle'));
  return g;
}

export function cup(mat) {
  const g = new THREE.Group(); g.name = 'cup';
  g.add(mesh([[lathe([[0, 0], [0.07, 0], [0.105, 0.014], [0.108, 0.02], [0.07, 0.014], [0, 0.012]]), 0xf3f1ec],
    [lathe([[0, 0.014], [0.045, 0.014], [0.062, 0.035], [0.07, 0.115], [0.067, 0.12], [0.062, 0.115], [0.057, 0.05], [0, 0.045]]), 0xf7f5f0],
    [G.torus(0.028, 0.009, Math.PI * 2, 0.08, 0.072, 0), 0xf7f5f0],
    [G.cyl(0.062, 0.062, 0.004, 0, 0.11, 0, 0, 0, 0, 40), 0x3a1c0c], [G.torus(0.053, 0.004, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.113, 0), 0xa4713f]], mat, 'cup-china'));
  return g;
}

export function bird(name) {
  const g = new THREE.Group(); g.name = name;
  const mat = new THREE.MeshBasicMaterial({ color: 0x1b1730, side: THREE.DoubleSide });
  const wing = (s) => { const sh = new THREE.Shape(); sh.moveTo(0, 0.004); sh.quadraticCurveTo(s * 0.025, 0.024, s * 0.058, 0.006); sh.quadraticCurveTo(s * 0.025, 0.01, 0, -0.008);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh, 12), mat); w.name = `${name}-wing`; g.add(w); return w; };
  const wings = [wing(-1), wing(1)];
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8).scale(1.5, 0.8, 0.6), mat); b.name = `${name}-body`; g.add(b);
  g.userData.flies = true;
  return { group: g, wings };
}

// soft puffs of steam: discs, each one's opacity is its own instance colour
export function steam(n) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, 
    vertexShader: 'varying vec2 q; varying vec3 c; void main(){ q = uv * 2.0 - 1.0; c = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec2 q; varying vec3 c; void main(){ float a = smoothstep(1.0, 0.1, length(q)); gl_FragColor = vec4(vec3(0.93, 0.92, 0.95), c.r * a); }' });
  const s = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, n), mm = new THREE.Matrix4(), col = new THREE.Color();
  s.name = 'steam'; s.frustumCulled = false; s.userData.flies = true;
  for (let i = 0; i < n; i++) { s.setMatrixAt(i, mm.makeScale(0, 0, 0)); s.setColorAt(i, col.setScalar(0)); }
  s.set = (i, x, y, z, w, a) => { s.setMatrixAt(i, mm.makeScale(w || 1e-4, w * 1.4 || 1e-4, 1).setPosition(x, y, z)); s.setColorAt(i, col.setRGB(a, a, a)); };
  s.commit = () => { s.instanceMatrix.needsUpdate = true; s.instanceColor.needsUpdate = true; };
  return s;
}

// the sun's light indoors: on the left wall (the window's shape, with the mullion's shadow), the beam, the counter
export function light(name, corners, bars) {
  const uniforms = { k: { value: 0 }, bars: { value: bars } };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float k, bars; varying vec2 q;
      void main(){ float a = smoothstep(0.0, 0.12, q.x) * smoothstep(1.0, 0.88, q.x) * smoothstep(0.0, 0.08, q.y) * smoothstep(1.0, 0.92, q.y);
        a *= 1.0 - bars * max(smoothstep(0.09, 0.04, abs(q.x - 0.5)), smoothstep(0.06, 0.025, abs(q.y - 0.68)));
        gl_FragColor = vec4(vec3(1.0, 0.58, 0.2) * a * k, 1.0);
      }` });
  const mesh2 = new THREE.Mesh(geo, m); mesh2.name = name; mesh2.userData.flies = true;
  return { mesh: mesh2, uniforms };
}
