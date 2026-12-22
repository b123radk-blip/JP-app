// Props of 辛い: ramen bowls with their food, the wooden counter, chillies, broth, steam, flames. Built in units of u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { kitMaterial } from '../pieces/kit-rig.js';
import { still, sheet, ball, tube, lathe, pillow } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const BROTH_Y = 0.212, BROTH_R = 0.253;
const gloss = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide, ...extra });
const mesh = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; return m; };

// dark glazed bowl; .rim is its own material so that it can glow
export function bowl(name) {
  const g = new THREE.Group(); g.name = name;
  const body = gloss(0x273452, { emissive: 0x0a0f20 });
  g.add(mesh(lathe([[0, 0.012], [0.105, 0.012], [0.112, 0], [0.135, 0], [0.138, 0.028], [0.19, 0.06], [0.24, 0.115], [0.27, 0.185], [0.285, 0.262],
    [0.279, 0.272], [0.268, 0.268], [0.256, 0.232], [0.235, 0.17], [0.18, 0.11], [0, 0.085]], 1, 56), body, name + '-body'));
  const rim = gloss(0xd9b98a, { emissive: 0x2a1c0c, roughness: 0.35 });
  g.add(mesh(new THREE.TorusGeometry(0.2755, 0.0105, 12, 64).rotateX(Math.PI / 2).translate(0, 0.268, 0), rim, name + '-rim'));
  const band = [[new THREE.TorusGeometry(0.2715, 0.004, 8, 64).rotateX(Math.PI / 2).translate(0, 0.19, 0), 0xd9b98a], [new THREE.TorusGeometry(0.254, 0.004, 8, 64).rotateX(Math.PI / 2).translate(0, 0.14, 0), 0xd9b98a]];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = 0.264; band.push([ball(0.011, Math.sin(a) * r, 0.164, Math.cos(a) * r, 1, 1.3, 1), 0x8fb0d8]); }
  g.add(still(1, band, name + '-band', { glow: 0.3 }));
  return Object.assign(g, { rim, body });
}

// noodles (tinted as the broth turns), then egg, pork, nori and spring onion
export function food(name, seed) {
  const g = new THREE.Group(); g.name = name;
  const noodles = [];
  for (let i = 0; i < 13; i++) {
    const z0 = -0.12 + 0.02 * i, pts = [];
    for (let j = 0; j <= 7; j++) { const x = -0.15 + 0.043 * j + 0.02 * (rand(i, j) - 0.5); pts.push([x * (1 - Math.abs(z0) * 1.3), BROTH_Y - 0.012 + 0.03 * Math.sin((j / 7) * Math.PI) * (0.4 + rand(i, 9)) + 0.008 * Math.sin(j * 2.4 + i), z0 + 0.03 * Math.sin(j * 1.3 + i * 1.7 + seed)]); }
    noodles.push([tube(pts, 0.0082, 40), i % 3 ? 0xffe59a : 0xf8d67a]);
  }
  const nood = still(1, noodles, name + '-noodles', { glow: 0.22, roughness: 0.4 }); g.add(nood);
  const top = [];
  // half egg, cut face up and tipped to the viewer
  const egg = (geo) => geo.rotateX(0.35).rotateY(-0.3).translate(0.12, BROTH_Y + 0.035, 0.07);
  top.push([egg(new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.062, 0.05, 0.078)), 0xfff6e4]);
  top.push([egg(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2).scale(0.062, 1, 0.078)), 0xffffff]);
  top.push([egg(ball(0.033, 0, 0.001, 0.004, 1, 0.34, 1.12)), 0xffa81c]);
  top.push([egg(ball(0.018, 0.002, 0.006, 0.006, 1, 0.34, 1.1)), 0xff7a10]);
  // pork slice: brown crust, pink meat, a swirl of fat
  const pork = (geo) => geo.rotateX(0.42).rotateY(0.35).translate(-0.11, BROTH_Y + 0.04, 0.045);
  top.push([pork(new THREE.CylinderGeometry(0.092, 0.092, 0.02, 40)), 0x8a4a26]);
  top.push([pork(new THREE.CylinderGeometry(0.081, 0.081, 0.024, 40)), 0xe39a82]);
  const swirl = []; for (let i = 0; i <= 30; i++) { const a = i * 0.36, r = 0.008 + i * 0.0021; swirl.push([Math.cos(a) * r, 0.013, Math.sin(a) * r]); }
  top.push([pork(tube(swirl, 0.0065, 60)), 0xfff0dc]);
  // nori standing at the back
  top.push([pillow(0.13, 0.17, 0.012, 0.16).rotateZ(-0.12).rotateX(-0.2).translate(-0.07, BROTH_Y + 0.07, -0.16), 0x1f4a32]);
  for (let i = 0; i < 4; i++) top.push([pillow(0.09, 0.006, 0.004, 0.8).rotateZ(-0.12).rotateX(-0.2).translate(-0.072 + 0.004 * i, BROTH_Y + 0.035 + 0.028 * i, -0.145 - 0.0057 * i), 0x2f6a46]);
  // spring onion rings
  const spots = [[0.02, 0.1], [0.055, 0.135], [-0.015, 0.14], [0.02, -0.02], [0.065, -0.07], [0.11, -0.05], [0.14, -0.1], [0.045, -0.12], [-0.02, 0.05], [0.035, 0.045], [-0.16, -0.06], [0.19, -0.02]];
  spots.forEach(([x, z], i) => top.push([new THREE.TorusGeometry(0.018, 0.0075, 10, 20).rotateX(Math.PI / 2 + (rand(i, seed) - 0.5) * 0.9).rotateZ((rand(i, seed + 3) - 0.5) * 0.9).translate(x, BROTH_Y + 0.032 + 0.012 * rand(i, 5), z), i % 3 === 2 ? 0xcdf29a : 0x4fbf3a]));
  g.add(still(1, top, name + '-toppings', { glow: 0.3, roughness: 0.45 }));
  return Object.assign(g, { noodles: nood });
}

