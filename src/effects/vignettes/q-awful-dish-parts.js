// Props of q-awful-dish: the tiled floor and kitchen cupboards, the two plates, the awful stew, the napkin, the fly,
// the dog's long tongue and its ears that go flat.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export function kitchen(u) {
  const g = new THREE.Group(); g.name = 'kitchen';
  const tiles = [[pillow(1.32, 0.04, 0.8, 0.08).translate(0.79, -0.028, -0.04), 0x8a8478]];
  for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) tiles.push([rbox(0.115, 0.016, 0.109, 0.006, 1).translate(0.19 + i * 0.12, -0.008, -0.38 + j * 0.114), (i + j) % 2 ? 0xd9d2bf : 0x55707e]);
  g.add(still(u, tiles, 'floor', { glow: 0.22, roughness: 0.45 }));
  const back = [[pillow(1.22, 0.72, 0.03, 0.05).translate(0.86, 0.36, -0.48), 0xc9a26e], [pillow(1.22, 0.045, 0.05, 0.3).translate(0.86, 0.022, -0.45), 0xd9d2c0]];
  for (let i = 0; i < 3; i++) {                                    // cupboard doors with brass knobs
    const x = 0.45 + i * 0.39;
    back.push([pillow(0.37, 0.35, 0.04, 0.1).translate(x, 0.225, -0.455), 0x7d9c8a], [pillow(0.29, 0.26, 0.018, 0.12).translate(x, 0.225, -0.432), 0x6e8c7b], [ball(0.018, x + (i === 1 ? -0.11 : 0.11), 0.3, -0.415), 0xd8b25a]);
  }
  back.push([pillow(1.22, 0.035, 0.09, 0.3).translate(0.86, 0.42, -0.44), 0x9a7250]);
  g.add(still(u, back, 'cupboards', { glow: 0.2 }));
  return g;
}

export function plates(u, at) {
  const list = [];
  for (const [x, z] of at) {
    list.push([lathe([[0, 0.004], [0.11, 0.006], [0.125, 0.012], [0.175, 0.03], [0.178, 0.036], [0.168, 0.038], [0.122, 0.021], [0.105, 0.016], [0, 0.015]]).translate(x, 0, z), 0xf4f6fa]);
    list.push([ring(0.152, 0.0045, x, 0.031, z), 0x2f62b8], [ring(0.11, 0.0022, x, 0.0165, z), 0x2f62b8]);
  }
  return still(u, list, 'plates', { glow: 0.3, roughness: 0.12 });
}

// the stew: grey-green lumps, a fish tail and a leaf as limp as an old sock. Origin on the plate.
export function stew(u) {
  const g = new THREE.Group(); g.name = 'stew';
  const mound = new THREE.SphereGeometry(0.112, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2), p = mound.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.13 * Math.sin(x * 70 + 1) * Math.sin(z * 62) + 0.09 * Math.sin(y * 85 + x * 40);
    p.setXYZ(i, x * n, y * n * 0.7, z * n);
  }
  mound.computeVertexNormals();
  const list = [[mound.translate(0, 0.014, 0), 0x7d8456]];
  [[-0.07, 0.05, 0.05, 0.032, 0x646d48], [0.04, 0.085, 0.03, 0.028, 0x8f8f68], [0.075, 0.045, 0.055, 0.03, 0x6d6450], [-0.01, 0.05, 0.095, 0.022, 0x98975c], [-0.04, 0.085, -0.02, 0.028, 0x757c5a], [0.1, 0.025, -0.02, 0.028, 0x8a8a62], [-0.105, 0.02, 0, 0.026, 0x7d8456]]
    .forEach(([x, y, z, r, c]) => list.push([ball(r, x, y, z, 1.15, 0.85, 1.1), c]));
  g.add(still(u, list, 'mound', { glow: 0.24, roughness: 0.22 }));
  const fin = new THREE.Shape(); fin.moveTo(-0.014, 0); fin.quadraticCurveTo(-0.02, 0.04, -0.06, 0.085); fin.quadraticCurveTo(-0.02, 0.07, 0, 0.055); fin.quadraticCurveTo(0.02, 0.07, 0.06, 0.085); fin.quadraticCurveTo(0.02, 0.04, 0.014, 0); fin.closePath();
  const extra = new THREE.Group(); extra.name = 'extras'; g.add(extra);
  extra.add(still(u, [
    [G.slab(fin, 0.012, 0.004).rotateZ(-0.35).translate(0.055, 0.065, 0), 0x8fa6b8],
    [tube([[-0.035, 0.07, 0.02], [-0.07, 0.14, 0.03], [-0.1, 0.14, 0.035], [-0.125, 0.085, 0.04]], 0.019), 0x56663a],
    [ball(0.026, -0.128, 0.072, 0.042, 1, 1.2, 0.8), 0x56663a], [ring(0.02, 0.006, -0.043, 0.085, 0.022), 0x8a9660],
  ], 'tail-and-leaf', { glow: 0.3, roughness: 0.35 }));
  return { group: g, extra };
}

