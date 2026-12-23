// Props for ホテル: a model of a seven-floor grand hotel with round balconies and turrets, its forecourt, the sea, the car,
// the porter's brass cart and the small people.
import * as THREE from 'three';
import { still, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const COLS = [-0.19, -0.095, 0, 0.095, 0.19], FLOOR = 0.105, BASE = 0.17, FRONT = -0.07, TUR = 0.3;
const sph = (r, x, y, z, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b).translate(x, y, z);

/** The hotel: every static part in one mesh, the front face at z = FRONT. */
export function hotel(u) {
  const parts = [], put = (g, c) => parts.push([g, c]);
  const white = 0xf3eee4, stone = 0xd8ccb6, gold = 0xd6a94a, rail = 0x8f7a52, slate = 0x3f5c78;
  const H = BASE + 6 * FLOOR;
  put(rbox(0.52, H, 0.16, 0.008, 1).translate(0, H / 2, FRONT - 0.08), white);
  for (const s of [-1, 1]) {
    const x = s * TUR, z = FRONT - 0.065;
    put(new THREE.CylinderGeometry(0.078, 0.078, H + 0.03, 32).translate(x, (H + 0.03) / 2, z), white);
    put(new THREE.SphereGeometry(0.084, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.05, 1).translate(x, H + 0.04, z), slate);
    put(G.cyl(0.092, 0.092, 0.018, x, H + 0.035, z, 0, 0, 0, 32), stone);
    put(G.cyl(0.004, 0.004, 0.15, x, H + 0.19, z, 0, 0, 0, 8), gold);
    put(sph(0.009, x, H + 0.268, z), gold);
    for (let k = 0; k <= 6; k++) put(G.torus(0.079, 0.006, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(x, BASE + k * FLOOR, z), k === 0 ? gold : stone);
  }
  // cornices, attic and the centre pediment
  put(rbox(0.56, 0.02, 0.19, 0.006, 1).translate(0, BASE, FRONT - 0.075), stone);
  put(rbox(0.56, 0.026, 0.19, 0.008, 1).translate(0, H + 0.008, FRONT - 0.075), stone);
  put(rbox(0.46, 0.048, 0.13, 0.014, 1).translate(0, H + 0.042, FRONT - 0.09), slate);
  const ped = new THREE.Shape(); ped.moveTo(-0.11, 0); ped.quadraticCurveTo(-0.07, 0.075, 0, 0.082); ped.quadraticCurveTo(0.07, 0.075, 0.11, 0);
  put(new THREE.ExtrudeGeometry(ped, { depth: 0.02, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }).translate(0, H + 0.022, FRONT - 0.02), white);
  put(G.torus(0.02, 0.005, Math.PI * 2, 0, 0, 0).translate(0, H + 0.052, FRONT + 0.006), gold);
  for (const x of [-0.215, -0.16, 0.16, 0.215]) put(sph(0.011, x, H + 0.033, FRONT), gold);
  // round balconies, even rows
  for (let k = 0; k < 6; k++) {
    const y = BASE + k * FLOOR + 0.012;
    for (const x of [...COLS, -TUR, TUR]) {
      const z = Math.abs(x) > 0.25 ? FRONT + 0.011 : FRONT;
      put(new THREE.CylinderGeometry(0.041, 0.033, 0.012, 14, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.85).translate(x, y, z), stone);
      put(G.torus(0.039, 0.0032, Math.PI, 0, 0, 0).rotateX(Math.PI / 2).scale(1, 1, 0.85).translate(x, y + 0.033, z), gold);
      for (let j = 0; j < 5; j++) { const a = -1.35 + j * 0.675; put(new THREE.CylinderGeometry(0.0024, 0.0024, 0.029, 5).translate(x + Math.sin(a) * 0.039, y + 0.019, z + Math.cos(a) * 0.033), rail); }
    }
  }
  // ground floor: arched glowing windows with striped awnings, the doors, the steps
  const awning = (x, y, z, w) => { for (let i = 0; i < 6; i++) put(rbox(w / 6, 0.007, 0.05, 0.002, 1).rotateX(0.55).translate(x - w / 2 + (i + 0.5) * w / 6, y, z + 0.018), i % 2 ? 0xfaf6ee : 0xc8323a); };
  for (const x of [-0.19, -0.11, 0.11, 0.19, -TUR, TUR]) {
    const z = Math.abs(x) > 0.25 ? FRONT + 0.015 : FRONT;
    put(rbox(0.054, 0.096, 0.006, 0.002, 1).translate(x, 0.063, z), stone);
    put(rbox(0.042, 0.084, 0.006, 0.002, 1).translate(x, 0.063, z + 0.003), 0xffcf7a);
    put(rbox(0.004, 0.084, 0.004, 0.001, 1).translate(x, 0.063, z + 0.007), rail);
    awning(x, 0.122, z, 0.064);
  }
  for (const x of COLS) awning(x, BASE + FLOOR - 0.012, FRONT, 0.06);
  put(rbox(0.11, 0.12, 0.008, 0.003, 1).translate(0, 0.066, FRONT), gold);
  put(rbox(0.092, 0.11, 0.008, 0.002, 1).translate(0, 0.061, FRONT + 0.003), 0xffe2a0);
  put(rbox(0.006, 0.11, 0.006, 0.002, 1).translate(0, 0.061, FRONT + 0.008), gold);
  // the canopy over the entrance, on two brass posts, bulbs along its edge
  put(rbox(0.2, 0.022, 0.13, 0.01, 2).translate(0, 0.148, FRONT + 0.065), 0x9d1f2c);
  put(rbox(0.205, 0.006, 0.135, 0.003, 1).translate(0, 0.137, FRONT + 0.065), gold);
  for (const x of [-0.09, 0.09]) put(G.cyl(0.005, 0.005, 0.14, x, 0.068, FRONT + 0.12, 0, 0, 0, 8), gold);
  for (let i = 0; i < 9; i++) put(sph(0.0065, -0.092 + i * 0.023, 0.13, FRONT + 0.134, 8, 6), 0xfff1b8);
  return still(u, parts, 'hotel', { glow: 0.3 });
}

/** Forecourt: paving, drive, red carpet, fountain basin and two palms. */
export function grounds(u) {
  const parts = [], put = (g, c) => parts.push([g, c]);
  put(rbox(1.18, 0.05, 0.52, 0.016, 2).translate(0, -0.025, 0.075), 0xb4a48c);
  put(rbox(1.14, 0.006, 0.11, 0.002, 1).translate(0, 0.001, 0.225), 0x4a4a55);
  put(rbox(0.09, 0.006, 0.24, 0.002, 1).translate(0, 0.005, 0.05), 0xc41f30);
  for (const x of [-0.049, 0.049]) put(rbox(0.007, 0.008, 0.24, 0.002, 1).translate(x, 0.005, 0.05), 0xd6a94a);
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 36);
  const fx = -0.35, fz = 0.11;
  put(lathe([[0.001, 0], [0.085, 0], [0.095, 0.03], [0.085, 0.034], [0.076, 0.018], [0.001, 0.018]]).translate(fx, 0, fz), 0xe8e0d0);
  put(new THREE.CircleGeometry(0.076, 32).rotateX(-Math.PI / 2).translate(fx, 0.022, fz), 0x5fa8d8);
  put(lathe([[0.001, 0], [0.014, 0], [0.008, 0.05], [0.034, 0.064], [0.03, 0.07], [0.006, 0.068], [0.004, 0.09], [0.001, 0.092]]).translate(fx, 0.02, fz), 0xe8e0d0);
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (0.13 + rand(i, 1) * 0.09); if (x > -0.25) put(sph(0.022 + rand(i, 2) * 0.01, x, 0.012, -0.045, 9, 7), 0x2f6b45); }
  // palms
  for (const [px, pz, h, lean] of [[-0.5, -0.07, 0.42, -0.04], [0.47, -0.06, 0.5, 0.05], [0.55, 0.07, 0.3, 0.035]]) {
    put(tube([[px, 0, pz], [px + lean * 0.2, h * 0.45, pz], [px + lean, h, pz]], 0.013, 12), 0x7a5a3c);
    for (let k = 1; k < 8; k++) put(G.torus(0.013, 0.004, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(px + lean * (k / 8) ** 2, h * k / 8, pz), 0x5e4330);
    for (let f = 0; f < 8; f++) {
      const len = 0.15 + rand(f, 3) * 0.03, g = new THREE.BoxGeometry(len, 0.004, 0.05, 10, 1, 2).translate(len / 2, 0, 0), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const s = p.getX(i) / len; p.setXYZ(i, p.getX(i), p.getY(i) + 0.07 * Math.sin(s * 2.2) - 0.075 * s * s - Math.abs(p.getZ(i)) * 0.5, p.getZ(i) * Math.sin(Math.PI * (0.08 + s * 0.9)) * (1 - 0.25 * (Math.round(s * 10) % 2))); }
      g.computeVertexNormals();
      put(g.rotateY(f / 8 * Math.PI * 2 + 0.3).translate(px + lean, h, pz), f % 2 ? 0x2f8a4c : 0x47a35a);
    }
    put(sph(0.02, px + lean, h, pz), 0x5e4330);
  }
  return still(u, parts, 'grounds', { glow: 0.22 });
}

