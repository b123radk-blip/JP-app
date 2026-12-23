// Props of q-coffee-pour: the wooden counter, the glass mug with its coffee, the ceramic cone with paper and grounds,
// the black gooseneck kettle, the beans, the thin streams and the steam.
import * as THREE from 'three';
import { still } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const TOP = 0.07, MR = 0.23, MH = 0.46, FULL = 0.37, LOW = 0.035;   // counter top, mug radius and height, coffee heights
const V2 = (r, y) => new THREE.Vector2(r, y), V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const lathe = (u, pts, seg = 56) => new THREE.LatheGeometry(pts.map(([r, y]) => V2(r * u, y * u)), seg);
const tube = (u, pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(p[0] * u, p[1] * u, (p[2] || 0) * u))), n, r * u, 16, false);
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; return o; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const VS = 'varying vec3 vN, vV, vP; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; vP = position; gl_Position = projectionMatrix * m; }';

export function counter(u) {
  const W = 256, H = 64, d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, g = Math.sin(y * 0.9 + 2.4 * Math.sin(x * 0.035 + rand(y >> 3, 1) * 6) + rand(y >> 1, 2) * 2), k = 0.8 + 0.2 * g + (rand(x + y * W, 3) - 0.5) * 0.16 - ((y % 21) < 1 ? 0.35 : 0);
    d.set([128 * k, 74 * k, 42 * k, 255], i);
  }
  const map = new THREE.DataTexture(d, W, H); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  const s = new THREE.Shape(), w = 0.66, h = 0.33, r = 0.03;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.055, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 8 });
  g.rotateX(-Math.PI / 2).translate(0, 0.002, 0).scale(u, u, u);
  const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (1.3 * u) + 0.5, (p.getZ(i) + p.getY(i)) / (0.66 * u) + 0.5);
  return mesh(g, std(0xffffff, { map, roughness: 0.38, emissive: 0x2a1a10, emissiveMap: map }), 'counter');
}

// thin clear glass: faint in the middle, bright at the edges, two upright streaks of window light
const glassMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uO: { value: 1 } }, vertexShader: VS,
  fragmentShader: `uniform float uO; varying vec3 vN, vV, vP; void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float f = 1. - abs(dot(n, normalize(vV)));
    float s = exp(-pow((n.x + .62) / .07, 2.)) * .75 + exp(-pow((n.x - .78) / .04, 2.)) * .4;
    gl_FragColor = vec4(mix(vec3(.8, .9, .92), vec3(1.), s), (.05 + .6 * f * f * f + (gl_FrontFacing ? s * .6 : 0.)) * uO); }` });

export function glassMug(u) {
  const g = new THREE.Group(); g.name = 'mug'; const glass = glassMat();
  const body = mesh(lathe(u, [[0.001, 0.004], [MR - 0.03, 0.004], [MR - 0.008, 0.012], [MR, 0.035], [MR, MH - 0.008], [MR - 0.004, MH], [MR - 0.011, MH - 0.006], [MR - 0.012, 0.04], [MR - 0.03, 0.028], [0.001, 0.028]]), glass, 'glass'); body.renderOrder = 4; g.add(body);
  const edge = std(0xdcefef, { roughness: 0.08, transparent: true, opacity: 0.75, emissive: 0x33474a });
  const rim = mesh(new THREE.TorusGeometry((MR - 0.005) * u, 0.008 * u, 10, 72).rotateX(Math.PI / 2).translate(0, MH * u, 0), edge, 'rim');
  const foot = mesh(new THREE.TorusGeometry((MR - 0.012) * u, 0.01 * u, 10, 72).rotateX(Math.PI / 2).translate(0, 0.016 * u, 0), edge, 'foot');
  const grip = mesh(tube(u, [[MR - 0.01, 0.35], [MR + 0.07, 0.355], [MR + 0.11, 0.27], [MR + 0.09, 0.15], [MR - 0.01, 0.1]], 0.022), std(0xcfe6e8, { roughness: 0.06, transparent: true, opacity: 0.55, emissive: 0x2a3c3e }), 'handle');
  grip.rotation.y = -0.25; grip.renderOrder = 5; g.add(rim, foot, grip);
  return g;
}

