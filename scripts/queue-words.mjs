// Queue words for the local model to plan and build, without anyone writing a task by hand.
//   node scripts/queue-words.mjs --next 8 --go          the next 8 words of the deck that have no scene yet
//   node scripts/queue-words.mjs 難しい 早い --go          these words (or card ids: w1460850)
//   Words listed in plans/qwen/ideas.json use the ideas written there (--no-ideas: the model's own).
//   --again: words that already have a scene made this way start over from an empty one; --model / --build-model: other keys of
//   scripts/qwen-models.json (default: "words" there); without --go it only says what it would do.
// For each word: a scene file (a stub), its registration, the card's recipe, and the planning task (template
// plans/qwen/templates/plan-word.md). --go commits them; the running watcher starts them within a minute.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const flags = ['--next', '--model', '--build-model'], argv = process.argv.slice(2), arg = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; }, has = (k) => argv.includes(k);
const asked = argv.filter((a, i) => !a.startsWith('--') && !flags.includes(argv[i - 1]));
const Q = 'plans/qwen/queue', V = 'src/effects/vignettes', BATCH = `${V}/qwen-batch.js`, CAT = 'src/effects/vcat-qw.js';
if (!asked.length && !arg('--next')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(0); }
const M = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')), model = arg('--model', M.words?.plan ?? M.default), build = arg('--build-model', M.words?.build ?? model);
for (const m of [model, build]) if (!M.models[m]) { console.log(`no model ${m} in scripts/qwen-models.json`); process.exit(2); }

const deckFile = readdirSync('content/decks').find((f) => /n5/.test(f)), order = JSON.parse(readFileSync(`content/decks/${deckFile}`, 'utf8')).cards;
const cards = new Map(order.map((id) => [id, JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8'))]));
const sceneOf = (c) => (typeof c.effect?.vignette === 'string' ? c.effect.vignette.split(':')[0] : c.effect?.vignette?.type) ?? null;
// words a scene can teach: not grammar words, counters or names
const teachable = (c) => c.type === 'word' && !/^(conj|pref|int|exp|adj-pn|pn|num|suf)/.test(c.pos ?? '');
let pick = [];
if (asked.length) for (const a of asked) { const hit = [...cards].find(([id, c]) => id === a || (c.word ?? c.kanji) === a); if (!hit) { console.log(`${a}: no such word or card in the deck`); process.exit(2); } pick.push(hit); }
else pick = [...cards].filter(([, c]) => teachable(c) && !sceneOf(c)).slice(0, Math.max(1, Number(arg('--next')) || 1));

const used = [Q, 'plans/qwen/qplans'].flatMap((d) => readdirSync(d)).map((f) => Number(/^(\d+)/.exec(f)?.[1] ?? 0));
let n = Math.max(...used) + 1, batch = readFileSync(BATCH, 'utf8'), cat = readFileSync(CAT, 'utf8');
const IDEAS = existsSync('plans/qwen/ideas.json') ? JSON.parse(readFileSync('plans/qwen/ideas.json', 'utf8')) : {};
const T = readFileSync('plans/qwen/templates/plan-word.md', 'utf8').replace(/\r\n/g, '\n'), files = [BATCH, CAT], writes = [], taken = new Set(readdirSync(V).map((f) => f.replace(/\.js$/, '')));
for (const [id, c] of pick) {
  const old = sceneOf(c), mine = old && /^q-/.test(old) && existsSync(`${V}/${old}.js`);
  if (old && !(has('--again') && mine)) { console.log(`${c.word ?? c.kanji}: has a scene already (${old})${mine ? '; --again starts it over' : ''}: skipped`); continue; }
  const slug = String(c.meaning).toLowerCase().replace(/\(.*?\)/g, ' ').split(/[;,/]/)[0].replace(/^\s*(to|a|an|the)\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || id;
  let scene = old ?? `q-${slug}`; if (!old) for (let k = 2; taken.has(scene); k++) scene = `q-${slug}-${k}`;
  taken.add(scene);
  const word = c.word ?? c.kanji, task = `${Q}/${n}-plan-${slug}.md`, stub = "(a stub until it is built from its plan " + n + "; the builder writes the real line)";
  const put = { N: n, SLUG: slug, CARD: id, SCENE: scene, WORD: word, READING: c.primaryReading, MEANING: c.meaning, MODEL: model, BUILD_MODEL: build };
  let text = T.replace(/\{\{(\w+)\}\}/g, (_, k) => put[k]);
  // a fresh start: its own earlier plans and reports are closed to it
  if (old) text = text.replace(/^Blind: (.*)$/m, (_, b) => `Blind: ${b}, plans/qwen/\\w+/(?!${n})\\d+b?-(?:plan-)?${slug}`);
  // ideas someone wrote for this word (plans/qwen/ideas.json): staged instead of the model's own
  const own = has('--no-ideas') ? [] : IDEAS[word] ?? [];
  if (own.length) text = text.replace(/^Blind:/m, () => `${own.map((i) => `Idea: ${i.replace(/\s+/g, ' ')}`).join('\n')}\nBlind:`);
  writes.push([task, text]);
  writes.push([`${V}/${scene}.js`, `// ${word} (${task}, then its build): a stub that shows nothing; the builder replaces this file with the scene.\nimport * as THREE from 'three';\nfunction scene() { return { group: new THREE.Group(), step() {} }; }\nexport const SCENES = { '${scene}': scene };\n`]);
  if (!batch.includes(`'./${scene}.js'`)) { const up = scene.replace(/-/g, '_').toUpperCase(); batch = batch.replace('export const SCENES = {', `import { SCENES as ${up} } from './${scene}.js';\nexport const SCENES = {`).replace(/\s*\};\s*$/, `, ...${up} };\n`); }
  const line = `  '${scene}': VM(1, '${stub}', []),`, was = new RegExp(`^  '${scene}':.*$`, 'm');
  cat = was.test(cat) ? cat.replace(was, () => line) : cat.replace(/\n\};\s*$/, `\n${line}\n};\n`);
  // the card's recipe: what lies under the scene stays, the emblem and the motion give way to it
  if (!old) {
    const e = {}; for (const k of ['material', 'reveal', 'particles', 'backdrop', 'parts', 'options']) if (c.effect?.[k] != null) e[k] = c.effect[k];
    e.vignette = { type: scene };
    const p = `content/cards/${id}.json`, s = readFileSync(p, 'utf8'), at = s.indexOf('"effect":'), from = s.indexOf('{', at);
    let d = 0, to = from; for (; to < s.length; to++) { if (s[to] === '{') d++; else if (s[to] === '}' && !--d) break; }
    const out = at < 0 ? null : s.slice(0, from) + JSON.stringify(e) + s.slice(to + 1);
    if (!out || JSON.stringify(JSON.parse(out).effect) !== JSON.stringify(e)) { console.log(`${word}: its recipe could not be rewritten: skipped`); continue; }
    writes.push([p, out]);
  }
  console.log(`${n}  ${word} (${c.meaning.split(';')[0]})  ${scene}${own.length ? `  (${own.length} given ideas)` : ''}`); n++;
}
if (!writes.length) process.exit(0);
if (!has('--go')) { console.log('\nNothing written. Add --go to queue them.'); process.exit(0); }
for (const [f, text] of [...writes, [BATCH, batch], [CAT, cat]]) { writeFileSync(f, text); files.push(f); }
execFileSync('git', ['add', '--', ...new Set(files)]);
execFileSync('git', ['commit', '-q', '-m', `Queue: ${pick.length} words to plan and build`, '--', ...new Set(files)]);
console.log('\nQueued. The watcher starts them within a minute.');
