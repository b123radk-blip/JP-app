// Props of the マッチ scene: the matchbox, the long wooden match, the brass holder and candle, the flame and the dim-light helper.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const BOX = { w: 0.23, h: 0.13, d: 0.06 };
export const MATCH = 0.36;

// lid with its striking strip on the top side, and the drawer slid half out to the right with red-tipped matches in it
export function matchbox(u) {
  const g = new THREE.Group(); g.name = 'matchbox'; const { w, h, d } = BOX;
  g.add(solid(u, mat.lacquer(0x1f5c58), 'box-lid', rbox(w, h - 0.012, d, 0.008).translate(0, -0.006, 0)));
  const cream = mat.china(0xe8d6a8);
  g.add(solid(u, cream, 'box-pattern', G.torus(0.034, 0.005, Math.PI * 2, -0.01, -0.006, d / 2 + 0.001),
    rbox(0.026, 0.026, 0.004, 0.001).rotateZ(Math.PI / 4).translate(-0.01, -0.006, d / 2 + 0.001),
    rbox(w - 0.02, 0.006, 0.003, 0.001).translate(0, 0.038, d / 2 + 0.001), rbox(w - 0.02, 0.006, 0.003, 0.001).translate(0, -0.05, d / 2 + 0.001)));
  const strip = new THREE.MeshStandardMaterial({ color: 0x6b3d22, roughness: 1, emissive: 0x6b3d22, emissiveIntensity: 0.15 });
  g.add(solid(u, strip, 'box-strip', rbox(w - 0.008, 0.016, d - 0.006, 0.003).translate(0, h / 2 - 0.006, 0)));
  const card = mat.china(0xcdb385), out = 0.085, x = w / 2 + out / 2 - 0.004;
  g.add(solid(u, card, 'box-drawer', rbox(out, h - 0.026, 0.006, 0.002).translate(x, -0.006, -d / 2 + 0.008),
    rbox(out, 0.007, d - 0.012, 0.002).translate(x, h / 2 - 0.022, 0), rbox(out, 0.007, d - 0.012, 0.002).translate(x, -h / 2 + 0.01, 0),
    rbox(0.008, h - 0.022, d - 0.008, 0.002).translate(w / 2 + out - 0.006, -0.006, 0)));
  const sticks = [], heads = [];
  for (let i = 0; i < 4; i++) { const y = -0.04 + i * 0.023; sticks.push(rbox(0.08, 0.009, 0.009, 0.002).translate(w / 2 + 0.024, y, 0.004)); heads.push(G.sphere(0.009, w / 2 + 0.066, y, 0.004, 1.35, 1, 1)); }
  g.add(solid(u, mat.wood(u, 0xe2bd84), 'box-matches', ...sticks), solid(u, mat.lacquer(0xb3261c), 'box-heads', ...heads));
  return g;
}

// the hero match along +y: held end at 0, head at MATCH. set(burnt 0..1, lit 0..1)
export function matchstick(u) {
  const g = new THREE.Group(); g.name = 'match';
  const wood = mat.wood(u, 0xe6c089, { along: 'y' }), charM = new THREE.MeshStandardMaterial({ color: 0x2b1c14, roughness: 0.75, emissive: 0xff5a10, emissiveIntensity: 0 });
  const headM = mat.lacquer(0xc22a1c), stem = solid(u, wood, 'match-wood', rbox(0.024, 1, 0.024, 0.005).translate(0, 0.5, 0));
  g.add(stem);
  const N = 8, seg = new THREE.InstancedMesh(rbox(0.022 * u, u, 0.022 * u, 0.005 * u).translate(0, 0.5 * u, 0), charM, N); seg.name = 'match-char'; seg.frustumCulled = false; g.add(seg);
  const head = solid(u, headM, 'match-head', G.sphere(0.025, 0, 0, 0, 1, 1.4, 1)); g.add(head);
  const red = new THREE.Color(0xc22a1c), black = new THREE.Color(0x1d1512), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  g.userData.set = (burnt, ember, lit) => {
    const len = 0.125 * burnt, from = MATCH - 0.012 - len; stem.scale.y = from; p.set(0, from * u, 0);
    let a = 0;
    for (let i = 0; i < N; i++) {
      const f = (i + 1) / N, l = len / N; a += 0.14 * burnt * f; q.setFromAxisAngle(Z, a);
      s.set(1 - 0.3 * f * burnt, Math.max(l * 1.12, 0.0001), 1 - 0.3 * f * burnt); seg.setMatrixAt(i, M.compose(p, q, s));
      p.x -= Math.sin(a) * l * u; p.y += Math.cos(a) * l * u;
    }
    seg.instanceMatrix.needsUpdate = true; seg.visible = burnt > 0.01; charM.emissiveIntensity = 0.05 * ember;
    head.position.copy(p); head.position.y += 0.008 * u; head.rotation.z = a; head.scale.setScalar(1 - 0.22 * burnt);
    headM.color.copy(red).lerp(black, Math.min(1, burnt * 4)); headM.color.multiplyScalar(0.25 + 0.75 * lit); headM.emissive.copy(headM.color);
  };
  g.userData.top = (burnt) => { const len = 0.125 * burnt, a = 0.14 * burnt * 4.5; return [-Math.sin(a * 0.6) * len, MATCH - 0.012 - len + Math.cos(a * 0.6) * len + 0.008]; };
  return g;
}

