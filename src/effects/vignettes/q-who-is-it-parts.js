// どなた: the night hallway. Wall with a door hole, the door with its frosted glass (the shadow is drawn by the shader),
// the porch beyond, the lady's candle and belt, the postman's parcels and potted plant.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const DOOR = { x0: 0.37, x1: 0.93, top: 1.06, z: -0.1, gy: 0.3, gw: 0.42, gh: 0.69 };

export function hallway(u) {   // in plan coordinates: place at L(0, 0, 0)
  const g = new THREE.Group(); g.name = 'hallway';
  const { x0, x1, top, z } = DOOR, lo = 0.21, hi = 1.43, H = 1.16, zw = z - 0.02;
  const piece = (a, b, c, d) => rbox(b - a, d - c, 0.035, 0.004).translate((a + b) / 2, (c + d) / 2, zw);
  g.add(solid(u, mat.plaster(u, 0x452c38), 'hall-wall', piece(lo, x0, 0, H), piece(x1, hi, 0, H), piece(x0, x1, top, H)));
  const stripes = [];
  for (let x = x1 + 0.07; x < hi - 0.02; x += 0.075) stripes.push(rbox(0.014, H - 0.36, 0.004, 0.001).translate(x, 0.34 + (H - 0.36) / 2, z));
  g.add(solid(u, mat.plaster(u, 0x573846), 'hall-stripes', ...stripes));
  g.add(solid(u, mat.wood(u, 0x3a221a, { along: 'y' }), 'hall-wood',
    rbox(hi - x1, 0.3, 0.02, 0.006).translate((x1 + hi) / 2, 0.15, z + 0.004), rbox(hi - x1, 0.025, 0.04, 0.008).translate((x1 + hi) / 2, 0.31, z + 0.01),
    rbox(x0 - lo, 0.3, 0.02, 0.006).translate((lo + x0) / 2, 0.15, z + 0.004), rbox(0.045, top + 0.03, 0.055, 0.012).translate(x0 - 0.022, (top + 0.03) / 2, z),
    rbox(0.045, top + 0.03, 0.055, 0.012).translate(x1 + 0.022, (top + 0.03) / 2, z), rbox(x1 - x0 + 0.09, 0.045, 0.06, 0.012).translate((x0 + x1) / 2, top + 0.022, z)));
  g.add(still(u, [[rbox(0.17, 0.21, 0.02, 0.008).translate(1.27, 0.86, z + 0.01), 0x9a7434], [rbox(0.13, 0.17, 0.008, 0.002).translate(1.27, 0.86, z + 0.022), 0x27384a],
    [ball(0.028, 1.29, 0.89, z + 0.026, 1, 1, 0.2), 0xd8d2b0], [ball(0.06, 1.25, 0.79, z + 0.025, 1.05, 0.5, 0.1), 0x1c2a26]], 'hall-picture', { glow: 0.14 }));
  const floor = solid(u, mat.wood(u, 0x2c1a14, { along: 'x' }), 'hall-floor', rbox(hi - lo, 0.02, 0.34, 0.004).translate((lo + hi) / 2, -0.012, 0.06));
  g.add(floor);
  g.add(still(u, [[pillow(0.52, 0.012, 0.19, 0.3).translate(0.68, 0.006, 0.07), 0x6e2a2a], [pillow(0.42, 0.014, 0.13, 0.3).translate(0.68, 0.007, 0.07), 0x9a5a3a]], 'hall-rug', { glow: 0.1 }));
  return g;
}

