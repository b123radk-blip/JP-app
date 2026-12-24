// Everything a scene builder needs to see after a change, in one go and few words (agent .claude/agents/scene-builder.md):
// one picture sheet of the whole loop from the learner's seat, cropped to the scene, and the faults worth fixing.
//   node scripts/scene-check.mjs <scene | card id>            the sheet (8 moments) and the numbers
//     --at 2.3,2.5      these seconds of the loop instead     --n 12     that many moments, evenly spread
//     --zoom x,y,w      close up: a plan point and the width to show, in u (--zoom 0.6,0.5,0.4)
//     --side            from the left, the right and above, at two moments
//     --blind out.jpg   only the picture, without the word, for a guess test
//     --final           also writes the draw calls and description into the catalog, then runs the content tests
// Prints the picture's path; exit 1 when something must be fixed.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { launch, serve, watchPage } from './lib/browser.mjs';
import { track } from './lib/motion-page.mjs';
import { analyse } from './lib/motion.mjs';
import { normalizeRecipe, estimateCost } from '../src/effects/catalog.js';

const argv = process.argv.slice(2), arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; }, has = (k) => argv.includes(k);
const name = argv[0], nums = (s) => s.split(',').map(Number), CAT = 'src/effects/vcat-qw.js', OUT = '.cache/scene';
if (!name || name.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(2); }
const card = (id) => JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')), sceneOf = (c) => c.effect?.vignette?.type ?? c.effect?.vignette;
const id = existsSync(`content/cards/${name}.json`) ? name : readdirSync('content/cards').map((f) => f.slice(0, -5)).find((i) => sceneOf(card(i)) === name);
if (!id) { console.log(`no card uses the scene ${name}`); process.exit(2); }
const scene = sceneOf(card(id)), file = `src/effects/vignettes/${scene}.js`, code = readFileSync(file, 'utf8').replace(/\r/g, '');
const loop = Number(/LOOP\s*=\s*([\d.]+)/.exec(code)?.[1] ?? 8), problems = [];