// coffee: nearly black, mahogany where the light comes through at the edges; its top has a golden rim of foam
export function coffee(u) {
  const g = new THREE.Group(); g.name = 'coffee'; const R = MR - 0.016;
  const side = new THREE.ShaderMaterial({ uniforms: { uO: { value: 1 }, uH: { value: 0.3 }, uU: { value: u } }, vertexShader: VS,
    fragmentShader: `uniform float uO, uH, uU; varying vec3 vN, vV, vP; void main(){ vec3 n = normalize(vN); float f = 1. - abs(dot(n, normalize(vV)));
      vec3 c = mix(vec3(.075, .022, .004), vec3(.62, .2, .03), pow(f, 1.7)); c += vec3(.3, .11, .02) * exp(-pow((n.x - .55) / .22, 2.));
      c += vec3(.5, .35, .25) * exp(-pow((n.x + .55) / .05, 2.)); float d = (1. - vP.y / uU) * uH, a = atan(vP.x, vP.z), edge = .042 + .0025 * sin(a * 9.) + .002 * sin(a * 23. + 1.);
      float foam = smoothstep(edge, edge - .008, d); c = mix(c, mix(vec3(.5, .25, .07), vec3(.86, .6, .28), smoothstep(.032, .004, d)) * (.75 + .25 * n.z + .08 * sin(a * 61.) * sin(d * 520.)), foam * smoothstep(.03, .08, uH));
      gl_FragColor = vec4(c, uO); }` });
  const body = mesh(new THREE.CylinderGeometry(R * u, R * u, u, 56, 1, true).translate(0, u / 2, 0), side, 'liquid');
  const top = new THREE.ShaderMaterial({ uniforms: { uO: { value: 1 }, uF: { value: 0 }, uR: { value: R * u }, uT: { value: 0 } }, vertexShader: VS,
    fragmentShader: `uniform float uO, uF, uR, uT; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
      void main(){ float r = length(vP.xz) / uR, a = atan(vP.z, vP.x);
        vec3 c = mix(vec3(.035, .012, .004), vec3(.16, .06, .015), smoothstep(.2, .9, r));
        c += vec3(.55, .42, .3) * exp(-pow(length(vP.xz / uR - vec2(-.35, -.3)) / .16, 2.)) * .5;
        vec2 q = vP.xz / uR * 17., id = floor(q); float b = smoothstep(.5, .15, length(fract(q) - .5) * (1. + h(id)));
        float ring = smoothstep(.8 - .05 * sin(a * 5. + 1.) - .03 * sin(a * 11.), .93, r);
        c = mix(c, vec3(.78, .5, .2) + b * .2, clamp(ring + b * smoothstep(.62, .85, r) * .8, 0., 1.) * uF);
        gl_FragColor = vec4(c, uO); }` });
  const lid = mesh(new THREE.CircleGeometry(R * u, 56).rotateX(-Math.PI / 2), top, 'surface');
  g.add(body, lid);
  return { group: g, top: top.uniforms, set(level) { side.uniforms.uH.value = Math.max(0.001, level - LOW); body.scale.y = Math.max(0.001, level - LOW); body.position.y = LOW * u; lid.position.y = level * u; g.visible = level > LOW + 0.004; } };
}

