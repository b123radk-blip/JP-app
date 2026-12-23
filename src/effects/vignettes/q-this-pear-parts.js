// Props of これ: a dark plank table running away, three identical pears, soft shadows, a warm pool of light, the dim wall.
import * as THREE from 'three';

const col = (h) => new THREE.Color(h), v2 = (x, y) => new THREE.Vector2(x, y);
export const PEAR_H = 0.34;                                     // the near pear's height, in u
// the table top, in u: x from the word, y above the ground, z toward the viewer; it rises toward the back
export const TABLE = { zF: 0.3, zB: -0.4, yF: 0.15, yB: 0.65, xF: [0.14, 1.52], xB: [0.4, 1.52] };
export const tableY = (z) => TABLE.yF + (TABLE.yB - TABLE.yF) * (TABLE.zF - z) / (TABLE.zF - TABLE.zB);

// the pear's outline [radius, height], both as parts of its height
const OUT = [[0.001, 0.045], [0.07, 0.025], [0.15, 0.0], [0.27, 0.035], [0.355, 0.13], [0.385, 0.26], [0.365, 0.39], [0.295, 0.51], [0.215, 0.62], [0.172, 0.73], [0.158, 0.82], [0.13, 0.9], [0.075, 0.945], [0.001, 0.95]];
const curve = new THREE.SplineCurve(OUT.map(([r, y]) => v2(r, y)));
export const pearRadius = (f) => { let best = 0; for (const p of curve.getPoints(80)) if (Math.abs(p.y - f) < 0.03) best = Math.max(best, p.x); return best; };

function pearSkin() {
  const uni = { uLight: { value: 0 }, uDim: { value: 0 }, uH: { value: 1 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uBase: { value: col(0xb4b43a) }, uYellow: { value: col(0xe2bb3c) }, uRed: { value: col(0xb03420) }, uRust: { value: col(0x7c5520) }, uHaze: { value: col(0x2e2119) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP; uniform float uLight, uDim, uH; uniform vec3 uBase, uYellow, uRed, uRust, uHaze;
      float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = vP / uH; float blot = n3(q * 7.) * .65 + n3(q * 19.) * .35;
        vec3 c = mix(uBase, uYellow, smoothstep(.3, .75, blot + (q.y - .4) * -.25));
        vec3 dir = normalize(vec3(q.x, 0., q.z) + 1e-4); float cheek = smoothstep(.15, 1., dot(dir, normalize(vec3(-.6, 0., .8))) + (blot - .5) * .7) * smoothstep(.04, .25, q.y) * smoothstep(.82, .45, q.y);
        c = mix(c, uRed, cheek * (.72 + .28 * n3(q * vec3(46., 12., 46.))));
        float dots = smoothstep(.7, .8, n3(q * 62.)); c = mix(c, uRust, dots * .65);
        c = mix(c, uRust, smoothstep(.09, .0, q.y) * .7 + smoothstep(.88, .95, q.y) * .7);
        diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix); float side = clamp(dot(wn, normalize(vec3(-.65, .55, .5))), 0., 1.);
        float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5);
        diffuseColor.rgb *= .38 + .7 * side + uLight * .22;
        totalEmissiveRadiance += diffuseColor.rgb * (.08 + uLight * .34) + vec3(1., .66, .3) * rim * (.03 + uLight * .28);
        totalEmissiveRadiance += vec3(1., .9, .66) * pow(side, 14.) * (.05 + uLight * .2); }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, uDim);');
  };
  m.customProgramCacheKey = () => 'still-pear';
  return { m, uni };
}

