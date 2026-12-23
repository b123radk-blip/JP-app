// Props of q-deep-pocket: denim (jacket front and patch pocket, stitching drawn in the shader), copper rivets,
// glasses, rolled umbrella, potted cactus, brass key, and the clip that hides what is below the pocket.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const PK = { cx: 0.64, w: 0.58, top: 0.5, side: 0.14, tip: 0.065 };   // pocket, plan units
export const botAt = (dx) => PK.tip + (PK.side - PK.tip) * Math.min(1, Math.abs(dx) / (PK.w / 2));
export const mouthAt = (dx) => PK.top - 0.035 * Math.max(0, 1 - (dx / (PK.w / 2)) ** 2);

// Cloth: twill, slubs, wear and orange double stitching. `duv` = position in u; code gives d (distance to a seam) and a (along it).
function denim(color, seams, key) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.93, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec2 duv; varying vec2 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD = duv;');
    s.fragmentShader = `varying vec2 vD;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
      float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+1.), f.x), f.y); }
      float line(float d, float at, float a){ return (1. - smoothstep(.0032, .0048, abs(d - at))) * smoothstep(.16, .28, fract(a * 38.)) * (1. - smoothstep(.88, .98, fract(a * 38.))); }
    ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p = vD;
      float tw = sin((p.x + p.y) * 620.) * .5 + .5;
      float slub = nz(vec2(p.x * 190., p.y * 14.)) * .6 + nz(p * 330.) * .4;
      diffuseColor.rgb *= .72 + .3 * tw * slub + .3 * slub;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .58, .76), smoothstep(.45, .85, nz(p * 6.5)) * .22);
      float st = 0., seam = 0., shade = 1.;
      ${seams}
      diffuseColor.rgb *= shade * (1. - .3 * seam);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .43, .07), st);
      if (!gl_FrontFacing) diffuseColor.rgb *= .28;`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}
const seam = (d, a) => `{ float d = ${d}, a = ${a}; st = max(st, max(line(d, .014, a), line(d, .034, a))); seam = max(seam, 1. - smoothstep(.0, .012, abs(d - .024))); }`;

function duvOf(g, u) {
  const p = g.attributes.position, d = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { d[i * 2] = p.getX(i) / u; d[i * 2 + 1] = p.getY(i) / u; }
  g.setAttribute('duv', new THREE.BufferAttribute(d, 2));
}

// The flat piece of jacket, x 0.19..1.03, y 0..0.74 (plan units, x from the word's edge).
export function jacket(u) {
  const x0 = 0.2, x1 = 1.02, y0 = 0.0, y1 = 0.73, r = 0.035;
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1); s.bezierCurveTo(0.75, y1 + 0.03, 0.45, y1 - 0.02, x0 + r, y1 + 0.01);
  s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const g = new THREE.ShapeGeometry(s, 24); g.scale(u, u, 1); duvOf(g, u);
  const hw = (PK.w / 2).toFixed(3), cx = PK.cx.toFixed(3), top = PK.top.toFixed(3);
  const front = new THREE.Mesh(g, denim(0x274a78, `
    ${seam('p.x - .2', 'p.y')} ${seam('1.02 - p.x', 'p.y')} ${seam('p.y', 'p.x')} ${seam('.73 - p.y', 'p.x')}
    ${seam('abs(p.y - .625 - .02 * p.x) - .0', 'p.x')}
    ${seam('abs(p.x - .29) + .0', 'p.y')}
    float dx = (p.x - ${cx}) / ${hw};
    if (abs(dx) < 1. && p.y < ${top} + .012 && p.y > ${top} - .12) shade = mix(.22, 1., smoothstep(-.004, .012, p.y - ${top}));
      `, 'denim-jacket'));
  front.name = 'jacket';
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 16 }), new THREE.MeshStandardMaterial({ color: 0x1b3356, roughness: 1 }));
  back.scale.set(u, u, u); back.position.z = -0.042 * u; back.name = 'jacket-back';
  const gr = new THREE.Group(); gr.name = 'jacket-all'; gr.add(back, front); return gr;
}

