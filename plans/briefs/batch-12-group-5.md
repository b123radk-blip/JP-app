Folder: /home/claude/work/c12/q-iron-dress-shirt (work only there). THREE cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ワイシャツ "dress shirt", card w1148640, scene q-iron-dress-shirt
- ズボン "trousers; pants", card w1074260, scene q-long-trousers
- はく "to put on (shoes, trousers)", card w1607260, scene q-put-on-shoes

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# ワイシャツ "dress shirt": q-iron-dress-shirt
The card's sentence, which the scene must show: ワイシャツにアイロンをかけます。 "I iron my dress shirt."
[real object] An ironing board seen from the side, leaning to us, morning light. On it lies a white DRESS SHIRT with a stiff collar, button strip, cuffs and breast pocket: hopelessly crumpled, one sleeve hanging down. A chrome iron with a light-blue handle slides in by itself, puffing steam, and glides over it: behind it the cloth is perfectly smooth and bright: front, pocket, sleeve; the collar it does with its tip in one elegant curve. The shirt rises, slips over a wooden hanger, hangs before us, buttons itself from top to bottom, folds back its cuffs, straight as a letter. Hold: the immaculate shirt on its hanger, the iron steaming below, the longest beat. Then it crumples softly and sinks down.
Focus: DRESS SHIRT: collar, cuffs, button strip; about 0.75 u wide. Wrinkles by the shader's normals with a front that follows the iron.
Avoid: a T-shirt, a tie, a hand.

# ズボン "trousers; pants": q-long-trousers
The card's sentence, which the scene must show: このズボンは少し長いです。 "These trousers are a little long."
[characters] Dry humour. A tailor's workshop with a big mirror frame, rolls of cloth, a lamp. A short man (toy, mustache, white shirt, braces) stands on a low wooden box in brand-new dark-green TROUSERS (your own cloth meshes over the toy's legs) that are far too long: they lie in thick folds over his feet and trail down the box to the floor. He lifts one leg: the empty end swings; he takes a step, it slaps behind him. The tailor (toy, tape measure round the neck) kneels, looks up at him, looks at the trouser ends, folds one leg up to the shoe with two pins: perfect; the man looks from the short leg to the endless one. Hold: man looking down at one right and one much too long trouser leg, the longest beat.
Focus: the TROUSERS: biggest, best-lit thing.
Avoid: underwear, falling down trousers.

# はく "to put on (shoes, trousers)": q-put-on-shoes
The card's sentence, which the scene must show: 靴下と靴をはく。 "I put on my socks and shoes."
[characters] The entrance step of a house in the morning, open door with light, a shoe rack. We see it low, close to the floor: a pair of legs in rolled-up blue trousers sitting on the step, bare feet, wiggling toes (friendly, simple, well-shaped feet). A red striped sock comes hopping like a caterpillar, the foot slips in, it is pulled up to the calf; the second one. Then two brown leather shoes come sliding up side by side, tongues lifting: foot in, heel down, stamp; foot in, stamp; the laces tie themselves into bows. The feet stand up, bounce once on the toes, turn the heels. Hold: the right foot sliding into its shoe, the left one already done, the longest beat; then both standing ready.
Focus: PUTTING ON at the feet: the foot goes INTO sock and shoe.
Avoid: a whole person's face, anything ticklish or suggestive, floating empty legs (they end in shadow above the knee behind the picture's upper edge or at a seated body kept dark).

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
