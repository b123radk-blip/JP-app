// A round of scenes from start to finish, on Brad's PC or in the cloud (docs/PC-ROUNDS.md; the command /round drives it).
//   node scripts/round.mjs setup            once per PC: packages, browser, Python tools, speed test
//   node scripts/round.mjs speed            only the speed test: software or graphics card, how many builders at once
//   node scripts/round.mjs words 24         the next words without a card whose kanji are all taught (most useful first)
//   node scripts/round.mjs start 14         reads plans/rounds/14.json: checks it, makes missing cards, directions, folders
//   node scripts/round.mjs status 14        what every group has finished, and the minutes per card
//   node scripts/round.mjs look 14 3        group 3's scenes in one picture (after its builder has finished)
//   node scripts/round.mjs finish 14        brings all scenes in, runs every test, one picture of the round
//   node scripts/round.mjs clean 14         deletes the round's folders (only after it is committed)
// plans/rounds/14.json: { "groups": [[{ "id": "w1172660", "scene": "q-carry-piano", "sentence": ["ピアノを運[はこ]びます。", "They carry a piano."],
//   "brief": "[characters] what is seen, from first to last ...", "focus": "...", "avoid": "...", "meaning"?: "another JMdict sense" }, ...], ...] }
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, rmdirSync, unlinkSync, lstatSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { cpus } from 'node:os';
import { resolve } from 'node:path';
import { run, python, venv, config, CONFIG, WIN } from './lib/pc.mjs';
import { launch, serve } from './lib/browser.mjs';
import { formatCard } from './lib/format-card.mjs';

const [cmd, a1, a2] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(f, 'utf8')), fwd = (p) => p.replace(/\\/g, '/');
const die = (s) => { console.log(s); process.exit(1); };
const node = (...a) => run(process.execPath, a), git = (...a) => run('git', a), today = () => new Date().toISOString().slice(0, 10);
const last = (s, n = 1) => s.split('\n').filter((l) => l.trim() && !/agent-proxy|accounts\.google/.test(l)).slice(-n).join('\n');
const dirOf = (n) => fwd(resolve(`.cache/scenes/r${n}`)), planOf = (n) => { const f = `plans/rounds/${n}.json`; return existsSync(f) ? read(f) : die(`${f} is missing: write it first`); };
const cardFile = (id) => `content/cards/${id}.json`, lexicon = () => read('data/lexicon/words.json');

// several pictures under each other (or in a grid), each with a caption, in one jpeg
async function sheet(out, items, { cols = 1, width = 1100 } = {}) {
  const b = await launch(), p = await b.newPage({ viewport: { width: width * cols, height: 400 } });
  await p.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;font:bold 15px sans-serif;color:#fff">${items.map((x) => `<div>${x.caption ? `<div style="padding:3px 6px">${x.caption}</div>` : ''}<img src="data:image/jpeg;base64,${readFileSync(x.file).toString('base64')}" style="width:100%;display:block"></div>`).join('')}`);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete)); mkdirSync('.cache/round', { recursive: true });
  await p.screenshot({ path: out, type: 'jpeg', quality: 80, fullPage: true }); await b.close();
}