// the ceramic cone on its base plate, with the handle at the right; the paper and the grounds in it
export const CONE = 1.08, CONE_GRIP = [0.29 * CONE, 0.14 * CONE];
export function cone(u) {
  const g = new THREE.Group(); g.name = 'cone'; g.scale.setScalar(CONE);
  const pot = std(0xe6d9c2, { roughness: 0.22, emissive: 0x2a2318 });
  g.add(mesh(lathe(u, [[0.001, -0.035], [0.045, -0.035], [0.055, 0], [0.21, 0], [0.222, 0.014], [0.21, 0.028], [0.105, 0.032], [0.125, 0.07], [0.215, 0.23], [0.212, 0.245], [0.198, 0.244], [0.11, 0.07], [0.02, 0.045]]), pot, 'dripper'));
  g.add(mesh(tube(u, [[0.19, 0.215], [0.27, 0.225], [0.295, 0.14], [0.27, 0.07], [0.13, 0.075]], 0.022), pot, 'conehandle'));
  g.add(mesh(new THREE.TorusGeometry(0.194 * u, 0.006 * u, 8, 64).rotateX(Math.PI / 2).translate(0, 0.19 * u, 0), std(0x8a4a2c, { roughness: 0.3 }), 'band'));
  const paper = lathe(u, [[0.19, 0.215], [0.204, 0.245], [0.213, 0.274]], 72), p = paper.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.022 * Math.sin(a * 30) * (p.getY(i) / u - 0.2) * 12; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  paper.computeVertexNormals();
  g.add(mesh(paper, std(0xfaf6ec, { roughness: 0.9, side: THREE.DoubleSide, emissive: 0x3a382f }), 'paper'));
  const dome = new THREE.SphereGeometry(0.198 * u, 56, 20, 0, Math.PI * 2, 0, Math.PI / 2), q = dome.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = q.getY(i) > 0.004 * u ? 1 + (rand(Math.round(q.getX(i) * 997 / u), Math.round(q.getZ(i) * 991 / u)) - 0.5) * 0.3 : 1; q.setY(i, q.getY(i) * k); }
  dome.computeVertexNormals();
  const soil = std(0x6b3d20, { roughness: 0.95 }), grounds = mesh(dome, soil, 'grounds'); grounds.position.y = 0.258 * u; g.add(grounds);
  const n = 60, foam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018 * u, 12, 10), std(0xd9a066, { roughness: 0.25, emissive: 0x2c1808 }), n); foam.name = 'bloom'; foam.frustumCulled = false; g.add(foam);
  const dry = new THREE.Color(0x7a4624), wet = new THREE.Color(0x341a0b), M = new THREE.Matrix4(), S = V3(0, 0), P = V3(0, 0), Q = new THREE.Quaternion();
  g.userData.bloom = (wetness, swell, fizz, phase) => {
    soil.color.copy(dry).lerp(wet, wetness); soil.roughness = 0.95 - 0.6 * wetness;
    const h = 0.3 + 0.2 * swell; grounds.scale.y = h;
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt(rand(i, 4)) * 0.15, a = rand(i, 5) * 6.283, y = 0.258 + h * Math.sqrt(Math.max(0, 0.198 ** 2 - r * r));
      const s = fizz * (0.35 + rand(i, 6)) * (0.8 + 0.2 * Math.sin(phase * 6.283 * (3 + (i % 3)) + i));
      foam.setMatrixAt(i, M.compose(P.set(r * Math.cos(a) * u, y * u, r * Math.sin(a) * u), Q, S.setScalar(s)));
    }
    foam.instanceMatrix.needsUpdate = true;
  };
  return g;
}

// origin: the middle of the handle's upright bar (where the hand holds it); the spout reaches to the left
export const SPOUT = [-0.5, 0.045];
export function kettle(u) {
  const g = new THREE.Group(); g.name = 'kettle';
  const black = std(0x1d1d22, { roughness: 0.26, metalness: 0.55, emissive: 0x050507 }), steel = std(0x9a9a9e, { roughness: 0.25, metalness: 0.55 });
  g.add(mesh(lathe(u, [[0.001, -0.14], [0.13, -0.14], [0.145, -0.128], [0.14, -0.09], [0.115, 0.02], [0.095, 0.065], [0.08, 0.08], [0.001, 0.082]]).translate(-0.22 * u, 0, 0), black, 'body'));
  g.add(mesh(lathe(u, [[0.082, 0.078], [0.078, 0.092], [0.04, 0.108], [0.001, 0.11]]).translate(-0.22 * u, 0, 0), black, 'lid'));
  g.add(mesh(new THREE.SphereGeometry(0.028 * u, 20, 14).scale(1, 0.8, 1).translate(-0.22 * u, 0.128 * u, 0), std(0x7a4a28, { roughness: 0.4 }), 'knob'));
  g.add(mesh(new THREE.TorusGeometry(0.14 * u, 0.006 * u, 8, 64).rotateX(Math.PI / 2).translate(-0.22 * u, -0.128 * u, 0), steel, 'footring'));
  g.add(mesh(tube(u, [[-0.14, 0.055], [-0.06, 0.098], [-0.008, 0.088], [0, 0.04], [0, -0.05], [-0.008, -0.092], [-0.05, -0.105], [-0.12, -0.095]], 0.022, 64), black, 'handle'));
  g.add(mesh(tube(u, [[-0.33, -0.105], [-0.4, -0.09], [-0.415, -0.02], [-0.43, 0.05], [-0.465, 0.075], [-0.5, 0.045]], 0.015, 56), black, 'spout'));
  g.add(mesh(new THREE.SphereGeometry(0.03 * u, 16, 12).translate(-0.345 * u, -0.102 * u, 0), black, 'root'));
  return g;
}

