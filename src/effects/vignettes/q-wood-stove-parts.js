// Props of q-wood-stove: the cast-iron stove and its fire, the kettle, the split logs, the cabin's log wall and floor,
// the window with the storm and the frost, and the knitted sleeves.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const SX = 0.7, WIN = { x: 1.17, y: 0.73, w: 0.34, h: 0.34, z: -0.38 };
const iron = () => new THREE.MeshPhysicalMaterial({ color: 0x121217, roughness: 0.4, metalness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.35 });
const cyl = (r0, r1, h, seg = 32) => new THREE.CylinderGeometry(r0, r1, h, seg);
const arch = (w, h, s = new THREE.Shape()) => { const r = w / 2; s.moveTo(-r, -h / 2); s.lineTo(r, -h / 2); s.lineTo(r, h / 2 - r * 0.7); s.bezierCurveTo(r, h / 2 + 0.01, -r, h / 2 + 0.01, -r, h / 2 - r * 0.7); s.lineTo(-r, -h / 2); return s; };
export const DOOR = { w: 0.23, h: 0.21, y: 0.305, z: 0.134 };

// stands on y = 0, middle at x = 0, front toward +z
export function stove(u) {
  const g = new THREE.Group(); g.name = 'stove';
  const m = iron();
  const leg = (sx, sz) => G.tube([[sx * 0.14, 0.14, sz * 0.085], [sx * 0.185, 0.1, sz * 0.11], [sx * 0.175, 0.05, sz * 0.11], [sx * 0.2, 0.012, sz * 0.125]], 0.022);
  const foot = (sx, sz) => G.sphere(0.028, sx * 0.203, 0.015, sz * 0.127, 1, 0.6, 1);
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].flatMap(([a, b]) => [leg(a, b), foot(a, b)]);
  const ribs = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => rbox(0.008, 0.26, 0.014, 0.004).translate(s * 0.197, 0.31, -0.06 + i * 0.06)));
  const frame = arch(DOOR.w + 0.05, DOOR.h + 0.05); frame.holes.push(arch(DOOR.w + 0.006, DOOR.h + 0.006, new THREE.Path()));
  g.add(solid(u, m, 'stove-body', rbox(0.39, 0.34, 0.25, 0.055).translate(0, 0.31, 0),
    rbox(0.42, 0.035, 0.28, 0.014).translate(0, 0.14, 0), rbox(0.42, 0.03, 0.28, 0.012).translate(0, 0.475, 0),
    cyl(0.235, 0.22, 0.034, 56).scale(1, 1, 0.68).translate(0, 0.507, 0), new THREE.TorusGeometry(0.222, 0.01, 10, 64).rotateX(Math.PI / 2).scale(1, 1, 0.68).translate(0, 0.524, 0),
    rbox(0.2, 0.028, 0.02, 0.008).translate(0, 0.165, 0.14),
    new THREE.ExtrudeGeometry(frame, { depth: 0.012, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 20 }).translate(0, DOOR.y, 0.122),
    ...legs, ...ribs));
  g.add(solid(u, m, 'stove-pipe', cyl(0.058, 0.058, 0.54).translate(-0.085, 0.79, -0.06),
    ...[0.545, 0.6, 0.87].map((y, i) => new THREE.TorusGeometry(i ? 0.061 : 0.068, 0.01, 10, 32).rotateX(Math.PI / 2).translate(-0.085, y, -0.06))));
  // the door swings on its left edge: an iron frame with bars, a pane of glass, a brass knob
  const door = new THREE.Group(); door.name = 'door'; door.position.set(-DOOR.w / 2 * u, DOOR.y * u, DOOR.z * u + 0.006 * u);
  const rim = arch(DOOR.w, DOOR.h); rim.holes.push(arch(DOOR.w - 0.036, DOOR.h - 0.036, new THREE.Path()));
  door.add(solid(u, m, 'door-iron', new THREE.ExtrudeGeometry(rim, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 20 }).translate(DOOR.w / 2, 0, 0),
    rbox(0.006, DOOR.h - 0.03, 0.006, 0.002).translate(DOOR.w / 2, 0, 0.006)));
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(arch(DOOR.w - 0.03, DOOR.h - 0.03), 20).translate(DOOR.w / 2, 0, 0.004).scale(u, u, u), mat.glass(0xffc890, 0.09)); glass.name = 'door-glass'; door.add(glass);
  door.add(solid(u, mat.metal(0xc89a48), 'door-knob', G.sphere(0.016, DOOR.w - 0.012, 0, 0.022), G.cyl(0.006, 0.006, 0.022, DOOR.w - 0.012, 0, 0.012, Math.PI / 2)));
  g.add(door);
  return { group: g, door, iron: m };
}

