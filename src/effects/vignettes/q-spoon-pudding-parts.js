// Props of q-spoon-pudding: the silver spoon (it mirrors a window of its own), the trembling custard, its cut piece,
// the glass dish and the marble top. Lengths in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solid, rbox } from './scene-kit.js';
import { tube, V3 } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const PH = 0.35, CUT = { x: 0.065, z: 0.115, R: 0.15 };

// ---- the spoon: origin in the middle of the bowl, the tip at +y, the handle to -y, the hollow faces +z ----
function grid(nu, nv, fn) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function silver() {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'varying vec3 n, w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 n, w;
      float box(vec2 p, vec2 a, vec2 b, float s){ vec2 k = smoothstep(a - s, a + s, p) * (1. - smoothstep(b - s, b + s, p)); return k.x * k.y; }
      void main(){
        vec3 v = normalize(cameraPosition - w), N = normalize(n); if (dot(N, v) < 0.) N = -N;
        vec3 r = reflect(-v, N);
        vec3 c = mix(vec3(.34, .31, .29), vec3(.07, .08, .1), smoothstep(-.35, .15, r.y));
        c = mix(c, vec3(.3, .33, .38), smoothstep(.3, 1., r.y));
        c += vec3(.4, .3, .2) * smoothstep(.2, -.9, r.y) * .5;
        vec2 p = r.xy / max(r.z, .15); float front = smoothstep(0., .3, r.z);
        float win = box(p, vec2(-1.05, .02), vec2(.02, 1.15), .025);
        float bars = 1. - max(box(p, vec2(-.57, -1.), vec2(-.48, 2.), .012), box(p, vec2(-2., .52), vec2(1., .6), .012));
        c = mix(c, mix(vec3(.75, .84, .95), vec3(.45, .68, 1.), smoothstep(.1, 1.1, p.y)) * 1.15, win * bars * front);
        c += vec3(.5, .47, .42) * box(p, vec2(.75, -.3), vec2(1.15, .8), .14) * front;
        c += vec3(.9) * pow(max(0., dot(r, normalize(vec3(.75, .55, .35)))), 40.);
        c *= .9 + .5 * pow(1. - max(0., dot(N, v)), 3.);
        gl_FragColor = vec4(min(c, vec3(1.)), 1.);
        #include <colorspace_fragment>
      }` });
}
export function spoon(u) {
  const g = new THREE.Group(); g.name = 'spoon';
  const m = silver(), A = 0.19, B = 0.14, D = 0.055, T = 0.012;
  const shape = (r, a) => [Math.cos(a) * B * r * (1 - 0.12 * Math.max(0, Math.sin(a)) * r) * u, Math.sin(a) * A * r * u];
  const bowl = (z) => grid(20, 64, (i, j) => [...shape(i, j * Math.PI * 2), z(i) * u]);
  g.add(solid(u, m, 'bowl', bowl((r) => -D * (1 - r * r)).scale(1 / u, 1 / u, 1 / u), bowl((r) => -D * (1 - r * r) - T * (1 - r ** 6)).scale(1 / u, 1 / u, 1 / u)));
  g.add(solid(u, m, 'rim', tube(Array.from({ length: 33 }, (_, i) => { const [x, y] = shape(1, i / 32 * Math.PI * 2); return [x / u, y / u, -0.001]; }), 0.0065, 96, true)));
  // the handle: from under the bowl, a narrow neck, widening to a rounded end
  const Y0 = -0.14, Y1 = -0.665;
  const zAt = (k) => -0.028 + 0.04 * Math.sin(Math.min(1, k / 0.35) * Math.PI / 2) - 0.022 * Math.max(0, k - 0.35) / 0.65;
  const wAt = (k) => (k < 0.25 ? 0.032 - 0.012 * Math.sin(k / 0.25 * Math.PI / 2) : 0.02 + 0.034 * Math.pow(Math.min(1, (k - 0.25) / 0.65), 1.6)) * Math.sqrt(Math.max(0.0004, 1 - Math.pow(Math.max(0, (k - 0.9) / 0.1), 2)));
  g.add(solid(u, m, 'handle', grid(60, 24, (i, j) => { const a = j * Math.PI * 2, t = 0.0125 * Math.sqrt(Math.max(0.01, 1 - Math.pow(Math.max(0, (i - 0.93) / 0.07), 2)));
    const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 0.8) * wAt(i) * 1.2, Y0 + (Y1 - Y0) * i, zAt(i) + s * t * (1 + 0.35 * Math.exp(-c * c * 20))]; })));
  return g;
}

// ---- the custard: one skin, shaken and scooped in the vertex shader ----
export function custard(u) {
  const prof = [[0.001, 0]], add = (a, b, n) => { for (let i = 1; i <= n; i++) prof.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  prof.push([0.205, 0]); add([0.205, 0], [0.228, 0.022], 4); add([0.228, 0.022], [0.176, PH - 0.028], 60);
  prof.push([0.17, PH - 0.012], [0.158, PH - 0.003], [0.142, PH]); add([0.142, PH], [0.001, PH + 0.004], 52);
  const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 200).scale(u, u, u);
  const U = { sway: { value: new THREE.Vector2() }, sq: { value: 0 }, cut: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.12 });
  const H = (PH).toFixed(3);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = `uniform vec2 sway; uniform float sq, cut; varying vec3 vO; varying float vIn;\n` + s.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 o = position / ${u.toFixed(6)}; vec3 q = o; vO = o; vIn = -1.;
        float R = ${CUT.R.toFixed(3)} * cut; vec3 C = vec3(${CUT.x}, ${H} + .035, ${CUT.z}); vec2 d = q.xz - C.xz;
        if (cut > .01) { float low = C.y - sqrt(max(0., R * R - dot(d, d))) * .92; vIn = q.y - low - step(R * R, dot(d, d)) * (dot(d, d) - R * R) * 8.; if (dot(d, d) < R * R * 1.2) { float w = clamp(.5 + .5 * (q.y - low) / .03, 0., 1.) * (1. - smoothstep(R * R * .9, R * R * 1.2, dot(d, d))); q.y -= w * (q.y - low) + .03 * w * (1. - w) * cut; objectNormal = normalize(mix(objectNormal, normalize(C - q), w)); } }
        float h = clamp(q.y / ${H}, 0., 1.2);
        q.xz *= 1. - sq * .8 * sin(min(h, 1.) * 2.5); q.y *= 1. + sq; q.xz += sway * h * h;
        objectNormal.y -= dot(objectNormal.xz, sway) * 2. * h / ${H}; objectNormal = normalize(objectNormal);`)
      .replace('#include <begin_vertex>', `vec3 transformed = q * ${u.toFixed(6)};`);
    s.fragmentShader = 'varying vec3 vO; varying float vIn;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `float an = atan(vO.x, vO.z);
        float drip = .032 + .085 * pow(max(0., sin(an * 5. + 1.3)), 6.) + .05 * pow(max(0., sin(an * 8. + .4)), 10.) + .008 * sin(an * 13.);
        float car = smoothstep(-.003, .003, vO.y - (${H} - drip)) * (1. - smoothstep(-.002, .002, vIn));
        vec3 custard = mix(vec3(.93, .53, .09), vec3(1., .68, .18), smoothstep(0., ${H}, vO.y));
        custard = mix(custard, vec3(.95, .6, .12) * (1. - 1.6 * clamp(vIn, 0., .12)), smoothstep(-.002, .002, vIn));
        diffuseColor.rgb = mix(custard, mix(vec3(.16, .04, .006), vec3(.3, .09, .01), smoothstep(${H}, ${H} - .09, vO.y)), car);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .16;');
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'pudding'; mesh.frustumCulled = false;
  return { mesh, U };
}

