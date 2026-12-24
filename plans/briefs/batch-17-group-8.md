Folder: G:/AI/JP-app/.cache/scenes/r17/q-fill-the-tank (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ガソリン "gasoline; petrol", card w1040250, scene q-fill-the-tank
- オートバイ "motorcycle; motorbike", card w1032030, scene q-motorbike-coast
- しっかり "tightly; firmly", card w1594400, scene q-koala-holds-tight

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# ガソリン "gasoline; petrol": q-fill-the-tank
The card's sentence, which the scene must show: 古い車にガソリンを入れました。 "I put petrol in the old car."
[real object] Evening light on a lonely desert road. A small rounded old car of the nineteen-fifties, mint green with a white roof, chrome, stands in side view; its body is cut open at the back so that one looks into the tank and along a thin pipe to the engine in front: all empty and dry, a needle on a round gauge lies at the bottom, a weak cough of the exhaust. A tall red petrol can with a spout stands beside it. A hand (realistic, checked cuff) unscrews the chrome cap, lifts the can and pours: a clear, amber, slightly shimmering stream runs in; in the tank the PETROL rises, golden, with small waves; the needle on the gauge climbs along; the headlamps begin to glow. Cap on. Hold: the amber stream from the can and the golden level rising in the cut-open tank, the longest beat.
Focus: PETROL: the liquid itself, its amber colour, from can to tank to engine.
Avoid: a petrol station with pumps (a card to come), smoking or fire, writing or figures, spilling.

# オートバイ "motorcycle; motorbike": q-motorbike-coast
The card's sentence, which the scene must show: オートバイで海まで走りました。 "I rode my motorbike to the sea."
[cinematic] A coast road at sunset. In side view, large, a classic heavy MOTORBIKE in black and dark red with chrome: round headlamp, tear-drop tank, spoked wheels, finned engine, two shining exhaust pipes, leather seat; on it a rider (toy, woman, white open helmet, goggles, leather jacket, long flying scarf). It runs towards the left through the picture's middle while the world glides past behind: first dark tunnel lamps that slide as bright bars along the chrome; then out into the open: golden cliffs, pines, guard rail, and below the wide glittering sea. In a bend bike and rider lean over together. A gull flies beside her at the same height for a while and looks across. She stops at a look-out, puts one foot down, the engine ticks, she pushes up her goggles; headlamp beam over the water. Hold: the bike with her in full ride before the burning sea, wheels spinning, scarf streaming, the longest beat.
Focus: THE MOTORBIKE: accurate and beautiful, seen fully from the side, always the biggest thing.
Avoid: a bicycle or scooter, a crash, a race, real brands, a rider without helmet.

# しっかり "tightly; firmly": q-koala-holds-tight
The card's sentence, which the scene must show: コアラの子がしっかりつかまっています。 "The baby koala is holding on tight."
[landscape] Dry humour. A tall eucalyptus tree with pale peeling bark against a wide sky with racing clouds. A big grey koala, soft thick fur, round ears, black leathery nose, climbs up it calmly; on her back, arms and legs wound round her, sits her tiny young, its face pressed into her fur. Wind comes up: leaves fly, the branch swings like a ship's mast. The baby holds on: small dark claws and fingers deep in the fur, squeezed-up eyes. A gust: its hind legs stand straight out in the air like a flag, but the hands DON'T LET GO. A second gust turns the branch upside down: mother eats a leaf; the baby hangs beneath her, holding on. The wind drops; all hangs quietly; mother reaches back and pats it. It still holds on, just to be sure. Hold: close, baby flat in the wind, both small hands firm in the thick fur, the longest beat.
Focus: FIRMLY, TIGHT: the grip: little hands that hold, however much the wind pulls. They are seen close and clear.
Avoid: falling, fear of death, a rope (another card), a zoo, long claws scratching.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
