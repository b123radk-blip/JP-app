import { readJSON } from './lib/input-json.mjs';
import { probeProblem } from './lib/plan-shapes.mjs';
// Picture questions: does the scene read without its word? The card is rendered from the learner's seat with the kanji,
// the meaning label and the buttons hidden, cropped to the scene; a local vision model that never sees the plan, the
// word or the code gets that picture (or a strip of 2-4 moments in order) and ONE question with a few choices plus
// "unclear". Asked twice with the choices in two different orders: PASS only if both answers are the planned one.
// Numbers can't say "this reads as a shoe"; this asks a fresh pair of eyes the one question a child would face.
//
//   node scripts/probe.mjs <card id> --goals g.json --model basalt   (the goals file's probe goals; exit 1 on a FAIL)
//   node scripts/probe.mjs <card id> --probes p.json --scene q-wait  (a list of probes; --scene: the card with that
//     vignette type instead of its own; --recipe r.json: another recipe)
//   --dry: pictures only (.cache/probe/<card>/), no model; --asks 1: ask once; --thinking low: the model's thinking;
//   --zoom 2: a close-up (the same crop, twice the pixels); --six: one object (object-view) from six sides on one picture,
//     for a question about a part (lib/object-views.mjs); --tags layout.json: the layout's stand-in boxes (objects not made
//     yet) with their names written on them (scripts/guess.mjs); --tie: two answers that disagree are settled by a third
// Probe goal (in a plan's goals file, next to the others; times in seconds after the strokes, like every goal):
//   { "goal": "the thing on the stand reads as a shoe", "probe": "What is the object on the wooden stand?",
//     "choices": ["a shoe", "a box", "a loaf of bread", "a stone"], "answer": "a shoe", "t": 2 }
//   { "goal": "the bus really comes", "probe": "What arrives during this animation?",
//     "choices": ["a bus", "nothing arrives", "a dog", "a train"], "answer": "a bus", "t": [1.5, 4, 6.5] }
//   (t a list: a strip, the moments in order, numbered 1, 2, 3 on the picture.) Never put the card's word or meaning in
//   the question; choices are things a child might really think it is, the answer one of them. Optional "accept": other
//   choices that also count. A picked choice that is only another name for the answer ("a windmill toy" for "a pinwheel")
//   counts too: one text-only question to the model decides that (cached in .cache/probe-same.json).
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnLocal } from './lib/launch-local.mjs';
import { execSync } from 'node:child_process';
import { launch, serve, watchPage } from './lib/browser.mjs';
import { SIX } from './lib/object-views.mjs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k), WIN = process.platform === 'win32';
const id = process.argv[2];
if (!id || id.startsWith('--')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(id ? 2 : 0); }
const PROBE_GOAL = (g) => g && g.probe != null;
const source = readJSON(arg('--goals') ?? arg('--probes') ?? '');
if (!Array.isArray(source) || (arg('--probes') && (!source.length || !source.every(PROBE_GOAL)))) {
  console.error('SHAPE expected a list of probes'); process.exit(2);
}
const probes = source.filter(PROBE_GOAL);
if (!probes.length) { console.log('## Picture questions: none in the goals file'); process.exit(0); }
const bad = probes.map(p => probeProblem(p));
if (bad.some(Boolean)) { console.error('SHAPE ' + bad.filter(Boolean).join(', ')); process.exit(2); }
const OUT = arg('--out', `.cache/probe/${id}`), ASKS = Number(arg('--asks', 2)), ZOOM = Math.max(1, Math.min(4, Number(arg('--zoom', 1))));
if (!Number.isInteger(ASKS) || ASKS < 1 || ASKS > 8 || !Number.isFinite(ZOOM)) {
  console.error('SHAPE use 1–8 asks and numeric zoom'); process.exit(2);
}
const VIEWS = has('--six') ? SIX : null;
// stand-ins: a layout's objects that are still only a box -> [mesh name, what it will be]
const TAGS = arg('--tags') ? (readJSON(arg('--tags')).things ?? []).filter((t) => t.object && t.box).map((t) => [t.name ?? t.object, String(t.object).replace(/-/g, ' ')]) : [];
mkdirSync(OUT, { recursive: true });

