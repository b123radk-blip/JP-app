// Gives cards a sentence that tells what their scene shows (written, not from Tatoeba).
// Usage: node scripts/set-scene-sentences.mjs sentences.json      { "<card id>": { "segments": [{ "text", "reading"? }], "en" } }
// Then: scripts/verify-sentences.py --quiet, npm run voice:list, review:list, build:font (new kanji), npm test. The voice of a
// changed sentence stays silent until scripts/voicevox.mjs has rendered it again. Keep the text in scripts/data/manual-sentences.json too.
import { readFileSync, writeFileSync } from 'node:fs';
import { formatCard } from './lib/format-card.mjs';

const all = JSON.parse(readFileSync(process.argv[2], 'utf8')), today = new Date().toISOString().slice(0, 10);
for (const [id, s] of Object.entries(all)) {
  const path = `content/cards/${id}.json`, card = JSON.parse(readFileSync(path, 'utf8')), text = s.segments.map((x) => x.text).join('');
  card.sentences[0] = { segments: s.segments, en: s.en, verified: { analysers: ['SudachiPy', 'Open JTalk'], date: today, needsNativeReview: true }, source: { written: true, scene: true } };
  writeFileSync(path, formatCard(card));
  console.log(`${card.word ?? card.kanji} ${id}: ${text}`);
}