export function counter() {
  const N = 256, data = new Uint8Array(N * N * 4), c = new THREE.Color();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const plank = Math.floor(y / 86), wave = Math.sin(x * 0.025 + plank * 2) * 5 + Math.sin(x * 0.071 + plank) * 2;
    const grain = 0.5 + 0.5 * Math.sin((y + wave) * 0.55 + Math.sin((y + wave) * 0.13) * 3);
    c.setHex(0x8a5128).lerp(new THREE.Color(0xc2854a), grain * 0.7 + plank * 0.1);
    if (y % 86 < 2) c.multiplyScalar(0.45);
    const i = (y * N + x) * 4; c.convertLinearToSRGB(); data.set([c.r * 255, c.g * 255, c.b * 255, 255], i);
  }
  const map = new THREE.DataTexture(data, N, N); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const wood = new THREE.MeshStandardMaterial({ map, roughness: 0.42, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.16 });
  const g = new THREE.Group(); g.name = 'counter';
  const top = new THREE.BoxGeometry(1.24, 0.096, 0.6, 24, 4, 12), p = top.attributes.position, b = 0.018, v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {                          // bevel: pull every point onto a rounded box
    v.fromBufferAttribute(p, i); q.set(THREE.MathUtils.clamp(v.x, -0.62 + b, 0.62 - b), THREE.MathUtils.clamp(v.y, -0.048 + b, 0.048 - b), THREE.MathUtils.clamp(v.z, -0.3 + b, 0.3 - b));
    v.sub(q); if (v.lengthSq() > 0) v.setLength(b); p.setXYZ(i, q.x + v.x, q.y + v.y, q.z + v.z);
  }
  top.computeVertexNormals(); g.add(mesh(top.translate(0, -0.0481, 0), wood, 'counter-top'));
  return g;
}

// a long curved glossy chilli, about 0.3 u, stem end at -x
export function chilli(name) {
  const g = new THREE.Group(); g.name = name;
  const spine = (s) => [-0.13 + 0.29 * s, 0.075 * s * s - 0.02 + 0.012 * Math.sin(s * 6), 0];
  const rad = (s) => 0.047 * Math.min(1, Math.sqrt(s / 0.12 + 0.03)) * Math.pow(Math.max(0, 1 - s ** 2.4), 0.8) * (1 + 0.05 * Math.sin(s * 15));
  const body = sheet(40, 24, (s, t) => { const a = -t * Math.PI * 2, r = rad(s), [x, y] = spine(s); return [x, y + Math.cos(a) * r, Math.sin(a) * r * 0.95]; });
  g.add(mesh(body, gloss(0xe0140a, { emissive: 0x5a0500, roughness: 0.16 }), name + '-body'));
  g.add(still(1, [[ball(0.034, -0.128, -0.018, 0, 0.55, 1, 1), 0x3f9a28], [tube([[-0.14, -0.018, 0], [-0.168, -0.008, 0], [-0.185, 0.022, 0], [-0.19, 0.048, 0]], 0.0125, 20), 0x4caf30], [ball(0.0135, -0.19, 0.048, 0), 0x8fd05a],
    [tube([[-0.07, 0.022, 0.03], [-0.02, 0.022, 0.036], [0.03, 0.024, 0.03]], 0.0045, 16), 0xffb0a0]], name + '-stem', { glow: 0.3, roughness: 0.3 }));
  return g;
}

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
const shader = (uniforms, vertexShader, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])), vertexShader, fragmentShader, ...extra });
const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

