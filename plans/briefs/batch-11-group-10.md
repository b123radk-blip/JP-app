Folder: /home/claude/work/c11/q-how-much-coins (work only there). THREE cards by one builder, in this order; they are a family:
- いくら "how much (does it cost)", card w1219980, scene q-how-much-coins
- いつ "when", card w1188760, scene q-when-train
- どなた "who (polite)", card w1189370, scene q-who-is-it

Three question words, three places. Toy people as actors, adults.

What they share (place, people, props) goes into ONE parts file, q-how-much-coins-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# いくら "how much (does it cost)": q-how-much-coins
The card's sentence, which the scene must show: このケーキはいくらですか。 "How much is this cake?"
[characters] A small pastry shop counter in warm light, glass case. On a silver stand one gorgeous cake with berries. The baker (white hat, apron) behind the counter, a customer in front, side by side with us. She points at the cake, rubs thumb and finger together: HOW MUCH?; he holds out a small brass tray; she lays a coin on it, looks at him: he smiles, shakes his head a little; another coin; another, a small tower grows; each time she looks up, asking, he tilts his hand: a bit more; she turns her purse upside down: the last coin rolls out, spins, falls on top: he nods, pushes the cake to her. Hold: her asking look with a coin held over the growing tower, cake beside it, the longest beat. Coins without figures.

# いつ "when": q-when-train
The card's sentence, which the scene must show: 電車はいつ来ますか。 "When will the train come?"
[landscape] A tiny country railway stop in wide yellow fields: one platform, one bench, one lamp, one track that comes dead straight from the horizon. A man with a suitcase and a bunch of flowers stands at the edge, leans out, looks along the empty track: WHEN? The sky turns: noon, evening red, night with stars and the lamp on, pale morning (smooth, calm); shadows wander round him; he sits, stands, leans out again and again, always to the same side; the flowers hang their heads; a snail has crossed the platform; a bird has built a nest on his suitcase. Hold: him leaning out over the empty line, hand over his eyes, sun and moon both in the turning sky, the longest beat. No train comes.

# どなた "who (polite)": q-who-is-it
The card's sentence, which the scene must show: すみません、どなたですか。 "Excuse me, who is it?"
[cinematic] The inside of a hallway at night: a front door with a tall frosted glass pane, lit from outside. A lady in a dressing gown comes with a candle, stops: on the glass falls the shadow of someone: tall, with a very high hat; it knocks. She leans her ear to the door: WHO IS IT? The shadow moves and changes as its owner turns: now round and wide; now with something like antlers; now with three heads; she steps back, forward, tilts her head, lays her hand on the handle and asks again. Hold: her ear at the door, the strange shadow on the glass, the longest beat. At the very end the door opens a hand's breadth: a postman with a towering pile of parcels and a potted plant; then it is closed again. Friendly, never frightening.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
