// Props for 薄い: window, chopping board, daikon, the two slices and the kitchen knife. Built in unit space, scaled by u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';

export const R = 0.18, THICK = 0.115, THIN = 0.008, Y0 = 0.12;

// the bright window: a soft view outside (never white), in a wooden frame
export function windowPane(u) {
  const g = new THREE.Group(); g.name = 'window';
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p;
      float blob(vec2 c, float r){ return smoothstep(r, r * .2, length((p - c) * vec2(1.25, 1.))); }
      void main(){ vec3 col = mix(vec3(.80,.74,.56), vec3(.56,.68,.76), smoothstep(.1, .95, p.y));
        col += vec3(.14,.12,.07) * blob(vec2(.45, .5), .6);
        col = mix(col, vec3(.45,.55,.36), .55 * max(blob(vec2(.06,.18), .3), max(blob(vec2(.93,.3), .34), blob(vec2(.8,.08), .24))));
        gl_FragColor = vec4(col * vec3(.5, .56, .62), 1.);
        #include <colorspace_fragment>
      }` });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.24 * u, 1.0 * u), m); pane.position.set(0.79 * u, (Y0 + 0.47) * u, -0.38 * u); pane.name = 'pane'; g.add(pane);
  const W = 0x6b4a30, bar = (w, h, x, y) => [pillow(w, h, 0.035, 0.3).translate(x, y, -0.37), W];
  g.add(still(u, [bar(1.3, 0.05, 0.79, Y0 + 0.975), bar(0.045, 1.0, 0.16, Y0 + 0.47), bar(0.045, 1.0, 1.42, Y0 + 0.47),
    bar(1.24, 0.016, 0.79, Y0 + 0.86), bar(0.016, 1.0, 1.25, Y0 + 0.47)], 'frame', { glow: 0.12 }));
  return g;
}

export function board(u) {
  const list = [[pillow(1.32, 0.07, 0.66, 0.2).translate(0.8, Y0 - 0.035, 0.03), 0xb07c48],
    [pillow(0.09, 0.055, 0.58, 0.3).translate(0.3, 0.025, 0.02), 0x7a5232], [pillow(0.09, 0.055, 0.58, 0.3).translate(1.3, 0.025, 0.02), 0x7a5232]];
  for (let i = 0; i < 9; i++) list.push([new THREE.BoxGeometry(1.24 - (i % 3) * 0.13, 0.001, 0.004 + (i % 2) * 0.003).translate(0.8 + ((i * 7) % 5 - 2) * 0.02, Y0 + 0.0004, -0.25 + i * 0.068), 0x946336]);
  return still(u, list, 'board', { glow: 0.16 });
}

// soft dark patch on the board
export function shadow(u, dark = 0.6) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k; varying vec2 p; void main(){ gl_FragColor = vec4(.14,.08,.03, ${dark.toFixed(2)} * k * smoothstep(1., .35, length(p))); }` });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(u, u).rotateX(-Math.PI / 2), m); s.name = 'shadow'; s.renderOrder = 1;
  return s;
}

// the pattern of a cut daikon: fine rays from the middle, a ring under the skin
const FLESH = `float fr = length(vP.xy) / ${R.toFixed(3)}, fa = atan(vP.y, vP.x);
  float rays = pow(abs(sin(fa * 17. + sin(fr * 9. + fa * 3.) * .7)), 10.) * smoothstep(.12, .35, fr) * smoothstep(.93, .7, fr)
             + .7 * pow(abs(sin(fa * 31. + 1.)), 16.) * smoothstep(.45, .6, fr) * smoothstep(.93, .8, fr);
  float core = smoothstep(.2, .05, fr), ringm = smoothstep(.035, .0, abs(fr - .86)), skin = smoothstep(.94, .97, fr);`;