/** The sea behind: deep blue with swell lines, a strip of moonlight, and foam running up a pale beach. */
export function sea(u, w = 1.24, h = 0.47) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { ph: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float ph; varying vec2 q; const float T = 6.28318;
      void main(){
        float x = q.x, y = q.y;
        vec3 c = mix(vec3(0.05,0.13,0.30), vec3(0.17,0.30,0.55), pow(y, 1.6));
        float s = sin(y*y*70.0 + y*40.0 + sin(x*17.0 + ph*T)*1.4 + ph*T*3.0);
        float dash = smoothstep(0.1, 0.9, sin(x*55.0 + y*31.0 + sin(x*23.0)*2.0 - ph*T*2.0));
        c += vec3(0.06,0.11,0.19) * smoothstep(0.75, 1.0, s) * dash;
        float moon = exp(-pow((x - 0.87) / (0.05 + (1.0 - y)*0.07), 2.0));
        float g = sin(y*95.0 + sin(x*41.0 + y*23.0)*2.6 + ph*T*4.0) * sin(x*120.0 + y*67.0 + sin(y*31.0)*3.0 - ph*T*3.0);
        c = mix(c, vec3(0.86,0.90,1.0), moon * (0.22 + 0.6*smoothstep(0.05, 0.7, g)));
        float wash = 0.23 + 0.035*sin(ph*T*3.0 + x*9.0) + 0.012*sin(x*37.0 - ph*T*2.0);
        c = mix(c, vec3(0.93,0.95,1.0), smoothstep(0.022, 0.0, abs(y - wash)));
        c = mix(c, vec3(0.90,0.95,1.0), 0.6*smoothstep(0.012, 0.0, abs(y - wash - 0.1 - 0.02*sin(ph*T*3.0 + 2.0 + x*13.0))) * dash);
        if (y < wash - 0.008) c = mix(vec3(0.55,0.45,0.38), vec3(0.34,0.30,0.34), smoothstep(wash - 0.09, wash, y));
        float a = smoothstep(0.0, 0.09, x) * smoothstep(1.0, 0.93, x);
        gl_FragColor = vec4(c, a);
      }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), m); o.name = 'sea'; o.scale.setScalar(u);
  return o;
}

