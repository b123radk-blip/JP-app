// Props of 思い出す: the winter desk, drawer, window, lamp and books, the spiral shell, and the summer that comes out of it.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe, ring } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.85); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }';
const flat = (name, geo, U, vert, frag, o = {}) => {
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: vert, fragmentShader: `${frag}`, ...o }));
  m.name = name; return m;
};
const PLAIN = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x5b3d28, { along: 'x' }), 'desktop', rbox(1.22, 0.045, 0.56, 0.012).translate(0, -0.0225, 0)));
  g.add(solid(u, mat.wood(u, 0x432c1d, { along: 'x' }), 'deskframe', rbox(1.14, 0.09, 0.03, 0.008).translate(0, -0.085, 0.2),
    rbox(0.055, 0.3, 0.055, 0.01).translate(-0.55, -0.2, 0.2), rbox(0.055, 0.3, 0.055, 0.01).translate(0.55, -0.2, 0.2)));
  return g;
}
export function drawer(u) {
  const g = new THREE.Group(); g.name = 'drawer';
  g.add(solid(u, mat.wood(u, 0x6e4c32, { along: 'x' }), 'drawerbox', rbox(0.44, 0.016, 0.24, 0.005).translate(0, -0.06, 0),
    rbox(0.018, 0.08, 0.24, 0.005).translate(-0.22, -0.025, 0), rbox(0.018, 0.08, 0.24, 0.005).translate(0.22, -0.025, 0),
    rbox(0.45, 0.085, 0.022, 0.008).translate(0, -0.025, 0.125)));
  g.add(still(u, [[ball(0.018, 0, -0.025, 0.15, 1, 1, 0.8), 0xb9955a], [pillow(0.16, 0.008, 0.13, 0.3).rotateY(0.25).translate(-0.09, -0.047, -0.02), 0xd9d6cc],
    [pillow(0.13, 0.008, 0.11, 0.3).rotateY(-0.3).translate(-0.05, -0.04, 0.01), 0xc4c6c4], [G.cyl(0.008, 0.008, 0.17, 0.11, -0.043, 0.03, 0, 0.5, Math.PI / 2, 10), 0x39506b],
    [ring(0.028, 0.006, 0.14, -0.045, -0.05), 0x8c8f96]], 'drawer-things'));
  return g;
}
export function windowPane(u) {
  const g = new THREE.Group(); g.name = 'window';
  const U = { ph: { value: 0 } };
  const wall = flat('wall', new THREE.PlaneGeometry(1.35 * u, 1.3 * u), U, PLAIN, `varying vec2 q; ${NOISE} void main(){ vec3 c = mix(vec3(.10,.13,.20), vec3(.19,.24,.34), q.y) * (.93 + .1*n2(q*18.));
    float a = smoothstep(0., .16, q.x) * smoothstep(1., .8, q.x) * smoothstep(1., .82, q.y); gl_FragColor = vec4(c, a); }`);
  wall.position.set(0.06 * u, -0.2 * u, -0.02 * u); g.add(wall);
  const pane = flat('pane', new THREE.PlaneGeometry(0.7 * u, 0.6 * u), U, PLAIN, `uniform float ph; varying vec2 q; ${NOISE}
    void main(){ vec3 c = mix(vec3(.30,.38,.50), vec3(.55,.63,.74), q.y);
      c = mix(c, vec3(.20,.27,.38), smoothstep(.02,0., q.y - .2 - .05*sin(q.x*7.) - .06*n2(vec2(q.x*14.,1.))));
      for (int i = 0; i < 3; i++) { float n = 7. + float(i)*4.; vec2 p = q*n; p.y += ph * n * (i == 0 ? 2. : 1.); p.x += .25*sin(ph*6.2831853 + floor(p.y)*2.);
        vec2 id = floor(p); id.y = mod(id.y, n); vec2 f = fract(p) - .5 - (vec2(h2(id+float(i)), h2(id.yx+3.)) - .5)*.6;
        c = mix(c, vec3(.95,.97,1.), smoothstep(.16 - float(i)*.025, .04, length(f)) * step(.35, h2(id*1.7+float(i)))); }
      gl_FragColor = vec4(c, 1.); }`, { transparent: false, depthWrite: true });
  g.add(pane);
  g.add(solid(u, mat.lacquer(0x8f97a6), 'windowframe', rbox(0.76, 0.035, 0.04, 0.01).translate(0, 0.31, 0.01), rbox(0.8, 0.045, 0.09, 0.012).translate(0, -0.315, 0.025),
    rbox(0.035, 0.64, 0.04, 0.01).translate(-0.36, 0, 0.01), rbox(0.035, 0.64, 0.04, 0.01).translate(0.36, 0, 0.01), rbox(0.018, 0.6, 0.02, 0.005).translate(0, 0, 0.008), rbox(0.7, 0.018, 0.02, 0.005).translate(0, 0.06, 0.008)));
  g.userData.ph = U.ph; return g;
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[lathe([[0, 0], [0.085, 0], [0.085, 0.015], [0.06, 0.03], [0, 0.035]]), 0x3c4654], [tube([[0, 0.02, 0], [0.05, 0.17, 0], [0.02, 0.28, 0], [-0.08, 0.31, 0.02]], 0.012), 0x67717f],
    [lathe([[0.095, 0], [0.088, 0.035], [0.06, 0.075], [0.022, 0.095], [0, 0.098]]).rotateZ(-0.35).translate(-0.12, 0.22, 0.02), 0x4a586b]], 'lamp-body'));
  g.add(still(u, [[ball(0.038, -0.107, 0.245, 0.02, 1.3, 0.55, 1.3), 0xdfeaff]], 'bulb', { glow: 0.95 }));
  return g;
}
export function books(u) {
  return still(u, [0x56657a, 0x7a7c78, 0x4d5660].flatMap((c, i) => {
    const w = 0.23 - i * 0.02, y = 0.022 + i * 0.045, x = (i % 2) * 0.012;
    return [[pillow(w, 0.042, 0.16, 0.22).translate(x, y, 0), c], [pillow(w - 0.008, 0.028, 0.162, 0.2).translate(x + 0.01, y, 0.002), 0xd8d5c8]];
  }), 'books');
}
export function jetty(u) {
  const parts = [];
  for (let i = 0; i < 9; i++) parts.push([pillow(0.042, 0.022, 0.17 - (i % 3) * 0.008, 0.25).translate(i * 0.047, 0.07, (i % 2) * 0.006), i % 2 ? 0xa9784a : 0x916138]);
  for (const x of [0.01, 0.19, 0.38]) for (const z of [-0.075, 0.075]) parts.push([G.cyl(0.013, 0.016, 0.09, x, 0.042, z, 0, 0, 0, 12), 0x5e3f28]);
  return still(u, parts, 'jetty', { glow: 0.25 });
}
export function boat(u) {
  const hull = new THREE.Shape(); hull.moveTo(-0.1, 0.035); hull.quadraticCurveTo(-0.07, -0.02, 0, -0.018); hull.quadraticCurveTo(0.08, -0.016, 0.115, 0.04); hull.lineTo(-0.1, 0.035);
  const sail = (a, b, c) => { const s = new THREE.Shape(); s.moveTo(...a); s.quadraticCurveTo(b[0], b[1], c[0], c[1]); s.lineTo(a[0], c[1]); return G.slab(s, 0.006, 0.002); };
  return still(u, [[G.slab(hull, 0.06, 0.012), 0xc4503a], [pillow(0.19, 0.012, 0.064, 0.3).translate(0.005, 0.038, 0), 0xf1e3c4], [G.cyl(0.005, 0.005, 0.22, 0.005, 0.14, 0, 0, 0, 0, 10), 0x6b4a30],
    [sail([0.012, 0.25], [0.13, 0.14], [0.11, 0.058]), 0xfff6e2], [sail([-0.004, 0.22], [-0.07, 0.12], [-0.09, 0.062]), 0xffd99a]], 'boat', { glow: 0.3 });
}
export function hat(u) {
  return still(u, [[lathe([[0, 0.004], [0.095, 0], [0.098, 0.008], [0.05, 0.014], [0.046, 0.045], [0.03, 0.062], [0, 0.066]]), 0xe9bf62], [G.torus(0.048, 0.01, Math.PI * 2, 0, 0.022, 0, 0).rotateX(0), 0x000000]].slice(0, 1)
    .concat([[ring(0.047, 0.009, 0, 0.024, 0), 0xc4503a]]), 'strawhat', { glow: 0.3 });
}
// a spiral shell: a tube that grows as it winds round the x axis; the mouth ends facing +z
export function shell(u) {
  const N = 200, M = 34, TURNS = 4, pos = [], col = [], idx = [], c = new THREE.Color();
  const cream = new THREE.Color(0xf1dcc0), brown = new THREE.Color(0xa8623c), apricot = new THREE.Color(0xe59a6c);
  for (let i = 0; i <= N; i++) {
    const s = i / N, th = s * TURNS * Math.PI * 2, g = Math.exp(2.3 * (s - 1)), lip = 1 + 0.3 * Math.max(0, (s - 0.94) / 0.06) ** 2;
    const R = 0.056 * g, r = 0.07 * g, ax = 0.2 * (1 - g) - 0.04;
    for (let j = 0; j <= M; j++) {
      const f = (j / M) * Math.PI * 2, knob = 0.2 * Math.max(0, Math.cos(th * 7)) ** 6 * Math.max(0, 1 - Math.abs(f - 0.55) * 2.6);
      const k = r * lip * (1 + 0.035 * Math.sin(f * 16) + knob);
      const rad = R + k * Math.cos(f);
      pos.push((ax + k * Math.sin(f) * 1.15) * u, rad * Math.cos(th) * u, rad * Math.sin(th) * u);
      c.copy(cream).lerp(apricot, 0.5 + 0.5 * Math.sin(f * 3 + th * 0.5)).lerp(brown, Math.max(0, Math.sin(th * 9 + Math.sin(f * 7) * 1.4)) ** 3 * 0.75);
      if (s > 0.975) c.lerp(cream, 0.8);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(); g.name = 'shell';
  const out = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.35, clearcoat: 0.5, emissive: 0x4a2a1a, emissiveIntensity: 0.35 })); out.name = 'shell-out';
  const inner = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf2a595, roughness: 0.3, emissive: 0xc86a50, emissiveIntensity: 0.2, side: THREE.BackSide })); inner.name = 'shell-in';
  g.add(out, inner);
  g.userData = { inner: inner.material, mouth: new THREE.Vector3(0.008 * u, 0.056 * u, 0) };
  return g;
}
// sand and sea over the desk top (local x, z of the desk, in u)
export function beach(u, src) {
  const U = { ph: { value: 0 }, k: { value: 0 } }, geo = new THREE.PlaneGeometry(1.21 * u, 0.55 * u, 90, 44).rotateX(-Math.PI / 2);
  const vert = `uniform float ph, k; varying vec2 p; void main(){ p = position.xz / ${u.toFixed(5)}; vec3 at = position;
    at.y += ${u.toFixed(5)} * .007 * (sin(p.x*26. + ph*25.1327) + sin(p.y*40. + p.x*9. + ph*18.8496)) * step(p.y, .0) * LIFT; gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.); }`;
  const head = `uniform float ph, k; varying vec2 p; ${NOISE} const float T = 6.2831853; const vec2 S = vec2(${src[0].toFixed(3)}, ${src[1].toFixed(3)});`;
  const sand = flat('sand', geo, U, vert.replace('LIFT', '0.'), `${head} void main(){ float d = length((p - S)*vec2(1.,1.5)) + .08*n2(p*14.), R = k*1.55;
    float a = smoothstep(R, R - .05, d); if (a < .01) discard; vec3 c = vec3(.93,.74,.47) * (.9 + .16*n2(p*170.) + .08*sin(p.y*120. + 4.*n2(p*8.)));
    float shore = .045 + .03*sin(p.x*9.) + .022*sin(T*ph*3.); c *= mix(1., .74, smoothstep(.07, 0., p.y - shore)); gl_FragColor = vec4(c, a); }`);
  const sea = flat('sea', geo.clone(), U, vert.replace('LIFT', '1.'), `${head} void main(){ float d = length((p - S)*vec2(1.,1.5)) + .1*n2(p*11. + 3.), R = k*1.35;
    float shore = .045 + .03*sin(p.x*9.) + .022*sin(T*ph*3.) + .012*n2(p*30. + sin(T*ph));
    float edge = min(shore - p.y, R - d); float stream = (1. - smoothstep(.015, .045, length(p - S))) * step(.02, k); float a = smoothstep(0., .008, edge); a = max(a, stream); if (a < .01) discard;
    vec3 c = mix(vec3(.30,.88,.80), vec3(.0,.33,.62), smoothstep(.02, .3, shore - p.y));
    float w = sin(p.x*55. + 3.*n2(p*9.) + T*ph*3.) * sin(p.y*90. + 2.*n2(p*13.) - T*ph*2.); c += .3*smoothstep(.55, 1., w);
    float foam = smoothstep(.028, .006, edge) + .7*smoothstep(.012, .0, abs(edge - .055 - .012*sin(T*ph*3.+p.x*20.))) ; c = mix(c, vec3(.98,.99,.95), clamp(foam*(.6+.6*n2(p*90.)), 0., 1.));
    gl_FragColor = vec4(c, a * .96); }`);
  sand.position.y = 0.003 * u; sea.position.y = 0.012 * u; sand.renderOrder = 1; sea.renderOrder = 2;
  return { sand, sea, U };
}
// the water falling from the mouth of the shell to the desk
export function stream(u, from, to) {
  const U = { ph: { value: 0 }, a: { value: 0 }, b: { value: 0 } };
  const mid = from.clone().lerp(to, 0.45); mid.y = from.y - 0.005 * u; mid.z += 0.03 * u;
  const m = flat('stream', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 40, 0.02 * u, 12), U, PLAIN, `uniform float ph, a, b; varying vec2 q;
    void main(){ if (q.x > a || q.x < b) discard; float f = sin(q.x*30. - ph*125.66 + q.y*12.566) * sin(q.x*13. - ph*62.83 - q.y*6.283); vec3 c = mix(vec3(.18,.72,.76), vec3(.9,1.,.96), smoothstep(.1,.8,f)); gl_FragColor = vec4(c, .85); }`);
  m.renderOrder = 4; m.frustumCulled = false; return { mesh: m, U };
}
