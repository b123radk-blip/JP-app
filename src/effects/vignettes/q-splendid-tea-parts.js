// Props of q-splendid-tea: the tea room (mats, paper window, scroll, flower, iron kettle), the tea bowl and the kimonos.
import * as THREE from 'three';
import { still, ball, tube, pillow, lathe, ring, sheet } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const floorY = (z) => 0.02 + (0.28 - z) * 0.17;
const box = (w, h, d, x, y, z, e = 0.15) => pillow(w, h, d, e).translate(x, y, z);

export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const wall = [[box(1.2, 1.02, 0.03, 0.91, 0.6, -0.39, 0.06), 0x82603e], [box(1.24, 0.045, 0.06, 0.91, 1.12, -0.37), 0x2c1a10],
    [box(0.045, 1.04, 0.06, 0.31, 0.6, -0.37), 0x2c1a10], [box(0.04, 1.04, 0.06, 0.75, 0.6, -0.37), 0x2c1a10], [box(0.045, 1.04, 0.06, 1.51, 0.6, -0.37), 0x2c1a10]];
  for (let x = 0.34; x <= 0.72; x += 0.0933) wall.push([box(0.012, 0.66, 0.012, x, 0.62, -0.35), 0x3a2414]);
  for (let y = 0.29; y <= 0.96; y += 0.132) wall.push([box(0.4, 0.012, 0.012, 0.53, y, -0.348), 0x3a2414]);
  wall.push([box(0.42, 0.03, 0.05, 0.53, 0.28, -0.355), 0x2c1a10], [box(0.72, 0.035, 0.09, 1.14, 0.22, -0.34), 0x3a2012]);
  g.add(still(u, wall, 'walls', { glow: 0.2, roughness: 0.9 }));
  const paper = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 q; void main(){ float s = exp(-dot(q - vec2(.25,.45), q - vec2(.25,.45)) * 2.6);
      vec3 c = mix(vec3(.46,.20,.09), vec3(1.,.70,.36), s);
      c *= 1. - .22 * smoothstep(.03, 0., abs(q.y - .2 - q.x * .5 - .04 * sin(q.x * 19.))) * step(q.x, .62);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * u, 0.67 * u), paper); pane.position.set(0.53 * u, 0.625 * u, -0.362 * u); pane.name = 'paper'; g.add(pane);
  return g;
}

export function mats(u) {                                         // tatami with their dark cloth borders, leaning to the viewer
  const list = [], X = [0.16, 0.6, 1.05, 1.52];
  const flat = (x0, x1, z0, z1, lift) => sheet(1, 1, (s, t) => { const z = z1 + (z0 - z1) * t; return [x0 + (x1 - x0) * s, floorY(z) + lift, z]; });
  for (let i = 0; i < 3; i++) {
    list.push([flat(X[i], X[i + 1], -0.36, 0.28, 0), i % 2 ? 0xa8945a : 0xb6a266]);
    for (let k = 1; k < 26; k++) list.push([flat(X[i], X[i + 1], -0.36 + k * 0.0246, -0.352 + k * 0.0246, 0.0008), 0x98844c]);
  }
  for (const x of X) list.push([flat(x - 0.013, x + 0.013, -0.36, 0.28, 0.002), 0x1e3228]);
  list.push([sheet(1, 1, (s, t) => [0.147 + 1.386 * s, t * floorY(0.28), 0.28]), 0x4a3420]);
  return still(u, list, 'tatami', { glow: 0.2, roughness: 0.95 });
}

export function scroll(u) {                                       // a hanging scroll with a painted plum branch, origin at its middle
  const list = [[box(0.24, 0.66, 0.008, 0, 0, 0), 0x33483c], [box(0.19, 0.48, 0.008, 0, -0.005, 0.004), 0xe9dcc0],
    [tube([[-0.125, 0.33, 0.006], [0.125, 0.33, 0.006]], 0.012), 0x1e120a], [tube([[-0.14, -0.33, 0.006], [0.14, -0.33, 0.006]], 0.017), 0x1e120a],
    [tube([[-0.08, -0.17, 0.012], [-0.035, -0.07, 0.012], [-0.045, 0.02, 0.012], [0.02, 0.09, 0.012], [0.03, 0.18, 0.012]], 0.007), 0x2a1a14],
    [tube([[-0.04, -0.04, 0.012], [0.03, -0.01, 0.012], [0.065, 0.05, 0.012]], 0.0035), 0x2a1a14], [tube([[0.015, 0.085, 0.012], [-0.035, 0.14, 0.012]], 0.003), 0x2a1a14]];
  for (const [x, y] of [[0.066, 0.056], [0.032, 0.185], [-0.04, 0.147], [0.03, -0.008], [0.005, 0.135], [-0.06, 0.03]]) {
    for (let i = 0; i < 5; i++) list.push([ball(0.0095, x + Math.cos(i * 1.257) * 0.01, y + Math.sin(i * 1.257) * 0.01, 0.014, 1, 1, 0.3, 8), 0xc4384a]);
    list.push([ball(0.004, x, y, 0.019, 1, 1, 1, 6), 0xf0c040]);
  }
  return still(u, list, 'scroll', { glow: 0.3 });
}

