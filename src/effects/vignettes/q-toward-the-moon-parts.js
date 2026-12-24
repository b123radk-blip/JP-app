// Props of q-toward-the-moon: the moon, the earth's edge, the rocket with its cat pilot, flame, rock and comet. u = 1 inside.
import * as THREE from 'three';
import { still, ball, tube, ring } from './toy-people-kit.js';

const NOISE = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const VERT = 'varying vec3 d; varying vec3 w; varying vec3 nv; void main(){ d = normalize(position); nv = normalize(normalMatrix * normal); vec4 wp = modelMatrix * vec4(position, 1.); w = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }';

// a pale golden moon with soft craters (unit radius: scale it)
export function moon() {
  const craters = [[-0.45, 0.5, 0.74, 0.3], [0.35, 0.12, 0.93, 0.17], [0.55, -0.55, 0.63, 0.34], [-0.2, -0.3, 0.93, 0.1], [-0.82, -0.18, 0.54, 0.19], [0.1, 0.72, 0.69, 0.12], [-0.38, -0.78, 0.5, 0.14], [0.8, 0.35, 0.49, 0.15], [0.05, -0.62, 0.78, 0.07]];
  const code = craters.map(([x, y, z, r]) => { const l = Math.hypot(x, y, z); return `cr(vec3(${(x / l).toFixed(3)}, ${(y / l).toFixed(3)}, ${(z / l).toFixed(3)}), ${r.toFixed(3)}, c);`; }).join(' ');
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec3 d; varying vec3 nv; ${NOISE}
    void cr(vec3 at, float r, inout vec3 c){ float q = distance(d, at) / r + (n3(d * 14.) - .5) * .18;
      c *= 1. - .17 * (1. - smoothstep(.7, 1., q));
      float rim = exp(-pow((q - 1.02) / .13, 2.)); float side = dot(normalize(d - at + 1e-4), normalize(vec3(-.6, .7, 0.)));
      c += rim * vec3(.16, .13, .07) * (-side * .8 + .35); c += (1. - smoothstep(.75, 1., q)) * vec3(.09, .07, .03) * side; }
    void main(){ vec3 c = vec3(1., .86, .52); c *= .9 + .16 * n3(d * 3.2) + .07 * n3(d * 11.);
      c *= 1. - .1 * smoothstep(.45, .75, n3(d * 1.9 + 4.));
      ${code}
      float lit = .5 + .55 * clamp(dot(nv, normalize(vec3(-.55, .5, .65))), 0., 1.);
      gl_FragColor = vec4(c * lit, 1.);
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), m); mesh.name = 'moon'; return mesh;
}

