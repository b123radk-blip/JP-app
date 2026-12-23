// Props of q-chicken-skewers: the food (one shader cooks chicken and spring onion: raw, white, golden, brown, glazed),
// the long charcoal grill and its breathing coals, little flames, the sauce pot and brush, the drumstick on its board,
// the paper lantern with a painted hen, and the stall's counter.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball } from './toy-people-kit.js';
import { rbox, mat, solid } from './scene-kit.js';

const hash = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
// a lumpy rounded chunk; kind 0 chicken, 1 spring onion, 2 bone
function lump(rx, ry, rz, seed, e = 0.62, rough = 0.2) {
  const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + rough * (Math.sin(x * 4.1 + seed) * Math.sin(y * 5.3 + seed * 2) * Math.sin(z * 3.7 + seed * 3) + 0.45 * Math.sin(x * 9 + z * 7 + seed) * Math.sin(y * 8 - x * 6));
    p.setXYZ(i, f(x) * rx * k, f(y) * ry * k, f(z) * rz * k);
  }
  g.computeVertexNormals(); return g;
}
function kind(g, k) { g.setAttribute('kind', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; }
export function foodMaterial(cook = 0, sauce = 0) {
  const U = { cook: { value: cook }, sauce: { value: sauce } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute float kind; varying float vK; varying vec3 vO, vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = kind; vO = position; vW = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = `uniform float cook, sauce; varying float vK; varying vec3 vO, vW; float fR, fS;
      float h3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      vec3 lin(float r, float g, float b){ return pow(vec3(r,g,b), vec3(2.2)); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vO / uU; float n = n3(q*55.), n2 = n3(q*140.), w = clamp(cook + (n-.5)*.22*step(.01,cook), 0., 1.);
        vec3 c; float mark = 0.;
        if (vK < .5) {
          c = mix(lin(.94,.64,.62), lin(.96,.89,.77), smoothstep(.05,.33,w)); c = mix(c, lin(.93,.64,.24), smoothstep(.4,.66,w)); c = mix(c, lin(.72,.39,.12), smoothstep(.74,1.,w));
          c = mix(c, lin(.98,.86,.82), (1.-smoothstep(0.,.25,cook))*smoothstep(.62,.8,n3(q*vec3(30.,90.,45.))));      // raw: pale fibres
          c *= .9 + .2*n2; float st = abs(fract((q.z + q.x*.55)*27.)-.5);
          mark = (1.-smoothstep(.07,.19,st)) * smoothstep(.55,.95,cook) * smoothstep(.3,.6,n3(q*38.));
          mark = max(mark, smoothstep(.66,.84,n3(q*31.+7.))*smoothstep(.6,1.,cook)*.8);
        } else if (vK < 1.5) {
          float layer = .5+.5*sin(atan(q.y, q.z - floor(q.z/.09+.5)*.09)*13.);
          c = mix(lin(.93,.95,.82), lin(.5,.72,.25), smoothstep(-.012,.03,q.x + (n-.5)*.02)); c *= .9 + .14*layer;
          c = mix(c, c*lin(1.,.9,.68), smoothstep(.3,.8,cook));
          mark = smoothstep(.62,.8,n3(q*34.+3.))*smoothstep(.55,1.,cook)*.7;
        } else if (vK < 2.5) c = lin(.95,.9,.8) * (.9+.15*n);
        else c = lin(.86,.69,.42) * (.9+.15*n3(vec3(q.x*200., q.y*200., q.z*12.)));
        c = mix(c, lin(.2,.07,.02), mark*.9);
        fS = vK < 1.5 ? sauce * smoothstep(.0,.25, sauce*1.3 - n*.35) : 0.;
        c = mix(c, c*lin(.78,.42,.22) + lin(.1,.02,.0), fS*(vK<.5?1.:.35));
        fR = mix(mix(.34, .6, smoothstep(0.,.35,cook)), .34, smoothstep(.45,1.,cook)); fR = mix(fR, .13, fS); if (vK > 2.5) fR = .65;
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fR;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * .16 + lin(1.,.42,.1) * max(0., -vW.y + .15) * .22;
        totalEmissiveRadiance += lin(1.,.85,.6) * fS * smoothstep(.62,.8, n3(vO/uU*46.)) * pow(max(0., dot(vW, normalize(vec3(-.3,.75,.6)))), 6.) * .9;`);
  };
  const scale = { value: 1 }; U.uU = scale;
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { before(s); s.fragmentShader = 'uniform float uU;\n' + s.fragmentShader; };
  m.customProgramCacheKey = () => 'q-chicken-food';
  return { m, U };
}
// pieces along z (the stick), the handle toward +z
export function skewer(u, i) {
  const g = new THREE.Group(); g.name = 'skewer' + i;
  const parts = [-0.172, 0.004, 0.18].map((z, j) => kind(lump(0.066, 0.052, 0.056, i * 3 + j).rotateY((j - 1) * 0.15).translate(0, 0, z), 0));
  const onions = [];
  for (const z of [-0.084, 0.092]) {
    const on = new THREE.LatheGeometry([[0, -0.072], [0.022, -0.072], [0.029, -0.066], [0.031, 0], [0.029, 0.066], [0.022, 0.072], [0, 0.072]].map(([r, y]) => new THREE.Vector2(r, y)), 24).rotateZ(-Math.PI / 2).translate(0, 0, z);
    onions.push(kind(on, 1));
  }
  // the bamboo stick and its flat grip are part of the meat's mesh (kind 3)
  for (const s of [new THREE.CylinderGeometry(0.008, 0.008, 0.64, 10).rotateX(Math.PI / 2).translate(0, 0, 0.045), new THREE.CylinderGeometry(0.001, 0.008, 0.035, 10).rotateX(-Math.PI / 2).translate(0, 0, -0.292), rbox(0.028, 0.012, 0.08, 0.005).translate(0, 0, 0.35)]) parts.push(kind(s, 3));
  const food = foodMaterial(); food.U.uU.value = u;
  const meat = new THREE.Mesh(mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p))).scale(u, u, u), food.m); meat.name = 'meat';
  const negi = new THREE.Mesh(mergeGeometries(onions).scale(u, u, u), food.m); negi.name = 'onion';
  g.add(meat, negi); g.userData.food = food.U; g.userData.negi = negi; return g;
}
// the grill: top at y = 0, open box w x d, coals inside
export function grill(u, w = 0.9, d = 0.44) {
  const g = new THREE.Group(); g.name = 'grill';
  const stone = mat.stone(u, 0x8a7664);
  g.add(solid(u, stone, 'grill-box', rbox(w + 0.04, 0.12, 0.045, 0.012).translate(0, -0.055, d / 2), rbox(w + 0.04, 0.12, 0.045, 0.012).translate(0, -0.055, -d / 2),
    rbox(0.045, 0.12, d, 0.012).translate(-w / 2, -0.055, 0), rbox(0.045, 0.12, d, 0.012).translate(w / 2, -0.055, 0), rbox(w, 0.02, d, 0.006).translate(0, -0.11, 0)));
  const iron = [];
  for (const y of [-0.02, -0.093]) iron.push([rbox(w + 0.052, 0.016, 0.012, 0.004).translate(0, y, d / 2 + 0.022), 0x33292a]);
  for (const x of [-0.28, 0, 0.28]) iron.push([rbox(0.1, 0.028, 0.01, 0.004).translate(x, -0.058, d / 2 + 0.023), 0x140b08]);
  for (let j = 0; j < 4; j++) iron.push([G.cyl(0.006, 0.006, w, 0, 0.004, -d / 2 + 0.07 + j * (d - 0.14) / 3, 0, 0, Math.PI / 2, 10), 0x6d6a6c]);
  g.add(still(u, iron, 'grate', { glow: 0.12, roughness: 0.45 }));
  // coals: black lumps with glowing cracks that breathe
  const lumps = [];
  for (let i = 0; i < 46; i++) { const x = -w / 2 + 0.06 + (i % 12) * (w - 0.12) / 11 + (hash(i, 1, 2) - 0.5) * 0.03, z = -d / 2 + 0.07 + Math.floor(i / 12) * (d - 0.13) / 3 + (hash(i, 3, 4) - 0.5) * 0.04;
    lumps.push(new THREE.IcosahedronGeometry(0.045, 2).scale(0.9 + hash(i, 5, 6) * 0.5, 0.7, 0.85).rotateY(i).translate(x, -0.07 + hash(i, 7, 8) * 0.02, z)); }
  const U = { ph: { value: 0 }, uU: { value: u } };
  const coals = new THREE.Mesh(mergeGeometries(lumps).scale(u, u, u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 p, n; void main(){ p = position; n = normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float ph, uU; varying vec3 p, n;
      float h3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 q = p/uU; float a = n3(q*32.)*.65 + n3(q*85.)*.35, b = .5+.5*sin(ph*6.2831853*4. + q.x*19. + q.z*27.);
        float hot = smoothstep(.34,.72,a + .12*b - .05);
        vec3 c = mix(vec3(.025,.012,.01), vec3(.85,.1,.005), hot); c = mix(c, vec3(1.,.55,.08), smoothstep(.68,.86,a + .14*b));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  coals.name = 'coals'; g.add(coals);
  g.userData.coals = U; return g;
}
// a small tongue of flame on a flat sheet; set(k, phase)
export function flame(u, seed) {
  const U = { k: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1 * u, 0.25 * u).translate(0, 0.125 * u, 0), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float k, ph; varying vec2 q; void main(){ float t = ph*6.2831853, y = q.y/max(.05,k*(.8+.2*sin(t*23.+${seed.toFixed(1)}))), x = q.x-.5 + .14*sin(q.y*9.-t*31.+${seed.toFixed(1)})*q.y;
      float a = (1.-smoothstep(.0,.32*(1.-y)*smoothstep(0.,.25,y)+.001, abs(x)))*step(y,1.); gl_FragColor = vec4(mix(vec3(1.,.55,.08), vec3(.9,.15,.01), y), a*.85*min(1.,k*2.));
      #include <colorspace_fragment>
    }` }));
  m.name = 'flame' + seed; m.userData.flies = true; m.renderOrder = 3;
  m.set = (k, ph) => { U.k.value = k; U.ph.value = ph; m.visible = k > 0.01; };
  return m;
}
export function pot(u) {
  const g = new THREE.Group(); g.name = 'pot';
  const clay = new THREE.MeshPhysicalMaterial({ color: 0x6e3018, roughness: 0.35, clearcoat: 0.8, emissive: 0x2a0e06, side: THREE.DoubleSide });
  g.add(solid(u, clay, 'pot-body', new THREE.LatheGeometry([[0.001, 0], [0.058, 0], [0.078, 0.028], [0.082, 0.065], [0.068, 0.1], [0.064, 0.118], [0.074, 0.13], [0.066, 0.134], [0.056, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 40)));
  g.add(still(u, [[G.cyl(0.059, 0.059, 0.006, 0, 0.116, 0, 0, 0, 0, 40), 0x3a1204]], 'sauce', { glow: 0.3, roughness: 0.15 }));
  return g;
}
// origin at the tip of the bristles, the handle going up
export function brush(u) {
  return still(u, [[G.cyl(0.012, 0.009, 0.19, 0, 0.16, 0, 0, 0, 0, 14), 0xc99a58], [ball(0.013, 0, 0.255, 0), 0xc99a58], [rbox(0.064, 0.03, 0.022, 0.008).translate(0, 0.058, 0), 0xb08040],
    ...Array.from({ length: 9 }, (_, i) => [G.cyl(0.006, 0.0025, 0.05, (i - 4) * 0.007, 0.022, ((i % 2) - 0.5) * 0.008, 0, 0, (i - 4) * 0.02, 8), 0x4a1a06])], 'brush', { glow: 0.25, roughness: 0.3 });
}
// a golden roast leg: the plump end at the origin, the bone toward +x
export function drumstick(u) {
  const g = new THREE.Group(); g.name = 'drumstick';
  const prof = [[0.001, -0.085], [0.045, -0.076], [0.076, -0.048], [0.086, -0.01], [0.078, 0.032], [0.056, 0.07], [0.036, 0.105], [0.029, 0.13], [0.022, 0.142], [0.001, 0.146]].map(([r, y]) => new THREE.Vector2(r, y));
  const meat = kind(new THREE.LatheGeometry(prof, 44).rotateZ(-Math.PI / 2), 0);
  const bone = [new THREE.CylinderGeometry(0.014, 0.017, 0.075, 16).rotateZ(-Math.PI / 2).translate(0.17, 0, 0), lump(0.022, 0.022, 0.022, 1, 1, 0).translate(0.208, 0.015, 0), lump(0.022, 0.022, 0.022, 1, 1, 0).translate(0.208, -0.015, 0)].map((b) => kind(b.index ? b : b, 2));
  const food = foodMaterial(0.8, 0.45); food.U.uU.value = u;
  const m = new THREE.Mesh(mergeGeometries([meat, ...bone]).scale(u, u, u), food.m); m.name = 'leg'; g.add(m); return g;
}
// both boards in one mesh; each is given as a matrix
export function boards(u, places) { return solid(u, mat.wood(u, 0xc08c52, { along: 'x' }), 'boards', ...places.map((m) => rbox(0.34, 0.03, 0.2, 0.012).applyMatrix4(m))); }
export function counter(u) {
  return solid(u, mat.wood(u, 0x5a3420, { along: 'x' }), 'counter', rbox(1.3, 0.05, 0.3, 0.012).translate(0.81, 0.028, -0.02), rbox(1.26, 0.03, 0.26, 0.01).translate(0.81, -0.012, -0.03));
}
// a red hen painted on the curve of the paper
function painted(R, pts) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p)));
  const g = new THREE.ShapeGeometry(s, 10).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sqrt(Math.max(0.0001, R * R - p.getX(i) ** 2)) + 0.004);
  g.computeVertexNormals(); g.setIndex([...Array(p.count).keys()]); return g;
}
export function lantern(u) {
  const g = new THREE.Group(); g.name = 'lantern';
  const R = 0.135, prof = [[0.07, -0.16], [0.11, -0.135], [0.132, -0.08], [R, 0], [0.132, 0.08], [0.11, 0.135], [0.07, 0.16]];
  const paper = [[new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48), 0xf6dfae], ...prof.slice(1, -1).map(([r, y]) => [G.torus(r, 0.0022, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y, 0), 0xd9bd86])];
  g.add(still(u, [[G.cyl(0.075, 0.075, 0.035, 0, 0.175, 0, 0, 0, 0, 40), 0x17100e], [G.cyl(0.075, 0.075, 0.035, 0, -0.175, 0, 0, 0, 0, 40), 0x17100e], [tube([[0, 0.19, 0], [0, 0.34, 0]], 0.004), 0x17100e]], 'caps', { glow: 0.1 }));
  const k = (pts) => painted(R, pts.map(([x, y]) => [x * 0.93, y * 0.93]));
  const hen = [k([[-0.05, 0.0], [-0.02, 0.008], [0.015, 0.012], [0.028, 0.055], [0.05, 0.068], [0.068, 0.05], [0.068, 0.012], [0.06, -0.03], [0.028, -0.062], [-0.02, -0.062], [-0.052, -0.035], [-0.05, 0.0]]),
    k([[-0.042, -0.012], [-0.058, 0.04], [-0.094, 0.068], [-0.082, 0.038], [-0.103, 0.035], [-0.084, 0.012], [-0.098, -0.004], [-0.044, -0.042], [-0.042, -0.012]]),
    k([[0.03, 0.062], [0.026, 0.085], [0.04, 0.078], [0.046, 0.096], [0.055, 0.079], [0.07, 0.085], [0.064, 0.058], [0.03, 0.062]]),
    k([[0.064, 0.052], [0.096, 0.036], [0.064, 0.028], [0.064, 0.052]]), k([[0.062, 0.028], [0.072, 0.008], [0.06, 0.003], [0.055, 0.02], [0.062, 0.028]]),
    k([[-0.012, -0.058], [-0.01, -0.095], [-0.024, -0.103], [0.012, -0.103], [0.0, -0.093], [0.0, -0.058], [-0.012, -0.058]]), k([[0.022, -0.058], [0.022, -0.095], [0.01, -0.103], [0.046, -0.103], [0.034, -0.093], [0.034, -0.056], [0.022, -0.058]])];
  const art = hen.map((geo) => [geo, 0xc22318]);
  art.push([ball(0.0065, 0.045, 0.045, Math.sqrt(R * R - 0.045 ** 2) + 0.006, 1, 1, 0.4), 0xfff0cc], [tube([[-0.035, -0.008], [-0.005, -0.035], [0.028, -0.018]].map(([x, y]) => [x, y, Math.sqrt(R * R - x * x) + 0.008]), 0.0035), 0xf6dfae]);
  g.add(still(u, [...paper, ...art].map(([geo, c]) => [geo.index ? geo : geo, c]), 'paper', { glow: 0.5 }));
  return g;
}
