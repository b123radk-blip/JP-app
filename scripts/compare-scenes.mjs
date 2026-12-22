// Two rough scenes of the same card, side by side: which one says the word better? A fresh model that knows the word sees
// both pictures (each a strip of moments, scripts/guess.mjs makes them), twice, the second time swapped; only an answer
// that holds both ways counts. Prints one line: FIRST | SECOND | SAME, and why.
//   node scripts/compare-scenes.mjs <card id> <picture 1.png> <picture 2.png> --model glimmer-basalt [--out dir]
import { readFileSync, mkdirSync } from 'node:fs';
import { launch } from './lib/browser.mjs';
import { modelFlags, askModel } from './lib/ask-model.mjs';

const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const [id, one, two] = process.argv.slice(2);
if (!id || !one || !two || two.startsWith('--')) { console.log('usage: node scripts/compare-scenes.mjs <card id> <picture 1.png> <picture 2.png> --model <key>'); process.exit(2); }
const card = JSON.parse(readFileSync(`content/cards/${id}.json`, 'utf8')), OUT = arg('--out', `.cache/guess/${id}/compare`); mkdirSync(OUT, { recursive: true });
const data = [one, two].map((f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`);
// one picture: A above B, each at its own size, a plain letter over it
const browser = await launch(), sheets = [];
try {
  for (const [k, order] of [[0, 1], [1, 0]].entries()) {
    const p = await browser.newPage({ viewport: { width: 1100, height: 700 } });
    await p.setContent(`<body style="margin:0;background:#111;color:#fff;font:bold 26px sans-serif;display:inline-block">${order.map((o, i) => `<div style="padding:4px 8px">${'AB'[i]}</div><img src="${data[o]}" style="display:block;max-width:1100px">`).join('')}</body>`);
    await p.waitForFunction(() => [...document.images].every((i) => i.complete));
    sheets.push(`${OUT}/pair-${k + 1}.png`); await p.locator('body').screenshot({ path: sheets.at(-1) }); await p.close();
  }
} finally { await browser.close(); }
const flags = modelFlags(arg('--model', 'basalt')), votes = [];
for (const [k, img] of sheets.entries()) {
  const v = await askModel(flags, `Open the picture {IMG} with your read tool and look at it carefully. Use no other tool and read no other file.
It shows two rough drafts, A and B, of a short looping 3D animation for a child's flash card that teaches the word "${card.meaning}". Each draft is a row of moments in order. The word itself is hidden, and rough boxes are fine.
A child who does not know the word sees only the animation. Judge, in this order:
1. In which draft is it plainer at one glance that this is "${card.meaning}" and not something else?
2. In which one is the important thing bigger, unhidden and turned toward the viewer?
3. Which one looks more like a scene from real life or a picture book, with nothing odd or needless in it?
End your answer with one line of JSON: {"better": "A" or "B" or "same", "why": "<one sentence>", "weakness": "<the winner's weakest point, one sentence>"}
`, { key: 'better', img, log: `${OUT}/ask-${k + 1}` });
  if (v.error) { console.log(`ERROR: ${v.error}`); process.exit(2); }
  votes.push([/^a$/i.test(v.better) ? k : /^b$/i.test(v.better) ? 1 - k : null, v]);
}
const same = votes[0][0] === votes[1][0] ? votes[0][0] : null;
console.log(`${same === 0 ? 'FIRST' : same === 1 ? 'SECOND' : 'SAME'}: ${votes[same === null ? 0 : 1][1].why ?? ''}${same === null ? ' (the answer changed when they were swapped)' : votes[1][1].weakness ? ` Weakest point: ${votes[1][1].weakness}` : ''}`);
