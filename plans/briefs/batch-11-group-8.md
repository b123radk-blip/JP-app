Folder: /home/claude/work/c11/q-first-then (work only there). FOUR cards by one builder, in this order; they are a family:
- それから "and then; after that", card w1006980, scene q-first-then
- そうして "and so; and like that", card w1612860, scene q-and-so
- でも "but; however", card w1008460, scene q-but-buys
- しかし "however; but", card w1505990, scene q-however-train

Four words that link two sentences. Each picture has a clear FIRST and SECOND part, seen together: left what came first, right what follows. Four different looks.

What they share (place, people, props) goes into ONE parts file, q-first-then-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# それから "and then; after that": q-first-then
The card's sentence, which the scene must show: 手を洗って、それから食べます。 "I wash my hands, and then I eat."
[characters] A raccoon (your own smooth model: grey fur, black mask, ringed tail, clever paws) at a small brook by a tree-stump table. LEFT: he washes his paws very thoroughly in the brook, rubs between the fingers, shakes off the drops, holds them up to the light, checks them. A soft light moves, like a stepping stone, from the brook over to the table on the RIGHT: AND THEN he walks over, sits down, ties on a leaf as a napkin, takes a big red apple with both paws and bites. A row of wet paw prints links the two. He looks back at the brook, and then at the next apple. Hold: raccoon eating at the table, brook and wet prints on the left still shining, the longest beat.

# そうして "and so; and like that": q-and-so
The card's sentence, which the scene must show: 水をやって、そうして花が咲きました。 "I watered it, and so the flower bloomed."
[real object] A bare clay pot with dark earth on a windowsill, behind it the window with its sky. A small brass watering can tips by itself and waters, sun and moon pass once behind the window (soft light change, no flash); it waters again, a green tip breaks through; again, sun, moon: two leaves; again: the stem climbs, a fat bud; the can waits, leaning forward, curious; and SO, slowly, the bud opens into a large, glowing red amaryllis or poppy, petal by petal. Behind the finished flower the earlier steps stay as three fainter, smaller see-through pictures in a row from the left: earth, sprout, bud, flower. Hold that whole row ending in the bright flower, the longest beat.

# でも "but; however": q-but-buys
The card's sentence, which the scene must show: 高いです。でも、買います。 "It's expensive. But I'll buy it."
[characters] Dry humour. A shop window at evening: on a velvet cushion, in a spotlight, a pair of ridiculously beautiful red patent leather boots. A man in a grey coat stands before it, hands on the glass. He looks at a small blank price tag, opens his purse, looks in, moth flies out; shakes his head, sighs, turns, walks off to the right three steps; stops; one foot in the air; BUT: turns his head back, the boots gleam; turns his body, walks back, stands there, shakes his head at himself, goes in through the door; and comes out wearing them, purse empty and hanging inside out, dancing a little step. Hold: him turning back mid-step with the boots shining behind the glass, then the dance; the turning back is the key moment, at least 2 s.

# しかし "however; but": q-however-train
The card's sentence, which the scene must show: 走りました。しかし、電車は出ました。 "I ran. However, the train left."
[cinematic] A railway platform in the early evening, clean lines, long light. From the left a man in a flying coat runs with all his might, tie over his shoulder, briefcase swinging, big steps, along the platform to the waiting green train with its open doors and warm windows: nearer, nearer, he stretches out his hand: HOWEVER: the doors slide shut before his fingers, the train sets off, smoothly, window after window passes his face, its red tail light gets small. He stands with his arm still stretched out; his hat, blown off by the train, comes sailing down and lands crooked on his head. Hold: him alone with stretched arm on the empty platform, tail light far away, the longest beat. Dry and quiet, not sad.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