const GLASS = `uniform float w0, w1, w2, w3, dark, turn, fist, knock; uniform vec2 size; varying vec2 q;
  float circ(vec2 p, vec2 c, float r){ return length(p - c) - r; }
  float box(vec2 p, vec2 c, vec2 h, float r){ vec2 d = abs(p - c) - h + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
  float seg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
  void main(){
    vec2 p = vec2((q.x - 0.5) * size.x, q.y * size.y);
    // frosted glass: a warm porch light behind it, a pebbled grain
    vec2 g = p * 95.0; float grain = sin(g.x + 1.7 * sin(g.y * 0.7)) * sin(g.y + 1.3 * sin(g.x * 0.9));
    float lamp = exp(-6.0 * length(p - vec2(0.05, 0.56)));
    vec3 light = mix(vec3(0.50, 0.52, 0.50), vec3(0.96, 0.76, 0.42), smoothstep(0.0, 0.55, q.y)) + lamp * vec3(0.28, 0.24, 0.14) + grain * 0.025;
    vec2 s = vec2(p.x * (1.0 + 0.9 * turn), p.y) + grain * 0.0025;
    float body = box(s, vec2(0.0, 0.11), vec2(0.115, 0.17), 0.085);
    // tall hat
    float a = min(body, min(circ(s, vec2(0.0, 0.34), 0.075), min(box(s, vec2(0.0, 0.52), vec2(0.056, 0.14), 0.012), box(s, vec2(0.0, 0.40), vec2(0.115, 0.014), 0.012))));
    // round and wide
    float b = min((length((s - vec2(0.0, 0.17)) / vec2(0.2, 0.21)) - 1.0) * 0.2, min(circ(s, vec2(0.0, 0.42), 0.072), circ(s, vec2(0.0, 0.505), 0.022)));
    // antlers
    vec2 m = vec2(abs(s.x), s.y);
    float c = min(box(s, vec2(0.0, 0.1), vec2(0.105, 0.17), 0.08), circ(s, vec2(0.0, 0.33), 0.072));
    c = min(c, min(seg(m, vec2(0.035, 0.39), vec2(0.12, 0.50), 0.017), seg(m, vec2(0.12, 0.50), vec2(0.165, 0.64), 0.015)));
    c = min(c, min(seg(m, vec2(0.09, 0.46), vec2(0.065, 0.58), 0.012), seg(m, vec2(0.135, 0.545), vec2(0.195, 0.57), 0.011)));
    // three heads
    float d = min(box(s, vec2(0.0, 0.09), vec2(0.17, 0.16), 0.085), circ(s, vec2(0.0, 0.40), 0.066));
    d = min(d, min(circ(m, vec2(0.135, 0.31), 0.058), seg(m, vec2(0.09, 0.2), vec2(0.135, 0.3), 0.025)));
    d = min(d, seg(s, vec2(0.0, 0.24), vec2(0.0, 0.38), 0.028));
    float sum = max(w0 + w1 + w2 + w3, 0.001), sd = (a * w0 + b * w1 + c * w2 + d * w3) / sum;
    float shade = (1.0 - smoothstep(-0.008, 0.012, sd)) * dark;
    float hand = (1.0 - smoothstep(-0.004, 0.02 - 0.015 * knock, circ(p, vec2(-0.105, 0.19), 0.043))) * fist;
    hand = max(hand, (1.0 - smoothstep(-0.008, 0.012, seg(p, vec2(-0.1, 0.17), vec2(-0.05, 0.09), 0.026))) * fist);
    vec3 col = mix(light, vec3(0.07, 0.06, 0.09), max(shade * 0.93, hand * (0.85 + 0.12 * knock)));
    col += knock * fist * vec3(0.22, 0.18, 0.1) * (1.0 - smoothstep(0.0, 0.012, abs(circ(p, vec2(-0.105, 0.19), 0.075))));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;

export function door(u) {   // the hinge at the group's origin, the leaf toward +x
  const { x0, x1, top, gy, gw, gh } = DOOR, w = x1 - x0, side = (w - gw) / 2, g = new THREE.Group(); g.name = 'door';
  g.add(solid(u, mat.wood(u, 0x6a3a26, { along: 'y' }), 'door-wood',
    rbox(side, top, 0.035, 0.006).translate(side / 2, top / 2, 0), rbox(side, top, 0.035, 0.006).translate(w - side / 2, top / 2, 0),
    rbox(gw, gy, 0.035, 0.006).translate(w / 2, gy / 2, 0), rbox(gw, top - gy - gh, 0.035, 0.004).translate(w / 2, (top + gy + gh) / 2, 0),
    rbox(gw - 0.06, gy - 0.1, 0.014, 0.006).translate(w / 2, gy / 2, 0.022),
    rbox(gw + 0.02, 0.018, 0.02, 0.006).translate(w / 2, gy - 0.004, 0.022), rbox(gw + 0.02, 0.018, 0.02, 0.006).translate(w / 2, gy + gh + 0.004, 0.022),
    rbox(0.018, gh, 0.02, 0.006).translate(side - 0.004, gy + gh / 2, 0.022), rbox(0.018, gh, 0.02, 0.006).translate(w - side + 0.004, gy + gh / 2, 0.022)));
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xc9a04a, roughness: 0.3, metalness: 0.55, emissive: 0x3a2a0a }), 'door-brass',
    new THREE.SphereGeometry(0.022, 20, 14).translate(w - 0.033, 0.46, 0.05), new THREE.CylinderGeometry(0.008, 0.008, 0.04, 12).rotateX(Math.PI / 2).translate(w - 0.033, 0.46, 0.03),
    rbox(0.11, 0.022, 0.008, 0.004).translate(w / 2, gy - 0.045, 0.031)));
  const uni = Object.fromEntries(['w0', 'w1', 'w2', 'w3', 'dark', 'turn', 'fist', 'knock'].map((k) => [k, { value: 0 }]));
  uni.size = { value: new THREE.Vector2(gw, gh) };
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(gw * u, gh * u), new THREE.ShaderMaterial({ uniforms: uni, fragmentShader: GLASS,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }' }));
  pane.name = 'door-glass'; pane.position.set((w / 2) * u, (gy + gh / 2) * u, 0.008 * u); g.add(pane);
  return { g, uni };
}

export function porch(u) {   // the night outside, seen only through the open door
  const geo = new THREE.PlaneGeometry(0.66 * u, 1.1 * u, 1, 8), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.set(0x1a2444).lerp(new THREE.Color(0x6a78a8), Math.max(0, p.getY(i) / (0.55 * u))); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); m.name = 'porch'; return m;
}

export function candle(u) {   // the hand's place at the origin
  const g = new THREE.Group(); g.name = 'candle';
  g.add(still(u, [[lathe([[0, 0], [0.036, 0], [0.056, 0.014], [0.05, 0.018], [0.032, 0.01], [0, 0.01]]), 0xd8a84a], [ring(0.022, 0.006, 0.058, 0.012, 0), 0xd8a84a],
    [lathe([[0, 0.008], [0.019, 0.008], [0.018, 0.1], [0.012, 0.106], [0, 0.102]]), 0xf6ecd4], [ball(0.007, 0.016, 0.085, 0.006, 1, 2, 1), 0xf6ecd4]], 'candle-holder', { glow: 0.35 }));
  const flame = new THREE.Mesh(lathe([[0, 0], [0.013, 0.01], [0.015, 0.022], [0.008, 0.04], [0, 0.056]], 1, 18).scale(u, u, u), new THREE.MeshBasicMaterial({ color: 0xffd86a }));
  flame.name = 'flame'; flame.position.y = 0.108 * u; g.add(flame);
  return { g, flame };
}
export function belt(u) {   // for an adult's torso
  return still(u, [[ring(0.087, 0.012, 0, 0.075, 0, 0.86), 0xe9d9b8], [ball(0.018, 0.02, 0.072, 0.082), 0xe9d9b8], [tube([[0.02, 0.07, 0.085], [0.032, 0.02, 0.098], [0.036, -0.045, 0.105]], 0.008), 0xe9d9b8],
    [tube([[-0.05, 0.245, 0.055], [-0.02, 0.17, 0.09], [0.012, 0.09, 0.087]], 0.009), 0xe9d9b8], [tube([[0.05, 0.245, 0.055], [0.04, 0.18, 0.084], [0.012, 0.09, 0.087]], 0.009), 0xe9d9b8]], 'belt', { glow: 0.2 });
}
export function parcels(u) {   // a tower that starts at y = 0, with a potted plant on top
  const list = [], box = (w, h, y, x, c, a) => {
    list.push([pillow(w, h, 0.09, 0.14).rotateY(a).translate(x, y + h / 2, 0), c], [rbox(0.016, h + 0.004, 0.094, 0.003).rotateY(a).translate(x, y + h / 2, 0), 0x8a5a30]);
    return y + h;
  };
  let y = box(0.19, 0.095, 0, 0, 0xc8965a, 0.15);
  y = box(0.15, 0.085, y, 0.015, 0xe0b878, -0.2);
  y = box(0.17, 0.065, y, -0.008, 0xb8844e, 0.1);
  y = box(0.11, 0.08, y, 0.01, 0xd8a868, -0.1);
  list.push([lathe([[0, 0], [0.03, 0], [0.044, 0.06], [0.05, 0.062], [0.05, 0.074], [0, 0.07]]).translate(0.01, y, 0), 0xc4603a]);
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.42;
    list.push([ball(0.022, 0.01 + Math.sin(a) * 0.056, y + 0.07 + Math.cos(a) * 0.066, (i % 2) * 0.02 - 0.01, 0.6, 1.7, 0.35).translate(0, 0, 0), i % 2 ? 0x4f9a4a : 0x3a7a3c]);
  }
  list.push([ball(0.02, 0.012, y + 0.16, 0.015), 0xe8506a]);
  return still(u, list, 'parcels', { glow: 0.35 });
}