export function flag(u, color, ph) {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ph, c: { value: new THREE.Color(color) } },
    vertexShader: 'uniform float ph; varying float s; void main(){ vec3 p = position; float a = uv.x*7.0 - ph*6.28318*8.0; p.z += sin(a)*0.012*uv.x; p.y += sin(a*0.8)*0.005*uv.x; s = cos(a)*uv.x; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }',
    fragmentShader: 'uniform vec3 c; varying float s; void main(){ gl_FragColor = vec4(c*(0.9 + 0.25*s), 1.0); }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(0.095, 0.052, 12, 2).translate(0.05, 0, 0), m); o.name = 'flag'; o.scale.setScalar(u);
  return o;
}

export function car(u) {
  const parts = [], put = (g, c) => parts.push([g, c]), body = 0x2e8f8a, dark = 0x1a2430;
  put(rbox(0.2, 0.045, 0.08, 0.02, 3).translate(0, 0.038, 0), body);
  put(rbox(0.115, 0.045, 0.074, 0.022, 3).translate(0.015, 0.074, 0), body);
  put(rbox(0.095, 0.027, 0.077, 0.01, 2).translate(0.015, 0.077, 0), 0xaed8ee);
  put(rbox(0.008, 0.03, 0.079, 0.002, 1).translate(0.015, 0.077, 0), body);
  for (const x of [-0.062, 0.062]) for (const z of [-0.04, 0.04]) {
    put(G.cyl(0.023, 0.023, 0.018, x, 0.023, z, Math.PI / 2, 0, 0, 20), dark);
    put(G.cyl(0.01, 0.01, 0.021, x, 0.023, z, Math.PI / 2, 0, 0, 14), 0xd8dde4);
  }
  put(sph(0.009, -0.098, 0.043, 0.025), 0xfff3c0); put(sph(0.008, 0.099, 0.043, 0.027), 0xd83a30);
  return still(u, parts, 'car', { glow: 0.25 });
}