// ---- 1. the pictures
let recipe = arg('--recipe') ? JSON.parse(readFileSync(arg('--recipe'), 'utf8')) : null;
if (arg('--scene')) {
  recipe ??= JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')).effect;
  const v = typeof recipe.vignette === 'string' ? { type: recipe.vignette } : { ...recipe.vignette };
  recipe = { ...recipe, vignette: { ...v, type: arg('--scene') } };
}
const { base, server } = await serve(), browser = await launch();
const pics = [];
let fatal = null;
try {
  // seat pixels (deviceScaleFactor 1): what the learner really gets, not a blow-up of it
  // --zoom 2: the same crop with twice the pixels (is the part there at all, or only too small at the seat?)
  const page = await browser.newPage({ viewport: { width: 900, height: 720 }, deviceScaleFactor: ZOOM }), why = watchPage(page);
  await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0${recipe ? `&recipe=${encodeURIComponent(JSON.stringify(recipe))}` : ''}`);
  const ready = await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 })
    .then(() => true, (e) => { fatal = why(`card ${id} never got ready: ${e.message}`); return false; });
  if (ready) {
    await page.evaluate(() => { window.__app.app.screen.update = () => {}; for (const e of document.querySelectorAll('#ui, #footer')) e.style.display = 'none'; });
    const end = await page.evaluate(() => window.__app.info().player.strokesEnd);
    // where the scene's shown meshes land on the screen at one moment (word, label, story panel and buttons hidden)
    // side: [yaw, tilt] added to an object-view's own turn (--six)
    const measure = (dt, side = null) => page.evaluate(async ({ t, side }) => {
      const THREE = await import('three');
      const app = window.__app, { kit } = app.app; app.seek(t);
      const vg = kit.scene.getObjectByName('vignette'); if (!vg) return { error: 'this card has no scene' };
      if (side) { const h = vg.children[0]?.children[0]; if (!h) return { error: 'no object to turn' }; h.rotation.set(side[1] * Math.PI / 180, h.rotation.y + side[0] * Math.PI / 180, 0, 'YXZ'); }
      let card = vg; while (card.parent && !card.parent.children.some((c) => c.name === 'meaning')) card = card.parent;
      for (const c of card.parent?.children ?? []) if (c !== card) c.visible = false;
      kit.scene.traverse((o) => { if (o.name === 'glyph' || /^preview-|^exit$/.test(o.name)) o.visible = false; });
      kit.scene.updateMatrixWorld(true);
      const W = innerWidth, H = innerHeight, xs = [], ys = [], v = new THREE.Vector3(), box = new THREE.Box3();
      const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      vg.traverse((o) => {
        if (!(o.isMesh || o.isSkinnedMesh || o.isInstancedMesh) || !shown(o)) return;
        box.setFromObject(o); if (box.isEmpty()) return;
        for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
          v.set(x, y, z).project(kit.camera); if (!Number.isFinite(v.x + v.y + v.z) || v.z > 1 || Math.abs(v.x) > 1.6 || Math.abs(v.y) > 1.6) continue;
          xs.push((v.x + 1) / 2 * W); ys.push((1 - v.y) / 2 * H);
        }
      });
      if (!xs.length) return { error: 'nothing of the scene shows' };
      return { x0: Math.max(0, Math.min(...xs)), x1: Math.min(W, Math.max(...xs)), y0: Math.max(0, Math.min(...ys)), y1: Math.min(H, Math.max(...ys)), W, H };
    }, { t: end + dt, side });
    for (const [i, p] of probes.entries()) {
      if (bad[i] || fatal) { pics.push(null); continue; }
      // the moments of a strip, or one moment from six sides
      const shots = VIEWS ? VIEWS.map(([, y, tilt]) => [0.05, [y, tilt]]) : [p.t].flat().map((t) => [t, null]), ts = shots, boxes = [];
      for (const [t, side] of shots) { const b = await measure(t, side); if (b.error) { fatal = b.error; break; } boxes.push(b); }
      if (fatal) { pics.push(null); continue; }
      // ONE square crop for every moment (the union of the boxes, padded): each moment at the same scale and place
      const { W, H } = boxes[0], x0 = Math.min(...boxes.map((b) => b.x0)), x1 = Math.max(...boxes.map((b) => b.x1));
      const y0 = Math.min(...boxes.map((b) => b.y0)), y1 = Math.max(...boxes.map((b) => b.y1));
      const side = Math.min(W, H, Math.max(64, Math.ceil(Math.max(x1 - x0, y1 - y0) * 1.2))), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const clip = { x: Math.max(0, Math.min(W - side, Math.floor(cx - side / 2))), y: Math.max(0, Math.min(H - side, Math.floor(cy - side / 2))), width: side, height: side };
      const imgs = [];
      for (const [t, side] of shots) {
        await measure(t, side);
        await page.evaluate(() => { const { kit } = window.__app.app; kit.renderer.render(kit.scene, kit.camera); });
        await page.waitForTimeout(30);
        const tags = TAGS.length ? await page.evaluate(async (list) => {
          const THREE = await import('three'), { kit } = window.__app.app, vg = kit.scene.getObjectByName('vignette'), blank = vg.children.find((c) => c.userData.blockout)?.userData.blockout ?? [];
          return list.map(([n, say]) => { const it = blank.find((x) => x.th.name === n); if (!it || it.resolved || !it.obj.visible) return null; kit.scene.updateMatrixWorld(true); kit.camera.updateMatrixWorld(true); const v = new THREE.Box3().setFromObject(it.obj, true).getCenter(new THREE.Vector3()).project(kit.camera); return { say, x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }).filter(Boolean);
        }, TAGS) : [];
        imgs.push([(await page.screenshot({ clip, type: 'png' })).toString('base64'), tags.map((g) => ({ say: g.say, x: (g.x - clip.x) / clip.width, y: (g.y - clip.y) / clip.width }))]);
      }
      // one picture, the moments side by side, numbered in order (no other text); a tile is the seat crop, shown at
      // least 224 px (the model's eye needs that many pixels; enlarging adds no detail the seat does not have)
      const tile = Math.max(224, side * ZOOM), gap = 6, cols = VIEWS ? 3 : ts.length, rows = Math.ceil(ts.length / cols);
      const sheet = await browser.newPage({ viewport: { width: tile * cols + gap * (cols - 1), height: tile * rows + gap * (rows - 1) } });
      await sheet.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:${gap}px">${imgs.map(([b, tags], k) => `<div style="position:relative;width:${tile}px;height:${tile}px;flex:none"><img src="data:image/png;base64,${b}" style="width:${tile}px;height:${tile}px;display:block">${tags.map((g) => `<span style="position:absolute;left:${(100 * g.x).toFixed(1)}%;top:${(100 * g.y).toFixed(1)}%;transform:translate(-50%,-50%);color:#111;background:#ffffffd0;font:11px sans-serif;padding:0 3px;border-radius:2px;white-space:nowrap">${g.say}</span>`).join('')}${ts.length > 1 ? `<span style="position:absolute;left:4px;top:2px;color:#fff;background:#000a;font:bold 16px sans-serif;padding:0 4px">${k + 1}</span>` : ''}</div>`).join('')}</body>`);
      const file = `${OUT}/probe-${i + 1}.png`;
      await sheet.screenshot({ path: file }); await sheet.close();
      pics.push(file);
    }
  }
} finally { await browser.close(); server?.close?.(); }
if (fatal) { console.log(`ERROR: ${fatal}`); process.exit(2); }

