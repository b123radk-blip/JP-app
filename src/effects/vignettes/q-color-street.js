// 色 color (8272): a small old street, all grey like a pencil drawing. Ten big slow drops of clear water fall one after
// another (lands at 1.0 s, then every 0.42 s); where each lands a ring opens and that thing's own colour spreads over it
// from the point, with a soft ragged edge. 5.8..8.2 the whole street stands in full colour, glowing; 8.2..9.7 the colour
// drains softly downward; grey again until the next first drop.
import * as THREE from 'three';
import { acts, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { street, ID, UMB } from './q-color-street-parts.js';
const LOOP = 10, FIRST = 1.0, STEP = 0.42, FALL = 0.85, SPREAD = 1.0, N = 10;

// where each drop lands, by id
const HIT = [];
HIT[ID.car] = [0.37, 0.28, 0.19]; HIT[ID.blue] = [0.6, 0.765, -0.3]; HIT[ID.coral] = [0.235, 0.725, -0.3];
HIT[ID.awning] = [1.2, 0.37, -0.16]; HIT[ID.teal] = [0.96, 0.758, -0.3]; HIT[ID.flowers] = [0.742, 0.255, 0.21];
HIT[ID.rose] = [1.335, 0.675, -0.3];
for (const [x, id] of UMB) HIT[id] = [x, 1.06, -0.08];
const landAt = (i) => FIRST + i * STEP;

const NOISE = `float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

function paint(geo, U) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aId;varying float vId;varying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvId=aId;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uHit[${N}];uniform float uRad[${N}];uniform float uDrain,uGlow;varying float vId;varying vec3 vP;float gK,gWet;${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gK=0.;gWet=0.;
int id=int(floor(vId+.5));
float n=vn(vP*24.)*.65+vn(vP*70.)*.35;
for(int i=0;i<${N};i++){ if(i==id && uRad[i]>0.){
  float d=distance(vP,uHit[i])+(n-.5)*.11;
  gK=1.-smoothstep(uRad[i]-.035,uRad[i],d);
  gWet=smoothstep(uRad[i]-.09,uRad[i]-.02,d)*gK*(1.-smoothstep(.5,.9,uRad[i]));
}}
gK*=1.-smoothstep(uDrain-.1,uDrain+.04,vP.y+(vn(vP*vec3(22.,6.,22.))-.5)*.16);
float lum=dot(diffuseColor.rgb,vec3(.3,.5,.2));
float g=.17+.5*pow(lum,.7);
float a=(vP.x+vP.y*1.3+vP.z*.4)*330.+vn(vP*40.)*5.;
float hatch=smoothstep(.2,.9,sin(a))*(1.-smoothstep(1.2,2.6,fwidth(a)));
g*=1.-hatch*(.34-.2*lum)-(vn(vP*190.)-.5)*.2;
diffuseColor.rgb=mix(vec3(g)*vec3(1.,.99,.97),diffuseColor.rgb*(1.-.25*gWet),gK);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*mix(.16,uGlow,gK);');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=mix(1.,.66,gK);reflectedLight.indirectDiffuse*=mix(1.,.66,gK);');
  };
  m.customProgramCacheKey = () => 'q-color-street';
  return new THREE.Mesh(geo, m);
}
// the pencil line round everything: the same geometry, pushed out, back faces only
const outline = (geo) => new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.BackSide,
  vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.0032,1.);}',
  fragmentShader: 'void main(){gl_FragColor=vec4(.035,.032,.04,1.);\n#include <colorspace_fragment>\n}' }));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'street'; set.position.copy(L(0, 0.05, 0)); set.scale.setScalar(u); group.add(set);
  const U = { uHit: { value: HIT.map((p) => new THREE.Vector3(...p)) }, uRad: { value: Array(N).fill(0) }, uDrain: { value: 2 }, uGlow: { value: 0.4 } };
  const geo = street(), town = paint(geo, U); town.name = 'houses'; set.add(town);
  const line = outline(geo); line.name = 'pencil-line'; set.add(line);
  // how far the colour has to run for each thing
  const reach = Array(N).fill(0.1), pos = geo.attributes.position, ids = geo.attributes.aId, p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { const id = ids.getX(i); if (id >= 0) reach[id] = Math.max(reach[id], p.fromBufferAttribute(pos, i).distanceTo(U.uHit.value[id])); }

  // clear water: a tear shape, bright at the rim, with a glint
  const tear = new THREE.LatheGeometry([[0.001, -1], [0.55, -0.85], [0.92, -0.4], [0.98, 0.05], [0.8, 0.55], [0.45, 1.15], [0.16, 1.75], [0.001, 2.05]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
  const water = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN,vV;void main(){vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vV=-w.xyz;gl_Position=projectionMatrix*w;}',
    fragmentShader: 'varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=1.-abs(dot(n,normalize(vV)));float g=pow(max(dot(n,normalize(vec3(-.45,.55,.7))),0.),22.);vec3 c=mix(vec3(.45,.68,.85),vec3(.93,.98,1.),smoothstep(.25,.85,f));gl_FragColor=vec4(mix(c,vec3(1.),g),clamp(.28+.68*f*f+g,0.,1.));\n#include <colorspace_fragment>\n}' });
  const inst = (g, m, count, name) => { const o = new THREE.InstancedMesh(g, m, count); o.name = name; o.frustumCulled = false; o.userData.flies = true; set.add(o); return o; };
  const drops = inst(tear, water, N, 'drops');
  const add = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const rings = inst(new THREE.TorusGeometry(1, 0.075, 8, 48), add(), N, 'rings');
  const beads = inst(new THREE.SphereGeometry(1, 10, 8), water, N * 6, 'splash');
  const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color(), face = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15, 0, 0));
  const put = (o, i, x, y, z, sx, sy, sz, rot) => { mat.compose(p.set(x, y, z), rot ?? q.identity(), s.set(sx, sy, sz)); o.setMatrixAt(i, mat); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    U.uDrain.value = 1.3 - 1.5 * EASE.smooth(between(v, 8.2, 9.7));
    U.uGlow.value = 0.4 + 0.12 * EASE.smooth(between(v, 5.3, 6.2)) * (1 - between(v, 7.8, 8.6));
    for (let i = 0; i < N; i++) {
      const at = landAt(i), [x, y, z] = HIT[i];
      const f = between(v, at, at + SPREAD);
      U.uRad.value[i] = v > at ? (reach[i] + 0.12) * (0.15 * EASE.out(between(v, at, at + 0.2)) + 0.85 * f * f * (3 - 2 * f)) : 0;
      const d = between(v, at - FALL, at), on = v > at - FALL && v < at;
      const r = on ? 0.035 * Math.min(1, d * 4) : 0;
      put(drops, i, x, y + 0.02 + (1.27 - y) * (1 - d * (0.45 + 0.55 * d)), z, r, r * (1 + 0.15 * d), r);
      const g = between(v, at, at + 0.6), rr = g > 0 && g < 1 ? 0.02 + 0.09 * EASE.out(g) : 0;
      put(rings, i, x, y + 0.004, z + 0.02, rr, rr, rr * 0.6, face);
      rings.setColorAt(i, c.setScalar(0.8 * (1 - g)));
      const h = between(v, at, at + 0.45);
      for (let k = 0; k < 6; k++) {
        const a = (k + rand(i, k)) * Math.PI / 3, rad = 0.02 + 0.07 * h, br = h > 0 && h < 1 ? 0.009 * (1 - h) : 0;
        put(beads, i * 6 + k, x + Math.cos(a) * rad, y + 0.09 * h * (1 - h) * 4 * (0.6 + rand(i, k + 7) * 0.6) - 0.03 * h, z + 0.02 + Math.sin(a) * rad * 0.5, br, br, br);
      }
    }
    drops.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true;
    rings.instanceColor.needsUpdate = true;
  } };
}
export const SCENES = { 'q-color-street': make };
