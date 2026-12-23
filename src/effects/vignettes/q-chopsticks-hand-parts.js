// 箸: the props. Lacquer chopsticks, gyoza, their long plate, the soy dish, the rest, the dark table, light and steam.
import * as THREE from 'three';
import { still, pillow, lathe, ball } from './toy-people-kit.js';

export const LONG = 0.545, TOP = 0.15, PLATE = 0.168, SAUCE = 0.18;   // stick length, table / plate / soy heights (u)

const lacquer = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12, emissive: color, emissiveIntensity: 0.34, ...o });

// a stick along +y: thick end at 0, tip at LONG. Lacquer that warms from black-red to red, two gold rings, a matt tip
export function chopstick(u, name) {
  const g = new THREE.Group(); g.name = name;
  const R = (y) => (0.0098 + (0.0042 - 0.0098) * (y / LONG)) * u;
  const piece = (a, b, mat, fat = 1, n = 'body') => {
    const geo = new THREE.CylinderGeometry(R(b) * fat, R(a) * fat, (b - a) * u, 24, 6).translate(0, (a + b) / 2 * u, 0);
    const m = new THREE.Mesh(geo, mat); m.name = `${name}-${n}`; g.add(m); return m;
  };
  const body = lacquer(0xffffff, { vertexColors: true, emissive: 0x7a1206, emissiveIntensity: 0.9 });
  const b = piece(0, LONG * 0.77, body), pos = b.geometry.attributes.position, col = [], lo = new THREE.Color(0x9a150c), hi = new THREE.Color(0xff4024), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { c.lerpColors(lo, hi, Math.min(1, pos.getY(i) / (LONG * 0.6 * u))); col.push(c.r, c.g, c.b); }
  b.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const matt = new THREE.MeshStandardMaterial({ color: 0xd29a63, roughness: 0.85, emissive: 0x6a3f20, emissiveIntensity: 0.55 });
  piece(LONG * 0.77, LONG, matt, 1, 'tip');
  const gold = lacquer(0xffc95a, { metalness: 0.5, emissiveIntensity: 0.55 });
  piece(LONG * 0.09, LONG * 0.125, gold, 1.12, 'ring'); piece(LONG * 0.145, LONG * 0.157, gold, 1.12, 'ring2');
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R(0), 20, 10).scale(1, 0.6, 1), gold); cap.name = `${name}-cap`; g.add(cap);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(R(LONG), 14, 10).translate(0, LONG * u, 0), matt); tip.name = `${name}-end`; g.add(tip);
  g.userData.body = body; return g;
}
const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
export function layStick(s, from, to) { s.position.copy(from); s.quaternion.setFromUnitVectors(Y, d.copy(to).sub(from).normalize()); }

// a gyoza: a plump half moon with a pleated crest, browned underneath
export function gyoza(u, name) {
  const geo = new THREE.SphereGeometry(1, 56, 36), p = geo.attributes.position, col = [];
  const skin = new THREE.Color(0xf6e6c4), brown = new THREE.Color(0xc07a2c), crest = new THREE.Color(0xfff3da), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const top = Math.max(0, y), ridge = Math.exp(-((z / 0.26) ** 2)) * top * Math.max(0, 1 - x * x);
    const pleat = Math.sin(x * 17) * Math.exp(-((z / 0.55) ** 2)) * top;
    c.copy(skin); if (y < -0.35) c.lerp(brown, Math.min(1, (-y - 0.35) / 0.4)); if (ridge > 0.2) c.lerp(crest, Math.min(1, ridge)); c.multiplyScalar(1 - 0.12 * Math.max(0, -pleat));
    const end = 1 - 0.45 * x * x * x * x;
    y = y < 0 ? y * 0.82 : y * end + 0.5 * ridge + 0.14 * pleat; z = z * end + 0.1 * pleat + 0.25 * x * x;
    p.setXYZ(i, x * 0.068 * u, y * 0.031 * u, (z - 0.08) * 0.046 * u); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.5, emissive: 0x3a2812, emissiveIntensity: 0.55 })); m.name = name; return m;
}

const rbox = (w, h, depth, x, y, z) => pillow(w, h, depth, 0.22).translate(x, y, z);