// the curved edge of the earth: it melts away below the ground line and toward the word
export function earth(uni) {
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: uni, vertexShader: VERT, fragmentShader: `varying vec3 d; varying vec3 w; varying vec3 nv; uniform float ph, floorY, leftX, fade; ${NOISE}
    void main(){ float a = ph * 6.2831853; vec3 q = d + vec3(.04 * sin(a), 0., .04 * cos(a));
      float land = smoothstep(.52, .58, n3(q * 3.1) * .7 + n3(q * 7.) * .3);
      vec3 c = mix(vec3(.04, .25, .70), vec3(.14, .50, .25), land);
      float cl = smoothstep(.5, .78, n3(q * vec3(3.5, 8., 3.5) + 2.) * .65 + n3(q * 12.) * .35);
      c = mix(c, vec3(.95, .97, 1.), cl);
      float lit = .45 + .65 * clamp(dot(nv, normalize(vec3(.5, .7, .5))), 0., 1.);
      c *= lit; c += vec3(.25, .62, 1.) * pow(1. - clamp(nv.z, 0., 1.), 2.2) * .9;
      float al = smoothstep(floorY, floorY + fade, w.y) * smoothstep(leftX, leftX + fade, w.x);
      gl_FragColor = vec4(c, al);
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), m); mesh.name = 'earth'; return mesh;
}

// the rocket along +y, its middle at the origin, about 0.54 long
export function rocket(u) {
  const W = 0xf2efe6, R = 0xd93a2f, D = 0x9a2a26, S = 0xaab4c4, list = [];
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48);
  list.push([lathe([[0.0001, -0.2], [0.085, -0.2], [0.117, -0.14], [0.132, -0.04], [0.132, 0.04], [0.122, 0.11], [0.108, 0.15]]), W]);
  list.push([lathe([[0.112, 0.147], [0.09, 0.195], [0.058, 0.243], [0.026, 0.272], [0.0001, 0.282]]), R]);
  list.push([ball(0.017, 0, 0.283, 0), 0xffd65a]);
  list.push([ring(0.111, 0.008, 0, 0.149, 0), S], [ring(0.121, 0.009, 0, -0.135, 0), R]);
  list.push([lathe([[0.055, -0.25], [0.072, -0.245], [0.055, -0.198], [0.0001, -0.198]]), 0x555a68]);
  const fin = new THREE.Shape(); fin.moveTo(0, 0.05); fin.quadraticCurveTo(0.11, -0.01, 0.105, -0.13); fin.quadraticCurveTo(0.08, -0.105, 0, -0.08); fin.closePath();
  for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(fin, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 3 }).translate(0, 0, -0.011); if (s < 0) g.rotateY(Math.PI); g.translate(s * 0.105, -0.11, 0); list.push([g, R]); }
  list.push([new THREE.CapsuleGeometry(0.012, 0.09, 4, 10).translate(0, -0.17, 0.12), D]);
  for (let i = 0; i < 6; i++) list.push([ball(0.006, (i - 2.5) * 0.034, -0.108, Math.sqrt(0.126 * 0.126 - ((i - 2.5) * 0.034) ** 2)), S]);
  return still(u, list, 'rocket', { glow: 0.32, roughness: 0.45 });
}

// the window: a dark cabin, the frame with bolts, and the cat at its stick. Origin at the window's middle, facing +z
export function cockpit(u) {
  const g = new THREE.Group(); g.name = 'cockpit';
  const F = 0xc9d2e0, list = [[new THREE.CircleGeometry(0.098, 48).translate(0, 0, 0.001), 0x1c3a66], [new THREE.TorusGeometry(0.102, 0.014, 14, 56).translate(0, 0, 0.012), F]];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; list.push([ball(0.0055, Math.cos(a) * 0.102, Math.sin(a) * 0.102, 0.027), 0x5a6478]); }
  g.add(still(u, list, 'window', { glow: 0.3, roughness: 0.4 }));
  return g;
}
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const C = 0xf29a3a, S = 0xb8611c, M = 0xfff1dc, K = 0x1c1418, P = 0xf0938a, E = 0xa8d84a, list = [];
  list.push([ball(0.062, 0, 0, 0.03, 1.1, 0.95, 0.72), C]);
  for (const s of [-1, 1]) {
    list.push([new THREE.ConeGeometry(0.026, 0.05, 20).scale(1, 1, 0.6).rotateZ(-s * 0.38).translate(s * 0.043, 0.053, 0.035), C], [new THREE.ConeGeometry(0.013, 0.03, 16).scale(1, 1, 0.4).rotateZ(-s * 0.38).translate(s * 0.042, 0.052, 0.05), P]);
    list.push([ball(0.0165, s * 0.026, 0.004, 0.07, 1.05, 0.92, 0.5), E], [ball(0.0085, s * 0.026 + 0.004, 0.006, 0.0775, 0.8, 1.15, 0.5), K], [ball(0.0028, s * 0.026 + 0.008, 0.011, 0.082), 0xffffff]);
    list.push([tube([[s * 0.009, 0.0175, 0.079], [s * 0.027, 0.0185, 0.08], [s * 0.046, 0.018, 0.072]], 0.004), S]);   // level, lowered lids: concentrating
    for (const d of [-1, 0, 1]) list.push([tube([[s * 0.022, -0.026 + d * 0.004, 0.078], [s * 0.064, -0.026 + d * 0.011, 0.068]], 0.001), M]);
    list.push([ball(0.019, s * 0.013, -0.027, 0.064, 1, 0.8, 0.7), M]);
  }
  for (const [x, r] of [[0, 0], [-0.018, 0.25], [0.018, -0.25]]) list.push([new THREE.CapsuleGeometry(0.0035, 0.018, 3, 8).rotateZ(r).translate(x, 0.043, 0.07), S]);
  list.push([ball(0.0065, 0, -0.017, 0.082, 1.3, 0.9, 0.7), P], [tube([[-0.012, -0.034, 0.077], [-0.006, -0.038, 0.079], [0, -0.033, 0.08], [0.006, -0.038, 0.079], [0.012, -0.034, 0.077]], 0.0017), K]);
  g.add(still(u, list, 'cat-head', { glow: 0.35, roughness: 0.6 }));
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.09 * u, 40, 28).scale(1, 1, 0.75).translate(0, 0.004 * u, 0.035 * u), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.13, depthWrite: false }));
  helm.name = 'helmet'; helm.renderOrder = 3; g.add(helm);
  g.add(still(u, [[tube([[-0.066, 0.02, 0.092], [-0.05, 0.05, 0.092], [-0.02, 0.066, 0.092]], 0.0045), 0xffffff], [ball(0.006, -0.071, -0.001, 0.09), 0xffffff]], 'helmet-shine', { glow: 0.8 }));
  return g;
}
export function paws(u) {
  const list = [[tube([[-0.058, -0.075, 0.05], [0, -0.062, 0.075], [0.058, -0.075, 0.05]], 0.008), 0x3a4256]];
  for (const s of [-1, 1]) { list.push([ball(0.019, s * 0.045, -0.066, 0.073, 1, 0.85, 0.85), 0xfff1dc]); for (const d of [-0.006, 0.006]) list.push([tube([[s * 0.045 + d, -0.056, 0.085], [s * 0.045 + d, -0.068, 0.09]], 0.0016), 0xb8611c]); }
  return still(u, list, 'paws', { glow: 0.35 });
}

// a teardrop flame pointing down from the origin: three shells, the outer one faint
export function flame(u) {
  const g = new THREE.Group(); g.name = 'flame';
  for (const [r, len, col, op] of [[0.07, 0.19, 0xff5a1e, 0.45], [0.048, 0.14, 0xffa726, 0.85], [0.026, 0.085, 0xfff3b0, 1]]) {
    const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new THREE.Vector2(Math.max(0.0001, r * Math.sin(Math.PI * Math.min(1, 0.14 + k * 0.86)) ** 0.9 * (1 - 0.35 * k)) * u, -len * k * u)); }
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.name = 'flame-shell'; m.renderOrder = 2; g.add(m);
  }
  g.userData.flies = true; return g;
}

export function rock(u) {
  const geo = new THREE.SphereGeometry(0.075, 40, 28), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    let k = 1 + 0.17 * Math.sin(n.x * 3.1 + 1) * Math.sin(n.y * 3.7) + 0.11 * Math.sin(n.z * 5.3 + n.x * 4) + 0.04 * Math.sin(n.y * 11 + n.z * 9);
    for (const [a, b, c] of [[0.4, 0.5, 0.77], [-0.7, -0.2, 0.68], [0.3, -0.7, 0.65]]) { const q = n.distanceTo(new THREE.Vector3(a, b, c).normalize()) / 0.45; if (q < 1) k -= 0.14 * (1 - q * q); }
    v.multiplyScalar(k); p.setXYZ(i, v.x * 1.15, v.y * 0.9, v.z);
  }
  geo.computeVertexNormals();
  return still(u, [[geo, 0x8c7f8e]], 'rock', { glow: 0.12, roughness: 0.95 });
}

// a comet flying toward -x: bright head at the origin, long soft tail along +x
export function comet(u) {
  const g = new THREE.Group(); g.name = 'comet';
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.42 * u, 0.09 * u).translate(0.21 * u, 0, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; void main(){ float w = .08 + .4 * q.x; float a = (1. - smoothstep(.2, 1., abs(q.y - .5) / w)) * pow(1. - q.x, 1.3); gl_FragColor = vec4(.55, .85, 1., a);\n#include <colorspace_fragment>\n}' }));
  tail.name = 'comet-tail'; g.add(tail);
  g.add(still(u, [[ball(0.026, 0, 0, 0), 0xe8f8ff]], 'comet-head', { glow: 1 }));
  g.userData.flies = true; return g;
}
