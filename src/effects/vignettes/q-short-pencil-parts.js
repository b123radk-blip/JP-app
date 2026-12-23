// Props of q-short-pencil: the two pencils (built so their length can change), the brass sharpener, the curls, the drawing
// table with its paper (which also draws the soft shadows and the faint mark where the long pencil lay).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

export const R = 0.036, POINT = 0.11, FERRULE = 0.052, RUBBER = 0.052;
const YELLOW = 0xffb307, WOOD = 0xe8b980, LEAD = 0x34343c;
const hex = (a) => Math.min(R * 0.866 / Math.cos((((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6), R * 0.965);
// a surface round the x axis: rows(angle) gives [x, radius] for each ring; faces stay flat from each other
function sleeve(u, rows, colors) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let f = 0; f < 6; f++) for (let b = 0; b < colors.length; b++) {
    const base = pos.length / 3; c.setHex(colors[b]);
    for (let i = 0; i <= 6; i++) { const a = (f + i / 6) * Math.PI / 3, w = rows(a);
      for (const j of [b, b + 1]) { const [x, r] = w[j]; pos.push(x * u, Math.sin(a) * r * u, Math.cos(a) * r * u); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < 6; i++) { const q = base + i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const paint = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
paint.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .42;'); };
paint.customProgramCacheKey = () => 'pencil-paint';
// origin at the rubber's end, the pencil lying toward -x; set(len) gives it that length, tip to rubber
export function pencil(u) {
  const group = new THREE.Group(); group.name = 'pencil';
  const end = FERRULE + RUBBER, mesh = (g, m, name) => { const x = new THREE.Mesh(g, m); x.name = name; group.add(x); return x; };
  // the sharpened point: lead, wood, and the paint's wavy edge where the cone cuts the six flats; tip at x = 0
  const k = R / POINT, point = mesh(sleeve(u, (a) => { const s = hex(a) / k; return [[0, 0.0012], [0.03, 0.03 * k], [s, hex(a)], [POINT + 0.002, hex(a)]]; }, [LEAD, WOOD, YELLOW]), paint, 'point');
  const body = mesh(sleeve(u, (a) => [[0, hex(a)], [1, hex(a)]], [YELLOW]), paint, 'body');
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xc9a04a, roughness: 0.28, metalness: 0.55, clearcoat: 0.6, emissive: 0x7a5c1a, emissiveIntensity: 0.75 });
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r * u, x * u)), 32).rotateZ(-Math.PI / 2);
  const Rf = R * 1.02;
  mesh(lathe([[-end - 0.004, R * 0.9], [-end, Rf], [-end + 0.006, Rf * 1.07], [-end + 0.012, Rf], [-end + 0.018, Rf * 1.07], [-end + 0.024, Rf], [-RUBBER - 0.01, Rf], [-RUBBER - 0.006, Rf * 1.07], [-RUBBER, Rf]]), brass, 'ferrule');
  mesh(lathe([[-RUBBER, Rf * 0.98], [-0.014, Rf * 0.98], [-0.004, Rf * 0.86], [0, Rf * 0.6], [0.001, 0.001]]), new THREE.MeshStandardMaterial({ color: 0xee8d94, roughness: 0.8, emissive: 0x7a3038, emissiveIntensity: 0.65 }), 'rubber');
  group.set = (len) => { point.position.x = -len * u; body.position.x = (-len + POINT) * u; body.scale.x = Math.max(0.001, len - POINT - end); };
  group.set(0.95); return group;
}
// a solid brass wedge sharpener, its mouth toward +x; origin at its middle, on the pencil's axis
export function sharpener(u) {
  const g = new THREE.Group(); g.name = 'sharpener';
  const brass = mat.metal(0xd0a23c), dark = new THREE.MeshStandardMaterial({ color: 0x22180a, roughness: 0.6 }), steel = new THREE.MeshPhysicalMaterial({ color: 0xc4ccd4, roughness: 0.2, metalness: 0.55, clearcoat: 1, emissive: 0x505860, emissiveIntensity: 0.6 });
  g.add(solid(u, brass, 'sharp-body', rbox(0.13, 0.112, 0.074, 0.016)), solid(u, brass, 'sharp-collar', new THREE.TorusGeometry(0.04, 0.008, 10, 32).rotateY(Math.PI / 2).translate(0.066, 0, 0)),
    solid(u, dark, 'sharp-mouth', new THREE.CircleGeometry(0.037, 32).rotateY(Math.PI / 2).translate(0.0665, 0, 0), rbox(0.094, 0.008, 0.005, 0.002).translate(0.006, -0.028, 0.037), ...[-0.038, -0.022].map((x) => rbox(0.006, 0.07, 0.004, 0.002).translate(x, 0.006, 0.0372))),
    solid(u, steel, 'sharp-blade', rbox(0.092, 0.046, 0.01, 0.003).rotateZ(-0.09).translate(0.012, 0.01, 0.039)),
    solid(u, brass, 'sharp-screw', new THREE.CylinderGeometry(0.012, 0.014, 0.008, 20).rotateX(Math.PI / 2).translate(0.012, 0.01, 0.046)),
    solid(u, dark, 'sharp-slot', rbox(0.018, 0.004, 0.003, 0.001).rotateZ(0.6).translate(0.012, 0.01, 0.0505)));
  return g;
}
// thin shavings: a fan of wood with a painted, scalloped rim
export function curls(u, n) {
  const pos = [], col = [], idx = [], c = new THREE.Color(), N = 30;
  const radii = [[0.16, 0xf0c490], [0.74, 0xffe2b4], [1, YELLOW]];
  for (let i = 0; i <= N; i++) { const s = i / N, a = s * 4.6, grow = 0.75 + 0.25 * s, scal = i % 5 === 0 ? 0.9 : 1;
    radii.forEach(([k, color], j) => { const r = 0.04 * k * grow * (j === 2 ? scal : 1); pos.push(Math.cos(a) * r * u, Math.sin(a) * r * u, (r * 0.55 + s * 0.012) * u); c.setHex(j === 2 ? YELLOW : color); col.push(c.r, c.g, c.b); });
    if (i) { const b = (i - 1) * 3; for (const j of [0, 1]) idx.push(b + j, b + j + 1, b + j + 3, b + j + 1, b + j + 4, b + j + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x8a5a20, emissiveIntensity: 0.5 }), n);
  m.name = 'curls'; m.frustumCulled = false; return m;
}
// the drawing table seen from above: wooden rim, cream paper, masking tape; plan box x0..x1, y0..y1
export function table(u, { x0, x1, y0, y1 }) {
  const g = new THREE.Group(); g.name = 'drawing-table'; const w = x1 - x0, h = y1 - y0;
  g.add(solid(u, mat.wood(u, 0x8a5730, { gloss: 0.45 }), 'table-board', rbox(w, h, 0.05, 0.012).translate(0, 0, -0.03)));
  const U = { uA: { value: new THREE.Vector4(0, 1, 9, 0) }, uB: { value: new THREE.Vector4(0, 1, 9, 0) }, uS: { value: new THREE.Vector3(9, 9, 0) }, uGhost: { value: 0 }, uU: { value: 1 / u }, uMid: { value: new THREE.Vector2((x0 + x1) / 2, (y0 + y1) / 2) } };
  const m = new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'uniform float uU; uniform vec2 uMid; varying vec2 p; void main(){ p = position.xy * uU + uMid; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec4 uA, uB; uniform vec3 uS; uniform float uGhost; varying vec2 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
      float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float seg(vec2 q, vec2 a, vec2 b){ vec2 d = b - a; return length(q - a - d * clamp(dot(q - a, d) / dot(d, d), 0., 1.)); }
      // the soft shadow of a pencil lying from x = v.x to v.y at height v.z
      float cast_(vec4 v){ vec2 q = p - vec2(.022, -.032); return 1. - smoothstep(.012, .048, seg(q, vec2(v.x + .06, v.z), vec2(v.y - .015, v.z))); }
      void main(){
        vec3 col = vec3(.91, .855, .735) * (.965 + .045 * vn(p * 90.) + .025 * vn(p * 260.));
        float sun = smoothstep(-.3, .1, p.x * .7 - p.y + .45) * (1. - smoothstep(.35, .75, p.x * .7 - p.y + .1));
        col *= mix(.93, 1.07, sun); col *= 1.02 - .1 * smoothstep(.5, 1.4, p.x);
        // a faint sketch in the corner
        float sk = min(abs(length((p - vec2(.36, .84)) / vec2(1., .62)) - .075), seg(p, vec2(.45, .8), vec2(.7, .815)));
        col = mix(col, vec3(.45, .43, .42), (1. - smoothstep(.001, .004, sk)) * .3);
        col *= 1. - .34 * max(cast_(uA), cast_(uB));
        col *= 1. - .3 * uS.z * (1. - smoothstep(.02, .08, length((p - uS.xy - vec2(.025, -.04)) * vec2(.8, 1.1))));
        // where the long one lay: its shadow line stays behind, faintly
        float g0 = seg(p, vec2(.42, uB.z - .002), vec2(uB.x - .02, uB.z - .002)), dash = step(.3, fract(p.x * 26.));
        float line = max((1. - smoothstep(.0015, .0045, abs(g0 - .03))) * dash, (1. - smoothstep(.0, .045, g0)) * .45);
        col = mix(col, vec3(.5, .42, .34), line * uGhost * .72 * step(p.x, uB.x - .02));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }` });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry((w - 0.09) * u, (h - 0.09) * u), m); paper.name = 'paper'; paper.position.z = 0.001 * u; g.add(paper);
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xd9c79a, roughness: 0.8, emissive: 0x4a4028, emissiveIntensity: 0.5 }), 'tape',
    ...[[-1, 1, 0.75], [1, 1, -0.75], [-1, -1, -0.75], [1, -1, 0.75]].map(([a, b, r]) => rbox(0.11, 0.036, 0.003, 0.001).rotateZ(r).translate(a * (w / 2 - 0.06), b * (h / 2 - 0.06), 0.004))));
  return { group: g, U };
}