process.env.JP_ONLY = scene;                                            // this scene alone (inspect.mjs inherits it)
const { base, server } = await serve(), browser = await launch();
const page = await browser.newPage({ viewport: { width: 460, height: 430 } }), why = watchPage(page), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0`);
const ready = await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 120000 }).then(() => true, (e) => { console.log(why(`the card never got ready: ${e.message.split('\n')[0]}`)); return false; });
if (!ready) { await browser.close(); server?.close(); process.exit(1); }

// the page as a camera: shot(seconds, view) -> a jpeg of just the scene, sharp at any zoom (a view offset, not a crop)
const end = await page.evaluate(async () => {
  const THREE = await import('three'), { app } = window.__app, { kit } = app, cam = kit.camera, W = 460, H = 430;
  app.screen.update = () => {}; kit.renderer.setAnimationLoop(null);
  kit.scene.traverse((o) => { if (/^preview-/.test(o.name)) o.visible = false; });
  const stop = window.__app.info().player.strokesEnd;
  window.__shot = (t, { box, turn }) => {
    window.__app.seek(t); kit.scene.updateMatrixWorld(true);
    const holder = kit.scene.getObjectByName('vignette'), info = holder.userData.inspect, u = info.u * holder.getWorldScale(new THREE.Vector3()).y;
    const o = holder.parent.localToWorld(new THREE.Vector3(info.right, info.floor, 0)), P = (x, y, z = 0) => new THREE.Vector3(o.x + x * u, o.y + y * u, o.z + z * u);
    const [x, y, w] = box, seat = new THREE.Vector3(0.24, 1.42, 0.02);
    cam.clearViewOffset(); cam.aspect = W / H;
    if (turn) {                                                    // round the scene's middle, from (degrees round, degrees up)
      const [a, b] = turn.map((d) => d * Math.PI / 180), c = P(x, y, -0.05), r = 1.75 * u * w;
      cam.position.set(c.x + r * Math.sin(a) * Math.cos(b), c.y + r * Math.sin(b), c.z + r * Math.cos(a) * Math.cos(b)); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    } else {
      cam.position.copy(seat); cam.lookAt(0.24, 1.42, -1.2); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const px = (p) => { p.project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
      const [x0, y0] = px(P(x - w / 2, y + w * H / W / 2)), [x1, y1] = px(P(x + w / 2, y - w * H / W / 2));
      cam.setViewOffset(W, H, x0, y0, x1 - x0, y1 - y0);
    }
    kit.renderer.render(kit.scene, cam);
    return kit.renderer.domElement.toDataURL('image/jpeg', 0.85);
  };
  window.__app.seek(stop + 0.01);
  return stop;
});

// realistic hands: the wrist bends the scene asked for over the loop, against a real wrist's range (real-hand-limits.js)
async function wrists() {
  const worst = await page.evaluate(([end, loop]) => { const top = {}; for (let t = 0; t < loop; t += 0.1) { window.__app.seek(end + t); window.__app.app.kit.scene.traverse((o) => {
    const w = o.userData.wrist; if (!w) return; for (let p = o; p; p = p.parent) if (!p.visible) return; const a = (top[o.name] ??= { over: 0, from: null }); if (w.over > 1.02) { a.from ??= t; a.to = t; } if (w.over > a.over) Object.assign(a, w, { t }); }); } return top; }, [end, loop]);
  const say = (w) => [[w.palm, 'toward the palm', 'backward'], [w.thumb, 'toward the thumb', 'toward the little finger']].filter(([d]) => Math.abs(d) >= 5).map(([d, a, b]) => `${Math.round(Math.abs(d))} degrees ${d > 0 ? a : b}`).join(' and '), bad = [];
  for (const [n, w] of Object.entries(worst)) { const who = n === 'skin-L' ? 'left' : 'right', line = `${who} wrist at ${w.t?.toFixed(1)} s: ${say(w)}`;
    if (w.over > 1.02) bad.push(`${line}, more than a wrist can (75 palm, 70 back, 20 thumb, 35 little finger); ${w.from.toFixed(1)}-${w.to.toFixed(1)} s the sleeve swings away from your elbow: turn the fingers toward the line from the elbow, or move the elbow`);
    else if (w.over > 0.75) console.log(`${line}: possible but strained`); }
  return bad;
}
const zoom = arg('--zoom') ? nums(arg('--zoom')) : null, blind = arg('--blind'), box = zoom ?? (blind ? [0.76, 0.54, 1.36] : [0.66, 0.52, 1.95]);
if (blind) await page.evaluate(() => { window.__app.app.kit.scene.traverse((o) => { if (/label|glyph|furigana|meaning/i.test(o.name)) o.visible = false; }); });
const at = arg('--at') ? nums(arg('--at')) : has('--side') ? [loop * 0.35, loop * 0.7] : Array.from({ length: Number(arg('--n', zoom ? '4' : '8')) }, (_, i) => Math.round((i + 0.6) * loop / Number(arg('--n', zoom ? '4' : '8')) * 100) / 100);
const views = has('--side') ? [['left', [-65, 8]], ['right', [65, 8]], ['above', [0, 60]]] : [['', null]], tiles = [];
for (const t of at) for (const [label, turn] of views) tiles.push({ label: `${t.toFixed(1)} s ${label}`, src: await page.evaluate(([x, v]) => window.__shot(x, v), [end + t, { box: turn ? [0.72, 0.42, 1.3] : box, turn }]) });
const cols = has('--side') ? 3 : Math.min(4, tiles.length), sheet = await browser.newPage({ viewport: { width: cols * 350, height: 300 } });
await sheet.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},1fr);gap:2px;font:bold 13px sans-serif;color:#fff">${tiles.map((x) => `<div style="position:relative"><img src="${x.src}" style="width:100%;display:block"><span style="position:absolute;left:4px;top:3px;background:#000a;padding:1px 4px">${x.label}</span></div>`).join('')}</body>`);
await sheet.waitForFunction(() => [...document.images].every((i) => i.complete));
const PIC = blind ?? `${OUT}/${scene}.jpg`;
mkdirSync(OUT, { recursive: true }); await sheet.screenshot({ path: PIC, type: 'jpeg', quality: 78, fullPage: true }); await sheet.close();
console.log(`picture: ${PIC}  (loop ${loop} s)`);
if (blind) { await browser.close(); server?.close(); process.exit(0); }

