Folder: /home/claude/work/c12/q-kana-steel (work only there). THREE cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- かたかな "katakana", card w1511600, scene q-kana-steel
- 平仮名 "hiragana", card w1507090, scene q-kana-brush
- テスト "test; exam", card w1079760, scene q-hard-test

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# かたかな "katakana": q-kana-steel
The card's sentence, which the scene must show: 名前をかたかなで書きます。 "I write my name in katakana."
[graphic] The letters themselves are the picture here, so real letters are wanted: the word カタカナ. Take their strokes from data/kanji-30ab.json (カ), data/kanji-30bf.json (タ), data/kanji-30ca.json (ナ): `strokes[i].points` in a 109 x 109 box, y down; load them at build time by copying the points into q-kana-steel-parts-data.js as numbers. A dark workshop wall. Sharp, straight bars of brushed steel fly in one by one, spinning, snap with a spark into their places at hard angles, held by rivets: stroke by stroke in the right order カ, タ, カ, ナ stand there as angular steel signs, edges flashing as a light passes. Hold the four finished letters, the longest beat.
Focus: KATAKANA is angular and straight: metal, corners, cuts. Letters exactly as in the data, large (each about 0.3 u).

# 平仮名 "hiragana": q-kana-brush
The card's sentence, which the scene must show: 平仮名はやさしいです。 "Hiragana is easy."
[graphic] The letters themselves are the picture, so real letters are wanted: あいう. Take their strokes from data/kanji-3042.json (あ), data/kanji-3044.json (い), data/kanji-3046.json (う): `strokes[i].points` in a 109 x 109 box, y down; copy the points into q-kana-brush-parts-data.js as numbers. A long sheet of cream paper on a dark table, leaning to us, an ink stone, soft light. A big brush (by itself, calm) dips into the ink and writes あ, い, う stroke by stroke in the right order: round, flowing lines of wet black ink that swell and thin with the brush's pressure, shine wet, then dry matt; the brush's tip follows the data exactly; a small red seal is pressed beside. Hold the three round letters, the longest beat.
Focus: HIRAGANA is round and flowing: brush, curves, softness. Letters exactly as in the data.

# テスト "test; exam": q-hard-test
The card's sentence, which the scene must show: テストはとても難しかったです。 "The test was very hard."
[characters] Dry humour. An exam hall: rows of single desks (the others as simple, bent, writing figures), high windows, a big wall clock without figures whose hand jumps on. In front a student (toy, glasses, wild hair) over his paper: rows of small empty boxes and grey lines (no letters), a mountain of crumpled paper round his feet. He chews his pencil, looks at the paper, turns it upside down, holds it against the light; sweat drops; steam rises softly from his ears; the pencil gets shorter from biting; a girl behind him hands in her paper with a skip. He ticks one box; rubs it out; ticks another. Hold: him with both hands in his hair over the paper, clock above, the longest beat.
Focus: TEST: paper with boxes, silence, clock, sweat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
