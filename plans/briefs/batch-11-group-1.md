Folder: /home/claude/work/c11/q-hat-this (work only there). FOUR cards by one builder, in this order; they are a family:
- この "this (thing by me)", card w1582920, scene q-hat-this
- その "that (thing by you)", card w1006830, scene q-hat-that
- あの "that (thing) over there, far from both", card w1000420, scene q-hat-over-there
- どの "which (of several)", card w1920240, scene q-hat-which

One place for all four: a small, elegant old hat shop, warm evening light, dark green panelled wall, brass lamps, polished counter, hats on wooden heads and hooks. Two grown-ups: the SPEAKER, a woman (toy, bun, plum-coloured coat), stands on the left, a little nearer to us; the SHOPKEEPER, a man (toy, mustache, waistcoat, bow tie), stands behind the counter on the right. The four words differ only in WHERE the hat is and what her hand does. One hat is lit warm, all else is a little dimmer. Each card gets its own hat colour and a slightly different part of the shop, so that the four cannot be mixed up.

What they share (place, people, props) goes into ONE parts file, q-hat-this-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# この "this (thing by me)": q-hat-this
The card's sentence, which the scene must show: この帽子がほしいです。 "I want this hat."
The hat is with HER: a yellow straw hat with a dark ribbon. She takes it from the counter beside her, holds it to her chest, turns it, puts it on her own head, taps its brim twice with her finger: this one, and does not let go of it. The shopkeeper stands well away with empty hands and nods. Hold: she with the hat on her head, finger on its brim, light on it, the longest beat.

# その "that (thing by you)": q-hat-that
The card's sentence, which the scene must show: その帽子はいくらですか。 "How much is that hat?"
The hat is with HIM, the listener: a red felt hat; he holds it in both hands on his side and brushes it. She stays on her side, a clear gap between them, and points across the counter with an open, stretched hand and forefinger at the hat in HIS hands; he looks down at it, lifts it a little: this one?, she nods, pointing. Hold: her pointing hand here, the lit hat in his hands there, the longest beat.

# あの "that (thing) over there, far from both": q-hat-over-there
The card's sentence, which the scene must show: あの帽子を見せてください。 "Please show me that hat over there."
The hat is far from BOTH: high up on the topmost shelf at the far back of the shop, small and lit by one beam: a tall blue feathered hat. Both turn their backs half to us, look up at it, she stretches her arm up and away and points; he shades his eyes, fetches a ladder, leans it, it is far too short. Hold: two people near, both looking up, the one lit hat far away, the longest beat.

# どの "which (of several)": q-hat-which
The card's sentence, which the scene must show: どの帽子が好きですか。 "Which hat do you like?"
Four hats of equal size stand in a row on the counter between them, all in the same light: green bowler, orange beret, white sun hat, black top hat. He opens his hand along the row: which one? Her finger wanders over the first, second, third, fourth, back to the second, stops in the air, she lays the finger on her chin, tilts her head; he lifts his shoulders, smiling. No hat is brighter than the others and none is touched. Hold: her finger at her chin before the four equal hats, the longest beat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