if (!zoom && !has('--side') && !arg('--at')) {
  // what the pictures cannot show: jumps, the seam, hands and props inside each other, things off the picture
  const slow = spawn(process.execPath, ['scripts/inspect.mjs', id, '--loop', String(loop), '--quick', '--scan', '0.5'], { stdio: ['ignore', 'pipe', 'ignore'] });
  let text = ''; slow.stdout.on('data', (d) => { text += d; }); const seen = new Promise((r) => slow.on('close', r));
  const dts = []; for (let dt = 0; dt <= loop + 0.5; dt += 1 / 30) dts.push(Math.round(dt * 1000) / 1000);
  const r = await page.evaluate(track, { times: dts.map((d) => end + d) });
  if (r.error) problems.push(r.error);
  else {
    r.samples.forEach((s, i) => { s.dt = dts[i]; });
    const m = analyse(r, { loop, maxLoop: loop, goals: [], step: 1 / 30, notes: [], what: [], all: false }).text, part = /## Snaps[^\n]*\n([\s\S]*?)\n\s*(Fix:|## )/.exec(m)?.[1] ?? '';
    const snaps = part.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('- ') && !/toy-(limbs|face|torso)/.test(l)).map((l) => l.slice(2).split(' (frames')[0]);
    if (snaps.length) problems.push(...snaps.slice(0, 4).map((s) => `jump: ${s}`));
  }
  problems.push(...await wrists());
  // a crowd can keep the overlap check busy for minutes: after one minute more the pictures have to do
  const late = await Promise.race([seen.then(() => false), new Promise((r) => { setTimeout(() => r(true), 60000).unref(); })]);
  if (late) { slow.kill(); text = ''; console.log('overlap check: stopped after a minute (many people or parts); judge touching and floating by the pictures'); }
  // a person's own parts always overlap, stand off the ground and leave it in a hop: what counts is a body or a hand
  // deep inside something else, and a thing that hangs in the air
  const who = (l) => l.replace(/ \([^)]*#[^)]*\)/g, '').replace(/ ?#[0-9a-f]{6}/g, '').replace(/\bmesh /g, ''), loopPart = text.split('\n## t+')[0];
  const faults = loopPart.split('\n').filter((l) => /^\s+- t\+/.test(l)).map((l) => who(l.replace(/^\s+- /, '').replace(/ \(worst at [^)]*\)/, '')))
    .filter((l) => { const n = (l.match(/\b(toy|dog)-/g) ?? []).length; return n < 2 && (n ? /toy-(limbs|head)|dog-/.test(l) && !/FLOATS/.test(l) : /FLOATS ABOVE the ground|label|hidden|out of/i.test(l)); });
  if (faults.length) console.log(`worth a look (ignore what is meant):\n${faults.slice(0, 6).map((f) => `  ${f.slice(0, 170)}`).join('\n')}`);
}
// weight: what the headset draws twice, for each eye
const tris = await page.evaluate(() => { const by = {}; let n = 0; window.__app.app.kit.scene.getObjectByName('vignette').traverse((o) => { if (!o.isMesh) return; const g = o.geometry, k = Math.round((g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1)); n += k; by[o.name || '?'] = (by[o.name || '?'] ?? 0) + k; }); return { n, top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([a, b]) => `${a} ${Math.round(b / 1000)}k`).join(', ') }; });
if (!zoom && !has('--side')) console.log(`triangles: ${Math.round(tris.n / 1000)}k (${tris.top})`);
const calls = await page.evaluate(() => { let n = 0; window.__app.app.kit.scene.getObjectByName('vignette').traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) n += Array.isArray(o.material) ? o.material.length : 1; }); return n; });
if (calls > 45) problems.push(`${calls} meshes, so ${calls} draw calls, at most about 30: join what never moves apart and has the same material (one \`still\` with a list, or merged geometry; example joined() in q-guitar-strum-parts.js)`);
if (tris.n > 160000) problems.push(`${Math.round(tris.n / 1000)}k triangles, at most 150k: fewer segments on small and far things, nothing where nobody sees it (${tris.top})`);
if (/Math\.random|Date\.now|performance\.now/.test(code)) problems.push(`${file} uses a clock or Math.random`);
for (const f of [file, file.replace('.js', '-parts.js')]) if (existsSync(f) && readFileSync(f, 'utf8').split('\n').length > 300) problems.push(`${f} is over 300 lines`);