// ---- once per PC ----
async function speed() {
  // scenes of ordinary weight: a crowd (q-lively-pupils) takes ten times as long by itself and would hide what is measured
  const SCENES = ['q-pork-cutlet', 'q-hello-phone', 'q-red-door', 'q-come-on', 'q-thanks-glove', 'q-why-wet', 'q-ask-the-way', 'q-hat-this'];
  const one = (scene, gl) => new Promise((ok) => { const t = Date.now(), c = spawn(process.execPath, ['scripts/scene-check.mjs', scene, '--n', '8'], { env: { ...process.env, JP_GL: gl } }); let o = ''; c.stdout.on('data', (d) => { o += d; }); c.on('close', () => ok({ s: (Date.now() - t) / 1000, fine: /picture:/.test(o) })); });
  const pic = () => readFileSync(`.cache/scene/${SCENES[0]}.jpg`).toString('base64');
  const soft = await one(SCENES[0], 'swiftshader'); if (!soft.fine) die('the scene check does not run: node scripts/scene-check.mjs q-pork-cutlet');
  const a = pic(), ways = [['swiftshader', soft.s]];
  console.log(`one scene check, software drawing: ${soft.s.toFixed(1)} s`);
  if (WIN) {
    const g = await one(SCENES[0], 'd3d11'), b = g.fine && pic();
    if (!b) console.log('graphics card: did not work, staying with software');
    else {
      process.env.JP_GL = 'd3d11'; const br = await launch(), p = await br.newPage();
      const r = await p.evaluate(async ([x, y]) => {
        const px = async (s) => { const i = new Image(); i.src = `data:image/jpeg;base64,${s}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
        const [A, B] = [await px(x), await px(y)]; let d = 0; for (let i = 0; i < A.length; i += 4) d += Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]);
        const w = document.createElement('canvas').getContext('webgl2'), e = w?.getExtension('WEBGL_debug_renderer_info'); return { diff: A.length === B.length ? d / (A.length / 4 * 3) : 255, name: e ? w.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?' };
      }, [a, b]); await br.close(); delete process.env.JP_GL;
      console.log(`one scene check, ${r.name}: ${g.s.toFixed(1)} s, pictures differ by ${r.diff.toFixed(1)} of 255`);
      if (r.diff < 6) ways.push(['d3d11', g.s]);
    }
  }
  // what counts is many at once, not one alone: several browsers can queue up for one graphics card
  let gl, eight = Infinity, check;
  for (const [way, alone] of ways) {
    const t = Date.now(), all = await Promise.all(SCENES.map((x) => one(x, way))), took = (Date.now() - t) / 1000, failed = all.filter((x) => !x.fine).length;
    console.log(`eight checks at once, ${way === 'd3d11' ? 'graphics card' : 'software'}: ${took.toFixed(1)} s${failed ? `, ${failed} FAILED` : ''}`);
    if (!failed && took < eight) { gl = way; eight = took; check = alone; }
  }
  // measured on Brad's PC (round 13): a builder spends about 270 s on a card, some 7 checks of it. Keep the checks under 70% of what the PC can do.
  const threads = cpus().length, builders = gl ? Math.max(3, Math.min(10, Math.floor(threads * 0.65), Math.round(0.7 * (8 / eight) * 270 / 7))) : 3;
  writeFileSync(CONFIG, JSON.stringify({ ...config(), gl: gl ?? 'swiftshader', builders, check: +(check ?? soft.s).toFixed(1), eight: gl ? +eight.toFixed(1) : null }));
  console.log(`-> drawing with ${gl === 'd3d11' ? 'the graphics card' : 'software'}, ${builders} builders at once (${threads} processor threads)`);
}
async function setup() {
  const step = (name, r, fix) => { console.log(`${r.ok ? 'ok  ' : 'STOP'} ${name}`); if (!r.ok) die(`${last(r.err || r.out, 6)}\n${fix}`); };
  step(`Node ${process.version}`, { ok: +process.version.slice(1).split('.')[0] >= 22, out: '' }, 'Node 22 or newer is needed: https://nodejs.org');
  step('git', git('--version'), 'install Git for Windows: https://git-scm.com');
  const c = run('claude', ['--version']); console.log(c.ok ? `ok   Claude Code ${c.out.trim()}` : 'NOTE Claude Code is not on this PATH');
  step('packages', existsSync('node_modules/playwright') ? { ok: true } : run('npm', ['install'], { show: true }), 'run npm install and look at its message');
  if (!existsSync('/opt/pw-browsers')) step('test browser', run('npx', ['playwright', 'install', 'chromium'], { show: true }), 'run npx playwright install chromium');
  const py = [['py', ['-3.13']], ['py', ['-3.12']], ['py', ['-3.11']], ['py', ['-3']], ['python3', []], ['python', []]].find(([p, a]) => { const r = run(p, [...a, '-c', 'import sys, venv; print(sys.version_info >= (3, 10))']); return r.ok && /True/.test(r.out); });
  if (!py) die('STOP Python 3.10 or newer: install 3.12 from https://www.python.org/downloads/ (tick "Add to PATH")');
  for (const [v, test, packs] of [['.venv-tts', 'import sudachipy, sudachidict_core, pyopenjtalk', ['pyopenjtalk-plus==0.4.1.post11', 'sudachipy', 'sudachidict_core']], ['.venv-font', 'import fontTools, brotli', ['fonttools', 'brotli']]]) {
    if (!existsSync(venv(v))) step(`Python folder ${v}`, run(py[0], [...py[1], '-m', 'venv', v]), 'could not make a Python environment');
    if (!python(v, ['-c', test]).ok) step(`Python tools in ${v}`, python(v, ['-m', 'pip', 'install', '-q', ...packs], { show: true }), 'pip could not install them: if it wants to compile, install Python 3.12 and delete the folder');
    console.log(`ok   ${v}`);
  }
  const s = python('.venv-tts', ['scripts/check-readings.py'], { input: '{"x":"犬[いぬ]の世話[せわ]を頼[たの]みました。"}' }); step('Japanese sentence check', { ...s, ok: s.ok && JSON.parse(s.out).x.ok }, 'the reading check gives a wrong answer');
  console.log('running the tests once (a minute or two) ...'); const t = run('npm', ['test']); step('tests', t, 'a test fails on this PC; the lines above say which');
  await speed(); console.log('\nReady. Start Claude Code in this folder and type:  /round 24');
}

// ---- a round ----
function words(n) {
  const have = new Set(readdirSync('content/cards').map((f) => f.slice(0, -5))), hex = (c) => c.codePointAt(0).toString(16), taken = new Set([...have].filter((i) => i[0] === 'w').map((i) => read(cardFile(i))).map((c) => `${c.word} ${c.primaryReading}`));
  const list = lexicon().filter((w) => w.level === 4 && !w.affix && !have.has(w.id) && (w.kanaOnly || w.furigana) && w.kanji.every((c) => have.has(hex(c))) && !(w.kanji.length === 1 && [...w.word].length === 1) && !taken.has(`${w.word} ${w.reading}`)).sort((a, b) => (b.use ?? 0) - (a.use ?? 0));
  console.log(`${list.length} N4 words need no new kanji. The ${Math.min(n, list.length)} most useful (id, word, reading, meaning):`);
  for (const w of list.slice(0, n)) console.log(`${w.id}  ${w.word}  ${w.kanaOnly ? w.word : noSuru(w, w.reading)}  ${w.meaning}  [${w.pos.join(',')}]`);
}
// the JLPT list writes 運転 with the reading うんてんする: the card's word is 運転, うんてん
const noSuru = (w, r) => (w.word.endsWith('する') ? r : r.replace(/する$/, ''));
async function start(n) {
  const R = planOf(n), all = R.groups.flat(), lex = new Map(lexicon().map((w) => [w.id, w])), bad = [], dir = dirOf(n), branch = git('branch', '--show-current').out.trim();
  if (/kanji-3d-galaxy-xr|^main$/.test(branch)) die(`this is the live app's branch (${branch}): switch to the test branch first`);
  if (git('status', '--porcelain', '--', 'src', 'content', 'scripts').out.trim()) die('there are uncommitted changes in src, content or scripts: commit or undo them first');
  if (existsSync(dir)) die(`${dir} exists already: this round was started before (status ${n}), or  clean ${n}`);
  const r = python('.venv-tts', ['scripts/check-readings.py'], { input: JSON.stringify(Object.fromEntries(all.map((c) => [c.id, c.sentence?.[0] ?? '']))) }); if (!r.ok) die(r.err);
  const said = JSON.parse(r.out), scenes = new Set(readdirSync('src/effects/vignettes').map((f) => f.slice(0, -3)));
  for (const c of all) {
    const w = existsSync(cardFile(c.id)) ? read(cardFile(c.id)) : lex.get(c.id), s = said[c.id], text = s.segments.map((x) => x.text).join(''), name = `${w?.word ?? w?.kanji ?? '?'} ${c.id}`;
    if (!w) bad.push(`${name}: not in the word list`);
    if (!s.ok) bad.push(`${name}: reading: ${s.why}`);
    if (text.length > 21) bad.push(`${name}: the sentence has ${text.length} characters (21 at most)`);
    if ((c.sentence?.[1] ?? '').length > 43 || !c.sentence?.[1]) bad.push(`${name}: the English is missing or longer than 43`);
    if (!/^q-[a-z]+(-[a-z]+)*$/.test(c.scene ?? '') || scenes.has(c.scene)) bad.push(`${name}: scene name ${c.scene} is taken or not like q-carry-piano`); scenes.add(c.scene);
    if (!c.brief || !/^\[/.test(c.brief) || !c.focus) bad.push(`${name}: the brief starts with its look in brackets and has a focus`);
  }
  if (new Set(all.map((c) => c.id)).size !== all.length) bad.push('a card is in the round twice');
  if (bad.length) die(`Fix plans/rounds/${n}.json:\n  ${bad.join('\n  ')}`);

  // cards: new ones from the dictionary list, and every card its sentence
  const { ensureGlyphs } = await import('./build-kanji.mjs'); await ensureGlyphs(all.flatMap((c) => [...(lex.get(c.id)?.word ?? '')]));
  const manual = read('scripts/data/manual-sentences.json'), deckFile = 'content/decks/n4.json', deck = existsSync(deckFile) ? read(deckFile) : { id: 'n4', title: 'N4', cards: [], requires: {} }, made = [];
  for (const c of all) {
    const s = said[c.id], sentence = { segments: s.segments, en: c.sentence[1], verified: { analysers: ['SudachiPy', 'Open JTalk'], date: today(), needsNativeReview: true }, source: { written: true, scene: true } };
    manual[c.id] = { text: s.segments.map((x) => x.text).join(''), en: c.sentence[1] };
    let card;
    if (existsSync(cardFile(c.id))) { card = read(cardFile(c.id)); card.sentences[0] = sentence; } else {
      const w = lex.get(c.id), ids = w.kanji.map((k) => k.codePointAt(0).toString(16)).filter((h) => existsSync(cardFile(h))), first = (m) => m.split(/;\s*/)[0];
      card = { id: c.id, type: 'word', word: w.word, primaryReading: w.kanaOnly ? w.word : noSuru(w, w.reading),
        furigana: w.kanaOnly ? [{ text: w.word }] : w.furigana.map(({ text, reading }) => (reading ? { text, reading: noSuru(w, reading) } : { text })), meaning: w.meaning, pos: w.pos, kanji: ids, builtFrom: ids.map((h) => { const k = read(cardFile(h)); return { k: k.kanji, m: first(k.meaning) }; }),
        effect: { backdrop: 'sky:day' }, sentences: [sentence], review: { recipe: 'draft', rule: `round ${n}` }, source: { jmdict: w.seq, jlpt: w.level } };
      deck.cards.push(c.id); deck.requires[c.id] = ids; made.push(w.word);
    }
    if (c.meaning) card.meaning = c.meaning;
    writeFileSync(cardFile(c.id), formatCard(card));
  }
  writeFileSync('scripts/data/manual-sentences.json', `${JSON.stringify(manual, null, 1)}\n`);
  if (made.length) writeFileSync(deckFile, `${JSON.stringify(deck, null, 1)}\n`);
  lists();
  const t = node('scripts/check-content.mjs'); if (!t.ok) die(`content check:\n${last(t.out + t.err, 12)}\n(nothing was committed; undo with  git checkout . && git clean -fd content data)`);

  // directions, one page a builder
  mkdirSync('plans/briefs', { recursive: true });
  R.groups.forEach((g, i) => {
    const cs = g.map((c) => ({ ...c, card: read(cardFile(c.id)) })), many = cs.length > 1, w = (c) => c.card.word ?? c.card.kanji;
    writeFileSync(`plans/briefs/batch-${n}-group-${i + 1}.md`, `Folder: ${dir}/${cs[0].scene} (work only there). ${many ? `${cs.length} cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.` : 'ONE card.'}
${cs.map((c) => `- ${w(c)} "${c.card.meaning}", card ${c.id}, scene ${c.scene}`).join('\n')}

${many ? `Finish one card completely (write, check, fix, \`--final\`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.\n` : ''}
${cs.map((c) => `# ${w(c)} "${c.card.meaning}": ${c.scene}
The card's sentence, which the scene must show: ${c.card.sentences[0].segments.map((x) => x.text).join('')} "${c.card.sentences[0].en}"
${c.brief}
Focus: ${c.focus}${c.avoid ? `\nAvoid: ${c.avoid}` : ''}
`).join('\n')}
Work: first read ${fwd(resolve('.claude/agents/scene-builder.md'))} and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with \`--n 12\` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
`);
  });
  git('add', 'content', 'data', 'scripts/data', 'plans', 'audio/clips.json', 'assets/fonts', 'docs/REVIEW.md');
  const c = git('-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', `Round ${n}: ${all.length} cards, sentences and directions`); if (!c.ok) die(`commit: ${c.err || c.out}`);
  const f = node('scripts/scene-new.mjs', ...R.groups.map((g) => g.map((x) => `${x.id}:${x.scene}`).join('+')), '--into', dir); if (!f.ok) die(last(f.out + f.err, 8));
  console.log(`${all.length} cards ready (${made.length} new: ${made.join(' ')}), ${R.groups.length} groups. Keep ${config().builders ?? 3} builders running: agent scene-builder, model sonnet, one per line, prompt:`);
  R.groups.forEach((g, i) => console.log(`Your directions are in ${fwd(resolve(`plans/briefs/batch-${n}-group-${i + 1}.md`))}. Read them and build ${g.length > 1 ? `all ${g.length} scenes` : 'the scene'}.`));
}
function lists() {
  const f = python('.venv-font', ['scripts/build-font.py']); if (!f.ok) die(`font: ${last(f.err, 3)}`);
  for (const s of ['voice-list', 'review-list']) { const r = node(`scripts/${s}.mjs`); if (!r.ok) die(`${s}: ${last(r.err, 3)}`); }
}
const groupDirs = (n) => planOf(n).groups.map((g) => ({ g, dir: `${dirOf(n)}/${g[0].scene}` }));
function status(n) {
  let from = Infinity, to = 0, done = 0, total = 0;
  for (const [i, { g, dir }] of groupDirs(n).entries()) {
    const log = existsSync(dir) ? run('git', ['-C', dir, 'log', '--format=%ct %s', '-40']).out.trim().split('\n') : [], at = log.findIndex((l) => / start q-/.test(l));
    const mine = log.slice(0, Math.max(at, 0)), time = (l) => +l.split(' ')[0], src = (c) => existsSync(`${dir}/src/effects/vignettes/${c.scene}.js`) && !readFileSync(`${dir}/src/effects/vignettes/${c.scene}.js`, 'utf8').includes('an empty scene; the builder replaces');
    const committed = g.filter((c) => src(c) && run('git', ['-C', dir, 'log', '--format=%h', '-1', '--', `src/effects/vignettes/${c.scene}.js`]).out.trim() !== run('git', ['-C', dir, 'log', '--format=%h', '-1', '--grep=^start q-']).out.trim()).length;
    if (at >= 0) from = Math.min(from, time(log[at])); if (mine.length) to = Math.max(to, time(mine[0])); done += committed; total += g.length;
    console.log(`group ${i + 1}: ${committed}/${g.length}  ${g.map((c) => c.scene).join(' ')}`);
  }
  console.log(`${done} of ${total} cards${done ? `, ${((to - from) / 60).toFixed(0)} minutes from the start to the newest one: ${((to - from) / 60 / done).toFixed(1)} minutes a card` : ''}`);
}
async function look(n, k) {
  const it = groupDirs(n)[k - 1] ?? die(`round ${n} has no group ${k}`), home = process.cwd(), pics = [];
  for (const c of it.g) { process.chdir(it.dir); const r = node('scripts/scene-check.mjs', c.scene, '--n', '8'); process.chdir(home); console.log(`${c.scene}: ${r.out.split('\n').filter((l) => /triangles|error|jump|wrist|  /.test(l)).join(' | ').slice(0, 500)}`); pics.push({ file: `${it.dir}/.cache/scene/${c.scene}.jpg` }); }
  const out = `.cache/round/${n}-${k}.jpg`; await sheet(out, pics); console.log(`picture: ${fwd(resolve(out))}`);
}
async function finish(n) {
  const R = planOf(n), all = R.groups.flat(), dirs = groupDirs(n).map((x) => x.dir), pattern = `^(${all.map((c) => c.scene).join('|')})$`;
  const b = node('scripts/scene-new.mjs', '--bring', ...dirs); if (!b.ok) die(last(b.out + b.err, 8)); console.log(`${(b.out.match(/brought back/g) ?? []).length} of ${all.length} scenes brought in`);
  lists(); const v = python('.venv-tts', ['scripts/verify-sentences.py', '--quiet']); console.log(last(v.out));
  const t = run('npm', ['run', 'test:full']); console.log(`${t.ok ? 'tests: pass' : 'TESTS FAIL'}\n${(t.out + t.err).split('\n').filter((l) => /^# (pass|fail)|^not ok|check ok|FAILED|^ - /.test(l)).join('\n')}`);
  const c = node('scripts/check-piece-costs.mjs', 'vignette', pattern); console.log(last(c.out + (c.ok ? '' : c.err), c.ok ? 1 : 8));
  // the whole loop of every scene again (a builder's last look may have been a close-up), four at a time
  const queue = [...all], shoot = async () => { for (let x; (x = queue.shift());) await new Promise((ok) => spawn(process.execPath, ['scripts/scene-check.mjs', x.scene, '--n', '8'], { stdio: 'ignore' }).on('close', ok)); };
  await Promise.all([shoot(), shoot(), shoot(), shoot()]);
  await sheet(`.cache/round/${n}.jpg`, all.map((x) => ({ file: `.cache/scene/${x.scene}.jpg`, caption: `${read(cardFile(x.id)).word ?? read(cardFile(x.id)).kanji}: ${x.sentence[0].replace(/\[[^\]]*\]!?/g, '')} ${x.sentence[1]}` })).filter((x) => existsSync(x.file)), { cols: 2, width: 900 });
  console.log(`picture: ${fwd(resolve(`.cache/round/${n}.jpg`))}`); status(n); if (!t.ok || !c.ok) process.exit(1);
}
function clean(n) {
  if (git('status', '--porcelain', '--', 'src', 'content').out.trim()) die('commit the round first');
  // first the link to node_modules by itself, so that nothing can ever be deleted through it
  for (const d of existsSync(dirOf(n)) ? readdirSync(dirOf(n)) : []) { const l = `${dirOf(n)}/${d}/node_modules`; try { if (!lstatSync(l).isSymbolicLink()) continue; } catch { continue; } try { unlinkSync(l); } catch { rmdirSync(l); } }
  rmSync(dirOf(n), { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); console.log(`round ${n}'s folders are gone`);
}

const jobs = { setup, speed, words: () => words(+a1 || 24), start: () => start(+a1), status: () => status(+a1), look: () => look(+a1, +a2), finish: () => finish(+a1), clean: () => clean(+a1) };
if (!jobs[cmd] || (!['setup', 'speed', 'words'].includes(cmd) && !+a1)) die(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
await jobs[cmd]();
