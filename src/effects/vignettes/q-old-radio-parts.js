// Props for q-old-radio: a fifties walnut radio, the windowsill and dusk window, a geranium, a cup, moths. Unit space (u = 1).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe, pillow } from './toy-people-kit.js';
import { mat, rbox, solid, joined } from './scene-kit.js';
import { rand } from './timeline.js';

export function roundRect(w, h, r, shape = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r); shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h); shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y); return shape;
}
const slab = (shape, d, b) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 12 }).translate(0, 0, -d / 2);

export const R = { w: 0.8, h: 0.47, z: 0.093 };   // the case; z = its front face
export function radioCase() {
  const g = new THREE.Group(); g.name = 'radio-case';
  const wood = mat.wood(1, 0x6a3418, { along: 'x', gloss: 0.62, light: 0.12 });
  g.add(solid(1, wood, 'walnut', slab(roundRect(R.w - 0.06, R.h - 0.06, 0.1), 0.14, 0.03).translate(0, R.h / 2, -0.025),
    ...[-0.3, 0.3].map((x) => G.cyl(0.028, 0.02, 0.028, x, 0.006, 0.02))));
  const cream = new THREE.MeshPhysicalMaterial({ color: 0xe9dcbc, emissive: 0xe9dcbc, emissiveIntensity: 0.1, roughness: 0.4, clearcoat: 0.5 });
  g.add(solid(1, cream, 'front', slab(roundRect(0.71, 0.39, 0.07), 0.016, 0.008).translate(0, R.h / 2, R.z - 0.02)));
  const brass = mat.metal(0xb68a3c);
  const rim = roundRect(0.652, 0.226, 0.05); rim.holes.push(roundRect(0.622, 0.196, 0.038, new THREE.Path()));
  const arch = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; arch.push([-Math.cos(a) * 0.19, 0.052 + Math.sin(a) * 0.114, R.z + 0.004]); }
  g.add(solid(1, brass, 'brass', slab(rim, 0.008, 0.004).translate(0, 0.305, R.z), tube(arch, 0.0065, 64), tube([[-0.19, 0.052, R.z + 0.004], [0.19, 0.052, R.z + 0.004]], 0.0065),
    G.cyl(0.02, 0.02, 0.02, 0.27, R.h - 0.002, -0.07)));
  return g;
}

export function knob() {
  const g = new THREE.Group(); g.name = 'knob';
  const ivory = mat.china(0xf2e8cc);
  const ribs = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ribs.push(G.capsule(0.006, 0.02, 0, 0, 0).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.043, Math.sin(a) * 0.043, 0.014)); }
  g.add(solid(1, ivory, 'knob-ivory', new THREE.CylinderGeometry(0.043, 0.047, 0.036, 36).rotateX(Math.PI / 2).translate(0, 0, 0.012), ...ribs,
    new THREE.SphereGeometry(0.036, 28, 16).scale(1, 1, 0.35).translate(0, 0, 0.03)));
  const mark = still(1, [[G.capsule(0.0055, 0.022, 0, 0.022, 0.044), 0x6a3418]], 'knob-mark', { glow: 0.2 }); g.add(mark);
  return g;
}

// the woven loudspeaker cloth: it really bulges and waves (vertex shader)
export function cloth() {
  const U = { bulge: { value: 0 }, wave: { value: 0 }, ph: { value: 0 }, crack: { value: 0 }, step: { value: 0 }, lit: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform float bulge, wave, ph, crack, step; varying vec2 q; varying vec2 sl;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float H(vec2 p){ vec2 a = p / vec2(.311, .098); float e = max(0., 1. - a.x * a.x) * max(0., 1. - a.y * a.y);
        vec2 g = p * vec2(17., 24.), i = floor(g), f = fract(g); f = f * f * (3. - 2. * f); float n = mix(mix(hs(i + step), hs(i + vec2(1., 0.) + step), f.x), mix(hs(i + vec2(0., 1.) + step), hs(i + vec2(1., 1.) + step), f.x), f.y) - .5;
        return e * (bulge * (.6 + .4 * cos(a.x * 2.)) + wave * sin(p.x * 26. - ph) + crack * n); }
      void main(){ q = position.xy; vec3 P = position; float h = H(P.xy); vec2 ed = P.xy / vec2(.311, .098); P.z += h + .022 * max(0., 1. - pow(ed.x, 6.)) * max(0., 1. - pow(ed.y, 4.));
        sl = vec2(H(q + vec2(.008, 0.)) - h, H(q + vec2(0., .008)) - h) / .008;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(P, 1.); }`,
    fragmentShader: `uniform float lit; varying vec2 q; varying vec2 sl;
      void main(){ vec2 d = abs(q) - vec2(.311 - .038, .098 - .038); if (length(max(d, 0.)) > .038) discard;
        float wx = sin(q.x * 620.), wy = sin(q.y * 620.), weave = .86 + .14 * wx * wy + .08 * sin(q.x * 190.);
        float shade = clamp(1. - sl.x * 1.1 + sl.y * .9, .35, 1.75);
        vec3 gold = mix(vec3(.30, .21, .09), vec3(.86, .62, .24), lit);
        vec3 c = gold * weave * shade * (.78 + .22 * (1. - length(q / vec2(.33, .12))));
        gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.622, 0.196, 110, 40), m); mesh.name = 'cloth'; mesh.userData.U = U; return mesh;
}

