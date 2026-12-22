// Scene ideas tested as text before anything is built (agents scene-ideas and scene-guesser, docs/SONNET.md).
//   node scripts/scene-ideas.mjs words 公園 静か ...            the list to give the idea writer (words, meanings, kind)
//   node scripts/scene-ideas.mjs blind plans/ideas/a.json      a numbered, shuffled list without the words, for the guesser
//   node scripts/scene-ideas.mjs score plans/ideas/a.json guesses.txt      the first idea of each word that was guessed
// Guesses: lines "3: rain, umbrella, wet, storm". A first guess counts 3, the second 2, the others 1.
import { readFileSync, readdirSync } from 'node:fs';

const [mode, file, guesses] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const cards = readdirSync('content/cards').map((f) => ({ id: f.slice(0, -5), ...read(`content/cards/${f}`) })), find = (w) => cards.find((c) => (c.word ?? c.kanji) === w);
const kind = (c) => { const p = [c.pos].flat().join(' '); return /^v|\bv[0-9sk]/.test(p) ? 'a doing word' : /^adj/.test(p) ? 'a describing word' : /^adv/.test(p) ? 'a word for when or how' : 'a naming word'; };
if (mode === 'words') { for (const w of process.argv.slice(3)) { const c = find(w); console.log(c ? `${w}: "${c.meaning}", ${kind(c)}` : `${w}: no such card`); } process.exit(0); }
if (!file) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); process.exit(2); }
// a fixed shuffle: the same order when it is scored
const list = Object.entries(read(file)).flatMap(([w, ideas]) => ideas.map((text, i) => ({ w, i, text }))).map((x, n) => ({ ...x, k: Math.abs(Math.sin((n + 1) * 91.7) * 1e4) % 1 })).sort((a, b) => a.k - b.k);
if (mode === 'blind') { list.forEach((x, n) => console.log(`${n + 1}. (${kind(find(x.w))}) ${x.text}`)); process.exit(0); }
const got = new Map(readFileSync(guesses, 'utf8').split('\n').map((l) => /^\s*(\d+)\s*[:.]\s*(.+)$/.exec(l)).filter(Boolean).map((m) => [Number(m[1]), m[2].toLowerCase().split(/\s*[,;(]\s*/).slice(0, 4)]));
const stem = (s) => s.toLowerCase().replace(/[^a-z ]/g, '').replace(/^(to|a|an|the) /, '').replace(/(ness|ing|ed|ly|es|s)$/, '');
for (const w of Object.keys(read(file))) {
  const means = find(w).meaning.replace(/\(.*?\)/g, '').split(/[;,/]/).map((s) => stem(s.trim())).filter(Boolean), rows = list.map((x, n) => ({ ...x, g: got.get(n + 1) ?? [] })).filter((x) => x.w === w).sort((a, b) => a.i - b.i)
    .map((x) => { const at = x.g.findIndex((g) => means.some((m) => stem(g) === m || (m.length > 3 && stem(g).startsWith(m)))); return { ...x, score: at < 0 ? 0 : Math.max(1, 3 - at) }; });
  const best = [...rows].sort((a, b) => b.score - a.score)[0];
  console.log(`${w} (${find(w).meaning.split(';')[0]}): ${best.score ? `use idea ${best.i + 1} (score ${best.score} of 3)` : 'NONE guessed: new ideas'}   ${rows.map((r) => `${r.i + 1}: ${r.g.slice(0, 2).join('/')}${r.score ? ' *' : ''}`).join(' | ')}`);
}