export function fleshMaterial(thin, u) {
  const m = new THREE.MeshStandardMaterial({ color: thin ? 0xf4f0d8 : 0xf1eee0, roughness: thin ? 0.4 : 0.55, transparent: true, side: THREE.DoubleSide, depthWrite: !thin });
  const U = { uBend: { value: 0 }, uLight: { value: 0 }, uEdge: { value: 0 } }; m.userData.U = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uBend;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvP = position / ${u.toFixed(6)};
        ${thin ? `float far = clamp((${R.toFixed(3)} - vP.x) / ${(2 * R).toFixed(3)}, 0., 1.); float amp = ${u.toFixed(6)};
        transformed.z += uBend * far * far * amp; transformed.x += .45 * abs(uBend) * far * far * amp;` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uLight; uniform float uEdge;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${FLESH}
        ${thin ? `diffuseColor.rgb *= 1. - .25 * rays - .2 * ringm; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55,.66,.3), skin);
        diffuseColor.a *= mix(mix(.62, .5, uLight), 1., max(skin, max(rays * .55, ringm * .5)));
        diffuseColor.rgb *= mix(vec3(1.), vec3(1.,.98,.86), uEdge); diffuseColor.a = mix(diffuseColor.a, 1., uEdge);`
    : `float face = step(${(THICK / 2 - 0.009).toFixed(4)}, abs(vP.z)) * step(fr, .985);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (1. - .24 * rays - .2 * ringm + .05 * core), face); diffuseColor.rgb *= mix(vec3(1.), vec3(.93,.96,.82), skin * face);`}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${thin
    ? 'totalEmissiveRadiance += vec3(1., .9, .55) * (.08 + uLight * (.42 * (1. - .85 * rays - .5 * ringm) + .25 * core)) * (1. - .5 * skin) * (1. - .92 * uEdge) + vec3(.62, .6, .48) * uEdge;'
    : 'totalEmissiveRadiance += diffuseColor.rgb * .2;'}`);
  };
  m.customProgramCacheKey = () => `daikon-${thin}-${u}`;
  return m;
}

// a round slice in the xy plane, its face toward +z
export function slice(u, thin) {
  const h = thin ? THIN / 2 : THICK / 2, b = thin ? 0.0015 : 0.012, pts = [];
  for (let i = 0; i <= 10; i++) pts.push([(R - b) * i / 10, -h]);
  for (let i = 0; i <= 4; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / 4; pts.push([R - b + b * Math.cos(a), -h + b + b * Math.sin(a)]); }
  for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 * i / 4; pts.push([R - b + b * Math.cos(a), h - b + b * Math.sin(a)]); }
  for (let i = 9; i >= 0; i--) pts.push([(R - b) * i / 10, h]);
  const geo = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56).rotateX(Math.PI / 2).scale(u, u, u);
  const m = new THREE.Mesh(geo, fleshMaterial(thin, u)); m.name = thin ? 'thin-slice' : 'thick-slice'; m.frustumCulled = false;
  if (thin) m.renderOrder = 3;
  return m;
}

// the daikon: origin at the middle of its cut face, its body along +x, the leaves at the far end
export function daikon(u) {
  const g = new THREE.Group(); g.name = 'daikon';
  const prof = [[R - 0.006, 0], [R, 0.014], [R + 0.004, 0.1], [R - 0.002, 0.22], [R - 0.012, 0.31], [R - 0.03, 0.37], [R - 0.06, 0.41], [0.05, 0.43], [0.001, 0.435]];
  const skin = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 48), p = skin.attributes.position, col = [], c = new THREE.Color(), white = new THREE.Color(0xf0ede2), green = new THREE.Color(0xa9c46a);
  for (let i = 0; i < p.count; i++) { c.copy(white).lerp(green, THREE.MathUtils.smoothstep(p.getY(i), 0.25, 0.4)); col.push(c.r, c.g, c.b); }
  skin.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); skin.rotateZ(-Math.PI / 2).scale(u, u, u);
  const body = new THREE.Mesh(skin, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x8a877a, emissiveIntensity: 0.42 })); body.name = 'root'; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry((R - 0.006) * u, 48).rotateY(-Math.PI / 2), fleshFace(u)); face.name = 'cut-face'; g.add(face);
  const bits = [];
  for (let i = 0; i < 24; i++) { const s = 0.04 + (i % 7) * 0.036, a = i * 2.4; bits.push([new THREE.TorusGeometry(0.008, 0.0016, 4, 8, 1.6).rotateY(Math.PI / 2).translate(0, 0, 0).rotateX(a).translate(s, Math.cos(a) * (R - 0.004), Math.sin(a) * (R - 0.004)), 0xcfc9b6]); }
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.5, y = 0.035 * Math.cos(i * 1.9), z = 0.045 * Math.sin(a), end = [0.57 + 0.02 * (i % 2), y + 0.07 * Math.cos(a) + 0.02 * (i % 3), z * 2.6];
    bits.push([G.tube([[0.41, y, z], [0.49, y + 0.025, z * 1.4], end], 0.014), 0x8fb24e]);
    bits.push([G.sphere(0.065, end[0] + 0.02, end[1] + 0.015, end[2], 1.6, 0.75, 0.55), i % 2 ? 0x4f7f2c : 0x5e9034]); }
  g.add(still(u, bits, 'greens', { glow: 0.2 }));
  return g;
}
function fleshFace(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xeeead6, roughness: 0.5 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvP = vec3(position.z, position.y, 0.) / ${u.toFixed(6)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${FLESH} diffuseColor.rgb *= 1. - .14 * rays - .12 * ringm;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .07;');
  };
  m.customProgramCacheKey = () => `daikon-face-${u}`;
  return m;
}

// a vegetable knife: origin in the middle of the handle, blade along +x, edge down
export function knife(u) {
  const g = new THREE.Group(); g.name = 'knife';
  const s = new THREE.Shape(); s.moveTo(0.11, -0.085); s.lineTo(0.43, -0.085); s.quadraticCurveTo(0.475, -0.08, 0.475, -0.04); s.quadraticCurveTo(0.475, 0.02, 0.43, 0.027); s.lineTo(0.11, 0.027); s.closePath();
  const steel = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 16 }).translate(0, 0, -0.002).scale(u, u, u),
    new THREE.MeshStandardMaterial({ color: 0x8d979f, roughness: 0.28, metalness: 0.55, emissive: 0x20262b })); steel.name = 'blade'; g.add(steel);
  g.add(still(u, [[pillow(0.32, 0.016, 0.0095, 0.3).translate(0.28, -0.074, 0), 0xe4eaee],
    [new THREE.CylinderGeometry(0.027, 0.027, 0.17, 16).rotateZ(Math.PI / 2), 0xc99a62],
    [new THREE.CylinderGeometry(0.03, 0.03, 0.035, 16).rotateZ(Math.PI / 2).translate(0.1, 0, 0), 0x2b2420],
    [new THREE.SphereGeometry(0.027, 16, 10).scale(0.4, 1, 1).translate(-0.085, 0, 0), 0xb4844f]], 'handle', { glow: 0.14 }));
  return g;
}
