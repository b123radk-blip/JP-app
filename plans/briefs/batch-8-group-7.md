Folder: /home/claude/work/c8/q-water-glass (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- コップ "a glass; tumbler", noun, card w1050390, scene q-water-glass
- 沢山 "a lot; lots", adverb / noun, card w1415870, scene q-apple-heap
- アパート "apartment building", noun, card w1017760, scene q-six-rooms

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# コップ "a glass; tumbler", noun: q-water-glass
The card's sentence, which the scene must show: コップに冷たい水を入れました。 "I poured cold water into the glass."
[real object] A kitchen table by a window in bright, cool morning light, pale wall, blue shadow. In the middle a plain, straight, thick-bottomed drinking GLASS (tumbler), empty, throwing a bright pattern of light on the wood. A clear jug, held by nothing or by a realistic hand from the right, pours: a twisting, glassy stream falls in, swirls, throws bubbles, the level climbs, three ice cubes jump up and turn, the light pattern on the table dances and grows. The jug leaves; the water calms, small drops form on the outside of the glass and run down, a wet ring grows round its foot. Hold the full, cold, sparkling glass, the longest beat. Then the level sinks as if somebody drank it, and only the glass stays.
Focus: the GLASS: big, about 0.75 u high, straight walls, thick bottom, clear rim, no handle, so real one could take it. Water by a refracting-looking shader (no transmission).
Avoid: a wine glass, a mug, a flower in it, tea or juice colours, writing.

# 沢山 "a lot; lots", adverb / noun: q-apple-heap
The card's sentence, which the scene must show: 今年はりんごが沢山取れました。 "We picked lots of apples this year."
[surreal] Played straight: an autumn meadow with one old, gnarled apple tree full of red apples, a farmer (toy, adult, straw hat, mustache, checked shirt) under it, holding out a small basket. On the ground beside him stands a second small basket with exactly ONE apple in it, and it stays so. An apple falls into his basket, plop; he nods. A second, a third; then ten; then a red avalanche: apples pour out of the tree without end, fill the basket, roll over its rim, pile up round his legs, his belly, up to his chest, a great shining red mountain, a few rolling away down to the front. He stands in it, quite calm, still holding up his full basket, only his hat gets one last apple on top. Hold: man to the chest in a mountain of apples beside the basket with one, the longest beat. Then the heap sinks softly.
Focus: A LOT: hundreds of apples (instanced, 200 to 300, each with stem dent and shine; positions stored, no physics at load) against the single one.
Avoid: fear, apples passing through his body or the ground, numbers, rotten fruit.

# アパート "apartment building", noun: q-six-rooms
The card's sentence, which the scene must show: このアパートには六人が住んでいます。 "Six people live in this apartment house."
[landscape] A two-storey Japanese APARTMENT building as an open doll's house model at night, cut open at the front: cream walls, a flat tiled roof with two small aerials, an outer iron staircase on the right, a walkway with a railing along the upper floor, six equal small rooms, three below and three above, each with its own door. All dark first. A man with a shopping bag climbs the stairs, walks along the walkway to his door, goes in and his light comes on: and one after another all rooms light up in their own colours, and in each lives one person (six small, simple figures, 0.14 u, not the toy people): one cooks in the steam, one plays the violin, one irons, one lifts weights, one reads in the bath of lamplight with a cat, one waters a jungle of plants. Each does his small thing over and over. Hold all six lit rooms, six lives side by side, the longest beat. Then the lights go out one by one.
Focus: APARTMENT BUILDING: equal rooms, stairs, walkway, separate doors; about 0.95 u wide, 0.7 high.
Avoid: a hotel look, a single family house, anyone undressed, writing, clutter that hides the people.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