// the half-round dial: dark brown until it lights amber; fine lines, no figures
export function dial() {
  const U = { lit: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float lit; varying vec2 q;
      void main(){ vec2 p = q / vec2(.19, .114); float r = length(p), a = atan(p.y, p.x);
        vec3 off = vec3(.13, .085, .05), on = mix(vec3(1., .80, .38), vec3(.93, .48, .10), smoothstep(.1, 1., r));
        vec3 c = mix(off, on, lit);
        float t = abs(fract(a * 36. / 3.14159) - .5), big = abs(fract(a * 7.2 / 3.14159) - .5);
        float line = (1. - smoothstep(.07, .14, t)) * step(.72, r) * step(r, .86) + (1. - smoothstep(.015, .035, big)) * step(.6, r) * step(r, .9)
          + (1. - smoothstep(.008, .02, abs(r - .9))) + (1. - smoothstep(.008, .02, abs(r - .56)));
        c = mix(c, mix(vec3(.45, .34, .18), vec3(.25, .09, .03), lit), clamp(line, 0., 1.) * .9);
        gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` });
  const s = new THREE.Shape(); s.moveTo(0.19, 0); s.absellipse(0, 0, 0.19, 0.114, 0, Math.PI, false); s.lineTo(0.19, 0);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s, 40), m); mesh.name = 'dial'; mesh.userData.U = U; return mesh;
}
export function needle() {
  const g = new THREE.Group(); g.name = 'needle';
  g.add(still(1, [[G.capsule(0.0045, 0.086, 0, 0.047, 0), 0xd4201a], [ball(0.012), 0xb68a3c]], 'needle-red', { glow: 0.45 }));
  return g;
}
// telescopic aerial: three thinner and thinner tubes
export function aerial() {
  const g = new THREE.Group(); g.name = 'aerial';
  const chrome = mat.metal(0xc8ccd4), parts = [0.0085, 0.0065, 0.0048].map((r, i) => {
    const s = solid(1, chrome, `aerial-${i}`, G.cyl(r, r, 0.2, 0, -0.1, 0), G.cyl(r * 1.35, r * 1.35, 0.012, 0, -0.004, 0), ...(i === 2 ? [ball(0.013)] : []));
    g.add(s); return s;
  });
  g.userData.parts = parts; return g;
}

export function sill() {
  const g = new THREE.Group(); g.name = 'sill';
  const paint = mat.wood(1, 0xa89a88, { along: 'x', gloss: 0.4, light: 0.1 });
  g.add(solid(1, paint, 'sill-board', rbox(1.34, 0.06, 0.52, 0.018).translate(0.82, -0.03, -0.02)));
  g.add(solid(1, mat.plaster(1, 0x6e5a52), 'sill-wall', rbox(1.22, 0.16, 0.06, 0.012).translate(0.83, -0.13, 0.12)));
  return g;
}

export function duskWindow() {
  const g = new THREE.Group(); g.name = 'window';
  const geo = new THREE.PlaneGeometry(1.06, 0.98, 1, 8).translate(0.89, 0.47, 0), P = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const k = P.getY(i) / 0.96; c.set(0x8b86b4).lerp(new THREE.Color(0x3b5590), Math.min(1, Math.max(0, (k - 0.35) * 2.2))).lerp(new THREE.Color(0x16254e), Math.max(0, (k - 0.7) * 2.5)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const pane = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); pane.name = 'sky-pane'; g.add(pane);
  const far = []; for (let i = 0; i < 22; i++) far.push([ball(0.05 + rand(i, 1) * 0.055, 0.4 + i * 0.047, 0.4 + rand(i, 2) * 0.08 + (i > 15 ? 0.06 : 0), 0.004, 1, 1.15, 0.08), 0x1c2344]);
  far.push([G.cyl(0.5, 0.5, 0.01, 0.89, 0.2, 0.002).scale(1, 1, 1), 0x1c2344]);
  far.push([pillow(1.05, 0.42, 0.012, 0.2).translate(0.89, 0.2, 0.004), 0x1c2344]);
  g.add(still(1, far.filter((_, i) => i !== 22), 'far-trees', { glow: 0.5 }));
  const frame = mat.wood(1, 0xbfb6a8, { along: 'y', gloss: 0.35, light: 0.12 });
  g.add(solid(1, frame, 'frame', ...[0.36, 1.42].map((x) => rbox(0.055, 1.02, 0.05, 0.014).translate(x, 0.47, 0.02)),
    rbox(1.11, 0.055, 0.05, 0.014).translate(0.89, 0.955, 0.022), rbox(0.026, 0.95, 0.03, 0.008).translate(0.8, 0.47, 0.014), rbox(1.03, 0.024, 0.03, 0.008).translate(0.89, 0.66, 0.016)));
  return g;
}

export function geranium() {
  const g = new THREE.Group(); g.name = 'geranium';
  g.add(still(1, [[lathe([[0, 0], [0.052, 0], [0.072, 0.105], [0.083, 0.108], [0.083, 0.135], [0.07, 0.136], [0.066, 0.12], [0, 0.12]]), 0xb4603c], [ball(0.064, 0, 0.118, 0, 1, 0.25, 1), 0x3a2418]], 'pot', { glow: 0.16, roughness: 0.9 }));
  const plant = new THREE.Group(); plant.position.y = 0.12; plant.name = 'plant'; g.add(plant);
  const bits = [], leaf = (x, y, z, s, t) => { const d = new THREE.CylinderGeometry(0.042 * s, 0.042 * s, 0.007, 20); const p = d.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.1 * Math.cos(a * 7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } return d.rotateX(1.0).rotateZ(t).translate(x, y, z); };
  [[-0.06, 0.04, 0.04, 1.1, 0.4], [0.05, 0.03, 0.05, 1, -0.4], [0, 0.06, 0.03, 1.15, 0.05], [-0.045, 0.1, -0.01, 0.9, 0.3], [0.055, 0.09, 0, 0.95, -0.35], [0.0, 0.035, 0.07, 0.85, 0.1]].forEach(([x, y, z, s, t], i) => bits.push([leaf(x, y, z, s, t), i % 2 ? 0x3f7a3c : 0x54904a], [tube([[0, 0, 0], [x * 0.5, y * 0.8, z * 0.5], [x, y, z]], 0.005), 0x4a7a38]));
  [[-0.05, 0.21, 0.0], [0.05, 0.18, 0.02], [0.005, 0.27, -0.02]].forEach(([x, y, z], h) => {
    bits.push([tube([[0, 0, 0], [x * 0.4, y * 0.6, z], [x, y, z]], 0.0055), 0x5a8a40]);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.033 * Math.sqrt(i / 16), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.7 + 0.008, pz = z + 0.02 - r * 0.5; bits.push([ball(0.0155, px, py, pz, 1, 1, 0.6), (i + h) % 3 ? 0xd8323a : 0xee5a54]); }
  });
  plant.add(still(1, bits, 'leaves-flowers', { glow: 0.22 }));
  return g;
}

export function cup() {
  const g = new THREE.Group(); g.name = 'cup';
  const china = mat.china(0xdfe6ea);
  g.add(solid(1, china, 'saucer', lathe([[0, 0], [0.05, 0], [0.072, 0.016], [0.068, 0.019], [0.045, 0.01], [0, 0.01]])));
  const c = new THREE.Group(); c.position.y = 0.01; c.name = 'teacup'; g.add(c);
  c.add(solid(1, china, 'cup-china', lathe([[0, 0], [0.025, 0], [0.043, 0.03], [0.048, 0.07], [0.043, 0.07], [0.038, 0.034], [0, 0.012]]), tube([[0.044, 0.058, 0], [0.072, 0.056, 0], [0.07, 0.03, 0], [0.038, 0.022, 0]], 0.0065)));
  c.add(still(1, [[G.torus(0.046, 0.0035, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.056, 0), 0x3b6aa8], [ball(0.039, 0, 0.055, 0, 1, 0.08, 1), 0x8a4a20]], 'cup-blue'));
  return g;
}
export const joinedGroup = joined;
