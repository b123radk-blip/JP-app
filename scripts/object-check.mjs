// One object from the object library (src/effects/pieces/objects/<name>.js) alone, measured and pictured from five
// sides, for whoever is making it (object tasks, docs/QWEN.md). Numbers: its size in u (length x, height y, depth z)
// against the task's, where it rests (bottom on y = 0), draw calls (one per mesh) against the budget, triangles, how
// many colours. Picture: .cache/object/<name>/views.png (as the card shows it, three-quarter, side, back, from above),
// the kanji and label hidden. Open the picture and look: would a child name the thing at once?
//   node scripts/object-check.mjs shoe --card w1523940 [--yaw 0] [--size "0.32 0.13 0.12"] [--budget 3]
//   (--card: the card whose sky and light it is seen in; --yaw: how the scene will turn it, degrees)
import { readFileSync, mkdirSync } from 'node:fs';
import { launch, serve, watchPage } from './lib/browser.mjs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] != null ? process.argv[i + 1] : d; };
const name = process.argv[2];
if (!name || name.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(2); }
const card = arg('--card', 'w1523940'), yaw = Number(arg('--yaw', 0)), budget = Number(arg('--budget', 4));
const size = arg('--size') ? arg('--size').split(/[\s,]+/).map(Number) : null;
const OUT = arg('--out', `.cache/object/${name}`); mkdirSync(OUT, { recursive: true });
const effect = { ...JSON.parse(readFileSync(`content/cards/${card}.json`, 'utf8')).effect, vignette: { type: 'object-view', name, yaw } };
const { base, server } = await serve(), browser = await launch();
let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 720 }, deviceScaleFactor: 1 }), why = watchPage(page);
  const errors = []; page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}?preview=1&cards=${card}&card=${card}&t=0&recipe=${encodeURIComponent(JSON.stringify(effect))}`);
  await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, card, { timeout: 90000 })
    .catch((e) => { console.log(why(`card ${card} never got ready: ${e.message}`)); process.exit(2); });
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; for (const e of document.querySelectorAll('#ui, #footer')) e.style.display = 'none'; });
  const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
  // the numbers, at yaw 0 in the object's own frame
  const m = await page.evaluate(async ({ t, name }) => {
    const THREE = await import('three');
    const app = window.__app, { kit } = app.app; app.seek(t);
    const vg = kit.scene.getObjectByName('vignette'), obj = vg?.getObjectByName(name);
    if (!obj) return { error: `no object "${name}" in the scene` };
    const holder = obj.parent; holder.rotation.set(0, 0, 0); holder.updateMatrixWorld(true);
    const u = vg.userData.inspect.u * vg.getWorldScale(new THREE.Vector3()).y;
    const box = new THREE.Box3().setFromObject(obj), hp = holder.getWorldPosition(new THREE.Vector3());
    let meshes = 0, tris = 0; const colors = new Set();
    obj.traverse((o) => {
      if (!o.isMesh || !o.visible) return; meshes++;
      const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
      for (const mt of [o.material].flat()) if (mt?.color) colors.add(mt.color.getHexString());
      const c = g.attributes.color; if (c) for (let i = 0; i < c.count; i += 1) colors.add([c.getX(i), c.getY(i), c.getZ(i)].map((x) => Math.round(x * 15)).join());
    });
    const r = (x) => Math.round(x * 1000) / 1000;
    return { len: r((box.max.x - box.min.x) / u), h: r((box.max.y - box.min.y) / u), d: r((box.max.z - box.min.z) / u), bottom: r((box.min.y - hp.y) / u),
      cx: r(((box.min.x + box.max.x) / 2 - hp.x) / u), cz: r(((box.min.z + box.max.z) / 2 - hp.z) / u), meshes, tris: Math.round(tris), colors: colors.size };
  }, { t: end + 0.01, name });
  if (m.error) { console.log(`ERROR: ${m.error}${errors.length ? `\n${errors.join('\n')}` : ''}`); process.exit(2); }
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
  lines.push(`## Object ${name}: length ${m.len}u (x), height ${m.h}u (y), depth ${m.d}u (z); ${m.meshes} mesh${m.meshes === 1 ? '' : 'es'} (draw calls), ${m.tris} triangles, ${m.colors} colours`, '');
  if (size) ['length', 'height', 'depth'].forEach((k, i) => { const got = [m.len, m.h, m.d][i], want = size[i]; if (want > 0) fail(Math.abs(got - want) <= 0.25 * want, `${k} about ${want}u`, `${got}u${Math.abs(got - want) > 0.25 * want ? ` (scale that axis by ${(want / got).toFixed(2)})` : ''}`); });
  fail(Math.abs(m.bottom) <= 0.01, 'rests on y = 0', `bottom at ${m.bottom}u${Math.abs(m.bottom) > 0.01 ? ` (move everything by ${-m.bottom}u in y)` : ''}`);
  fail(Math.abs(m.cx) <= 0.03 && Math.abs(m.cz) <= 0.03, 'centred on its origin (x and z)', `middle at x ${m.cx}u, z ${m.cz}u`);
  fail(m.meshes <= budget, `draw calls at most ${budget}`, `${m.meshes}${m.meshes > budget ? ' (merge parts of one material: solidProp([[geometry, colour], ...]) is one mesh)' : ''}`);
  fail(m.colors >= 2, 'more than one colour', `${m.colors} (a sole, laces, a collar, windows: parts read by their colour)`);
  if (errors.length) fail(false, 'no errors in the page', errors.slice(0, 3).join('; '));
  lines.push('', `Pictures: ${OUT}/views.png (open it and look: does each view show the thing, not a box?)`);
  console.log(lines.join('\n'));
} finally { await browser.close(); server?.close?.(); }
process.exit(code);
