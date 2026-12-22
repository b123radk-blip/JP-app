// 3D models: glTF files from CC0 packs in assets/models/ (Kenney: kenney/<pack>/, each with its License.txt). A scene names the
// models it needs in the vignette catalog (`models`); the app loads them before it builds the card (loadModelsFor), so a
// scene clones them synchronously with createModel. Animations are sampled, not played: pose(clip, time) sets the pose at
// that time, so a scene stays a pure function of t.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from '../../vendor/three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { appUrl } from '../core/urls.js';
import { MODELS as CFG } from '../config.js';
import { VIGNETTES } from './vignette-catalog.js';
import { parseSpec } from './catalog.js';
import { MODELS } from './model-list.js';

export { MODELS };

const loaded = new Map();               // name -> Promise<{ scene, animations, box }>
const ready = new Map();                // name -> { scene, animations, box } once loaded
let loader = null;

export function loadModel(name) {
  if (!MODELS[name]) return Promise.reject(new Error(`unknown model ${name}`));
  if (!loaded.has(name)) {
    loader ??= new GLTFLoader();
    loaded.set(name, loader.loadAsync(appUrl(`${CFG.root}${MODELS[name]}`)).then((g) => {
      mergeParts(g.scene); g.scene.updateMatrixWorld(true);
      const m = { scene: g.scene, animations: g.animations, box: new THREE.Box3().setFromObject(g.scene) };
      ready.set(name, m); return m;
    }).catch((e) => { loaded.delete(name); throw e; }));
  }
  return loaded.get(name);
}

// the models a recipe's scene needs (catalog `models`: a list, or a function of the scene's options)
export function modelsOf(effect) {
  const spec = effect && typeof effect === 'object' ? parseSpec('vignette', effect.vignette) : null, v = spec && VIGNETTES[spec.type];
  if (!v?.models) return [];
  return typeof v.models === 'function' ? v.models({ ...v.opts, ...spec }) : v.models;
}
export const loadModelsFor = (effect) => Promise.all(modelsOf(effect).map(loadModel));
export const hasModel = (name) => ready.has(name);
export const modelScene = (name) => ready.get(name)?.scene ?? null;      // the loaded file itself, for a piece that builds its own mesh from it

// A copy of a loaded model, `height` tall (or `width` wide), standing on y = 0, centred on x and z, facing +z (the viewer).
// tint: { materialName: colour } recolours a part. Returns { group, pose(clip, time, loop = true), poseBlend(a, ta, b, tb, k, loop), node(name), materials, dc }. A model that is not loaded gives an empty
// group (the cost check then reports it).
export function createModel(name, { height = null, width = null, glow = CFG.glow, ownMaterials = false, tint = null } = {}) {
  const group = new THREE.Group(), m = ready.get(name);
  group.userData.model = name;                         // scripts/inspect.mjs names actors by it
  if (!m) return { group, pose() {}, poseBlend() {}, node: () => null, materials: [], dc: 0 };
  const inner = m.animations.length || hasSkin(m.scene) ? cloneSkinned(m.scene) : m.scene.clone(true), size = m.box.getSize(new THREE.Vector3());
  const k = height ? height / size.y : width ? width / size.x : 1;
  inner.scale.multiplyScalar(k);
  inner.position.set(-(m.box.min.x + size.x / 2) * k, -m.box.min.y * k, -(m.box.min.z + size.z / 2) * k);
  group.add(inner);
  // Rest rotations in actor coordinates, before a clip or gesture writes a bone.
  // Both the solver and the sampler use this convention for this rig.
  const head = inner.getObjectByName('Head');
  if (head && inner.getObjectByName('UpperArmR')) {
    group.updateWorldMatrix(true, true);
    const rest = {};
    for (const key of ['Head', 'Torso', 'Abdomen', 'UpperArmR', 'UpperArmL']) {
      const node = inner.getObjectByName(key);
      if (node) rest[key] = node.getWorldQuaternion(new THREE.Quaternion()).toArray();
    }
    group.userData.rigRest = rest; // group still has identity rotation here
  }
  const materials = [];
  let dc = 0;
  inner.traverse((o) => {
    if (!o.isMesh) return;
    dc++; o.frustumCulled = false;
    o.material = kitLook(o.material, glow, ownMaterials || !!tint);
    if (tint?.[o.material.name] !== undefined) { o.material.color.setHex(tint[o.material.name]); if (!o.material.map) o.material.emissive.setHex(tint[o.material.name]); }
    materials.push(o.material);
  });
  const mixer = m.animations.length ? new THREE.AnimationMixer(inner) : null;
  const rest = [];                                     // every node's own transform, restored before each pose (pure of t)
  inner.traverse((o) => { if (o !== inner) rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });
  // The mixer skips writing a value it wrote last frame, so a scene's tweak of a node would stay: each pose first puts back
  // what the mixer wrote last time (post), then the rest pose of everything the clip does not drive.
  let cur = null, acts = [], driven = new Set(), post = [];
  const twin = {};
  function blend(a, ta, b, tb, k, loop) {
    // loop: true / false for both clips, or [loopA, loopB] (a looping Idle blending into a clip held at its end)
    let [la, lb] = Array.isArray(loop) ? loop : [loop, loop];
    if (!b || k <= 0) { b = null; k = 0; } else if (k >= 1) { a = b; ta = tb; la = lb; b = null; k = 0; }
    for (const [o, key, val] of post) o[key].copy(val);
    const want = b ? `${a}|${b}` : a;
    if (mixer && want !== cur) {
      // (the same clip twice, at two times: the second plays a copy, since the mixer gives one action per clip)
      const cs = [a, b].filter(Boolean).map((n, i) => { const c = THREE.AnimationClip.findByName(m.animations, n); return c && i && n === a ? (twin[n] ??= c.clone()) : c; });
      if (cs.every(Boolean)) {
        mixer.stopAllAction(); acts = cs.map((c) => { const x = mixer.clipAction(c); x.play(); return x; }); cur = want;
        driven = new Set(cs.flatMap((c) => c.tracks.map((tr) => { const p = THREE.PropertyBinding.parseTrackName(tr.name); return `${p.nodeName}.${p.propertyName}`; })));
      }
    }
    for (const [o, p, q, s] of rest) {
      if (!driven.has(`${o.name}.position`)) o.position.copy(p);
      if (!driven.has(`${o.name}.quaternion`)) o.quaternion.copy(q);
      if (!driven.has(`${o.name}.scale`)) o.scale.copy(s);
    }
    if (!acts.length) return;
    const at = (x, time, lp) => { const d = x.getClip().duration; x.time = lp ? ((time % d) + d) % d : Math.min(Math.max(time, 0), d - 1e-4); };
    at(acts[0], ta, la); acts[0].setEffectiveWeight(acts.length > 1 ? 1 - k : 1);
    if (acts[1]) { at(acts[1], tb, lb); acts[1].setEffectiveWeight(k); }
    mixer.update(0);
    post = rest.flatMap(([o]) => ['position', 'quaternion', 'scale'].filter((key) => driven.has(`${o.name}.${key}`)).map((key) => [o, key, o[key].clone()]));
  }
  return {
    group, materials, dc,
    node: (n) => inner.getObjectByName(n),
    // the pose of animation `clip` at `time` seconds (looped, or held at its last frame); call it every frame before any
    // tweak of a node (node(name).rotation ...): it starts from the rest pose
    pose(clip, time, loop = true) { blend(clip, time, null, 0, 0, loop); },
    // two clips mixed: k = 0 is clip a at ta, 1 is clip b at tb (a walk easing into an idle, so the feet don't jump
    // when the clip changes); same rules as pose(); loop may be [loopA, loopB]
    poseBlend: (a, ta, b, tb, k, loop = true) => blend(a, ta, b, tb, k, loop),
  };
}

