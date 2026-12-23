// カメラ camera (w1038350): a rangefinder camera on a dark table. Loop 9.8 s: 0.4-1.7 the focus ring turns and the lens
// moves out; 1.2-2.7 the seven-bladed iris closes to a small hole and opens; 2.85 the shutter button goes down, 3.0 the blades
// shut and open once, the frosted flash glows warm for half a second, a tiny recoil; 3.5-4.5 a white-framed picture slides
// out of the slot, grey; 4.5-5.5 it tips up onto a little easel; 5.2-6.6 the landscape comes up; held to 8.8; 8.8-9.4 it
// fades, the lever winds on, the lens goes back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { materials, camera, table, mesh, block } from './q-camera-print-parts.js';

const LOOP = 9.8, TOP = 0.04, CAM_X = 0.64, BIG = 1.18, TURN = -0.16, LEAN = -0.24, PRINT = { w: 0.29, h: 0.33 };
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

// the little picture: a white frame, the image comes up out of grey in a shader
function print(u, M) {
  const g = new THREE.Group(); g.name = 'print';
  const { w, h } = PRINT, frameMat = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.55, transparent: true, emissive: 0x302e28 });
  const frame = mesh(u, [block(w, h, 0.01, 0, h / 2, 0, 0.012, 0.0025)], frameMat, 'paper'); g.add(frame);
  const picMat = new THREE.ShaderMaterial({
    uniforms: { uDev: { value: 0 }, uOp: { value: 1 } }, transparent: true,
    vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uDev, uOp; varying vec2 p;
    float under(float e){ float w = fwidth(e) + 1e-4; return smoothstep(-w, w, e); }
    float disc(vec2 c, float r){ return under(r - length(p - c)); }
    void main(){
      vec3 col = mix(vec3(0.72, 0.89, 1.0), vec3(0.18, 0.52, 0.9), smoothstep(0.35, 1.0, p.y));
      float cl = max(max(disc(vec2(0.2, 0.8), 0.065), disc(vec2(0.29, 0.82), 0.085)), disc(vec2(0.38, 0.79), 0.055));
      col = mix(col, vec3(1.0), cl);
      col = mix(col, vec3(0.38, 0.62, 0.55), under(0.42 + 0.09 * sin(p.x * 5.0 + 2.6) - p.y));
      float hill = 0.34 + 0.2 * exp(-pow((p.x - 0.68) / 0.3, 2.0));
      col = mix(col, mix(vec3(0.2, 0.46, 0.12), vec3(0.52, 0.76, 0.2), smoothstep(0.0, 0.55, p.y)), under(hill - p.y));
      col = mix(col, vec3(0.9, 0.78, 0.45), under(0.035 * (1.0 - p.y * 3.0) - abs(p.x - 0.62 - 0.12 * sin(p.y * 12.0))) * under(0.3 - p.y));
      float trunk = under(0.022 - abs(p.x - 0.34)) * under(p.y - 0.25) * under(0.55 - p.y);
      col = mix(col, vec3(0.3, 0.17, 0.08), trunk);
      float crown = max(max(disc(vec2(0.34, 0.63), 0.14), disc(vec2(0.25, 0.55), 0.095)), disc(vec2(0.43, 0.56), 0.1));
      col = mix(col, mix(vec3(0.05, 0.27, 0.1), vec3(0.2, 0.52, 0.15), smoothstep(0.5, 0.76, p.y - 0.25 * (p.x - 0.34))), crown);
      float lum = dot(col, vec3(0.3, 0.55, 0.15));
      vec3 grey = vec3(0.36, 0.37, 0.37);
      vec3 half_ = mix(grey, vec3(lum), 0.6);
      col = uDev < 0.5 ? mix(grey, half_, uDev * 2.0) : mix(half_, col, uDev * 2.0 - 1.0);
      gl_FragColor = vec4(pow(col, vec3(2.2)), uOp);
      #include <colorspace_fragment>
    }`,
    toneMapped: false,
  });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry((w - 0.036) * u, (h - 0.075) * u), picMat); pic.name = 'picture';
  pic.position.set(0, (0.055 + (h - 0.075) / 2) * u, 0.0058 * u); g.add(pic);
  return { group: g, frameMat, picMat };
}
// a small brass easel: a ledge with a lip and two uprights behind the picture, a foot to the back
function stand(u, M, lean) {
  const g = new THREE.Group(); g.name = 'stand';
  const rod = (a, b, r = 0.009) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); return new THREE.TubeGeometry(new THREE.LineCurve3(A, B), 1, r, 10); };
  const knob = (p, r = 0.014) => new THREE.SphereGeometry(r, 14, 10).translate(...p);
  const y = 0.22, z = -y * Math.tan(lean) - 0.018, X = 0.163, list = [];
  for (const s of [-1, 1]) list.push(rod([s * X, 0.012, -0.016], [s * X, y, z]), knob([s * X, y, z]), rod([s * X, 0.012, -0.016], [s * X, 0.012, 0.03]), knob([s * X, 0.022, 0.032]), rod([s * X, y * 0.7, z * 0.75], [s * X, 0.008, -0.16]), knob([s * X, 0.008, -0.16], 0.01));
  list.push(rod([-X, 0.004, 0.014], [X, 0.004, 0.014], 0.011));
  g.add(mesh(u, list, M.brass, 'easel'));
  return g;
}
// a soft warm light, additive; lies flat when laid = true
function glow(u, r, laid) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uK; varying vec2 p;
    void main(){ float a = pow(max(0.0, 1.0 - length(p)), 2.0); gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * a * uK, 1.0);
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r * u, 2 * r * u), mat); m.name = 'glow';
  if (laid) m.rotation.x = -Math.PI / 2;
  m.renderOrder = 3;
  return m;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const M = materials();
  const desk = table(u, M); desk.position.copy(L(0.78, 0, 0.1)); group.add(desk);
  const cam = camera(u, M); cam.group.scale.setScalar(BIG); group.add(cam.group);
  const camBase = L(CAM_X, TOP, -0.02);
  const easel = stand(u, M, -LEAN), foot = L(1.232, TOP + 0.012, 0.22); easel.position.copy(L(1.232, TOP, 0.22)); easel.rotation.y = -0.22; easel.scale.setScalar(1.1); group.add(easel);
  const pic = print(u, M); group.add(pic.group); pic.group.rotation.order = 'YXZ';
  const warm = glow(u, 0.42, true); warm.position.copy(L(0.56, TOP + 0.003, 0.16)); warm.scale.set(1, 0.62, 1); group.add(warm);
  const halo = glow(u, 0.17, false); halo.position.set(-0.085 * u, 0.575 * u, 0.06 * u); cam.group.add(halo);
  const key = new THREE.DirectionalLight(0xfff0dc, 1.5); key.position.set(-1.5 * u, 2.2 * u, 2 * u); key.target.position.copy(L(0.6, 0.2, 0)); group.add(key, key.target);
  // the lamp's pool: on the table and faintly on the dark behind
  const pool = glow(u, 0.75, true); pool.position.copy(L(0.74, TOP + 0.002, 0.08)); pool.scale.set(1, 0.45, 1); pool.material.uniforms.uK.value = 0.16; group.add(pool);
  const back = glow(u, 0.72, false); back.position.copy(L(0.72, 0.42, -0.34)); back.scale.set(1.05, 0.8, 1); back.material.uniforms.uK.value = 0.09; group.add(back);
  // the slot's mouth and the way out of it, in the group
  const Y = new THREE.Vector3(0, 1, 0), out = new THREE.Vector3(0, 0, 1).applyAxisAngle(Y, TURN);
  const mouth = new THREE.Vector3(0.175 * u, 0.045 * u, 0.112 * u).multiplyScalar(BIG).applyAxisAngle(Y, TURN).add(camBase);
  const low = mouth.clone().addScaledVector(out, PRINT.h * u * Math.cos(0.18)); low.y -= PRINT.h * u * Math.sin(0.18);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // lens: focus and reach, iris
    const reach = inOut(v, 0.4, 1.2, 8.7, 0.9);
    cam.lens.front.position.z = 0.04 * u * reach;
    cam.lens.focus.rotation.z = -1.5 * inOut(v, 0.4, 1.4, 8.6, 1.1) + 0.12 * bump(v, 1.8, 0.5);
    const small = inOut(v, 1.2, 0.8, 2.1, 0.7), shut = inOut(v, 2.98, 0.13, 3.14, 0.22);
    cam.lens.iris.material.uniforms.uAp.value = lerp(lerp(0.68, 0.26, small), 0, shut);
    // the click: button, flash, recoil
    cam.button.position.y = -0.022 * u * inOut(v, 2.82, 0.14, 3.12, 0.22);
    const flash = inOut(v, 3.04, 0.12, 3.18, 0.45);
    M.frost.emissiveIntensity = 0.08 + 1.1 * flash;
    halo.material.uniforms.uK.value = 0.6 * flash; warm.material.uniforms.uK.value = 0.5 * flash;
    const kick = bump(v, 3.02, 0.36);
    cam.group.position.copy(camBase).addScaledVector(out, -0.018 * u * kick);
    cam.group.rotation.set(-0.03 * kick, TURN, 0);
    // the winding lever throws forward and springs back
    cam.lever.rotation.y = -0.15 - 1.35 * inOut(v, 8.75, 0.4, 9.25, 0.4);
    // the picture: out of the slot, up onto the easel, develops, fades
    const slide = ease(v, 3.45, 4.45), move = ease(v, 4.45, 5.5), fade = ease(v, 8.8, 9.4);
    const p = pic.group;
    p.visible = v > 3.5 && fade < 0.999;
    const droop = 0.18 * slide;                          // it sags a little as it comes out, showing its face
    p.position.copy(mouth).addScaledVector(out, PRINT.h * u * slide * Math.cos(droop));
    p.position.y -= PRINT.h * u * slide * Math.sin(droop);
    if (move > 0) {
      p.position.lerpVectors(low, foot, move);
      p.position.y += 0.09 * u * Math.sin(Math.PI * move);
      p.position.z += 0.07 * u * Math.sin(Math.PI * move);
    }
    p.rotation.set(lerp(-Math.PI / 2 + droop, LEAN, move), lerp(TURN, -0.22, move), 0);
    const grow = 1 + 0.12 * move;
    p.scale.set(grow, move > 0 ? grow : Math.max(0.001, slide), 1);
    pic.frameMat.opacity = 1 - fade; pic.picMat.uniforms.uOp.value = 1 - fade;
    pic.picMat.uniforms.uDev.value = ease(v, 5.1, 6.7);
  } };
}
export const SCENES = { 'q-camera-print': make };
