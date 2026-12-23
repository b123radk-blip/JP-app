// Props for 開 "to open": the stone hall, the two great metal door wings, the morning valley beyond, the light on the floor.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const X = 0.74, WW = 0.39, HH = 1.0;                 // middle of the doorway, one wing, its height (u)
export const floorY = (z) => 0.07 - z * 0.2;                // the flags lean toward the viewer

export function hall(u) {
  const g = new THREE.Group(); g.name = 'hall';
  const tones = [0x453c3c, 0x50443f, 0x3b3436, 0x574a44], stones = [];
  const put = (x, y, w, h, z0, z1, i) => stones.push([rbox(w - 0.008, h - 0.008, z1 - z0, 0.014).translate(x, y, (z0 + z1) / 2), tones[Math.floor(rand(i, 3) * 4)]]);
  let n = 0;
  for (const s of [-1, 1]) for (let r = 0; r < 7; r++) {       // the thick jambs: their sides frame the passage
    const h = (HH + 0.02) / 7, y = floorY(0) - 0.01 + h * (r + 0.5), inner = X + s * (WW + 0.012), w = r % 2 ? 0.17 : 0.2;
    put(inner + s * w / 2, y, w, h, -0.47, 0.055 + 0.012 * rand(r, s + 3), n++);
  }
  const top = floorY(0) + HH + 0.012;
  for (let i = 0; i < 5; i++) put(X - 0.48 + 0.24 * i, top + 0.065, 0.24, 0.13, -0.47, i === 2 ? 0.1 : 0.075, n++);
  g.add(still(u, stones, 'stones'));
  const flags = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) {
    const z = -0.42 + r * 0.19, x = 0.19 + i * 0.19 + (r % 2 ? 0.05 : -0.03);
    flags.push([rbox(0.184, 0.05, 0.19, 0.01).rotateX(0.197).translate(x, floorY(z) - 0.026, z), tones[Math.floor(rand(i * 7 + r, 5) * 4)]]);
  }
  g.add(still(u, flags, 'flags'));
  return g;
}

// one wing, hinged at its outer edge; s = -1 the left one, +1 the right one
export function wing(u, s) {
  const g = new THREE.Group(); g.name = s < 0 ? 'wing-left' : 'wing-right';
  const mid = -s * WW / 2;
  const bronze = new THREE.MeshStandardMaterial({ color: 0x4a5048, emissive: 0x4a5048, roughness: 0.85, metalness: 0.15 }), iron = mat.metal(0x2b2a2e), worn = mat.metal(0xa08450);
  bronze.emissiveIntensity = 0.14;
  g.add(solid(u, bronze, 'plate', rbox(WW - 0.004, HH, 0.045, 0.008).translate(mid, HH / 2, 0)));
  const bands = [], bosses = [];
  for (const y of [0.07, 0.34, 0.66, 0.93]) {
    bands.push(rbox(WW - 0.012, 0.062, 0.016, 0.006).translate(mid, y, 0.028));
    for (let i = 0; i < 4; i++) bosses.push(G.sphere(0.019, mid + (i - 1.5) * 0.09, y, 0.038, 1, 1, 0.65));
  }
  for (const y of [0.205, 0.5, 0.795]) for (const dx of [-0.085, 0.085]) { bosses.push(G.sphere(0.034, mid + dx, y, 0.024, 1, 1, 0.55)); bands.push(G.torus(0.047, 0.008, Math.PI * 2, mid + dx, y, 0.026)); }
  for (const x of [mid - WW / 2 + 0.018, mid + WW / 2 - 0.018]) bands.push(rbox(0.026, HH - 0.01, 0.014, 0.005).translate(x, HH / 2, 0.028));
  g.add(solid(u, iron, 'bands', ...bands), solid(u, worn, 'bosses', ...bosses));
  g.add(still(u, [[ball(0.03, mid - 0.06, HH + 0.001, 0.012, 4.2, 0.28, 1.1), 0x8a8478], [ball(0.022, mid + 0.09, HH + 0.001, 0.012, 3, 0.3, 1.1), 0x8a8478], [ball(0.02, mid + 0.02, 0.108, 0.03, 5, 0.22, 0.8), 0x6e685e]], 'dust'));
  return g;
}