// the spoonful: a rounded half below (it fits the bowl), custard above, a cap of caramel; its up is +y
export function piece(u) {
  const geo = new THREE.SphereGeometry(1, 48, 32), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = y > 0;
    const k = up ? Math.pow(y, 0.6) * 0.082 : y * 0.042, w = up ? Math.pow(Math.max(0, 1 - y ** 4), 0.25) / Math.max(0.05, Math.sqrt(1 - y * y)) : 1, lump = 1 + 0.035 * Math.sin(x * 7 + z * 5);
    p.setXYZ(i, x * 0.088 * Math.min(w, 3) * lump * u, k * u, z * 0.115 * Math.min(w, 3) * u);
    c.set(y > 0.7 + 0.12 * Math.sin(x * 9 + z * 6) ? 0x6e2a06 : 0xffc43c); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.25, clearcoat: 0.8, emissive: 0x3a2004 })); m.name = 'spoonful'; return m;
}

export function cherry(u) {
  const g = new THREE.Group(); g.name = 'cherry';
  g.add(solid(u, new THREE.MeshPhysicalMaterial({ color: 0xb00c1c, roughness: 0.18, clearcoat: 1, emissive: 0x2a0004 }), 'cherry-fruit', new THREE.SphereGeometry(0.046, 32, 24).scale(1, 0.92, 1).translate(0, 0.038, 0)));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x5a6a20, roughness: 0.6 }), 'stem', tube([[0, 0.072, 0], [0.012, 0.12, 0], [0.05, 0.158, -0.01]], 0.005, 20)));
  return g;
}

export function dish(u) {
  const g = new THREE.Group(); g.name = 'dish';
  const lathe = new THREE.LatheGeometry([[0.001, 0.004], [0.24, 0.004], [0.29, 0.022], [0.325, 0.062]].map(([r, y]) => new THREE.Vector2(r, y)), 80);
  g.add(solid(u, new THREE.MeshPhysicalMaterial({ color: 0xcfe4ee, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), 'glass', lathe));
  g.add(solid(u, new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.08, clearcoat: 1, emissive: 0x445058, transparent: true, opacity: 0.85 }), 'glass-rim', G.torus(0.325, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.062, 0)));
  g.add(solid(u, new THREE.MeshPhysicalMaterial({ color: 0x5c1f04, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 }), 'pool',
    new THREE.CylinderGeometry(0.262, 0.262, 0.008, 64).translate(0, 0.012, 0)));
  return g;
}

function marbleMap() {
  if (typeof document === 'undefined') return new THREE.DataTexture(new Uint8Array([225, 222, 218, 255]), 1, 1);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d9d5cf'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) { const x = rand(i, 1) * 1024, y = rand(i, 2) * 512, gr = g.createRadialGradient(x, y, 0, x, y, 40 + rand(i, 3) * 90); gr.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(150,148,150,0.16)'); gr.addColorStop(1, 'rgba(200,200,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); }
  for (let v = 0; v < 16; v++) { let x = rand(v, 4) * 1100 - 100, y = rand(v, 5) * 512; g.strokeStyle = `rgba(95,95,105,${v < 6 ? 0.8 : 0.45})`; g.lineWidth = v < 6 ? 4 : 1.8; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 26; i++) { x += 8 + rand(v * 31 + i, 6) * 22; y += (rand(v * 31 + i, 7) - 0.42) * 34; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function marble(u) {
  const m = new THREE.MeshPhysicalMaterial({ map: marbleMap(), roughness: 0.3, clearcoat: 0.3 });
  const mesh = solid(u, m, 'marble', rbox(1.2, 0.07, 0.82, 0.018).translate(0, -0.035, 0));
  return mesh;
}
export const V = V3;
