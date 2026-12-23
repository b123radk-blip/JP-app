// Props of q-hungry-belly: the big striped belly (a vertex-shader jelly), chair, table, bowls, chopsticks, lamp, cat.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const BC = [0, 0.09, 0.077], BR = [0.19, 0.152, 0.177];        // belly middle and radii (toy units, from the hips)

// chest and belly in one material: striped tee, rolled hem, a small strip of skin, trousers. Uniforms move it.
export function torso(u, skin) {
  const U = { uU: { value: u }, uT: { value: 0 }, uShake: { value: 0 }, uWave: { value: 0 }, uPhase: { value: 0 },
    uDent: { value: new THREE.Vector4(0, 0, 1, 0) }, uAxis: { value: new THREE.Vector3(0.62, 0, 0.78) }, uSquash: { value: 0 }, uSkin: { value: new THREE.Color(skin) } };
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.82 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = `uniform float uU,uT,uShake,uWave,uPhase,uSquash; uniform vec4 uDent; uniform vec3 uAxis; varying vec3 vP;
      vec3 jelly(vec3 p){
        vec3 c=vec3(${BC.join(',')}), r=vec3(${BR.join(',')});
        float w=1.0-smoothstep(0.17,0.25,p.y);
        vec3 d=normalize((p-c)/r);
        float h=uShake*0.0085*sin(d.x*13.0+uT*31.0)*sin(d.y*11.0-uT*27.0+d.z*7.0);
        h+=uWave*0.019*sin(dot(d,uAxis)*6.5-uPhase);
        h-=uDent.w*0.068*exp(-(1.0-dot(d,uDent.xyz))*24.0);
        h+=uDent.w*0.018*exp(-pow((1.0-dot(d,uDent.xyz))*14.0-2.2,2.0));
        h+=0.006*smoothstep(-0.56,-0.5,d.y)*(1.0-smoothstep(-0.46,-0.40,d.y));
        vec3 q=p+d*h*w;
        q.y=c.y+(q.y-c.y)*(1.0+uSquash*w); q.xz=c.xz+(q.xz-c.xz)*(1.0-0.55*uSquash*w);
        return q; }
      ` + s.vertexShader
      .replace('#include <beginnormal_vertex>', `vec3 p0=position/uU; vP=p0;
        vec3 t1=normalize(cross(normal, abs(normal.y)<0.9?vec3(0,1,0):vec3(1,0,0))), t2=cross(normal,t1);
        vec3 a0=jelly(p0), objectNormal=normalize(cross(jelly(p0+t1*0.004)-a0, jelly(p0+t2*0.004)-a0));`)
      .replace('#include <begin_vertex>', 'vec3 transformed=a0*uU;');
    s.fragmentShader = 'uniform vec3 uSkin; varying vec3 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float dy=(vP.y-${BC[1]})/${BR[1]};
      float band=fract(vP.y/0.052+0.1), aa=fwidth(vP.y/0.052);
      float st=smoothstep(0.5-aa,0.5+aa,band)*(1.0-smoothstep(1.0-aa,1.0,band));
      vec3 col=mix(vec3(0.86,0.80,0.68),vec3(0.05,0.22,0.27),st);
      if(dy<-0.54) col=vec3(0.05,0.22,0.27);
      if(dy<-0.58) col=uSkin;
      if(dy<-0.76) col=vec3(0.055,0.07,0.13);
      if(dy<-0.76 && dy>-0.83) col=vec3(0.16,0.07,0.03);
      col=mix(col, uSkin*0.4, (1.0-smoothstep(0.006,0.010,length(vec2(vP.x,(dy+0.665)*${BR[1]}))))*step(${BC[2]},vP.z));
      diffuseColor.rgb*=col;`);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*0.22;');
  };
  const make = (name, r, c, seg) => {
    const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)).scale(...r).translate(...c);
    g.computeVertexNormals(); g.scale(u, u, u);
    const m = new THREE.Mesh(g, mat); m.name = name; m.frustumCulled = false; return m;
  };
  const group = new THREE.Group(); group.name = 'belly';
  group.add(make('chest', [0.135, 0.115, 0.108], [0, 0.165, -0.004], 48), make('bellyball', BR, BC, 80));
  return { group, U };
}

export function chair(u) {
  const wood = 0x8a5a34, dark = 0x6e4426, l = [];
  l.push([pillow(0.27, 0.036, 0.23, 0.22).translate(0, 0.182, -0.02), wood]);
  for (const x of [-0.11, 0.11]) for (const z of [-0.11, 0.07]) l.push([G.cyl(0.015, 0.012, 0.17, x, 0.085, z), dark]);
  for (const x of [-0.11, 0.11]) l.push([tube([[x, 0.18, -0.12], [x, 0.32, -0.14], [x, 0.45, -0.155]], 0.015), dark]);
  l.push([pillow(0.27, 0.075, 0.028, 0.25).translate(0, 0.43, -0.152), wood], [pillow(0.25, 0.036, 0.022, 0.25).translate(0, 0.33, -0.14), wood]);
  return still(u, l, 'chair');
}

export const TH = 0.29;                                                  // table top height
export function table(u) {
  const wood = 0xb47a45, dark = 0x7d5030, l = [];
  l.push([pillow(0.6, 0.038, 0.34, 0.14).translate(0, TH - 0.019, 0), wood], [pillow(0.52, 0.034, 0.27, 0.15).translate(0, TH - 0.05, 0), dark]);
  for (const x of [-0.245, 0.255]) for (const z of [-0.11, 0.11]) l.push([G.cyl(0.022, 0.016, TH - 0.04, x, (TH - 0.04) / 2, z), dark]);
  return still(u, l, 'table', { roughness: 0.55 });
}

const bowlShape = (c, band) => [
  [lathe([[0, 0.002], [0.035, 0.002], [0.038, 0.016], [0.066, 0.038], [0.081, 0.078], [0.084, 0.086], [0.078, 0.088], [0.072, 0.076], [0.054, 0.042], [0, 0.03]]), c],
  [ring(0.077, 0.005, 0, 0.068), band], [ring(0.082, 0.0042, 0, 0.086), band]];
export const emptyBowl = (u) => still(u, bowlShape(0xf1ece0, 0x3f6f9e), 'emptybowl', { roughness: 0.35 });
export function riceBowl(u) {
  const l = bowlShape(0x2f4f7a, 0xe9e2d0);
  l.push([ball(0.072, 0, 0.078, 0, 1, 0.68, 1, 30), 0xfaf6ea]);
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996, r = 0.068 * Math.sqrt((i + 0.5) / 90), y = 0.078 + 0.049 * Math.sqrt(Math.max(0, 1 - (r / 0.072) ** 2));
    l.push([new THREE.SphereGeometry(0.0085, 8, 6).scale(1.5, 0.8, 0.85).rotateY(i * 1.7).translate(r * Math.cos(a), y, r * Math.sin(a)), i % 3 ? 0xfffdf4 : 0xf1ead8]);
  }
  return still(u, l, 'ricebowl', { roughness: 0.5, glow: 0.34 });
}
export function sticks(u) {
  const l = [];
  for (const z of [-0.012, 0.012]) l.push([G.cyl(0.0042, 0.0075, 0.21, 0, 0.012, z, 0, 0, -Math.PI / 2), 0x5a2a1c]);
  l.push([pillow(0.028, 0.012, 0.055, 0.5).translate(-0.07, 0.005, 0), 0xe9e2d0]);
  return still(u, l, 'sticks', { roughness: 0.4 });
}
export function lamp(u) {                                                 // origin at the ceiling end of the cord
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[G.cyl(0.005, 0.005, 0.2, 0, -0.1, 0), 0x2b2620], [lathe([[0.02, -0.19], [0.05, -0.2], [0.095, -0.24], [0.118, -0.29], [0.11, -0.29], [0.086, -0.245], [0.045, -0.212], [0, -0.21]]), 0xc24a36], [ring(0.115, 0.006, 0, -0.29), 0x8e3022]], 'shade', { roughness: 0.4 }));
  g.add(still(u, [[ball(0.038, 0, -0.275, 0), 0xfff0c4]], 'bulb', { glow: 0.95 }));
  return g;
}
export function cat(u) {                                                  // sits, faces +z; head is its own joint
  const g = new THREE.Group(); g.name = 'cat';
  const fur = 0x4b4a55, pale = 0xe9e4dc;
  g.add(still(u, [[ball(0.062, 0, 0.066, -0.012, 0.95, 1.08, 1.05), fur], [ball(0.042, 0, 0.068, 0.028, 0.85, 1.15, 0.75), pale],
    [G.capsule(0.015, 0.06, -0.025, 0.043, 0.04), fur], [G.capsule(0.015, 0.06, 0.025, 0.043, 0.04), fur],
    [ball(0.018, -0.025, 0.012, 0.05, 1, 0.7, 1.3), pale], [ball(0.018, 0.025, 0.012, 0.05, 1, 0.7, 1.3), pale],
    [ball(0.04, -0.045, 0.036, -0.025, 0.8, 0.9, 1.15), fur], [ball(0.04, 0.045, 0.036, -0.025, 0.8, 0.9, 1.15), fur]], 'catbody'));
  const tail = new THREE.Group(); tail.position.set(0, 0.022 * u, -0.06 * u); g.add(tail);
  tail.add(still(u, [[tube([[0, 0, 0], [0.07, 0, -0.01], [0.105, 0.02, 0.04], [0.095, 0.07, 0.06]], 0.0135), fur], [ball(0.0145, 0.095, 0.07, 0.06), pale]], 'cattail'));
  const head = new THREE.Group(); head.position.set(0, 0.138 * u, 0.008 * u); head.rotation.order = 'YXZ'; g.add(head);
  const l = [[ball(0.055, 0, 0.022, 0, 1.08, 0.94, 0.96, 28), fur], [ball(0.022, 0, 0.004, 0.044, 1.3, 0.8, 0.8), pale], [ball(0.006, 0, 0.012, 0.062), 0xe08a86]];
  for (const s of [-1, 1]) {
    l.push([lathe([[0.025, 0], [0.018, 0.022], [0.007, 0.04], [0, 0.045]]).scale(1, 1, 0.6).rotateZ(-s * 0.3).translate(s * 0.034, 0.055, 0), fur]);
    l.push([lathe([[0.014, 0], [0.009, 0.017], [0, 0.029]]).scale(1, 1, 0.4).rotateZ(-s * 0.3).translate(s * 0.034, 0.061, 0.012), 0xc98a8a]);
    l.push([ball(0.0125, s * 0.024, 0.032, 0.048, 1, 1.05, 0.6), 0xe8c84a], [ball(0.0055, s * 0.024, 0.033, 0.056, 0.8, 1.4, 0.6), 0x151318]);
  }
  head.add(still(u, l, 'cathead'));
  return { group: g, head, tail };
}
