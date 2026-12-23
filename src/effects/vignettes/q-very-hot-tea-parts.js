// Props of q-very-hot-tea, all in unit space (u = 1): the cup, saucer, tea, the long table that scorches and sags, the steam.
import * as THREE from 'three';

const lathe = (pts, seg = 44) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export const cupGeo = () => lathe([[0, 0.004], [0.052, 0.004], [0.056, 0], [0.066, 0.002], [0.068, 0.016], [0.082, 0.032], [0.094, 0.07], [0.099, 0.12], [0.101, 0.165],
  [0.098, 0.172], [0.092, 0.17], [0.09, 0.16], [0.087, 0.11], [0.078, 0.055], [0.05, 0.032], [0, 0.03]]);
export const bandGeo = () => lathe([[0.1004, 0.128], [0.1012, 0.134], [0.1018, 0.146], [0.1018, 0.148]]);
export const saucerGeo = () => lathe([[0, 0.004], [0.075, 0.004], [0.08, 0], [0.095, 0.004], [0.14, 0.024], [0.144, 0.031], [0.137, 0.033], [0.1, 0.019], [0.072, 0.015], [0, 0.015]]);

export const china = () => new THREE.MeshPhysicalMaterial({ color: 0xe9e6de, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
export const blue = () => new THREE.MeshStandardMaterial({ color: 0x35507a, roughness: 0.35 });

// china that glows from below: heat.value 0..1
export function hotChina(heat) {
  const m = china();
  m.onBeforeCompile = (s) => {
    s.uniforms.uHeat = heat;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uHeat;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.12, 0.03), uHeat * 0.75);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float low = 1.0 - smoothstep(0.0, 0.17, vH);
        vec3 hot = mix(vec3(0.75, 0.09, 0.0), vec3(1.25, 0.6, 0.08), low * low);
        totalEmissiveRadiance += hot * uHeat * (0.3 + 0.9 * low);`);
  };
  m.customProgramCacheKey = () => 'hotchina';
  return m;
}

// a box with round edges and enough points to bend
function roundGrid(w, h, d, r, sx, sy, sz) {
  const g = new THREE.BoxGeometry(w, h, d, sx, sy, sz), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
  const lim = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(Math.max(-lim[0], Math.min(lim[0], v.x)), Math.max(-lim[1], Math.min(lim[1], v.y)), Math.max(-lim[2], Math.min(lim[2], v.z)));
    v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// the table top: x0..x1, its surface at y 0. U: { uHeat (scorch), uSag, uX (where) }
export function tableTop(U, x0, x1) {
  const w = x1 - x0, g = roundGrid(w, 0.085, 0.46, 0.022, 90, 4, 24);
  g.translate((x0 + x1) / 2, -0.0425, 0);
  const m = new THREE.MeshStandardMaterial({ color: 0x8a5530, roughness: 0.5 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uSag; uniform float uX;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; transformed.y -= uSag * exp(-pow((position.x - uX) / 0.12, 2.0));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uHeat; uniform float uX;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
      float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float q = vW.z + vW.y;
        float grain = nz(vec2(vW.x * 3.0, q * 55.0)) * 0.6 + nz(vec2(vW.x * 9.0, q * 160.0)) * 0.4;
        diffuseColor.rgb *= 0.65 + 0.7 * grain;
        float plank = abs(fract(q * 6.5 + 0.5) - 0.5); diffuseColor.rgb *= 0.55 + 0.45 * smoothstep(0.0, 0.04, plank);
        float d = length(vec2(vW.x - uX, vW.z * 0.85)) + (nz(vec2(vW.x, q) * 17.0) - 0.5) * 0.05;
        float R = 0.3 * uHeat;
        float burnt = uHeat > 0.01 ? 1.0 - smoothstep(R - 0.05, R + 0.02, d) : 0.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.01, 0.008), burnt * 0.96);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rim = exp(-pow((d - R + 0.025) / 0.016, 2.0)) * uHeat;
        float crack = smoothstep(0.66, 0.86, nz(vec2(vW.x, q) * 75.0)) * burnt * (1.0 - smoothstep(0.0, R, d) * 0.4);
        totalEmissiveRadiance += vec3(1.0, 0.3, 0.02) * 0.85 * (rim * (0.5 + nz(vec2(vW.x, q) * 60.0)) + crack * 0.7 * uHeat);`);
  };
  m.customProgramCacheKey = () => 'teatable';
  const mesh = new THREE.Mesh(g, m); mesh.name = 'tabletop'; return mesh;
}