// The patch pocket: a grid reshaped every frame (`set(bulge, bumps)`), bumps = [[x, y, height, radius]] in plan units.
export function pocket(u) {
  const NX = 36, NY = 30, g = new THREE.PlaneGeometry(1, 1, NX, NY), p = g.attributes.position, duv = new Float32Array(p.count * 2), ab = [];
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 2, b = p.getY(i) + 0.5, dx = a * PK.w / 2, y = botAt(dx) + (mouthAt(dx) - botAt(dx)) * b;
    ab.push([a, b, dx, y]); duv[i * 2] = dx; duv[i * 2 + 1] = y;
  }
  g.setAttribute('duv', new THREE.BufferAttribute(duv, 2));
  const hw = (PK.w / 2).toFixed(3), slope = ((PK.side - PK.tip) / (PK.w / 2)).toFixed(4);
  const mouth = `(${PK.top.toFixed(3)} - .035 * max(0., 1. - (p.x / ${hw}) * (p.x / ${hw})))`;
  const mesh = new THREE.Mesh(g, denim(0x3763a0, `
    ${seam(`${hw} - abs(p.x)`, 'p.y')}
    ${seam(`(p.y - ${PK.tip.toFixed(3)} - ${slope} * abs(p.x))`, 'p.x')}
    ${seam(`${mouth} - p.y`, 'p.x')}
    shade = 1. + .5 * (1. - smoothstep(.004, .012, ${mouth} - p.y));
  `, 'denim-pocket'));
  mesh.name = 'pocket'; mesh.frustumCulled = false;
  return { mesh, set(bulge, bumps) {
    for (let i = 0; i < p.count; i++) {
      const [a, b, dx, y] = ab[i], side = Math.pow(Math.max(0, 1 - a * a), 0.45), low = Math.min(1, b * 2.2);
      let z = 0.006 + bulge * side * low * (0.7 + 0.3 * b);
      for (const [bx, by, h, r] of bumps) z += h * side * low * Math.exp(-((PK.cx + dx - bx) ** 2 + (y - by) ** 2) / (r * r));
      z += 0.006 * Math.sin(a * 7 + b * 3) * side * Math.sin(b * 3.1);
      p.setXYZ(i, dx * u, y * u, z * u);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  } };
}

export function rivets(u) {
  const items = [], c = 0xc8784a;
  for (const sx of [-1, 1]) items.push([ball(0.02, PK.cx + sx * (PK.w / 2 - 0.018), PK.top - 0.022, 0.018, 1, 1, 0.55), c], [G.torus(0.02, 0.005, Math.PI * 2, PK.cx + sx * (PK.w / 2 - 0.018), PK.top - 0.022, 0.014), 0x9a5530]);
  for (const y of [0.14, 0.4, 0.68]) items.push([ball(0.032, 0.245, y, 0.008, 1, 1, 0.45), c], [G.torus(0.03, 0.008, Math.PI * 2, 0.245, y, 0.008), 0x8a4a2a]);
  const m = still(u, items, 'rivets'); m.material = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.32 });
  return m;
}

