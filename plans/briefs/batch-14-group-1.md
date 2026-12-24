Folder: G:/AI/JP-app/.cache/scenes/r14/q-parcel-journey (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 送る "to send; to dispatch", card w1402730, scene q-parcel-journey
- 返事 "reply; answer", card w1512220, scene q-bottle-reply
- 住所 "address; residence", card w1334080, scene q-address-blue-door

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 送る "to send; to dispatch": q-parcel-journey
The card's sentence, which the scene must show: 孫に荷物を送りました。 "I sent a parcel to my grandchild."
[real object] A model world on a long wooden table, lit like a museum case. At the left end a small cottage with a green door, at the right end, behind a strip of glossy resin sea, a tall town house with a yellow door. In front of the cottage two old hands (cardigan sleeves from below the edge) tie a string round a brown paper parcel, press a bow flat and set it on the back of a tiny red van. The parcel is far too large for everything that carries it, and that is the joke: the van drives with it to the harbour, a small boat takes it across and sits deep in the water, a toy crane swings it on to a hand cart, and it is rolled up to the yellow door. The door opens, a child's two hands shoot out and pull it in; it gets stuck, wriggles, pops through. Hold: the parcel on its way over the sea on the little boat, cottage behind it, town house ahead, the longest beat.
Focus: TO SEND: the one brown parcel with its red string goes from HERE to THERE. It is the biggest moving thing and never out of sight for long.
Avoid: a letter (the kanji's card), a post counter, a rocket, writing on the parcel, detached hands: sleeves run out of the picture or into the door.

# 返事 "reply; answer": q-bottle-reply
The card's sentence, which the scene must show: すぐに返事が来ました。 "The reply came at once."
[characters] Dry humour. A tiny round desert island with one palm tree in a calm turquoise sea under a wide afternoon sky. A castaway (toy, long beard, torn trousers rolled at the knee, straw hat) draws with a piece of charcoal on a sheet: a simple picture of himself waving. He rolls it up, corks it into a green bottle, kisses it and throws it far out: plop. He sits down with a sigh to wait for years. At once, plop, a blue bottle comes flying back out of the sea and lands beside him in the sand. He stares at it, pulls out the cork, unrolls the sheet and shows it to us: a drawing in the same simple style of a whale waving with its fin. He looks up slowly: behind the island a large friendly whale has surfaced and waves its fin. He waves back. Hold: he holds up the answer with the drawn whale, the real one waving behind him, the longest beat.
Focus: a REPLY: one message goes out, another comes back to him. Two bottles in clearly different colours; both drawings big, thick black lines on white.
Avoid: writing on the sheets, sadness, a boomerang (the kanji's card), a telephone; the whale must not look like a shark.

# 住所 "address; residence": q-address-blue-door
The card's sentence, which the scene must show: この住所に手紙を届けます。 "I deliver the letter to this address."
[graphic] Clean, like a beautifully made paper model. A large white envelope stands at the left of the scene; where the address belongs it carries three little pictures one under the other instead of writing: a mountain, a bridge, a blue door. Beside it lies a paper landscape in soft colours. The first picture lights up: in the landscape three regions (a desert, a forest, a mountain) wait, and the mountain region rises and unfolds into a town. The second picture lights up: among the streets of this town the one with the red arched bridge rises and grows. The third lights up: a row of five equal narrow houses, their doors red, green, blue, yellow, white; the house with the blue door slides forward and its window goes bright. The envelope shrinks, flies along the way, mountain, bridge, door, and slips through the letter slot. Hold: envelope with its three lit pictures on the left, the one house with the blue door bright on the right, a thin gold line between them, the longest beat.
Focus: ADDRESS: three details lead to exactly one house, from the big area to the small one, as Japanese addresses do. Pictures and places match at first sight.
Avoid: letters, numbers, a map pin (another card), a treasure hunt, moving house; no toy people.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