export function table(u) {
  const m = new THREE.Mesh(rbox(1.34, 0.07, 0.66, 0, 0, 0).scale(u, u, u), lacquer(0x2a100c, { emissiveIntensity: 0.25, roughness: 0.16 })); m.name = 'table';
  return m;
}
// a long celadon plate with a raised lip; its top is at PLATE - TOP
export function plate(u) {
  return still(u, [[rbox(0.56, 0.02, 0.2, 0, 0.008, 0), 0x6f9488], [rbox(0.6, 0.008, 0.23, 0, 0.004, 0), 0x3f5f57]], 'plate', { roughness: 0.25, glow: 0.18 });
}
export function soyDish(u) {
  const g = new THREE.Group(); g.name = 'soy';
  g.add(still(u, [[lathe([[0, 0], [0.065, 0], [0.092, 0.022], [0.104, 0.038], [0.097, 0.042], [0.084, 0.028], [0.06, 0.016], [0, 0.014]]), 0xece5d6]], 'dish', { roughness: 0.2, glow: 0.22 }));
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.084 * u, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x3a1204, roughness: 0.05, clearcoat: 1, emissive: 0x2a0c02 })); s.name = 'sauce'; s.position.y = (SAUCE - TOP) / 1.2 * u; g.add(s); g.scale.setScalar(1.2);
  return g;
}
export function chopRest(u) {
  return still(u, [[rbox(0.05, 0.03, 0.1, 0, 0.015, 0), 0xe9e4d8], [ball(0.022, 0, 0.026, 0.032, 1.1, 0.8, 1), 0xe9e4d8], [ball(0.022, 0, 0.026, -0.032, 1.1, 0.8, 1), 0xe9e4d8], [rbox(0.052, 0.008, 0.102, 0, 0.004, 0), 0x35548a]], 'rest', { roughness: 0.2, glow: 0.3 });
}

const soft = (color, power) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uA: { value: 0 } },
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }',
  fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vN, vV; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), ${power.toFixed(1)}); gl_FragColor = vec4(uC, f * uA); }`,
});
export function puff(u, i, color = 0xfff4e6) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(u, 20, 14), soft(color, 2.5)); m.name = `steam${i}`; m.userData.flies = true; return m;
}
// a thread of steam: one upright sheet, w x h, wisps that rise and curl; uT 0..1 closes the loop, uA its strength
export function steamSheet(u, w, h, n, name) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u).translate(0, h / 2 * u, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uN: { value: n } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, uA, uN; varying vec2 vP; const float T = 6.2831853;
      void main(){ float y = vP.y, sum = 0., x = vP.x * uN, id = floor(x), p = uT * T;
        for (int j = -1; j <= 1; j++) { float i = id + float(j); if (i < 0. || i > uN - 1.) continue; float s = i * 2.4;
          for (int k = 0; k < 2; k++) { float q = s + float(k) * 2.1, c = i + .5 + (.05 + .3 * y) * sin(y * 5. - p * 5. + q) + .12 * y * sin(y * 11. - p * 8. + q * 1.7), d = (x - c) / (.05 + .2 * y);
            sum += exp(-d * d) * (.55 + .45 * sin(y * 7. - p * 6. + q * 3.)) ; } }
        float a = sum * smoothstep(0., .12, y) * pow(1. - y, 1.4) * smoothstep(0., .06, vP.x) * smoothstep(1., .94, vP.x) * .3 * uA;
        gl_FragColor = vec4(vec3(1., .96, .9), a); }` }));
  m.name = name; m.userData.flies = true; return m;
}
// the warm pool of light on the table
export function pool(u) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * u, 0.6 * u).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vU; void main(){ float r = length(vU - .5) * 2.; gl_FragColor = vec4(1., .62, .28, .26 * smoothstep(1., 0., r)); }',
  })); m.name = 'pool'; m.userData.flies = true; return m;
}
// warm light falling on the table from a lamp above
export function shaft(u) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * u, 0.55 * u, 1.0 * u, 48, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; vY = uv.y; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec3 vN, vV; varying float vY; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.); gl_FragColor = vec4(1., .66, .34, .085 * f * smoothstep(0., .25, vY) * smoothstep(1., .55, vY)); }',
  })); m.name = 'lamplight'; m.userData.flies = true; return m;
}