export const suitcase = (u, c) => still(u, [[rbox(0.058, 0.042, 0.03, 0.008, 2), c], [rbox(0.006, 0.044, 0.032, 0.002, 1).translate(-0.016, 0, 0), 0x3a2416],
  [rbox(0.006, 0.044, 0.032, 0.002, 1).translate(0.016, 0, 0), 0x3a2416], [G.torus(0.01, 0.0028, Math.PI, 0, 0, 0).translate(0, 0.021, 0), 0x3a2416]], 'suitcase', { glow: 0.3 });

export function cart(u) {
  const parts = [[rbox(0.085, 0.01, 0.05, 0.004, 1).translate(0, 0.024, 0), 0xc41f30]], gold = 0xe4b64c;
  for (const x of [-0.041, 0.041]) {
    parts.push([tube([[x, 0.02, 0.022], [x, 0.11, 0.022], [x, 0.135, 0], [x, 0.11, -0.022], [x, 0.02, -0.022]], 0.0035, 16), gold]);
    for (const z of [-0.022, 0.022]) parts.push([G.torus(0.008, 0.004, Math.PI * 2, 0, 0, 0).translate(x, 0.011, z), 0x22222a]);
  }
  parts.push([G.cyl(0.0035, 0.0035, 0.082, 0, 0.135, 0, 0, 0, Math.PI / 2, 8), gold]);
  return still(u, parts, 'cart', { glow: 0.3 });
}

/** A small person, 0.13 tall, facing +z, with legs that swing: userData.walk(phase, k). */
export function person(u, coat, hat, name) {
  const g = new THREE.Group(); g.name = name;
  g.add(still(u, [[new THREE.CylinderGeometry(0.018, 0.025, 0.055, 14).translate(0, 0.068, 0), coat], [sph(0.0185, 0, 0.093, 0, 12, 8), coat],
    [sph(0.021, 0, 0.122, 0, 16, 12), 0xf0c4a0], [new THREE.SphereGeometry(0.0225, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42).translate(0, 0.125, 0), hat],
    [G.cyl(0.027, 0.027, 0.004, 0, 0.133, 0, 0, 0, 0, 18), hat], [sph(0.0028, -0.007, 0.122, 0.02, 6, 5), 0x222222], [sph(0.0028, 0.007, 0.122, 0.02, 6, 5), 0x222222],
    [G.capsule(0.006, 0.038, -0.025, 0.074, 0, -0.22), coat], [G.capsule(0.006, 0.038, 0.025, 0.074, 0, 0.22), coat]], name + '-body', { glow: 0.32 }));
  const legs = [-0.011, 0.011].map((x) => {
    const p = new THREE.Group(); p.name = name + '-leg'; p.position.set(x * u, 0.045 * u, 0);
    p.add(still(u, [[G.capsule(0.008, 0.028, 0, -0.021, 0, 0), 0x252b3c], [rbox(0.017, 0.01, 0.027, 0.004, 1).translate(0, -0.041, 0.006), 0x14141a]], name + '-shin', { glow: 0.2 }));
    g.add(p); return p;
  });
  g.userData.walk = (ph, k) => { legs.forEach((l, i) => { l.rotation.x = Math.sin(ph * Math.PI * 2 + i * Math.PI) * 0.6 * k; }); };
  return g;
}
