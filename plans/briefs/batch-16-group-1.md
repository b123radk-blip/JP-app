Folder: G:/AI/JP-app/.cache/scenes/r16/q-first-footprints (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 最初 "beginning; first", card w1293990, scene q-first-footprints
- 終わり "end; ending", card w1589590, scene q-end-of-the-line
- 遅れる "to be late; to be delayed", card w1589040, scene q-late-groom

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 最初 "beginning; first": q-first-footprints
The card's sentence, which the scene must show: 雪の上の最初の足跡です。 "The first footprints in the new snow."
[landscape] Daybreak after a night of snow: a wide untouched white meadow, softly rolling, blue shadows, a pink edge of sky, a fence with white caps on its posts, dark firs behind. Not one mark anywhere; a last flake sinks. For a long breath nothing happens. From the firs on the right comes a red fox, stops at the edge of the perfect white, lifts one black paw, thinks about it, looks at us, and sets it down: one single clear print, blue in the white, small crystals glitter round it. It looks at its print. Then it walks out over the field, light-footed, and behind it a fine line of prints grows, the very first and only ones. In the middle it sits down and looks at the rising sun. Hold: the one line of tracks through the untouched snow, the fox at its end, the longest beat. Wind blows soft snow over it, all is new again.
Focus: THE FIRST: untouched before, then exactly one paw print. The first print is shown large and clear in the foreground.
Avoid: many tracks, a race, an egg hatching (a kanji's card), a hunter, a snowman.

# 終わり "end; ending": q-end-of-the-line
The card's sentence, which the scene must show: 線路はここで終わりです。 "This is where the tracks end."
[landscape] The end of a small railway line by the sea, late golden light. Two rusty rails on old sleepers come from the right through high grass and poppies and stop: at a stout wooden buffer with two round iron plates, painted red and white, worn. Behind it only a low dune, sand, and the open sea. A tiny one-carriage train, cream and orange, comes rattling along, slower and slower, rolls the last metres, touches the buffer very gently: clack. The engine sighs, the headlamp goes out. The driver (toy, elder, cap) steps down, looks at the buffer, looks at the sea, sets a folding chair before the end of the rails and pours tea from a flask. A gull sits down on the buffer. The waves come and go. Hold: the rails ending at the buffer, large in front, the train standing at it, sea behind, the longest beat.
Focus: THE END: the line that can be followed with the eye and that stops. Rails and buffer in the middle and nearest to us.
Avoid: a crash, a cliff, a curtain (the kanji's card), a sad mood: it is peaceful.

# 遅れる "to be late; to be delayed": q-late-groom
The card's sentence, which the scene must show: 花婿が結婚式に遅れました。 "The groom was late for his wedding."
[characters] Dry humour. A bright little garden chapel: an arch of white flowers, a carpet of petals, chairs. Everything is ready and has been ready for a long time: under the arch the bride (toy, white dress, veil) and an old priest-like registrar with a book in a plain dark robe; she taps her foot, he turns the book round and reads it from the back; on two chairs her mother (elder, hat) and an uncle who has fallen asleep; beside the bride an empty place with a bright ring of light on the petals. Candles have burnt down to stumps, a bouquet hangs its heads. All look to the right. There he comes at last: the groom, wedding suit, one shoe in his hand, a bicycle clip on his trousers, leaves in his hair, running; he brakes, bows deeply, slips into the empty place. She picks a leaf from his hair. Hold: everybody waiting and looking at the EMPTY place while he is still running far on the right, the longest beat.
Focus: TO BE LATE: the others are there and waiting, his place is empty, he is only just coming.
Avoid: a clock with figures, an angry face, a missed train, crying.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