const prop = (u, items, name, rough, metal = 0, glow = 0) => {
  const m = still(u, items, name); m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, emissive: 0xffc040, emissiveIntensity: glow });
  return m;
};
// Origin of each thing = where the fingers take it.
export function glasses(u) {
  const c = 0xd8dee8, items = [];
  for (const x of [-0.062, 0.062]) items.push([G.torus(0.048, 0.009, Math.PI * 2, x, -0.048, 0), c]);
  items.push([tube([[-0.02, -0.035, 0], [0, -0.016, 0.006], [0.02, -0.035, 0]], 0.007), c]);
  for (const s of [-1, 1]) items.push([tube([[s * 0.108, -0.035, 0], [s * 0.125, -0.03, -0.05], [s * 0.115, -0.05, -0.11]], 0.007), c]);
  const gr = new THREE.Group(), lens = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.35, emissive: 0x335566 });
  gr.add(prop(u, items, 'glasses-frame', 0.25, 0.4));
  for (const x of [-0.062, 0.062]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.044 * u, 24), lens); l.position.set(x * u, -0.048 * u, 0); gr.add(l); }
  gr.name = 'glasses'; return gr;
}
export function umbrella(u) {
  const wood = 0x8a4b22, red = 0xc62f32, dark = 0x96202a;
  const cloth = lathe([[0.008, -0.66], [0.022, -0.6], [0.05, -0.36], [0.058, -0.22], [0.046, -0.15], [0.012, -0.12]]);
  const p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 + 0.16 * Math.sin(Math.atan2(z, x) * 7 + y * 14); p.setX(i, x * k); p.setZ(i, z * k); }
  cloth.computeVertexNormals();
  return prop(u, [
    [tube([[-0.075, -0.075, 0], [-0.08, -0.01, 0], [-0.04, 0.02, 0], [-0.002, -0.01, 0], [0, -0.06, 0], [0, -0.13, 0]], 0.018), wood],
    [cloth, red], [G.torus(0.053, 0.009, Math.PI * 2, 0, -0.3, 0).rotateX(0), dark],
    [G.cyl(0.056, 0.058, 0.035, 0, -0.3, 0), dark], [ball(0.013, 0.052, -0.3, 0.03), 0xe8c060],
    [G.cyl(0.016, 0.014, 0.03, 0, -0.135, 0), 0xc9a24a], [G.cyl(0.009, 0.004, 0.06, 0, -0.685, 0), 0xc9a24a],
  ], 'umbrella', 0.55);
}
export function cactus(u) {
  const rib = (g, n) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + 0.12 * Math.cos(Math.atan2(z, x) * n); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  const cap = (r, len, x, y) => { const g = rib(new THREE.CapsuleGeometry(r, len, 10, 48), 9); g.translate(x, y, 0); return g; };
  const green = 0x3f8f45, items = [
    [lathe([[0, -0.15], [0.062, -0.15], [0.082, -0.035], [0.096, -0.032], [0.096, 0.004], [0.08, 0.006], [0, 0.0]]).translate(-0.08, 0, 0), 0xc4623a],
    [G.cyl(0.076, 0.076, 0.012, -0.08, 0.004, 0), 0x3d2415],
    [cap(0.047, 0.11, -0.08, 0.11), green], [cap(0.022, 0.05, -0.15, 0.13), 0x4ea052], [cap(0.022, 0.035, -0.012, 0.11), 0x4ea052],
    [tube([[-0.11, 0.08, 0], [-0.146, 0.082, 0], [-0.15, 0.11, 0]], 0.019), 0x4ea052], [tube([[-0.05, 0.065, 0], [-0.015, 0.068, 0], [-0.012, 0.095, 0]], 0.019), 0x4ea052],
  ];
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; items.push([ball(0.018, -0.08 + Math.cos(a) * 0.018, 0.213, Math.sin(a) * 0.018, 1, 0.7, 1), 0xf25c95]); }
  items.push([ball(0.012, -0.08, 0.222, 0), 0xffd24a]);
  for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 0.05 + (i % 10) * 0.014; items.push([G.cyl(0.0006, 0.0025, 0.022, -0.08 + Math.sin(a) * 0.056, y, Math.cos(a) * 0.056, Math.cos(a) * 1.57, 0, -Math.sin(a) * 1.57, 5), 0xf4ecc8]); }
  return prop(u, items, 'cactus', 0.7);
}
export function key(u) {
  const c = 0xffc23c;
  return prop(u, [
    [G.torus(0.04, 0.014, Math.PI * 2, 0, -0.012, 0), c], [G.torus(0.017, 0.007, Math.PI * 2, 0, -0.012, 0), c],
    [G.cyl(0.014, 0.014, 0.18, 0, -0.14, 0), c], [G.cyl(0.024, 0.024, 0.016, 0, -0.064, 0), c], [G.cyl(0.02, 0.02, 0.01, 0, -0.088, 0), c], [ball(0.016, 0, -0.232, 0), c],
    [G.slab(shape([[0, -0.222], [0.068, -0.222], [0.068, -0.188], [0.048, -0.188], [0.048, -0.203], [0.034, -0.203], [0.034, -0.172], [0, -0.172]]), 0.012, 0.003), c],
  ], 'key', 0.22, 0.6, 0.3);
}
function shape(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; }

// Everything under `obj` is cut off below the world height in `uni`: what is deeper is down in the pocket.
export function clipBelow(obj, uni) {
  const done = new Map();
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const swap = (old) => {
      if (done.has(old)) return done.get(old);
      const m = old.clone();
      m.onBeforeCompile = (s, r) => {
        old.onBeforeCompile.call(m, s, r);
        s.uniforms.uClip = uni;
        s.vertexShader = 'varying float vCy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vCy = (modelMatrix * vec4(transformed, 1.0)).y;');
        s.fragmentShader = 'uniform float uClip; varying float vCy;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n if (vCy < uClip) discard;');
      };
      m.customProgramCacheKey = () => 'clip:' + old.customProgramCacheKey.call(old) + old.type;
      done.set(old, m); return m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
  });
  return obj;
}