// a drip of soft wood: hangs from y 0 down to -1
export const dripGeo = () => lathe([[0.03, 0], [0.019, -0.08], [0.011, -0.3], [0.01, -0.62], [0.014, -0.76], [0.022, -0.86], [0.022, -0.92], [0.015, -0.975], [0, -1]], 14);

// Rising steam on one upright sheet. mode 0: thin curling strands; 1: the roaring column. Set uK (strength), uP (0..1 over the loop), uRise.
export function plume(w, h, { n = 1, width = 0.035, amp = 0.2, mode = 0, alpha = 0.7, cyc = 7, color = 0xeef2f4, warm = 0x000000 } = {}) {
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
  const U = { uK: { value: 1 }, uP: { value: 0 }, uRise: { value: 1 }, uC: { value: new THREE.Color(color) }, uWarm: { value: new THREE.Color(warm) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, defines: { N: n, MODE: mode },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float uK, uP, uRise; uniform vec3 uC, uWarm;
      float h1(vec2 p){ p.y = mod(p.y, ${(cyc * 1).toFixed(1)}); return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
      float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float x = vU.x - 0.5, y = vU.y, a = 0.0, s = uP * ${(cyc * 1).toFixed(1)};
      #if MODE == 0
        for (int i = 0; i < N; i++) {
          float o = float(i) * 2.4;
          float c = (float(i) - float(N - 1) * 0.5) * 0.14 * (0.4 + y) + ${amp.toFixed(3)} * (0.25 + y) * sin(y * 9.0 - s * 6.2832 + o) + 0.06 * sin(y * 19.0 - s * 12.566 + o * 3.0) * y;
          float wd = ${width.toFixed(3)} * (0.6 + 1.6 * y);
          float br = 0.45 + 0.75 * nz(vec2(float(i) * 7.3 + 1.0, y * 4.0 - s * 3.0));
          a += exp(-pow((x - c) / wd, 2.0)) * br;
        }
        a *= smoothstep(0.0, 0.07, y) * (1.0 - smoothstep(0.45, 1.0, y));
      #else
        float puff = nz(vec2(x * 9.0, y * 7.0 - s * 5.0)) * 0.55 + nz(vec2(x * 21.0 + 5.0, y * 16.0 - s * 9.0)) * 0.3 + nz(vec2(x * 45.0, y * 36.0 - s * 14.0)) * 0.15;
        float half_ = 0.19 + 0.17 * y * y + (nz(vec2(1.0 + step(0.0, x) * 9.0, y * 8.0 - s * 7.0)) - 0.5) * 0.14;
        float body = 1.0 - smoothstep(half_ - 0.1, half_ + 0.07, abs(x + 0.04 * sin(y * 8.0 - s * 6.2832) * y));
        a = body * (0.55 + 0.85 * puff + 0.3 * (1.0 - smoothstep(0.1, 0.5, y))) * smoothstep(0.0, 0.015, y) * (1.0 - smoothstep(0.7, 1.0, y));
      #endif
        a *= 1.0 - smoothstep(uRise - 0.18, uRise + 0.02, y);
        vec3 col = mix(uC * (MODE == 1 ? 0.8 + 0.3 * nz(vec2(x * 16.0 + 3.0, y * 12.0 - s * 7.0)) : 1.0), uWarm, step(0.001, dot(uWarm, uWarm)) * (1.0 - smoothstep(0.0, 0.45, y)));
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * ${alpha.toFixed(3)} * uK);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'plume'; mesh.renderOrder = 3; mesh.userData.flies = true;
  mesh.set = (k, p, rise = 1) => { U.uK.value = k; U.uP.value = p; U.uRise.value = rise; mesh.visible = k > 0.003; };
  return mesh;
}
