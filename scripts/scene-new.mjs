// Get words ready for the scene builder (.claude/agents/scene-builder.md): each word gets its own copy of the repo with an
// empty scene, registered and on its card, so several can be built at once without touching each other.
//   node scripts/scene-new.mjs 傘:q-umbrella-2 [重い:q-heavy ...] [--into ../scenes]     set up (a name is optional)
//   node scripts/scene-new.mjs それ:q-that-pear+あれ:q-far-pear                             a + : these share one folder (one builder)
//   node scripts/scene-new.mjs --bring ../scenes/q-heavy [...]                            bring finished scenes back here
// The copies have no CLAUDE.md: the builder's own page says all it needs, and that file alone is about 8,000 tokens.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync, symlinkSync, rmSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const argv = process.argv.slice(2), V = 'src/effects/vignettes', BATCH = `${V}/qwen-batch.js`, CAT = 'src/effects/vcat-qw.js';
const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
const say = (s) => { console.log(s); process.exit(2); };
if (!argv.length) say(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));

const line = (cat, scene) => new RegExp(`^  '${scene}': .*$`, 'm').exec(cat)?.[0];
function setLine(cat, scene, text) { return line(cat, scene) ? cat.replace(line(cat, scene), () => text) : cat.replace(/\n\};\s*$/, `\n${text}\n};\n`); }
function register(root, scene) {
  let b = readFileSync(join(root, BATCH), 'utf8'); if (b.includes(`'./${scene}.js'`)) return;
  const up = scene.replace(/-/g, '_').toUpperCase();
  b = b.replace('export const SCENES = {', () => `import { SCENES as ${up} } from './${scene}.js';\nexport const SCENES = {`).replace(/,?\s*\};\s*$/, () => `, ...${up} };\n`);
  writeFileSync(join(root, BATCH), b);
}
function recipe(root, id, scene) {                                          // the look under the scene stays; emblem and motion give way
  const p = join(root, `content/cards/${id}.json`), s = readFileSync(p, 'utf8'), c = JSON.parse(s), e = {};
  for (const k of ['material', 'reveal', 'particles', 'backdrop', 'parts', 'options']) if (c.effect?.[k] != null) e[k] = c.effect[k];
  e.vignette = { type: scene };
  const at = s.indexOf('"effect":'), from = s.indexOf('{', at); let d = 0, to = from;
  for (; to < s.length; to++) { if (s[to] === '{') d++; else if (s[to] === '}' && !--d) break; }
  writeFileSync(p, s.slice(0, from) + JSON.stringify(e) + s.slice(to + 1));
}

if (argv[0] === '--bring') {
  for (const dir of argv.slice(1)) {
    const it = JSON.parse(readFileSync(join(dir, '.scene.json'), 'utf8'));
    // every scene file made in that folder, whatever its name: helper files are not always called -parts
    const start = git(dir, 'log', '--format=%H', '--grep=^start q-', '-1').trim(), list = (...a) => git(dir, ...a, '--', V).split('\n').filter(Boolean).map((f) => f.split('/').pop());
    const fresh = new Set([...list('ls-files', '--others', '--exclude-standard'), ...(start ? list('diff', '--name-only', '--diff-filter=A', start) : [])]);
    for (const { id, scene } of it.all ?? [it]) {
    for (const f of readdirSync(join(dir, V)).filter((x) => x === `${scene}.js` || x.startsWith(`${scene}-parts`) || fresh.has(x))) copyFileSync(join(dir, V, f), join(V, f));
    copyFileSync(join(dir, `content/cards/${id}.json`), `content/cards/${id}.json`);
    register('.', scene); writeFileSync(CAT, setLine(readFileSync(CAT, 'utf8'), scene, line(readFileSync(join(dir, CAT), 'utf8'), scene)));
    console.log(`${scene}: brought back (${id})`);
    }
  }
  console.log('Now: npm test, look at them, commit.'); process.exit(0);
}

const at = argv.indexOf('--into'), into = resolve(at >= 0 ? argv[at + 1] : '../scenes'), words = argv.filter((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
const cards = readdirSync('content/cards').map((f) => [f.slice(0, -5), JSON.parse(readFileSync(`content/cards/${f}`, 'utf8'))]);
if (git('.', 'status', '--porcelain', '--', 'src', 'content', 'scripts')) say('commit your changes first: the copies are made from the last commit');
mkdirSync(into, { recursive: true });
if (!existsSync('node_modules')) say('link node_modules first (the folders get the same link)');
for (const group of words) {
  let dir = null; const all = [];
  for (const w of group.split('+')) {
    const [word, given] = w.split(':'), hit = cards.find(([i, c]) => i === word) ?? cards.find(([, c]) => (c.word ?? c.kanji) === word);
    if (!hit) { console.log(`${word}: no such card`); continue; }
    const [id, c] = hit, scene = given ?? `q-${String(c.meaning).toLowerCase().replace(/\(.*?\)/g, '').split(/[;,/]/)[0].replace(/^\s*(to|a|an|the)\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    if (existsSync(join(V, `${scene}.js`)) && !given) { console.log(`${word}: ${scene} exists already; give another name (${word}:${scene}-2)`); continue; }
    if (!dir) {
      dir = join(into, scene); rmSync(dir, { recursive: true, force: true }); execFileSync('git', ['clone', '-q', '--shared', '.', dir]);
      symlinkSync(resolve('node_modules'), join(dir, 'node_modules'), 'junction'); appendFileSync(join(dir, '.git/info/exclude'), '\nnode_modules\n.scene.json\n');
      if (existsSync('.cache/pipeline-tests.json')) { mkdirSync(join(dir, '.cache'), { recursive: true }); copyFileSync('.cache/pipeline-tests.json', join(dir, '.cache/pipeline-tests.json')); }   // the checkers' own tests passed here: not again in every folder
      if (existsSync(join(dir, 'CLAUDE.md'))) { git(dir, 'update-index', '--skip-worktree', 'CLAUDE.md'); rmSync(join(dir, 'CLAUDE.md')); }
    }
    writeFileSync(join(dir, V, `${scene}.js`), `// ${c.word ?? c.kanji} (${id}): an empty scene; the builder replaces this file.\nimport * as THREE from 'three';\nexport const SCENES = { '${scene}': () => ({ group: new THREE.Group(), step() {} }) };\n`);
    register(dir, scene); recipe(dir, id, scene); writeFileSync(join(dir, CAT), setLine(readFileSync(join(dir, CAT), 'utf8'), scene, `  '${scene}': VM(0, '(empty)', []),`));
    all.push({ id, scene, word: c.word ?? c.kanji });
    console.log(`${dir}\n  word ${c.word ?? c.kanji} (${c.primaryReading}), "${c.meaning}" [${c.pos ?? 'kanji'}], card ${id}, scene ${scene}`);
  }
  if (!dir) continue;
  writeFileSync(join(dir, '.scene.json'), JSON.stringify({ ...all[0], all })); git(dir, 'add', '-A'); git(dir, '-c', 'user.name=scene', '-c', 'user.email=scene@local', 'commit', '-q', '-m', `start ${all.map((x) => x.scene).join(' ')}`);
}
