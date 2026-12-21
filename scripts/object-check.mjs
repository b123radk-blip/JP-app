// One object from the object library (src/effects/pieces/objects/<name>.js) alone, measured and pictured from five
// sides, for whoever is making it (object tasks, docs/QWEN.md). Numbers: its size in u (length x, height y, depth z)
// against the task's, where it rests (bottom on y = 0), draw calls (one per mesh) against the budget, triangles, how
// many colours really show (each colour's share of the object's pixels as the card shows it, drawn flat, no light).
// Picture: .cache/object/<name>/views.png (as the card shows it, three-quarter, side, back, from above), the kanji and
// label hidden. Open the picture and look: would a child name the thing at once?
//   node scripts/object-check.mjs shoe --card w1523940 [--yaw 0] [--size "0.32 0.13 0.12"] [--budget 3]
//   [--opts '{"on":1}'] [--tris 8000] [--show 4]
//   (--card: the card whose sky and light it is seen in; --yaw: how the scene will turn it, degrees; --opts: the
//   object's options, a state such as switched on; --show: draw it k times bigger in the pictures, for small real-size
//   things such as a cup: the numbers stay the object's own size)
import { readFileSync, mkdirSync } from 'node:fs';
import { boundKeys, validBounds } from './lib/object-review-io.mjs';
import { launch, serve, watchPage } from './lib/browser.mjs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] != null ? process.argv[i + 1] : d; };
const name = process.argv[2];
if (!name || name.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(2); }
const card = arg('--card', 'w1523940'), yaw = Number(arg('--yaw', 0)), budget = Number(arg('--budget', 4));
// sizes within 25%, or 0.008u (1.5 cm real) for very thin things: an envelope 0.003u deep can't be held to 0.0008u
const size = arg('--size') ? arg('--size').split(/[\s,]+/).map(Number) : null;
const OUT = arg('--out', `.cache/object/${name}`); mkdirSync(OUT, { recursive: true });
let opts = {};
try { opts = arg('--opts') ? JSON.parse(arg('--opts')) : {}; } catch (e) { console.log(`ERROR: --opts is not JSON: ${e.message}`); process.exit(2); }
let bounds = null;
if (arg('--bounds') !== null) {
  try { bounds = JSON.parse(arg('--bounds')); } catch { /* diagnostic below */ }
  if (!validBounds(bounds) || !Object.keys(opts).length) {
    console.log('ERROR: --bounds needs nonempty --opts and ordered [min,max] in u for len,h,d,cx,cz');
    process.exit(2);
  }
}
const maxTris = Number(arg('--tris', 8000)), show = Number(arg('--show', 1)) || 1;
const effect = { ...JSON.parse(readFileSync(`content/cards/${card}.json`, 'utf8')).effect, vignette: { type: 'object-view', name, yaw, opts, center: true, show } };
const { base, server } = await serve(), browser = await launch();
let code = 0, fatal = null;
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 720 }, deviceScaleFactor: 1 }), why = watchPage(page);
  const errors = []; page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}?preview=1&cards=${card}&card=${card}&t=0&recipe=${encodeURIComponent(JSON.stringify(effect))}`);
  const ready = await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, card, { timeout: 90000 })
    .then(() => true, (e) => { fatal = why(`card ${card} never got ready: ${e.message}`); return false; });
  if (ready) await measureAll(page, errors);
} finally { await browser.close(); server?.close?.(); }
if (fatal) { console.log(`ERROR: ${fatal}`); process.exit(2); }
process.exit(code);

async function measureAll(page, errors) {
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; for (const e of document.querySelectorAll('#ui, #footer')) e.style.display = 'none'; });
  const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
  // the numbers, at yaw 0 in the object's own frame
  const m = await page.evaluate(async ({ t, name, show }) => {
    const THREE = await import('three');
    const app = window.__app, { kit } = app.app; app.seek(t);
    const vg = kit.scene.getObjectByName('vignette'), obj = vg?.getObjectByName(name);
    if (!obj) return { error: `no object "${name}" in the scene` };
    const holder = obj.parent; holder.rotation.set(0, 0, 0); holder.updateMatrixWorld(true);
    const u = vg.userData.inspect.u * vg.getWorldScale(new THREE.Vector3()).y * show;
    const box = new THREE.Box3().setFromObject(obj), hp = holder.getWorldPosition(new THREE.Vector3());
    const root = obj.position.length() / u < 1e-4 && 1 - Math.abs(obj.quaternion.w) < 1e-6 && obj.scale.distanceTo(new THREE.Vector3(1, 1, 1)) < 1e-6;
    let meshes = 0, tris = 0;
    obj.traverse((o) => {
      if (!o.isMesh || !o.visible) return; meshes++;
      const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
    });
    const r = (x) => Math.round(x * 1000) / 1000;
    return { len: r((box.max.x - box.min.x) / u), h: r((box.max.y - box.min.y) / u), d: r((box.max.z - box.min.z) / u), bottom: r((box.min.y - hp.y) / u),
      cx: r(((box.min.x + box.max.x) / 2 - hp.x) / u), cz: r(((box.min.z + box.max.z) / 2 - hp.z) / u), meshes, tris: Math.round(tris), root, empty: box.isEmpty() };
  }, { t: end + 0.01, name, show });
  if (m.error) { fatal = `${m.error}${errors.length ? `\n${errors.join('\n')}` : ''}`; return; }
  // the colours that really show: the object drawn flat (each part its own colour, no light), as the card shows it and
  // from the back, and each colour's share of the object's pixels; plus how many pixels wide it is at the learner's seat
  const shares = await page.evaluate(async ({ t, name, yaw }) => {
    const THREE = await import('three');
    const app = window.__app, { kit } = app.app; kit.camera.clearViewOffset(); app.seek(t);
    const vg = kit.scene.getObjectByName('vignette'), obj = vg.getObjectByName(name), r = kit.renderer;
    const W = innerWidth, H = innerHeight, out = {};
    const swaps = [];
    obj.traverse((o) => { if (!o.isMesh) return; const was = o.material, mats = [was].flat().map((mt) => mt?.vertexColors && o.geometry.attributes.color ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: mt?.color ?? 0xffffff, map: mt?.map ?? null, side: THREE.DoubleSide })); swaps.push([o, was]); o.material = Array.isArray(was) ? mats : mats[0]; });
    const hidden = []; kit.scene.traverse((o) => { if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && o.visible) { let mine = false; for (let p = o; p; p = p.parent) if (p === obj) mine = true; if (!mine) { o.visible = false; hidden.push(o); } } });
    const bg = kit.scene.background, fog = kit.scene.fog; kit.scene.background = new THREE.Color(1, 0, 1); kit.scene.fog = null;
    const S = 160, rt = new THREE.WebGLRenderTarget(S, S), buf = new Uint8Array(S * S * 4), c = new THREE.Color();
    for (const [label, y] of [['card', yaw], ['back', yaw + 180]]) {
      obj.parent.rotation.set(0, y * Math.PI / 180, 0, 'YXZ'); kit.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj), v = new THREE.Vector3(), xs = [], ys = [];
      for (const a of [box.min.x, box.max.x]) for (const b of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { v.set(a, b, z).project(kit.camera); xs.push((v.x + 1) / 2 * W); ys.push((1 - v.y) / 2 * H); }
      const px = Math.max(...xs) - Math.min(...xs), s = Math.max(px, Math.max(...ys) - Math.min(...ys)) * 1.1, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
      kit.camera.setViewOffset(W, H, cx - s / 2, cy - s / 2, s, s);
      r.setRenderTarget(rt); r.render(kit.scene, kit.camera); r.readRenderTargetPixels(rt, 0, 0, S, S, buf); r.setRenderTarget(null);
      kit.camera.clearViewOffset();
      const n = new Map(); let all = 0;
      for (let i = 0; i < S * S; i++) {
        const R = buf[4 * i], G = buf[4 * i + 1], B = buf[4 * i + 2];
        if (R > 200 && G < 40 && B > 200) continue;   // the magenta background
        // the target holds linear values: back to sRGB, then 6 steps a channel
        c.setRGB(R / 255, G / 255, B / 255).convertLinearToSRGB();
        const k = '#' + [c.r, c.g, c.b].map((x) => Math.round(Math.min(1, x) * 5) * 51).map((x) => x.toString(16).padStart(2, '0')).join('');
        n.set(k, (n.get(k) ?? 0) + 1); all++;
      }
      out[label] = { px: Math.round(px), list: [...n].sort((a, b) => b[1] - a[1]).map(([k, x]) => [k, Math.round(1000 * x / Math.max(1, all)) / 10]) };
    }
    rt.dispose(); kit.scene.background = bg; kit.scene.fog = fog;
    for (const o of hidden) o.visible = true;
    for (const [o, was] of swaps) { [o.material].flat().forEach((mt) => mt.dispose()); o.material = was; }
    return out;
  }, { t: end + 0.01, name, yaw });
  // the pictures
  const views = [['as the card shows it', yaw, 0], ['three-quarter', yaw + 35, 0], ['side', yaw + 90, 0], ['back', yaw + 180, 0], ['from above', yaw + 20, 50]];
  const imgs = [];
  for (const [label, y, tilt] of views) {
    const clip = await page.evaluate(async ({ t, name, y, tilt }) => {
      const THREE = await import('three');
      const app = window.__app, { kit } = app.app; kit.camera.clearViewOffset(); app.seek(t);
      const vg = kit.scene.getObjectByName('vignette'), obj = vg.getObjectByName(name);
      let card = vg; while (card.parent && !card.parent.children.some((c) => c.name === 'meaning')) card = card.parent;
      for (const c of card.parent?.children ?? []) if (c !== card) c.visible = false;
      kit.scene.traverse((o) => { if (o.name === 'glyph' || /^preview-|^exit$/.test(o.name)) o.visible = false; });
      obj.parent.rotation.set(tilt * Math.PI / 180, y * Math.PI / 180, 0, 'YXZ'); kit.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj), v = new THREE.Vector3(), xs = [], ys = [], W = innerWidth, H = innerHeight;
      for (const a of [box.min.x, box.max.x]) for (const b of [box.min.y, box.max.y]) for (const c of [box.min.z, box.max.z]) { v.set(a, b, c).project(kit.camera); xs.push((v.x + 1) / 2 * W); ys.push((1 - v.y) / 2 * H); }
      // close up: the same camera, only the part of the picture around the object, drawn on the whole canvas
      const s = Math.max((Math.max(...xs) - Math.min(...xs)) / (W / H), Math.max(...ys) - Math.min(...ys)) * 1.3, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
      kit.camera.setViewOffset(W, H, cx - s * W / H / 2, cy - s / 2, s * W / H, s);
      kit.renderer.render(kit.scene, kit.camera);   // (the offset stays until the screenshot is taken)
      return { x: 0, y: 0, width: W, height: H };
    }, { t: end + 0.01, name, y, tilt });
    await page.waitForTimeout(30);
    imgs.push([label, (await page.screenshot({ clip, type: 'png' })).toString('base64')]);
  }
  const sheet = await browser.newPage({ viewport: { width: 1500, height: 260 } });
  await sheet.setContent(`<body style="margin:0;background:#222;display:flex;gap:6px">${imgs.map(([l, b]) => `<div style="position:relative;flex:1"><img src="data:image/png;base64,${b}" style="width:100%;display:block"><span style="position:absolute;left:6px;top:4px;color:#fff;background:#000a;font:15px sans-serif;padding:0 5px">${l}</span></div>`).join('')}</body>`);
  await sheet.screenshot({ path: `${OUT}/views.png`, fullPage: true });
  // the report
  const lines = [], fail = (ok, l, w) => { lines.push(`  ${ok ? 'PASS' : 'FAIL'} ${l}: ${w}`); if (!ok) code = 1; };
  const big = (s) => s.list.filter(([, x]) => x >= 1.5), say = (s) => s.list.slice(0, 6).map(([k, x]) => `${k} ${x}%`).join(', ');
  lines.push(`## Object ${name}${Object.keys(opts).length ? ` (opts ${JSON.stringify(opts)})` : ''}: length ${m.len}u (x), height ${m.h}u (y), depth ${m.d}u (z); ${m.meshes} mesh${m.meshes === 1 ? '' : 'es'} (draw calls), ${m.tris} triangles; about ${shares.card.px} px wide at the learner's seat`,
    `Colours as the card shows it (share of the object's pixels, drawn flat): ${say(shares.card)}`, `Colours from the back: ${say(shares.back)}`, '');
  fail(m.meshes >= 1 && m.tris > 0 && !m.empty, 'has something to see', m.meshes ? `${m.meshes} meshes` : 'no visible mesh (return the meshes you built)');
  if (bounds) for (const key of boundKeys) {
    const [lo, hi] = bounds[key], value = m[key];
    fail(value >= lo && value <= hi, `state ${key} within [${lo},${hi}]u`,
      `${value}u (adjust the moving part or its pivot; preserve fixed supports)`);
  }
  if (size && !bounds) ['length', 'height', 'depth'].forEach((k, i) => { const got = [m.len, m.h, m.d][i], want = size[i], tol = Math.max(0.25 * want, 0.008); if (want > 0) fail(Math.abs(got - want) <= tol, `${k} about ${want}u`, `${got}u${Math.abs(got - want) > tol ? (got > 0 ? ` (scale that axis by ${(want / got).toFixed(2)})` : ' (nothing there)') : ''}`); });
  fail(Math.abs(m.bottom) <= 0.01, 'rests on y = 0', `bottom at ${m.bottom}u${Math.abs(m.bottom) > 0.01 ? ` (move everything by ${-m.bottom}u in y)` : ''}`);
  if (!bounds) fail(Math.abs(m.cx) <= 0.03 && Math.abs(m.cz) <= 0.03, 'centred on its origin (x and z)', `middle at x ${m.cx}u, z ${m.cz}u`);
  fail(m.root, 'its own place and turn are zero', m.root ? 'a scene can set them safely' : 'the object you return is itself moved, turned or scaled, and a scene that places it wipes that out: put it inside a plain group and return the group (return new THREE.Group().add(group))');
  fail(m.meshes <= budget, `draw calls at most ${budget}`, `${m.meshes}${m.meshes > budget ? ' (merge parts of one material: solidProp([[geometry, colour], ...]) is one mesh)' : ''}`);
  fail(m.tris <= maxTris, `triangles at most ${maxTris}`, `${m.tris}${m.tris > maxTris ? ' (fewer curve segments: G.slab(shape, depth, bevel, { curveSegments: 8 }), lower seg on cylinders and lathes)' : ''}`);
  const cs = big(shares.card), second = shares.card.list[1]?.[1] ?? 0;
  fail(cs.length >= 3 && second >= 4, 'colours that show (3 or more, the second at least 4% of the object)', `${cs.length} colours over 1.5%, the second ${second}%${cs.length >= 3 && second >= 4 ? '' : ' (parts read by their colour: a dark sole and white laces, pale windows and dark wheels; make the contrast parts bigger or stand them out of the body so they show from the front)'}`);
  if (errors.length) fail(false, 'no errors in the page', errors.slice(0, 3).join('; '));
  lines.push('', `Pictures: ${OUT}/views.png (open it and look: does each view show the thing, not a box?)`);
  console.log(lines.join('\n'));
}