// the morning valley beyond: painted on a pane at the far end of the passage, its layers sliding with the eye
export function valley(u) {
  const U = { ph: { value: 0 }, U: { value: u } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.02 * u, 1.14 * u).translate(0, 0.53 * u, 0), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `varying vec2 q; varying float sx; void main(){ q = uv; vec3 cam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz, d = position - cam; sx = d.x / max(.001, abs(d.z)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float ph; varying vec2 q; varying float sx; const float T = 6.2831853;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float ridge(float x, float s){ return n(vec2(x * 4. + s, s)) * .65 + n(vec2(x * 11. + s, 2.)) * .25 + n(vec2(x * 31., s)) * .1; }
      void main(){
        float sh = clamp(sx, -.8, .8); vec2 p = q; float x = p.x + sh * .28;
        vec2 sun = vec2(.45 - sh * .05, .66);
        vec3 c = mix(vec3(.96, .66, .34), vec3(.16, .44, .78), smoothstep(.52, .86, p.y));
        float ds = length((p - sun) * vec2(1., 1.12));
        c = mix(c, vec3(1., .80, .42), smoothstep(.24, .0, ds) * .7); c = mix(c, vec3(1., .91, .64), smoothstep(.052, .045, ds));
        float cl = smoothstep(.55, .75, n(vec2(x * 7. + sin(T * ph) * .15, p.y * 22.)) * .7 + n(vec2(x * 19., p.y * 40.)) * .3) * smoothstep(.62, .76, p.y);
        c = mix(c, vec3(1., .87, .72), cl * .55);
        for (int i = 0; i < 3; i++) { float fi = float(i), top = .46 + .2 * ridge(p.x + sh * (.24 - fi * .05), fi * 7. + 1.3) - fi * .08;
          if (p.y < top) { c = mix(i == 0 ? vec3(.40, .40, .68) : i == 1 ? vec3(.20, .36, .52) : vec3(.12, .34, .25), vec3(.95, .68, .42), smoothstep(top - .17, top - .015, p.y) * .0 + smoothstep(.12, 0., p.y - top + .15) * .45); c += vec3(.16, .1, .02) * smoothstep(.014, 0., top - p.y); } }
        if (p.y < .34) {
          float d = .34 - p.y, fx = (p.x - .5 + sh * .1) / (d + .09);
          c = mix(vec3(.34, .55, .18), vec3(.66, .62, .14), step(.5, n(vec2(fx * 2.3, 1. / (d + .06) * 1.3))));
          c = mix(c, vec3(.30, .50, .22), step(.72, n(vec2(fx * 9., p.y * 60.))) * .8);
          float rx = .5 - sh * .1 + .13 * sin(d * 21. + .6) * (.3 + d * 2.), w = .006 + d * .13;
          c = mix(c, vec3(.66, .86, .96), smoothstep(w, w - .008, abs(p.x - rx)));
          c += vec3(.3, .24, .1) * step(.9, n(vec2(p.x * 90., p.y * 200. - sin(T * ph * 3.)))) * smoothstep(w, w * .4, abs(p.x - rx));
          c = mix(c, vec3(.92, .68, .4), smoothstep(.07, 0., d) * .65);
        }
        c = mix(c, vec3(.96, .76, .52), exp(-pow((p.y - .345 - .012 * sin(p.x * 14. + T * ph)) / .022, 2.)) * .6);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.name = 'valley'; return { mesh: m, set(ph) { U.ph.value = ph; } };
}

// the light that falls through onto the floor: as wide as the gap, spreading toward the viewer
export function spill(u) {
  const U = { g: { value: 0 }, k: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1.2 * u, 0.42 * u).rotateX(-Math.PI / 2).translate(0, 0, 0.21 * u);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, 
    vertexShader: 'varying vec2 q; void main(){ q = vec2(uv.x - .5, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float g, k; varying vec2 q; void main(){ float half_ = (g * .325 + .004) * (1. + q.y * .55), a = smoothstep(half_ + .015 + q.y * .06, half_ - .02, abs(q.x * 1.0)) * (1. - q.y * .75) * k;
      gl_FragColor = vec4(1., .72, .28, a * .62);
      #include <colorspace_fragment>
    }` }));
  m.name = 'spill'; m.renderOrder = 2; m.userData.flies = true;
  return { mesh: m, set(gap, k) { U.g.value = gap; U.k.value = k; m.visible = k > 0.003; } };
}
export const grit = () => [[G.sphere(0.005), 0xb8b0a0]];