// brass dish with a socket and finger ring, a cream candle with a soft worn rim and two drips, and its wick
export const CANDLE = { base: 0.045, h: 0.27, wick: 0.355 };
export function candle(u) {
  const g = new THREE.Group(); g.name = 'candle';
  const brass = mat.metal(0xb88a34), r = 0.048, top = CANDLE.base + CANDLE.h;
  g.add(solid(u, brass, 'holder', G.lathe([[0, 0], [0.098, 0], [0.11, 0.008], [0.117, 0.026], [0.108, 0.029], [0.097, 0.016], [0.066, 0.012], [0.052, 0.02], [0.056, 0.05], [0.062, 0.058], [0.054, 0.062], [0.047, 0.055], [0, 0.05]]),
    G.torus(0.032, 0.008, Math.PI * 2, 0.138, 0.032, 0)));
  const wax = mat.china(0xf0e2c0);
  g.add(solid(u, wax, 'wax', G.lathe([[0, CANDLE.base], [r, CANDLE.base], [r * 0.985, top - 0.012], [r * 0.95, top + 0.002], [r * 0.8, top + 0.004], [r * 0.6, top - 0.006], [0, top - 0.01]]),
    G.capsule(0.008, 0.045, r * 0.93, top - 0.028, r * 0.33, 0), G.capsule(0.007, 0.018, -r * 0.55, top - 0.012, r * 0.83, 0)));
  g.add(still(u, [[G.tube([[0, top - 0.012, 0], [0.001, top + 0.014, 0], [0.008, top + 0.028, 0]], 0.0045), 0x2a1c14]], 'wick'));
  g.userData.wax = wax; return g;
}

// a soft flame standing on its origin, always facing front: white-gold heart, orange edge, blue foot
export function flame(u, w = 0.09, h = 0.17) {
  const U = { k: { value: 0 }, ph: { value: 0 }, seed: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u, 1, 16).translate(0, h * u * 0.36, 0), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'uniform float ph, seed; varying vec2 q; void main(){ q = uv; vec3 p = position; float t = ph * 6.2831853, s = max(0., uv.y - .15); p.x += s * s * ' + (w * u).toFixed(5) + ' * (.16 * sin(t * 23. + uv.y * 5. + seed) + .08 * sin(t * 41. + seed * 3.)); p.y *= 1. + .045 * sin(t * 31. + seed * 2.) * step(0., p.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `uniform float k; varying vec2 q; void main(){ float x = (q.x - .5) * 2., y = q.y;
      float wid = .66 * sqrt(max(0., 1. - pow((y - .3) / .24, 2.))) * step(y, .3) + .66 * pow(max(0., 1. - (y - .3) / .66), 1.15) * step(.3, y);
      float d = abs(x) / max(wid, .001); float body = smoothstep(1.15, .55, d) * step(.061, y) * step(.001, wid);
      float core = smoothstep(.85, .1, length(vec2(x / .42, (y - .32) / .27))), blue = smoothstep(.34, .1, y);
      vec3 c = mix(vec3(1., .42, .06), vec3(1., .8, .28), smoothstep(1., .35, d)); c = mix(c, vec3(1., .97, .82), core); c = mix(c, vec3(.18, .36, 1.), blue * (1. - core * .6));
      float halo = exp(-dot(vec2(x, (y - .34) * 2.2), vec2(x, (y - .34) * 2.2)) * 3.2) * .22;
      float a = max(body * (.95 - .25 * blue), halo); c = mix(vec3(1., .55, .15), c, step(halo, body * .95));
      gl_FragColor = vec4(c, a * min(1., k * 1.5));
      #include <colorspace_fragment>
    }` }));
  m.name = 'flame'; m.renderOrder = 6; m.userData.flies = true;
  m.set = (k, phase, seed = 0, flare = 0) => { U.k.value = k; U.ph.value = phase; U.seed.value = seed; m.visible = k > 0.01; m.scale.set((0.35 + 0.65 * k) * (1 + 0.55 * flare), k * (1 + 0.3 * flare), 1); return m; };
  return m;
}

// everything under these things goes dark without the flames. set(k) 0 = only a trace of night light, 1 = as made. The flames light
// them themselves (a vignette has no lamps of its own): lamp(i, worldPosition, strength, worldReach)
export function dimmer(objs, floor = 0.22) {
  const list = [], seen = new Set(), U = { fP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, fK: { value: new THREE.Vector2() }, fR: { value: 1 } };
  for (const o of objs) o.traverse((c) => { const m = c.material; if (m && !m.isShaderMaterial && !seen.has(m)) { seen.add(m); list.push([m, m.color.clone(), m.emissiveIntensity]); } });
  for (const [m] of list) {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m), old = key();
    m.onBeforeCompile = (s, r) => {
      was.call(m, s, r); Object.assign(s.uniforms, U);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 fP[2]; uniform vec2 fK; uniform float fR;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        for (int i = 0; i < 2; i++) { vec3 to = (viewMatrix * vec4(fP[i], 1.)).xyz + vec3(0., 0., .12 * fR) + vViewPosition; float d = length(to) / fR;
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .56, .2) * (i == 0 ? fK.x : fK.y) * (.25 + .75 * max(0., dot(normal, normalize(to)))) / (1. + 5. * d * d); }`);
    };
    m.customProgramCacheKey = () => `flame-lit-${old}`;
  }
  const night = new THREE.Color(0.75, 0.85, 1.15), c = new THREE.Color();
  const set = (k) => { const f = floor + (1 - floor) * k; c.setRGB(1, 0.93, 0.82).lerp(night, 1 - k); for (const [m, col, e] of list) { m.color.copy(col).multiply(c).multiplyScalar(f); if (m.emissive) m.emissiveIntensity = e * (0.45 + 0.55 * k); } };
  set.lamp = (i, p, k, reach) => { U.fP.value[i].copy(p); if (i) U.fK.value.y = k; else U.fK.value.x = k; U.fR.value = reach; };
  return set;
}