const NOISE = /* glsl */`
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float y0 = mod(i.y, per), y1 = mod(i.y + 1.0, per);
  return mix(mix(h(vec2(i.x, y0)), h(vec2(i.x + 1.0, y0)), f.x), mix(h(vec2(i.x, y1)), h(vec2(i.x + 1.0, y1)), f.x), f.y); }`;
const VERT = 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const sheet = (geo, name, uniforms, frag, clear = false) => {
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, transparent: clear, depthWrite: !clear, fragmentShader: 'varying vec2 q;\n' + NOISE + frag })); m.name = name; return m;
};

// the fire chamber behind the door: p = loop phase 0..1, k = how high the fire is
export function fire(u) {
  const un = { p: { value: 0 }, k: { value: 0 } };
  const geo = new THREE.ShapeGeometry(arch(DOOR.w, DOOR.h), 24);        // q: in u, middle of the door at 0
  const m = sheet(geo, 'fire', un, `uniform float p, k;
    void main(){ vec2 a = vec2(q.x / ${(DOOR.w / 2).toFixed(3)}, q.y / ${DOOR.h.toFixed(3)} + .5);
      vec3 c = vec3(.025, .012, .01) + vec3(.55, .1, .0) * (.18 + .82 * k) * pow(max(0., 1. - a.y * 2.0), 2.0);
      float n = .62 * vn(vec2(a.x * 3.2, a.y * 3.0 - p * 32.), 16.) + .38 * vn(vec2(a.x * 7.0 + 5., a.y * 6.5 - p * 64.), 16.);
      float body = (.15 + .95 * k) * (1. - .55 * a.x * a.x) * (.55 + .9 * n) - a.y;
      float f = smoothstep(0., .24, body) * smoothstep(.02, .2, k);
      vec3 fl = mix(vec3(.85, .12, .0), vec3(1., .5, .02), smoothstep(.08, .36, body));
      fl = mix(fl, vec3(1., .9, .42), smoothstep(.36, .72, body));
      gl_FragColor = vec4(mix(c, fl, f), 1.);
      #include <colorspace_fragment>
    }`);
  m.geometry.scale(u, u, u); m.material.vertexShader = VERT.replace('q = position.xy', `q = position.xy / ${u.toFixed(6)}`);
  m.position.set(0, DOOR.y * u, 0.1262 * u);
  return { mesh: m, un };
}

// two logs lying in the fire, glowing along their cracks
export function embers(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0x120806, roughness: 0.9, emissive: 0xd83a04, emissiveIntensity: 0 });
  const mesh = solid(u, m, 'fire-logs', G.capsule(0.017, 0.13, -0.008, 0.228, 0.134, 1.45), G.capsule(0.015, 0.11, 0.02, 0.247, 0.133, 1.82));
  return { mesh, m };
}

export function kettle(u) {
  const g = new THREE.Group(); g.name = 'kettle';
  const m = new THREE.MeshPhysicalMaterial({ color: 0xa8552a, roughness: 0.3, metalness: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: 0x200a02 });
  g.add(solid(u, m, 'kettle-body', G.lathe([[0, 0], [0.074, 0], [0.09, 0.02], [0.088, 0.06], [0.068, 0.095], [0.045, 0.108], [0, 0.108]], 0, 0, 0),
    tube([[0.07, 0.035, 0], [0.115, 0.055, 0], [0.135, 0.1, 0], [0.15, 0.125, 0]], 0.012)));
  g.add(solid(u, mat.metal(0x3a2a20), 'kettle-handle', tube([[-0.065, 0.09, 0], [-0.055, 0.155, 0], [0, 0.18, 0], [0.055, 0.155, 0], [0.065, 0.09, 0]], 0.009)));
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.y = 0.108 * u;
  lid.add(solid(u, m, 'kettle-lid', G.dome(0.047, 0.018, 0, 0, 0), G.sphere(0.014, 0, 0.026, 0))); g.add(lid);
  return { group: g, lid };
}

