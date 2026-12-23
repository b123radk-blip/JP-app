// Props of q-vase-tulips: the glazed vase, the tulips, the sideboard, the wall with window light.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;

// blue-green glazed pottery: darker where thick, fine crackle, the window mirrored in it
export function vase(u) {
  const P = [[0.001, 0], [0.088, 0], [0.1, 0.012], [0.096, 0.028], [0.128, 0.055], [0.175, 0.115], [0.192, 0.185], [0.18, 0.26], [0.14, 0.325], [0.085, 0.385], [0.057, 0.43], [0.055, 0.475], [0.068, 0.518], [0.092, 0.542], [0.097, 0.553], [0.088, 0.561], [0.074, 0.552], [0.052, 0.505], [0.043, 0.44], [0.045, 0.39]];
  const curve = new THREE.SplineCurve(P.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.LatheGeometry(curve.getPoints(90), 72).scale(u, u, u);
  const m = new THREE.MeshPhysicalMaterial({ color: 0x136a70, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, emissive: 0x0a3438, emissiveIntensity: 0.35, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; ${NOISE}
      float crack(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 8., b = 8.; for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++) for (int z=-1;z<=1;z++) { vec3 g = vec3(x,y,z), o = g + vec3(h3(i+g), h3(i+g+7.), h3(i+g+13.)) - f; float d = dot(o,o); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float an = atan(vAt.x, vAt.z), drip = .12 + .07 * n3(vec3(an * 3., 0., 1.)) + .05 * n3(vec3(an * 9., 2., 0.));
          float thick = 1. - smoothstep(drip - .012, drip + .012, vAt.y); float mott = n3(vAt * 14.) * .65 + n3(vAt * 40.) * .35;
          diffuseColor.rgb *= mix(1.3, .55, mott); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.002, .022, .035), thick * .82);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.004, .045, .07), (1. - smoothstep(.0, .14, abs(vAt.y - .39))) * .5);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22, .19, .09), smoothstep(.538, .556, vAt.y) * .8);
          float c = crack(vAt * 34.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.0, .012, .016), (1. - smoothstep(.0, .07, c)) * .55);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.14, .09, .045), 1. - smoothstep(.02, .026, vAt.y)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 r = reflect(-normalize(vViewPosition), normalize(normal));
          float w = smoothstep(-.9, -.82, r.x) * (1. - smoothstep(-.46, -.38, r.x)) * smoothstep(-.12, -.04, r.y) * (1. - smoothstep(.48, .56, r.y));
          w *= smoothstep(.015, .045, abs(r.x + .64)) * smoothstep(.012, .04, abs(r.y - .22));
          totalEmissiveRadiance += vec3(.75, .86, .95) * w * .75 * step(.03, vAt.y);
          float rim = pow(1. - abs(normalize(normal).z), 3.) * smoothstep(0., .5, normalize(normal).x); totalEmissiveRadiance += vec3(.12, .16, .14) * rim; }`);
  };
  m.customProgramCacheKey = () => 'vase-glaze';
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'vase'; return mesh;
}

// ---- tulips ----
const paint = (g, fn) => { const p = g.attributes.position, c = [], col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), i); c.push(col.r, col.g, col.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
function grid(nu, nv, at) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...at(i / nu * 2 - 1, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// one petal of a cup-shaped bloom, its middle turned to the angle phi; base at the origin
function petal(u, phi, R, H, shade) {
  const g = grid(8, 14, (s, v) => { const w = 0.98 * Math.sqrt(Math.max(0, 1 - v ** 3.2)) * (0.55 + 0.45 * Math.min(1, v * 3)), a = phi + s * w;
    const r = R * Math.sin(0.3 + v * 2.12) * (1 - 0.06 * s * s) + 0.004 * v; return [r * Math.sin(a) * u, H * v * (1 - 0.08 * s * s * v) * u, r * Math.cos(a) * u]; });
  return paint(g, (c, x, y, z, i) => { const v = y / (H * u), s = Math.abs((i % 9) / 4 - 1); c.setHex(0xb80d18).lerp(new THREE.Color(0xf0302a), Math.max(0, v * 0.8 + s * 0.35 - 0.25)).multiplyScalar(shade * (0.55 + 0.45 * Math.min(1, v * 2.4)) * (1 - 0.14 * (s < 0.1 ? 1 : 0))); });
}
const petalMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, emissive: 0x6a0306, emissiveIntensity: 0.7 });
const green = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide, emissive: 0x2a5214, emissiveIntensity: 0.7 });
// a tulip: origin at the cut end of the stem, `len` to the base of the bloom; leaf goes to `side` (-1 left, 1 right)
export function tulip(u, { len = 0.66, side = -1, bend = 0.02, reach = 1 } = {}) {
  const red = petalMat.clone(), leafy = green.clone();   // its own, so that each fades alone
  const group = new THREE.Group(); group.name = 'tulip';
  const path = new THREE.CatmullRomCurve3([[0, 0, 0], [bend, len * 0.4, 0], [bend * 0.7, len * 0.75, 0], [0, len, 0]].map((p) => new THREE.Vector3(...p)));
  const stem = paint(new THREE.TubeGeometry(path, 40, 0.0095, 10).scale(u, u, u), (c, x, y) => c.setHex(0x3f7a28).lerp(new THREE.Color(0x74a83a), y / (len * u)));
  // the leaf: rises from the stem inside the neck and bends over the lip
  const lc = new THREE.CatmullRomCurve3([[bend, 0.42, 0], [side * 0.012, 0.54, 0.01], [side * 0.085 * reach, 0.605, 0.02], [side * 0.16 * reach, 0.575, 0.025], [side * 0.2 * reach, 0.5, 0.025]].map((p) => new THREE.Vector3(...p)));
  const q = new THREE.Vector3(), tg = new THREE.Vector3();
  const leaf = paint(grid(6, 24, (s, v) => { lc.getPoint(v, q); lc.getTangent(v, tg); const w = 0.036 * Math.sin(Math.PI * Math.min(0.99, 0.08 + v * 0.92)) ** 0.7, l = Math.hypot(tg.x, tg.y) || 1;
    const nx = -tg.y / l, ny = tg.x / l, fold = Math.abs(s) * w * 0.35; return [(q.x + nx * (fold + s * w * 0.45)) * u, (q.y + ny * (fold + s * w * 0.45)) * u, (q.z + s * w * 0.9) * u]; }),
  (c, x, y, z, i) => c.setHex(0x3c7a2c).lerp(new THREE.Color(0x86b646), Math.abs((i % 7) / 3 - 1) < 0.1 ? 0.8 : (i % 7) / 14));
  const green1 = new THREE.Mesh(merge([stem, leaf]), leafy); green1.name = 'stem-leaf'; group.add(green1);
  const head = new THREE.Group(); head.name = 'bloom'; head.position.y = (len - 0.008) * u; group.add(head);
  const R = 0.065, H = 0.14, TAU = Math.PI * 2;
  const rest = [1, 2].map((i) => petal(u, i * TAU / 3, R, H, 1)).concat([0, 1, 2].map((i) => petal(u, i * TAU / 3 + Math.PI / 3, R * 0.86, H * 1.02, 0.82)));
  rest.push(paint(new THREE.SphereGeometry(0.018 * u, 14, 10).scale(1, 1.2, 1).translate(0, 0.012 * u, 0), (c) => c.setHex(0x6c8a30)));
  for (const g of rest) if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const cup = new THREE.Mesh(merge(rest), red); cup.name = 'petals'; head.add(cup);
  const open = new THREE.Mesh(petal(u, 0, R * 1.04, H, 1.06), red); open.name = 'petal-front'; head.add(open);
  return { group, open };
}

// a low wooden sideboard: top surface at y = h (leaning a little toward the viewer), two doors and a drawer
export function sideboard(u, { w = 1.16, h = 0.18, d = 0.32 } = {}) {
  const g = new THREE.Group(); g.name = 'sideboard';
  const top = solid(u, mat.wood(u, 0x7c4a2a, { gloss: 0.55 }), 'board-top', rbox(w, 0.028, d, 0.008).translate(0, -0.014, 0)); top.rotation.x = 0.17; top.position.y = h * u; g.add(top);
  g.add(solid(u, mat.wood(u, 0x5e361f), 'board-body', rbox(w - 0.06, h - 0.06, d - 0.08, 0.008).translate(0, (h - 0.06) / 2 + 0.025, -0.01)));
  const z = d / 2 - 0.045;
  g.add(solid(u, mat.wood(u, 0x704226), 'board-doors', ...[-1, 0, 1].map((i) => rbox((w - 0.12) / 3, h - 0.085, 0.012, 0.004).translate(i * (w - 0.09) / 3, (h - 0.06) / 2 + 0.025, z))));
  g.add(solid(u, mat.metal(0xc0933c), 'board-knobs', ...[-1, 0, 1].map((i) => G.sphere(0.012, i * (w - 0.09) / 3 + 0.1, (h - 0.06) / 2 + 0.03, z + 0.012))));
  g.add(solid(u, mat.wood(u, 0x4a2a18), 'board-feet', ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => G.cyl(0.018, 0.012, 0.035, a * (w / 2 - 0.07), 0.013, b * (d / 2 - 0.07)))));
  return g;
}

// the plain wall with a window at its left end and the light it throws: one plane, all drawn in the shader (plan units)
export function wall(u, L) {
  const x0 = 0.14, x1 = 1.62, y0 = 0, y1 = 1.34, U = { uShift: { value: 0 }, uSh: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 p; void main(){ p = vec2(mix(${x0.toFixed(2)}, ${x1.toFixed(2)}, uv.x), mix(${y0.toFixed(2)}, ${y1.toFixed(2)}, uv.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uShift, uSh; varying vec2 p; ${NOISE}
      float box(vec2 q, vec2 a, vec2 b, float s){ vec2 i = smoothstep(a - s, a + s, q) * (1. - smoothstep(b - s, b + s, q)); return i.x * i.y; }
      void main(){
        vec3 col = vec3(.56, .50, .42) * (.95 + .07 * n3(vec3(p * 14., 0.)) + .05 * n3(vec3(p * 90., 1.)));
        col *= mix(1.1, .8, smoothstep(.3, 1.45, p.x));
        // window light falling down to the right, crossed by the shadows of its bars
        vec2 q = vec2(p.x - (1.1 - p.y) * .42 - uShift, p.y);
        float l = box(q, vec2(.27, .24), vec2(.78, 1.02), .018);
        float bars = smoothstep(.012, .034, abs(q.x - .52)) * smoothstep(.01, .032, abs(q.y - .50)) * smoothstep(.01, .032, abs(q.y - .77));
        col = mix(col, vec3(.93, .84, .66), l * bars * .78);
        // the soft shadows of the vase and its flowers on the wall
        vec2 v = p - vec2(.93, .42); float sh = 1. - smoothstep(.65, 1.25, length(v / vec2(.19, .2)));
        sh = max(sh, 1. - smoothstep(.6, 1.3, length((p - vec2(.9, .66)) / vec2(.06, .14))));
        sh = max(sh, uSh * (1. - smoothstep(.5, 1.3, length((p - vec2(.93, .92)) / vec2(.2, .1)))));
        col *= 1. - sh * .3;
        // the window itself
        if (p.x < .315 && p.y > .31) { vec2 w = p - vec2(.14, .31);
          vec3 sky = mix(vec3(.82, .9, .93), vec3(.55, .74, .92), smoothstep(.1, .8, w.y));
          sky = mix(sky, vec3(.42, .55, .36), (1. - smoothstep(.1, .2, w.y + .06 * n3(vec3(p * 22., 3.)))) * .7);
          float fr = max(1. - smoothstep(.150, .153, w.x) * 0. - step(w.x, .145), 0.);
          fr = max(fr, 1. - step(.035, w.y)); fr = max(fr, 1. - step(.011, abs(w.x - .07))); fr = max(fr, 1. - step(.011, abs(w.y - .40))); fr = max(fr, step(.79, w.y));
          col = mix(sky, vec3(.9, .88, .82) * (1. - .18 * step(.165, w.x)), fr); }
        if (p.x < .34 && p.y > .28 && p.y < .312) col = vec3(.92, .9, .84);
        float a = smoothstep(${x0.toFixed(2)}, ${(x0 + 0.015).toFixed(3)}, p.x) * (1. - smoothstep(1.36, 1.62, p.x)) * (1. - smoothstep(1.12, 1.34, p.y));
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * u, (y1 - y0) * u), m); mesh.name = 'wall'; mesh.renderOrder = -1;
  mesh.position.copy(L((x0 + x1) / 2, (y0 + y1) / 2, -0.24));
  return { mesh, U };
}