// a checked napkin that is pushed flat over the floor and climbs the heap. set(x, z) = its middle, in u.
export function napkin(u, heap) {
  const U = { uC: { value: new THREE.Vector2() }, uH: { value: new THREE.Vector2(...heap) }, uU: { value: u } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.14 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform vec2 uC, uH; uniform float uU; varying vec2 vQ;
      float hat(vec2 p){ float r = length(p - uH); float h = max(.132 * (1. - smoothstep(.07, .19, r)), .044 * (1. - smoothstep(.17, .215, r))); return h + .007 + .0045 * sin(p.x * 55. + p.y * 21.) * sin(p.y * 47.); }`)
      .replace('#include <beginnormal_vertex>', `vec2 at = position.xz / uU + uC; float e = .006;
      vec3 objectNormal = normalize(vec3(hat(at - vec2(e, 0.)) - hat(at + vec2(e, 0.)), 2. * e, hat(at - vec2(0., e)) - hat(at + vec2(0., e))));`)
      .replace('#include <begin_vertex>', 'vQ = position.xz / uU; vec3 transformed = vec3(at.x, hat(at), at.y) * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 c = step(.5, fract(vQ * 14.)); vec3 red = vec3(.55, .045, .04), white = vec3(.82, .78, .66); diffuseColor.rgb = mix(white, red, (c.x + c.y) * .5);
      if (max(abs(vQ.x), abs(vQ.y)) > .148) diffuseColor.rgb = red;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;');
  };
  m.customProgramCacheKey = () => 'awful-napkin';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.33 * u, 0.33 * u, 44, 44).rotateX(-Math.PI / 2), m);
  mesh.name = 'napkin'; mesh.frustumCulled = false;
  return { mesh, set(x, z) { U.uC.value.set(x, z); } };
}

export function fly(u) {
  const g = new THREE.Group(); g.name = 'fly';
  const legs = [-1, 0, 1].flatMap((i) => [-1, 1].map((s) => [tube([[s * 0.008, -0.008, i * 0.01], [s * 0.022, -0.016, i * 0.016], [s * 0.026, -0.032, i * 0.02]], 0.0022, 8), 0x14141a]));
  g.add(still(u, [[ball(0.02, 0, 0, -0.006, 0.9, 0.85, 1.35), 0x23242e], [ball(0.013, 0, 0.004, 0.024), 0x23242e], ...[-1, 1].map((s) => [ball(0.008, s * 0.009, 0.009, 0.03), 0xb03028]), ...legs], 'fly-body', { glow: 0.2 }));
  const wings = [-1, 1].map((s) => { const w = still(u, [[ball(0.022, s * 0.022, 0, -0.006, 1, 0.12, 0.6), 0xe8f2ff]], 'wing', { glow: 0.6 }); w.position.y = 0.014 * u; g.add(w); return w; });
  g.userData.flies = true;
  return { group: g, wings };
}

// a long tongue for the dog's head group (its own units): starts at the mouth and runs along +z
export function tongue(u) {
  const g = new THREE.Group(); g.name = 'tongue';
  g.add(still(u, [[pillow(0.046, 0.013, 0.082, 0.85).translate(0, 0, 0.033), 0xf0606e], [G.capsule(0.0022, 0.045, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.0062, 0.035), 0xc84456]], 'tongue-flesh', { glow: 0.35, roughness: 0.4 }));
  g.position.set(0, 0.02 * u, 0.122 * u);
  return g;
}

// ears that can go flat: the head's own ear points turn out and down about their roots. Returns the uniform.
export function flatEars(u, head) {
  const mesh = head.getObjectByName('dog-head'), U = { value: 0 }, m = mesh.material.clone();
  m.onBeforeCompile = (s) => {
    s.uniforms.uEar = U; s.uniforms.uU = { value: u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uEar, uU;')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position); { vec3 p = position / uU; vec3 d = (p - vec3(0., .074, .018)) / vec3(.0994, .0902, .0902);
        float w = smoothstep(1., 1.09, length(d)) * smoothstep(.55, .72, d.y), side = sign(p.x), a = -side * uEar * 1.5 * w;
        vec2 o = vec2(side * .058, .134), q = p.xy - o; p.xy = o + mat2(cos(a), sin(a), -sin(a), cos(a)) * q; if (w > 0.) transformed = p * uU; }`);
  };
  m.customProgramCacheKey = () => 'awful-ears'; mesh.material = m;
  return U;
}