// a pear standing on its base at the group's origin, h tall (in the group's units)
export function pear(h, name) {
  const g = new THREE.Group(); g.name = name; const skin = pearSkin(); skin.uni.uH.value = h;
  const geo = new THREE.LatheGeometry(curve.getPoints(48).map((p) => v2(Math.max(1e-4, p.x * h), p.y * h)), 48), a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {                            // a slight lean in the neck and uneven shoulders: a grown thing
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i), f = y / h, t = Math.atan2(z, x), k = 1 + 0.025 * Math.sin(2 * t + 1) + 0.015 * Math.sin(3 * t + 5 * f);
    a.setXYZ(i, x * k + 0.035 * h * Math.max(0, f - 0.5) ** 2 * 4, y, z * k);
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal, seg = 49;                     // close the lathe's seam
  for (let j = 0; j < 49; j++) { const l = 48 * seg + j, x = n.getX(j) + n.getX(l), y = n.getY(j) + n.getY(l), z = n.getZ(j) + n.getZ(l), d = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / d, y / d, z / d); n.setXYZ(l, x / d, y / d, z / d); }
  const body = new THREE.Mesh(geo, skin.m); body.name = `${name}-body`; g.add(body);
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a1c, roughness: 0.8, emissive: 0x5a3a1c, emissiveIntensity: 0.15 });
  const path = new THREE.CatmullRomCurve3([[0.035, 0.93], [0.045, 1.0], [0.075, 1.07], [0.125, 1.11]].map(([x, y]) => new THREE.Vector3(x * h, y * h, 0)));
  const stem = new THREE.Mesh(new THREE.TubeGeometry(path, 16, 0.022 * h, 8), wood); stem.name = `${name}-stem`; g.add(stem);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.027 * h, 10, 8), wood); tip.position.set(0.125 * h, 1.11 * h, 0); tip.name = `${name}-stemtip`; g.add(tip);
  g.userData = { skin: skin.uni, wood };
  return g;
}

// dark old planks: the grain is painted into the vertices once
export function table(u) {
  const NX = 150, NZ = 70, pos = [], c = [], idx = [], T = TABLE, dark = col(0x1c0e07), mid = col(0x4a2813), warm = col(0x7a4a22), k = col(0);
  const hash = (i) => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const s = i / NX, d = j / NZ, z = T.zF + (T.zB - T.zF) * d, x0 = T.xF[0] + (T.xB[0] - T.xF[0]) * d, x1 = T.xF[1] + (T.xB[1] - T.xF[1]) * d;
    pos.push((x0 + (x1 - x0) * s) * u, tableY(z) * u, z * u);
    const plank = Math.floor(s * 5), e = s * 5 - plank, grain = 0.5 + 0.28 * Math.sin((e * 9 + 1.6 * Math.sin(d * 5 + plank * 2.3) + hash(plank) * 6) * 2.2) + 0.2 * Math.sin(e * 31 + Math.sin(d * 9 + plank) * 2);
    k.copy(dark).lerp(mid, Math.min(1, Math.max(0, grain + (hash(plank + 7) - 0.5) * 0.5)));
    k.lerp(warm, 0.75 * Math.exp(-(((s - 0.22) / 0.34) ** 2) - (((d - 0.3) / 0.6) ** 2)));
    k.multiplyScalar((e < 0.03 || e > 0.975 ? 0.3 : 1) * (1 - 0.45 * d) * (s > 0.8 ? 1 - (s - 0.8) * 1.8 : 1));
    c.push(k.r, k.g, k.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(); g.name = 'table';
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, emissive: 0x140a05 });
  const top = new THREE.Mesh(geo, mat); top.name = 'table-top'; g.add(top);
  // the thick front edge, rounded, and the apron under it
  const w = (T.xF[1] - T.xF[0]) * u, mx = (T.xF[0] + T.xF[1]) / 2 * u, wood = (h) => new THREE.MeshStandardMaterial({ color: h, roughness: 0.45, emissive: h, emissiveIntensity: 0.16 });
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * u, 0.024 * u, w, 20), wood(0x5c3318)); lip.rotation.z = Math.PI / 2; lip.position.set(mx, (T.yF - 0.022) * u, T.zF * u); lip.name = 'table-lip'; g.add(lip);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(w * 0.97, 0.08 * u, 0.02 * u), wood(0x2a1609)); apron.position.set(mx, (T.yF - 0.075) * u, (T.zF - 0.02) * u); apron.name = 'table-apron'; g.add(apron);
  for (const x of [T.xF[0] + 0.07, T.xF[1] - 0.07]) {          // two turned legs down to the ground
    const leg = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.022, 0], [0.03, 0.02], [0.018, 0.04], [0.026, 0.07], [0.032, 0.12]].map(([r, y]) => v2(r * u, y * u)), 20), wood(0x3a1f0e));
    leg.position.set(x * u, 0, (T.zF - 0.035) * u); leg.name = 'table-leg'; g.add(leg);
  }
  return g;
}

// a soft round patch: a contact shadow, the light's pool, the dim wall behind
export function softDisc(w, h, color, name, { add = false, core = 0.1, opacity = 1 } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uC: { value: col(color) }, uA: { value: opacity }, uCore: { value: core } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uC; uniform float uA, uCore; varying vec2 vU; void main(){ float a = 1. - smoothstep(uCore, 1., length(vU)); gl_FragColor = vec4(uC, a * uA);\n#include <colorspace_fragment>\n}' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.name = name; return mesh;
}