// the soup: gold, turning red with a skin of chilli oil; rings spread from a splash
export function broth(name) {
  const mat = shader({ red: 0, boil: 0, tm: 0, ring: -1, hot: 0, gold: new THREE.Color(0xe8a93c), pale: new THREE.Color(0xffdc7e), deep: new THREE.Color(0x850400), oil: new THREE.Color(0xf02400), fire: new THREE.Color(0xffa018) },
    `uniform float boil,tm; varying vec2 p; void main(){ p=position.xz/${BROTH_R}; vec3 q=position; q.y+=boil*0.007*sin(p.x*13.+tm*9.)*sin(p.y*11.-tm*7.)*(1.-dot(p,p)); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
    `uniform float red,boil,tm,ring,hot; uniform vec3 gold,pale,deep,oil,fire; varying vec2 p; ${NOISE}
    void main(){ float r=length(p), n=ns(p*4.+vec2(sin(tm*.9),cos(tm*.7))*.6);
      vec3 c=mix(gold,pale,n*.8); c=mix(c,mix(deep,oil,smoothstep(.35,.75,n)*.75),sqrt(red));
      vec2 g=p*7.+vec2(n*1.2), id=floor(g); float d=length(fract(g)-.5-(vec2(h(id),h(id+7.))-.5)*.4), rr=.08+.2*h(id+3.);
      float drop=smoothstep(rr,rr-.07,d)*step(.45,h(id+5.));
      c=mix(c,mix(vec3(1.,.82,.3),vec3(1.,.33,.02),red),drop*(.35+.4*red));
      if(ring>=0.) c+=vec3(.5,.3,.15)*smoothstep(.07,0.,abs(r-ring*1.1))*(1.-ring);
      c+=fire*hot*.22*smoothstep(.4,.9,ns(p*5.-vec2(0.,tm*3.)));
      c*=mix(1.,.6,smoothstep(.8,1.,r));
      c+=vec3(1.,.95,.85)*.3*smoothstep(.25,0.,length((p-vec2(-.42,-.45))*vec2(1.,2.2)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`, { side: THREE.DoubleSide });
  const geo = new THREE.RingGeometry(0.0001, BROTH_R, 48, 14).rotateX(-Math.PI / 2);
  const m = mesh(geo, mat, name); m.position.y = BROTH_Y; return m;
}

// one soft ribbon of steam (or of heat: thinner, faster, orange)
export function wisp(name, seed, w, ht) {
  const mat = shader({ a: 0, tm: 0, wig: 1, col: new THREE.Color(0xffffff), seed },
    `uniform float tm,wig,seed; varying vec2 vUv; void main(){ vUv=uv; vec3 q=position; q.x+=sin(uv.y*(6.+wig*5.)-tm*(3.+wig)+seed)*${(w * 0.35).toFixed(3)}*(.3+uv.y)*(1.+wig*.3); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
    `uniform float a,tm,seed; uniform vec3 col; varying vec2 vUv; ${NOISE}
    void main(){ float x=(vUv.x-.5)*2.; float s=smoothstep(1.,0.,abs(x))*smoothstep(0.,.2,vUv.y)*smoothstep(1.,.35,vUv.y);
      float n=ns(vec2(vUv.x*2.+seed,vUv.y*4.-tm*2.2)); gl_FragColor=vec4(col,a*s*s*(.35+1.1*n));
      #include <colorspace_fragment>
    }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const m = mesh(new THREE.PlaneGeometry(w, ht, 8, 28).translate(0, ht / 2, 0), mat, name); m.renderOrder = 3; m.userData.flies = true; return m;
}

// a sheet of licking flames, its foot at y = 0; k = how high it stands
export function flames(name, w, ht, seed, alpha, additive = false) {
  const mat = shader({ k: 0, tm: 0, seed, alpha },
    VERT,
    `uniform float k,tm,seed,alpha; varying vec2 vUv; ${NOISE}
    float fb(vec2 p){return ns(p)*.6+ns(p*2.1)*.28+ns(p*4.3)*.12;}
    void main(){ float x=(vUv.x-.5)*2., y=vUv.y/max(k,.01);
      float bend=(fb(vec2(x*1.5+seed,vUv.y*2.5-tm*2.))-.5)*.7*vUv.y;
      float xx=x+bend;
      float tongue=fb(vec2(xx*3.2+seed*3.,vUv.y*1.6-tm*2.4));
      float top=(.25+1.15*smoothstep(.2,.8,tongue))*(1.-.45*xx*xx);
      float f=(top-y)/max(top,.05);
      float side=smoothstep(1.,.55,abs(xx));
      float a=smoothstep(0.,.45,f)*side*smoothstep(0.,.12,vUv.y)*step(.001,k)*smoothstep(1.,.72,vUv.y);
      vec3 c=mix(vec3(.85,.07,0.),vec3(1.,.36,0.),smoothstep(.05,.4,f)); c=mix(c,vec3(1.,.72,.12),smoothstep(.55,.95,f));
      gl_FragColor=vec4(c,a*alpha*min(1.,k*2.));
    }`, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  const m = mesh(new THREE.PlaneGeometry(w, ht).translate(0, ht / 2, 0), mat, name); m.renderOrder = 4; m.userData.flies = true; return m;
}

// a soft round pool of light
export function pool(name, r, color) {
  const mat = shader({ a: 0, col: new THREE.Color(color) }, VERT,
    `uniform float a; uniform vec3 col; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; gl_FragColor=vec4(col,a*pow(max(0.,1.-d),1.4));
      #include <colorspace_fragment>
    }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const m = mesh(new THREE.PlaneGeometry(2 * r, 2 * r), mat, name); m.renderOrder = 2; return m;
}

export const DOT = (color) => [[G.sphere(0.014, 0, 0, 0, 1, 1, 1), color]];
export const bubbleMaterial = () => kitMaterial(0.4);