// Models converted from FBX come as one mesh of many primitives (three: one mesh each; the fish has 95 for 3 materials).
// Siblings with the same material (and skeleton) become one mesh, so a model costs a draw call per material.
export function mergeParts(root) {
  const parents = new Set(); root.traverse((o) => { if (o.isMesh && o.parent) parents.add(o.parent); });
  for (const p of parents) {
    const sets = new Map();
    for (const o of p.children) if (o.isMesh && !o.children.length) { const k = `${o.material.uuid}:${o.isSkinnedMesh ? o.skeleton.uuid : '-'}:${o.matrix.elements.join()}`; sets.set(k, [...(sets.get(k) ?? []), o]); }
    for (const list of sets.values()) {
      if (list.length < 2) continue;
      const geo = mergeGeometries(list.map((o) => o.geometry)), a = list[0];
      if (!geo) continue;                                   // different attributes: leave them
      const m = a.isSkinnedMesh ? new THREE.SkinnedMesh(geo, a.material) : new THREE.Mesh(geo, a.material);
      m.name = a.name; m.position.copy(a.position); m.quaternion.copy(a.quaternion); m.scale.copy(a.scale);
      if (a.isSkinnedMesh) m.bind(a.skeleton, a.bindMatrix);
      list.forEach((o) => p.remove(o)); p.add(m);
    }
  }
}

function hasSkin(o) { let s = false; o.traverse((x) => { if (x.isSkinnedMesh) s = true; }); return s; }

// glTF materials lit like the kit's props: a little self-light from the texture so they read on dark skies
const looks = new Map();
function kitLook(mat, glow, own) {
  const key = `${mat.uuid}:${glow}`;
  if (!own && looks.has(key)) return looks.get(key);
  const m = mat.clone();
  m.emissive = new THREE.Color(m.map ? 0xffffff : m.color);
  if (m.map) m.emissiveMap = m.map;
  m.emissiveIntensity = glow; m.roughness = Math.max(m.roughness, 0.6); m.metalness = Math.min(m.metalness, 0.1);
  if (m.vertexColors) {                                  // coloured per vertex (Everything Library): the glow takes that colour
    m.emissive.setHex(0); const k = { value: glow };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uVGlow = k;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uVGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uVGlow;');
    };
    m.customProgramCacheKey = () => 'model-vglow';
  }
  if (!own) looks.set(key, m);
  return m;
}