// ---- 2. the questions, to a model that sees only the picture
const seeded = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
const shuffle = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const L = 'ABCDEFGHIJKLMNOP';
const prompt = (p, file, opts) => `Open the picture ${file} with your read tool and look at it carefully. Use no other tool and read no other file: the answer must come from the picture alone.
${VIEWS ? `\nThe picture shows ONE object that stands still, from six sides, numbered: ${VIEWS.map(([l], k) => `${k + 1} ${k ? l : 'from the front'}`).join(', ')}. Left and right mean as in view 1.\nA part counts as there when you can really see it in at least one view; it need not show in all. In "why", name the views that show it ("view 2 shows ...").\n` : [p.t].flat().length > 1 ? `\nThe picture shows ${[p.t].flat().length} moments of one short animation, in order, numbered 1 to ${[p.t].flat().length}.\n` : '\nThe picture is one moment of a short animation.\n'}
Question: ${p.probe}
Choices:
${opts.map((o, k) => `${L[k]}. ${o}`).join('\n')}

Pick what you really see, not what would make sense. End your answer with one line of JSON: {"answer": "<one letter>", "why": "<what in the picture shows it, one sentence>"}
`;
function run(cmd, args, ms) {
  return new Promise((ok) => {
    const out = []; let timedOut = false, p;
    try { p = spawnLocal(cmd, args, {stdio:['ignore','pipe','pipe']}); }
    catch (e) { ok({code:2, out:e.message, timedOut}); return; }
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    const timer = setTimeout(() => { timedOut = true; try { if (WIN) execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else p.kill(); } catch {} }, ms * (Number(process.env.QWEN_SLOW) || 1));
    p.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    p.on('close', (code) => { clearTimeout(timer); ok({ code, timedOut, out: Buffer.concat(out).toString('utf8') }); });
  });
}
function lastJson(txt) {
  for (let end = txt.lastIndexOf('}'); end >= 0; end = txt.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) {
      if (txt[i] === '}') depth++; else if (txt[i] === '{' && --depth === 0) { try { const v = JSON.parse(txt.slice(i, end + 1)); if (v && 'answer' in v) return v; } catch {} break; }
    }
  }
  return null;
}
let ask = null, sameThing = null;
const SAME_FILE = '.cache/probe-same.json', SAME = (() => { try { return JSON.parse(readFileSync(SAME_FILE, 'utf8')); } catch { return {}; } })();
if (!has('--dry')) {
  const key = arg('--model', 'basalt'), M = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')).models[key];
  if (!M) { console.log(`no model ${key} in scripts/qwen-models.json`); process.exit(2); }
  const flags = M.pi.split(' ').filter(Boolean), th = arg('--thinking');
  if (th) { const i = flags.indexOf('--thinking'); if (i >= 0) flags[i + 1] = th; else flags.push('--thinking', th); }
  // the model sees a copy of the picture under a random name and a fresh session each time: no file name, folder or
  // earlier answer can tell it what the thing is (the out folder is named after the object or the scene)
  ask = async (p, opts, tag, img) => {
    const tok = randomBytes(6).toString('hex'), anon = `.cache/probe-anon/img-${tok}.png`, sess = `.cache/probe-anon/session-${tok}`;
    mkdirSync('.cache/probe-anon', { recursive: true }); copyFileSync(img, anon);
    const pf = `.cache/probe-anon/prompt-${tok}.md`, text = prompt(p, anon, opts); writeFileSync(pf, text); writeFileSync(`${OUT}/${tag}.prompt.md`, text);
    const r = await run(process.env.PI_CMD || 'pi', [...flags, '--session-dir', sess, '-p', `@${pf}`, 'Go.'], 5 * 60000);
    for (const f of [anon, pf, sess]) rmSync(f, { recursive: true, force: true });
    writeFileSync(`${OUT}/${tag}.log`, r.out);
    if (/ECONNREFUSED|ECONNRESET|ENOTFOUND|fetch failed|Connection error/i.test(r.out) && r.code !== 0) return { error: 'the model server is not answering' };
    if (r.code !== 0 || r.timedOut) return {error:r.timedOut ? 'timed out' : 'no JSON answer'};
    return lastJson(r.out) ?? { error: r.timedOut ? 'timed out' : 'no JSON answer' };
  };
  // a wrong choice that is only another name for the answer ("a windmill toy" for "a pinwheel", 150b): one text-only
  // question to a fresh session, no picture; cached per pair
  sameThing = async (want, got) => {
    const k = JSON.stringify([key,want.toLowerCase(),got.toLowerCase()]);
    if (k in SAME) return SAME[k];
    const tok = randomBytes(6).toString('hex'), sess = `.cache/probe-anon/session-${tok}`, pf = `.cache/probe-anon/same-${tok}.md`;
    mkdirSync('.cache/probe-anon', { recursive: true });
    writeFileSync(pf, `Use no tool. In everyday English, do "${want}" and "${got}" name the same kind of thing (one is just another name for the other, as "a sofa" and "a couch")? Two different things that only look alike are not the same ("a cup" and "a bowl"; "a violin" and "a guitar"). End with one line of JSON: {"answer": "yes" or "no", "why": "<one sentence>"}
`);
    const r = await run(process.env.PI_CMD || 'pi', [...flags, '--session-dir', sess, '-p', `@${pf}`, 'Go.'], 3 * 60000);
    for (const f of [pf, sess]) rmSync(f, { recursive: true, force: true });
    const v = lastJson(r.out), yes = /^yes/i.test(String(v?.answer ?? ''));
    if (r.code !== 0 || r.timedOut || !/^(yes|no)$/i.test(v?.answer ?? '')) {
      console.error('ERROR: synonym judge incomplete. Retry with the same views.'); process.exit(2);
    }
    SAME[k] = yes; try { writeFileSync(SAME_FILE, JSON.stringify(SAME, null, 1)); } catch {}
    return yes;
  };
}
const res = [];
for (const [i, p] of probes.entries()) {
  const label = p.goal ?? p.probe;
  if (bad[i]) { res.push([false, label, `the probe ${bad[i]}`]); continue; }
  if (!ask) { res.push([true, label, `picture ${pics[i]} (--dry: not asked)`]); continue; }
  const r = seeded(`${id}|${p.probe}`), got = [];
  for (let k = 0; k < ASKS || (has('--tie') && k === 2 && ASKS === 2 && got[0].ok !== got[1].ok); k++) {
    const opts = [...shuffle(p.choices, r), 'unclear: I cannot tell from the picture'];
    if (k && opts.slice(0, -1).join() === got[k - 1]?.order) opts.splice(0, opts.length - 1, ...[...opts.slice(0, -1)].reverse());
    const v = await ask(p, opts, `p${i + 1}-a${k + 1}`, pics[i]);
    if (v.error) { got.push({ said: `(${v.error})`, ok: false, why: '' }); if (/not answering/.test(v.error)) { console.log(`ERROR: ${v.error} (start the model server)`); process.exit(2); } continue; }
    // the choice's own words, or its letter alone ("B", "(B)", "B."), or the letter with that choice's words ("B. a shoe");
    // anything else is no answer ("a brick" is not A)
    const raw = String(v.answer ?? '').trim(), norm = (x) => x.toLowerCase().replace(/[.\s]+$/, '').trim();
    let idx = opts.findIndex((o) => norm(o) === norm(raw));
    const lt = raw.match(/^\(?([A-Pa-p])\)?[.):]?\s*(.*)$/);
    if (idx < 0 && lt) { const k = L.indexOf(lt[1].toUpperCase()); if (k < opts.length && (!lt[2] || norm(lt[2]) === norm(opts[k]))) idx = k; }
    const said = opts[idx] ?? `(not a choice: ${raw})`;
    // "accept": other choices that also count; a picked choice that names the same thing as the answer counts too
    let ok1 = said === p.answer || (Array.isArray(p.accept) && p.accept.includes(said)), same = false;
    if (!ok1 && idx >= 0 && idx < opts.length - 1 && !/^(yes|no)$/i.test(p.answer) && sameThing) ok1 = same = await sameThing(p.answer, said);
    got.push({ said, note: same ? ` (another name for "${p.answer}": counts)` : '', ok: ok1, why: v.why ?? '', order: opts.slice(0, -1).join() });
  }
  if (got.some(x => /^\((timed out|no JSON answer|not a choice:)/.test(x.said))) {
    console.error('ERROR: incomplete judge answer, keep geometry unchanged'); process.exit(2);
  }
  const ok = got.length > 0 && (got.length > ASKS ? got.filter((x) => x.ok).length * 2 > got.length : got.every((x) => x.ok));
  const say = got.map((x) => `"${x.said}"${x.note ?? ''}${x.why ? ` (${String(x.why).slice(0, 160)})` : ''}`).join('; then ');
  res.push([ok, label, ok ? `answered "${p.answer}"${got.some((x) => x.note) ? ` or another name for it (${[...new Set(got.filter((x) => x.note).map((x) => x.said))].join(', ')})` : ''} ${got.length === 1 ? 'once' : got.every((x) => x.ok) ? `all ${got.length} times` : `${got.filter((x) => x.ok).length} of ${got.length} times (split, settled by a third)`}, choices shuffled (${pics[i]})${VIEWS ? ` ${got.filter((x) => x.ok).map((x) => `"${String(x.why).slice(0, 160)}"`).join('; ')}` : ''}`
    : `asked "${p.probe}" with the word hidden, the model said ${say}; wanted "${p.answer}" (look at ${pics[i]}: ${/^(yes|no)$/i.test(p.answer) ? `at the learner's seat this does not show (${label}): make that part bigger, prouder of the body, in a stronger colour, and on every side the picture shows` : `make the ${p.answer.replace(/^(a|an|the) /, '')} unmistakable from the learner's seat: its outline, its size, what it does`}, then run probe again)`]);
}
const out = [`## Picture questions: ${res.filter((x) => x[0]).length} of ${res.length} PASS (the word hidden; a model that sees only the picture)`, '', ...res.map(([ok, l, w]) => `  ${ok ? 'PASS' : 'FAIL'} ${l}: ${w}`), ''];
console.log(out.join('\n'));
writeFileSync(`${OUT}/report.txt`, out.join('\n'));
process.exit(res.every((x) => x[0]) ? 0 : 1);