export function flower(u) {                                       // one camellia in a narrow vase, origin at the foot
  const list = [[lathe([[0, 0], [0.038, 0.002], [0.055, 0.045], [0.042, 0.1], [0.018, 0.135], [0.024, 0.16], [0.017, 0.158]]), 0x2a2e38],
    [tube([[0, 0.14, 0], [-0.008, 0.21, 0.01], [-0.035, 0.26, 0.02]], 0.0045), 0x3a5a24]];
  for (const [x, y, a] of [[0.022, 0.2, 0.5], [-0.05, 0.215, -0.7]]) list.push([ball(0.033, 0, 0, 0, 1.2, 0.55, 0.2, 14).rotateZ(a).translate(x, y, 0.012), 0x2f6a30]);
  for (let i = 0; i < 6; i++) list.push([ball(0.027, -0.038 + Math.cos(i * 1.047) * 0.022, 0.268 + Math.sin(i * 1.047) * 0.022, 0.026, 1, 1, 0.45, 14), i % 2 ? 0xd8283c : 0xc41c34]);
  list.push([ball(0.013, -0.038, 0.268, 0.04, 1, 1, 0.7, 12), 0xf4c838]);
  return still(u, list, 'flower', { glow: 0.32, roughness: 0.6 });
}

export function kettle(u) {                                       // an iron kettle on a round brazier with glowing coals
  const list = [[lathe([[0, 0], [0.07, 0.004], [0.086, 0.05], [0.082, 0.085], [0.062, 0.082], [0.06, 0.066], [0, 0.064]]), 0x5a3a28],
    [lathe([[0, 0.092], [0.052, 0.095], [0.078, 0.125], [0.074, 0.16], [0.045, 0.185], [0, 0.188]]), 0x23242a], [ring(0.046, 0.005, 0, 0.183, 0), 0x33343c],
    [ball(0.014, 0, 0.2, 0), 0x6a4a2a], [tube([[0.062, 0.13, 0], [0.095, 0.148, 0], [0.112, 0.18, 0]], 0.012), 0x23242a],
    [tube([[-0.06, 0.165, 0], [-0.05, 0.235, 0], [0, 0.262, 0], [0.05, 0.235, 0], [0.06, 0.165, 0]], 0.0065), 0x3a3a42]];
  for (let i = 0; i < 14; i++) list.push([ball(0.0042, Math.cos(i * 0.6) * 0.078, 0.14 + rand(i, 2) * 0.02, Math.sin(i * 0.6) * 0.078, 1, 1, 1, 6), 0x44454e]);
  const g = still(u, list, 'kettle', { glow: 0.14, roughness: 0.45 });
  return g;
}

// the tea bowl: hand-shaped, a little uneven, black with a rust and blue glaze running down. Origin in its middle.
export function teaBowl(u) {
  const P = [[0, -0.058], [0.042, -0.06], [0.044, -0.048], [0.072, -0.04], [0.09, -0.01], [0.092, 0.03], [0.089, 0.056], [0.083, 0.062], [0.078, 0.055], [0.08, 0.02], [0.06, -0.02], [0, -0.028]];
  const geo = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), 56), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.035 * Math.sin(2 * a + 1) + 0.022 * Math.sin(3 * a);
    p.setXYZ(i, x * k * u, (y + (y > 0.02 ? 0.006 * Math.sin(2 * a) + 0.003 * Math.sin(5 * a) : 0)) * u, z * k * u);
    const drip = 0.018 - 0.03 * Math.max(0, Math.sin(a * 2.0 + 0.4)) - 0.012 * Math.max(0, Math.sin(a * 7));
    c.set(y > drip && Math.hypot(x, z) > 0.082 ? 0x8a4a22 : y < -0.042 ? 0x8a6a50 : 0x1c1416);
    if (y > drip + 0.022 && Math.sin(a * 3 + 2) > 0.2) c.set(0x3e7890);
    if (rand(i, 3) > 0.94 && y > -0.03) c.set(0xc89a58);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const bowl = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x241410, side: THREE.DoubleSide }));
  bowl.name = 'tea-bowl';
  const foam = [[ball(0.081, 0, 0, 0, 1, 0.06, 1, 40), 0x86c22c]];
  for (let i = 0; i < 46; i++) { const a = rand(i, 1) * 6.28, r = Math.sqrt(rand(i, 2)) * 0.068; foam.push([ball(0.004 + rand(i, 3) * 0.005, Math.cos(a) * r, 0.004, Math.sin(a) * r, 1, 0.55, 1, 8), i % 3 ? 0xb4e048 : 0xe0f49a]); }
  const tea = still(u, foam, 'tea', { glow: 0.5, roughness: 0.6 }); tea.position.y = 0.04 * u; bowl.add(tea);
  return { bowl, tea };
}

// a kimono over a kneeling toy person (w = the person's u): the lap, the body with crossed collar and sash, two sleeves
export function kimono(w, { color, lining = 0xf2ece0, sash }) {
  const lap = still(w, [[pillow(0.25, 0.17, 0.31, 0.68).translate(0, 0.045, 0.065), color], [pillow(0.21, 0.07, 0.12, 0.8).translate(0, 0.085, 0.14), color],], 'kimono-lap', { glow: 0.24, roughness: 0.9 });
  const body = still(w, [[lathe([[0.108, -0.02], [0.102, 0.04], [0.095, 0.08], [0.11, 0.16], [0.103, 0.205], [0.07, 0.24], [0.04, 0.252]], 0.78), color],
    [lathe([[0.102, 0.028], [0.106, 0.035], [0.104, 0.09], [0.098, 0.096]], 0.8), sash],
    [tube([[-0.038, 0.248, 0.035], [-0.012, 0.2, 0.08], [0.03, 0.135, 0.088], [0.052, 0.1, 0.082]], 0.01), lining],
    [tube([[0.038, 0.248, 0.035], [0.016, 0.2, 0.084], [-0.004, 0.172, 0.092]], 0.01), lining]], 'kimono-body', { glow: 0.24, roughness: 0.9 });
  const sleeves = [1, -1].map((s) => ({ s, m: still(w, [[pillow(0.062, 0.1, 1, 0.55).translate(0, -0.022, 0), color]], 'kimono-sleeve', { glow: 0.24, roughness: 0.9 }) }));
  return { lap, body, sleeves };
}