export const logGeo = (u, len = 0.17, r = 0.043) => {
  const bark = new THREE.CylinderGeometry(r, r * 0.96, len, 14, 1, true).rotateX(Math.PI / 2);
  const end = (z, s) => [[new THREE.CircleGeometry(r * 0.95, 14).rotateY(s > 0 ? 0 : Math.PI).translate(0, 0, z), 0xc99a60],
    [new THREE.RingGeometry(r * 0.45, r * 0.55, 16).translate(0, 0, z + 0.001), 0x8a5c30], [new THREE.TorusGeometry(r * 0.94, r * 0.09, 6, 18).translate(0, 0, z), 0x4a2e1c]];
  return still(u, [[bark, 0x4a2e1c], ...end(len / 2, 1), ...end(-len / 2, -1)], 'log', { glow: 0.18 });
};

// round logs stacked into a wall, open where the window is; floor planks; a stone slab under the stove
export function cabin(u) {
  const g = new THREE.Group(); g.name = 'cabin';
  const warm = { value: 0 };
  // the fire's light on the wood and stone, strongest near the door (geometry is in plan units)
  const lit = (m) => {
    const before = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => {
      before(sh); sh.uniforms.uWarm = warm;
      sh.fragmentShader = 'uniform float uWarm;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 d = vec2((vAt.x - ${SX.toFixed(3)}) * 0.9, vAt.y - 0.28); float near = exp(-dot(d, d) / 0.17);
          totalEmissiveRadiance += (diffuseColor.rgb * 3.2 + 0.012) * vec3(1.0, 0.36, 0.07) * near * uWarm; }`);
    };
    const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-fire'; return m;
  };
  const logs = [], x0 = 0.37, x1 = 1.52, H = 0.095, wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  const piece = (a, b, y) => logs.push(rbox(b - a, H - 0.004, 0.07, 0.034).translate((a + b) / 2, y, -0.44));
  for (let i = 0; i < 13; i++) {
    const y = 0.04 + i * H, cut = y + H / 2 > WIN.y - WIN.h / 2 && y - H / 2 < WIN.y + WIN.h / 2, a = x0 + 0.02 * rand(i, 2);
    if (cut) { piece(a, wx0, y); piece(wx1, x1, y); } else piece(a, x1, y);
  }
  g.add(solid(u, lit(mat.wood(u, 0x445069, { light: 0.1, gloss: 0.15 })), 'wall-logs', ...logs));
  const planks = Array.from({ length: 7 }, (_, i) => rbox(1.24, 0.03, 0.106, 0.006).translate(0.9, -0.016, -0.36 + i * 0.109));
  const floor = solid(u, lit(mat.wood(u, 0x463a3c, { light: 0.08 })), 'floor', ...planks); floor.rotation.x = 0.17; g.add(floor);
  const hearth = solid(u, lit(mat.stone(u, 0x4a4a52, { light: 0.08 })), 'hearth', rbox(0.56, 0.024, 0.34, 0.01).translate(SX, -0.004, 0)); hearth.rotation.x = 0.12; g.add(hearth);
  const { x, y, w, h, z } = WIN;
  g.add(solid(u, mat.wood(u, 0x5a4638, { light: 0.1 }), 'window-frame',
    ...[-1, 1].map((s) => rbox(w + 0.06, 0.035, 0.05, 0.008).translate(x, y + s * h / 2, z)), ...[-1, 1].map((s) => rbox(0.035, h, 0.05, 0.008).translate(x + s * w / 2, y, z)),
    rbox(0.012, h, 0.012, 0.003).translate(x, y, z + 0.008), rbox(w, 0.012, 0.012, 0.003).translate(x, y, z + 0.008), rbox(w + 0.11, 0.025, 0.09, 0.008).translate(x, y - h / 2 - 0.025, z + 0.02)));
  return { group: g, warm };
}

// outside: night, driving snow; on the panes: frost, melted from the middle out as m goes 0..1, then drops running
export function windowGlass(u) {
  const un = { p: { value: 0 }, m: { value: 0 } };
  const at = (mesh, dz) => { mesh.position.set(WIN.x * u, WIN.y * u, (WIN.z + dz) * u); return mesh; };
  const plane = () => new THREE.PlaneGeometry(WIN.w, WIN.h);
  const storm = sheet(plane(), 'storm', un, `uniform float p, m;
    float flakes(vec2 a, float s, float fall, float drift, float size){ vec2 g = vec2(a.x * s - p * drift + a.y * s * .55, a.y * s + p * fall); vec2 i = floor(g), f = fract(g) - .5; i = mod(i, 16.);
      vec2 o = vec2(h(i), h(i + 7.)) - .5; return smoothstep(size, size * .25, length((f - o * .6) * vec2(.75, 1.4))) * step(.35, h(i + 3.)); }
    void main(){ vec2 a = q / ${WIN.w.toFixed(3)} + .5;
      vec3 c = mix(vec3(.035, .07, .16), vec3(.012, .022, .065), a.y);
      c = mix(c, vec3(.1, .15, .27), smoothstep(.3, .0, a.y - .09 * sin(a.x * 5.)));
      float s = flakes(a, 9., 32., 48., .17) + .7 * flakes(a + .37, 15., 48., 64., .15) + .45 * flakes(a + .71, 24., 48., 80., .15);
      gl_FragColor = vec4(c + vec3(.75, .82, .95) * min(1., s), 1.);
      #include <colorspace_fragment>
    }`);
  const frost = sheet(plane(), 'frost', un, `uniform float p, m;
    void main(){ vec2 a = q / ${WIN.w.toFixed(3)} + .5; vec2 d = a - vec2(.5, .42);
      float n = .55 * vn(a * 9., 64.) + .3 * vn(a * 23., 64.) + .15 * vn(a * 55., 64.);
      float fern = pow(abs(sin(atan(d.y, d.x) * 17. + n * 9.)), 3.);
      float r = length(d) + (n - .5) * .22, edge = m * .66 - .08;
      float al = smoothstep(edge - .02, edge + .09, r) * (.45 + .4 * smoothstep(.1, .62, r) + .22 * fern);
      vec3 c = mix(vec3(.5, .66, .86), vec3(.92, .96, 1.), fern * .6 + n * .4);
      for (int i = 0; i < 6; i++) { float fi = float(i), x = .17 + .66 * h(vec2(fi, 3.)) + .012 * sin(a.y * 26. + fi);
        float go = clamp(m * 1.7 - .35 - .5 * h(vec2(fi, 5.)), 0., 1.), y0 = .66 - .2 * h(vec2(fi, 9.)), y = mix(y0, .03, go);
        float drop = smoothstep(.02, .008, length((a - vec2(x, y)) * vec2(1., .7))), trail = smoothstep(.008, .002, abs(a.x - x)) * step(y, a.y) * step(a.y, y0) * .45;
        float w = max(drop, trail) * step(.01, go) * smoothstep(1., .85, go);
        c = mix(c, vec3(.85, .93, 1.), w); al = max(al, w * .95); }
      gl_FragColor = vec4(c, min(.94, al));
      #include <colorspace_fragment>
    }`, true);
  for (const s of [storm, frost]) { s.geometry.scale(u, u, u); s.material.vertexShader = VERT.replace('q = position.xy', `q = position.xy / ${u.toFixed(6)}`); }
  return { storm: at(storm, -0.012), frost: at(frost, 0.001), un };
}

// a thick knitted sleeve from the wrist (y = 0) back along +y, with a ribbed cuff; hand: the hand's size in u
export function sleeve(u, hand) {
  const r = hand * 0.185, L = 0.32, N = 40, pts = [new THREE.Vector2(r * 0.9, -0.012)];
  for (let i = 0; i <= N; i++) { const t = i / N, y = -0.012 + t * L; pts.push(new THREE.Vector2(y < 0.05 ? r * 1.13 : r * (1.27 + 0.25 * t + 0.035 * Math.sin(t * 17) * t), y)); }
  pts.push(new THREE.Vector2(0.001, -0.012 + L));
  const g = new THREE.LatheGeometry(pts, 72), p = g.attributes.position, col = [], base = new THREE.Color(0x666a76), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), cuff = y < 0.05;
    const rib = cuff ? Math.cos(a * 18) : Math.cos(a * 12) * 0.6 + 0.6 * Math.sin(y * 330 + Math.abs(Math.sin(a * 12)) * 3);
    const k = 1 + rib * (cuff ? 0.07 : 0.045); p.setXYZ(i, x * k, y, z * k);
    c.copy(base).multiplyScalar(1 + rib * 0.2); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x141418 })); m.name = 'knit-sleeve';
  return m;
}
