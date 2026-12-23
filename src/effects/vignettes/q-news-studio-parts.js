// Props of q-news-studio: the curved picture wall (one shader draws all four pictures), the small picture by her head,
// the curved desk, the papers and the studio camera on its pedestal.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';

const FRAG = `uniform float A, B, s, ph, inset, rk; varying vec2 q;
const float T = 6.2831853, ASP = 1.45;
float h3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float seg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa=p-a, ba=b-a; return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r; }
float fill(float d){ return 1.-smoothstep(-.004,.004,d); }
vec3 globe(vec2 p){
  vec2 c = vec2(.39*ASP,.6); vec3 col = mix(vec3(.02,.09,.24), vec3(.05,.24,.52), p.y);
  vec2 g = abs(fract(p*14.)-.5); col += vec3(.08,.2,.34)*(1.-smoothstep(.06,.14,length(g)));
  float R = .39; vec2 d = (p-c)/R; float r = length(d);
  col += vec3(.2,.55,.95)*exp(-abs(r-1.)*9.)*.75;
  if (r < 1.) { vec3 n = vec3(d, sqrt(1.-r*r)); float a = ph*T; vec3 m = vec3(cos(a)*n.x - sin(a)*n.z, n.y, sin(a)*n.x + cos(a)*n.z);
    float l = n3(m*2.3+4.)*.65 + n3(m*5.)*.25 + n3(m*11.)*.1;
    vec3 surf = mix(vec3(.04,.33,.72), vec3(.3,.66,.3), smoothstep(.5,.53,l)); surf = mix(surf, vec3(.72,.62,.34), smoothstep(.62,.7,l));
    surf = mix(surf, vec3(.92,.96,1.), smoothstep(.8,.92,abs(m.y)));
    float lat = abs(fract(asin(m.y)*3.82+.5)-.5), lon = abs(fract(atan(m.x,m.z)*1.91+.5)-.5);
    surf += .12*(1.-smoothstep(.01,.05,min(lat,lon)));
    col = mix(surf*(.55+.55*max(0.,dot(n,normalize(vec3(-.4,.5,.75))))), vec3(.4,.75,1.), pow(1.-n.z,3.)); }
  // two thin orbit rings
  vec2 o = vec2(d.x*.96+d.y*.28, -d.x*.28+d.y*.96); float e = abs(length(o*vec2(.74,2.6))-1.);
  col += vec3(.5,.8,1.)*(1.-smoothstep(.0,.05,e))*(o.y<0. || r>1. ? .7 : 0.);
  return col;
}
vec3 rocket(vec2 p){
  vec3 col = mix(vec3(1.,.66,.32), vec3(.12,.33,.7), smoothstep(.1,.85,p.y));
  vec2 c = vec2(.73*ASP, .42 + .34*rk); vec2 d = p - c;
  // smoke: a bank of round puffs on the ground and a column under the flame
  for (int i=0;i<11;i++){ float f=float(i); vec2 m = vec2(.73*ASP + (f-5.)*.07*(1.+.3*rk), .22 + .05*h3(vec3(f,1,2))) ; float r=.075+.035*h3(vec3(f,3,4))+.02*rk;
    float k = fill(length(p-m)-r); col = mix(col, mix(vec3(.72,.66,.66), vec3(.98,.95,.92), clamp((p.y-m.y)/r+.4,0.,1.)), k); }
  float len = .2 + .02*sin(ph*T*37.) + .012*sin(ph*T*61.+2.);
  float fy = clamp((-d.y-.13)/len,0.,1.); float fw = .045*(1.-fy)*(1.+.25*sin(fy*12.-ph*T*50.));
  if (d.y < -.13 && d.y > -.13-len) { col = mix(col, vec3(1.,.5,.08), fill(abs(d.x)-fw)); col = mix(col, vec3(1.,.93,.55), fill(abs(d.x)-fw*.5*(1.-fy))); }
  col += vec3(1.,.6,.2)*exp(-length(d-vec2(0,-.17))*11.)*.5;
  float body = max(abs(d.x) - .052*(d.y>.07 ? sqrt(max(0.,1.-pow((d.y-.07)/.13,2.))) : 1.), max(-.11-d.y, d.y-.2));
  float fins = min(seg(d, vec2(-.05,-.04), vec2(-.095,-.13), .017), seg(d, vec2(.05,-.04), vec2(.095,-.13), .017));
  col = mix(col, vec3(.82,.12,.1), fill(fins));
  vec3 white = mix(vec3(.98,.98,1.), vec3(.62,.66,.78), smoothstep(-.02,.052,d.x));
  if (d.y > .12) white = vec3(.86,.15,.11)*(1.-.3*smoothstep(-.02,.052,d.x));
  col = mix(col, white, fill(body));
  col = mix(col, vec3(.2,.2,.24), fill(max(abs(d.x)-.033, abs(d.y+.12)-.014)));
  col = mix(col, vec3(.75,.77,.82), fill(length(d-vec2(0,.055))-.03)); col = mix(col, vec3(.1,.35,.65), fill(length(d-vec2(0,.055))-.021));
  return col;
}
vec3 storm(vec2 p){
  vec2 c = vec2(.72*ASP,.57); vec2 d = p-c; float r = length(d), a = atan(d.y,d.x);
  vec3 col = mix(vec3(.015,.12,.3), vec3(.04,.28,.48), n3(vec3(p*7.,1.)));
  float tw = a - 5.5*log(r+.03) + ph*T*3.;                     // spiral arms, turning
  vec3 w = vec3(cos(tw)*r*13., sin(tw)*r*13., r*9.);
  float cl = n3(w)*.6 + n3(w*2.7)*.4;
  float arms = .5+.5*sin(tw*3.);
  float k = smoothstep(.38,.92, arms*.65 + cl*.55) * (1.-smoothstep(.24,.56,r));
  k = max(k, (1.-smoothstep(.09,.17,r))*(.8+.2*cl));
  col = mix(col, mix(vec3(.6,.7,.82), vec3(1.), cl), k);
  col = mix(col, vec3(.02,.09,.2), 1.-smoothstep(.022,.045,r));
  float limb = length(p - vec2(.6, -1.55)) - 2.72;             // the curve of the planet and space above it
  col = mix(col, vec3(.01,.015,.05), smoothstep(-.004,.004,limb)); col += vec3(.2,.55,1.)*exp(-abs(limb)*30.)*.8;
  return col;
}
vec3 runner(vec2 p){
  vec3 col = mix(vec3(.1,.22,.45), vec3(.3,.55,.85), p.y);
  vec2 cr = p*vec2(34.,30.); float crowd = h3(vec3(floor(cr),3.));
  if (p.y > .51 && p.y < .75) { col = vec3(.12,.12,.2); col = mix(col, .45+.45*cos(T*(crowd+vec3(0,.33,.66))), fill((length(fract(cr)-.5)-.36)/30.)*.75); }
  if (p.y <= .51) { col = vec3(.72,.24,.16); col = mix(col, vec3(.95,.9,.85), fill(abs(fract((p.y+.02)*9.)-.5)/9.-.052)*0. + fill(abs(mod(p.y-.02,.11)-.055)-.004)); }
  if (p.y <= .53 && p.y > .51) col = vec3(.93,.93,.9);
  // the runner: arms up, chest to the tape
  float x = .5*ASP + .25*ASP*smoothstep(0.,.62,rk) + .03*ASP*smoothstep(.62,1.,rk); vec2 d = p - vec2(x, .45 + .012*abs(sin(rk*22.)));
  float st = sin(rk*22.);
  vec3 skin = vec3(.86,.58,.38), shirt = vec3(1.,.82,.1), dark = vec3(.07,.08,.14);
  vec2 hip = vec2(-.01,.0), sh = vec2(.025,.17);
  for (int i=0;i<2;i++){ float m = i==0 ? st : -st; vec2 knee = hip + vec2(.02+.09*m, -.1+.025*max(m,0.)); vec2 foot = knee + vec2(-.035+.05*m - .04*max(-m,0.), -.11+.06*max(-m,0.));
    float shade = i==0 ? .72 : 1.;
    col = mix(col, skin*shade, fill(min(seg(d,hip,knee,.028), seg(d,knee,foot,.022))));
    col = mix(col, dark, fill(seg(d,hip,mix(hip,knee,.55),.033))); col = mix(col, vec3(.95), fill(seg(d,foot,foot+vec2(.04,-.004),.02)));
    vec2 el = sh + vec2(i==0 ? -.09 : .085, .045), ha = el + vec2(i==0 ? -.03 : .045, .09);
    col = mix(col, skin*shade, fill(min(seg(d,sh,el,.022), seg(d,el,ha,.018)))); }
  col = mix(col, shirt, fill(seg(d,hip+vec2(0,.02),sh,.047)));
  col = mix(col, skin, fill(length(d-vec2(.045,.262))-.045)); col = mix(col, dark, fill(max(length(d-vec2(.04,.272))-.047, -(d.y-.272)+(d.x-.045)*.5)));
  // the tape: whole until the chest meets it, then two ends flying apart
  float line = .75*ASP + .055, br = smoothstep(.6,1.,rk);
  if (br <= 0.) col = mix(col, vec3(1.), fill(abs(p.y - .58 + .012*sin((p.x-line)*9.))-.009) * step(abs(p.x-line),.3));
  else for (int i=0;i<2;i++){ float m = i==0 ? -1. : 1.; vec2 post = vec2(line+m*.3,.58), tip = vec2(line + m*(.04+.14*br), .58 - .15*br + m*.02);
    vec2 mid = mix(post,tip,.55)+vec2(0, .05*br*m); col = mix(col, vec3(1.), fill(min(seg(p,post,mid,.008), seg(p,mid,tip,.008)))); }
  for (int i=0;i<2;i++){ float m = i==0 ? -1. : 1.; col = mix(col, vec3(.85,.87,.9), fill(seg(p,vec2(line+m*.3,.29),vec2(line+m*.3,.59),.012))); }
  return col;
}
vec3 pic(float m, vec2 p){ return m < .5 ? globe(p) : m < 1.5 ? rocket(p) : m < 2.5 ? storm(p) : runner(p); }
void main(){
  vec2 u = q;
  if (inset > .5) {                                             // the small picture: a window on the subject
    float m = s > .5 ? B : A; vec2 c = m < 1.5 ? vec2(.73, .42+.34*rk+.01) : m < 2.5 ? vec2(.72,.57) : vec2(.5 + .25*smoothstep(0.,.62,rk) + .03*smoothstep(.62,1.,rk), .54);
    vec2 p = vec2(c.x*ASP, c.y) + (u-.5)*vec2(.6,.45)*(m < 1.5 ? 1.05 : .98);
    vec3 col = pic(m, p); vec2 b = abs(u-.5)-vec2(.5,.5)+.08; float d = length(max(b,0.))+min(max(b.x,b.y),0.)-.08;
    if (d > 0.) discard; col = mix(col, vec3(.96,.97,1.), smoothstep(-.05,-.045,d));
    gl_FragColor = vec4(col,1.);
  } else {
    vec2 p = vec2((1.-u.x), u.y); float edge = 1.-s;
    vec3 col = s <= 0. ? pic(A, p*vec2(ASP,1)) : s >= 1. ? pic(B, p*vec2(ASP,1)) : p.x < edge ? pic(A, (p+vec2(s,0))*vec2(ASP,1)) : pic(B, (p-vec2(edge,0))*vec2(ASP,1));
    vec2 seam = abs(fract(p*vec2(5.,3.)+.5)-.5)/vec2(5.,3.); col *= 1. - .18*(1.-smoothstep(0.,.004,min(seam.x,seam.y)));
    gl_FragColor = vec4(col*.93,1.);
  }
  #include <colorspace_fragment>
}`;
function screen(geo, name, inset, U) {
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: inset ? THREE.FrontSide : THREE.BackSide,
    uniforms: { ...U, inset: { value: inset } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FRAG }));
  m.name = name; return m;
}
// the wall: a piece of a big cylinder seen from inside, middle at x = cx, its deepest point at z
export function wall(u, { cx = 0.79, z = -0.4, y = 0.72, h = 0.84, half = 0.59, R = 1.5 } = {}) {
  const th = Math.asin(half / R), group = new THREE.Group(); group.name = 'wall';
  const U = { A: { value: 0 }, B: { value: 0 }, s: { value: 0 }, ph: { value: 0 }, rk: { value: 0 } };
  const big = screen(new THREE.CylinderGeometry(R * u, R * u, h * u, 48, 1, true, Math.PI - th, th * 2), 'screen', 0, U);
  big.position.set(cx * u, y * u, (z + R) * u);
  const at = (a, yy) => [cx + Math.sin(a) * R, yy, z + R - Math.cos(a) * R];
  const arc = (yy) => Array.from({ length: 13 }, (_, i) => at(-th + (i / 12) * th * 2, yy));
  const frame = still(u, [[tube(arc(y + h / 2), 0.015), 0x222a3a], [tube(arc(y - h / 2), 0.015), 0x222a3a],
    ...[-th, th].map((a) => [tube([at(a, y - h / 2), at(a, y), at(a, y + h / 2)], 0.015), 0x222a3a]),
    [tube(arc(y - h / 2 - 0.025), 0.006), 0x6fd0ff]], 'wall-frame', { glow: 0.5 });
  group.add(big, frame);
  return { group, U };
}
export function insetCard(u, U) {
  const g = new THREE.Group(); g.name = 'inset';
  g.add(screen(new THREE.PlaneGeometry(0.25 * u, 0.19 * u), 'inset-picture', 1, U));
  return g;
}
// a curved slab: straight back, bowed front; from y0 to y1
function bowed(w, back, front, bow, y0, y1, bevel = 0.008) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -back); s.lineTo(w / 2, -back); s.lineTo(w / 2, -front);
  s.quadraticCurveTo(0, -(front + bow * 2), -w / 2, -front); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 32 }).rotateX(-Math.PI / 2).translate(0, y0 + bevel, 0);
}
export function desk(u, top) {
  const front = (x, dz, y) => [x, y, 0.05 + 0.07 * (1 - (x / 0.34) ** 2) + dz];
  const line = (y, k = 1) => Array.from({ length: 11 }, (_, i) => front((i / 10 - 0.5) * 0.62 * k, 0.012, y));
  const g = still(u, [
    [bowed(0.74, -0.08, 0.07, 0.075, top - 0.035, top), 0xe9eef6],
    [bowed(0.66, -0.07, 0.045, 0.07, 0.04, top - 0.03), 0x26365a],
    [bowed(0.7, -0.075, 0.055, 0.072, 0, 0.045), 0x10151f],
    [tube(line(top - 0.085), 0.012), 0x7fdcff], [tube(line(0.085), 0.007), 0x7fdcff],
    ...[-0.22, -0.11, 0, 0.11, 0.22].map((x) => [tube([front(x, 0.006, 0.11), front(x, 0.006, top - 0.12)], 0.005), 0x4a6190]),
  ], 'desk', { glow: 0.34, roughness: 0.35 });
  return g;
}
export function papers(u) {
  const g = new THREE.Group(); g.name = 'papers';
  g.add(still(u, [0, 1, 2].map((i) => [pillow(0.15, 0.115, 0.004, 0.12).rotateZ((i - 1) * 0.035).translate((i - 1) * 0.005, 0.057 + i * 0.004, -i * 0.005), [0xffffff, 0xdfe5ee, 0xf4f6fa][i]]), 'sheets', { glow: 0.35 }));
  return g;
}
// the studio camera: lens along +x, its near side is -z; origin at the floor under the head
export function studioCamera(u) {
  const g = new THREE.Group(); g.name = 'camera';
  const ink = 0x20242c, dark = 0x12141a, grey = 0x454c59, chrome = 0x8a93a3;
  const cyl = (r0, r1, len, x, y, z, col) => [new THREE.CylinderGeometry(r0, r1, len, 32).rotateZ(-Math.PI / 2).translate(x, y, z), col];
  g.add(still(u, [
    [pillow(0.25, 0.165, 0.135, 0.22).translate(-0.02, 0.4, 0), ink],
    [pillow(0.19, 0.04, 0.11, 0.3).translate(-0.04, 0.49, 0), grey],
    cyl(0.055, 0.055, 0.06, 0.12, 0.4, 0, dark), cyl(0.063, 0.063, 0.05, 0.168, 0.4, 0, grey), cyl(0.058, 0.058, 0.04, 0.21, 0.4, 0, ink),
    ...[0.148, 0.158, 0.168, 0.178, 0.188].map((x) => [new THREE.TorusGeometry(0.064, 0.0028, 6, 32).rotateY(Math.PI / 2).translate(x, 0.4, 0), dark]),
    cyl(0.085, 0.064, 0.07, 0.262, 0.4, 0, dark), [new THREE.TorusGeometry(0.085, 0.006, 8, 40).rotateY(Math.PI / 2).translate(0.297, 0.4, 0), grey],
    cyl(0.04, 0.04, 0.004, 0.296, 0.4, 0, 0x203a66),
    // carrying handle, viewfinder with its eyepiece, buttons on the near side
    [tube([[0.06, 0.5, 0], [0.045, 0.545, 0], [-0.08, 0.545, 0], [-0.1, 0.5, 0]], 0.012), dark],
    [pillow(0.11, 0.075, 0.07, 0.3).translate(-0.1, 0.51, -0.07), dark], cyl(0.034, 0.024, 0.045, -0.175, 0.51, -0.07, ink), [new THREE.TorusGeometry(0.031, 0.008, 8, 24).rotateY(Math.PI / 2).translate(-0.2, 0.51, -0.07), dark],
    [pillow(0.14, 0.1, 0.012, 0.2).translate(0.0, 0.4, -0.072), grey],
    ...[0, 1, 2, 3].map((i) => [ball(0.008, -0.07 + i * 0.025, 0.33, -0.068), i === 3 ? 0xd8a23a : chrome]),
    [pillow(0.05, 0.12, 0.1, 0.3).translate(-0.16, 0.39, 0), grey],
    // pan bar with a rubber grip
    [tube([[-0.04, 0.3, -0.06], [-0.14, 0.27, -0.09], [-0.24, 0.245, -0.1]], 0.008), chrome], [tube([[-0.21, 0.253, -0.098], [-0.27, 0.237, -0.102]], 0.016), dark],
    // head, column, wheeled base
    [pillow(0.15, 0.035, 0.1, 0.25).translate(0, 0.3, 0), grey], [pillow(0.09, 0.06, 0.08, 0.5).translate(0, 0.262, 0), dark],
    [new THREE.CylinderGeometry(0.03, 0.03, 0.12, 20).translate(0, 0.19, 0), chrome], [new THREE.CylinderGeometry(0.047, 0.055, 0.13, 24).translate(0, 0.085, 0), ink],
    [new THREE.TorusGeometry(0.085, 0.007, 8, 40).rotateX(Math.PI / 2).translate(0, 0.205, 0), chrome],
    ...[0, 1, 2].flatMap((i) => { const a = i * 2.094 + 0.6, c = Math.cos(a), s = Math.sin(a); return [[tube([[0, 0.07, 0], [c * 0.07, 0.04, s * 0.07], [c * 0.14, 0.035, s * 0.14]], 0.014), ink], [ball(0.028, c * 0.14, 0.028, s * 0.14), dark]]; }),
  ], 'camera-body', { glow: 0.2, roughness: 0.45 }));
  const lamp = still(u, [[ball(0.022, 0.075, 0.522, 0, 1, 0.9, 1), 0xff2418]], 'tally', { glow: 1.2 });
  g.add(lamp);
  return g;
}