export function beans(u, spots) {
  const list = [], put = (geo, x, y, z, yaw, tilt, c) => list.push([geo.scale(1.25, 1.25, 1.25).rotateZ(tilt).rotateY(yaw).translate(x, y, z), c]);
  spots.forEach(([x, z, lift], i) => {
    const yaw = rand(i, 1) * 6.3, tilt = (rand(i, 2) - 0.5) * (lift ? 0.7 : 0.25), y = TOP + 0.028 + lift * 1.2, c = [0x6a3518, 0x52260f, 0x7c4220][i % 3];
    put(new THREE.SphereGeometry(0.044, 20, 14).scale(1, 0.56, 0.72), x, y, z, yaw, tilt, c);
    put(tube(1, [[-0.035, 0.018], [-0.015, 0.025, 0.006], [0.015, 0.025, -0.006], [0.035, 0.018]], 0.0048, 16), x, y, z, yaw, tilt, 0x1a0903);
  });
  return still(u, list, 'beans', { glow: 0.12, roughness: 0.28 });
}

// a thin liquid thread from uA to uB (bent like a falling stream); uHead / uTail 0..1 how much of it is there
export function stream(u, color, r, name, shine = 0.6) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uO: { value: 1 }, uA: { value: V3(0, 0) }, uB: { value: V3(0, 0) }, uR: { value: r * u }, uT: { value: 0 }, uHead: { value: 0 }, uTail: { value: 0 }, uW: { value: 0.0025 * u }, uC: { value: new THREE.Color(color) }, uS: { value: shine } },
    vertexShader: `uniform vec3 uA, uB; uniform float uR, uT, uHead, uTail, uW; varying vec3 vN; varying float vF;
      void main(){ float f = mix(uTail, uHead, .5 - position.y); vF = f; vec3 c = mix(uA, uB, f); c.x = mix(uA.x, uB.x, f * (1.7 - .7 * f)); c.y = mix(uA.y, uB.y, f * (.45 + .55 * f));
        c.x += uW * sin(f * 7. - uT * 6.283) * f; float r = uR * (1. - .25 * f + .04 * sin(f * 19. - uT * 12.566));
        vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(c + vec3(position.x * r, 0., position.z * r), 1.); }`,
    fragmentShader: `uniform vec3 uC; uniform float uO, uS; varying vec3 vN; void main(){ vec3 n = normalize(vN); float e = 1. - abs(n.z);
      gl_FragColor = vec4(uC * (.8 + .7 * e) + vec3(.9) * exp(-pow((n.x + .45) / .2, 2.)) * uS, (.78 + .22 * max(e, uS)) * uO); }` });
  const o = mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 32, true), m, name); o.frustumCulled = false; o.userData.flies = true; o.renderOrder = 2; return o;
}

export function steam(u, w, h, n, name) {
  const m = mesh(new THREE.PlaneGeometry(w * u, h * u).translate(0, h / 2 * u, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uO: { value: 1 }, uN: { value: n } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, uO, uN; varying vec2 vP;
      void main(){ float y = vP.y, sum = 0., x = vP.x * uN, id = floor(x), p = uT * 6.2831853;
        for (int j = -1; j <= 1; j++) { float i = id + float(j); if (i < 0. || i > uN - 1.) continue; float s = i * 2.4;
          for (int k = 0; k < 2; k++) { float q = s + float(k) * 2.1, c = i + .5 + (.08 + .4 * y) * sin(y * 5. - p * 4. + q) + .14 * y * sin(y * 11. - p * 7. + q * 1.7), d = (x - c) / (.06 + .2 * y);
            sum += exp(-d * d) * (.55 + .45 * sin(y * 7. - p * 5. + q * 3.)); } }
        float a = sum * smoothstep(0., .14, y) * pow(max(0., 1. - y), 1.4) * smoothstep(0., .08, vP.x) * smoothstep(1., .92, vP.x) * .7 * uO;
        gl_FragColor = vec4(vec3(1., .97, .93), min(a, .8)); }` }), name);
  m.userData.flies = true; m.renderOrder = 6; return m;
}

// fades a whole object (0..1), and hides it at 0
export function fader(o) {
  const mats = [];
  o.traverse((c) => { if (c.material) mats.push([c.material, c.material.opacity, c.material.transparent]); });
  return (a) => {
    o.visible = a > 0.005;
    for (const [m, op, tr] of mats) {
      const t = tr || a < 0.995; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      if (m.uniforms?.uO) m.uniforms.uO.value = a; else m.opacity = op * a;
    }
  };
}