if (has('--final')) {
  delete process.env.JP_ONLY;
  const e = card(id).effect, glyphs = [...(card(id).word ?? card(id).kanji)], d = (c) => { const p = `data/kanji-${c.codePointAt(0).toString(16)}.json`; return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null; };
  const parts = glyphs.map(d).filter(Boolean), built = await page.evaluate(() => window.__app.info().player.effect);
  const est = estimateCost(normalizeRecipe(e), parts.reduce((s, x) => s + x.strokes.length, 0), parts[0]?.components);
  const cat = readFileSync(CAT, 'utf8'), line = new RegExp(`^  '${scene}': VM\\((\\d+), '.*$`, 'm'), was = Number(line.exec(cat)?.[1] ?? NaN);
  // the scene's own draw calls: everything visible under it, whatever the card around it costs
  const own = await page.evaluate(() => { let n = 0; window.__app.app.kit.scene.getObjectByName('vignette').traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) n += Array.isArray(o.material) ? o.material.length : 1; }); return n; });
  const what = code.split('\n').filter((l, i, a) => l.startsWith('//') && a.slice(0, i).every((x) => x.startsWith('//'))).map((l) => l.slice(3)).join(' ').replace(/'/g, '’').replace(/\\/g, '').split(/(?<=\.) /).slice(0, 2).join(' ').slice(0, 260);
  if (!Number.isFinite(was)) problems.push(`no line for ${scene} in ${CAT}`);
  else writeFileSync(CAT, cat.replace(line, (l) => `  '${scene}': VM(${own}, '${what}', ${/\[[^\]]*\](?=\),?$)/.exec(l)?.[0] ?? '[]'}),`));     // the models it loads stay
  console.log(`draw calls: ${own} (written into the catalog)`);
}
if (errors.length) problems.push(...[...new Set(errors)].slice(0, 3).map((e) => `page error: ${e}`));
await browser.close(); server?.close();
if (has('--final')) {
  const cost = () => spawnSync(process.execPath, ['scripts/check-piece-costs.mjs', 'vignette', `^${scene}$`], { encoding: 'utf8' }); let c = cost();
  const off = /built \{"drawCalls":(\d+).*declared \{"drawCalls":(\d+)/.exec(c.stdout);          // parts hidden at first: what the cost check counts is what goes in
  if (off) { writeFileSync(CAT, readFileSync(CAT, 'utf8').replace(new RegExp(`('${scene}': VM\\()(\\d+)`), (_, a, n) => a + (Number(n) + Number(off[1]) - Number(off[2])))); c = cost(); }
  if (c.status) problems.push(c.stdout.trim().slice(0, 300));
  const t = spawnSync('npm', ['test'], { encoding: 'utf8', shell: process.platform === 'win32' });
  if (t.status) problems.push(`npm test: ${(t.stdout + t.stderr).split('\n').filter((l) => /^not ok|error|fail|ERROR|FAIL/i.test(l) && !/^# fail 0/.test(l)).slice(0, 6).join(' | ').slice(0, 700)}`); else console.log('content tests: pass');
}
console.log(problems.length ? `FIX:\n${problems.map((p) => `  ${p}`).join('\n')}` : 'no jumps, no errors');
process.exit(problems.length ? 1 : 0);
