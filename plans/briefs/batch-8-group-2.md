Folder: /home/claude/work/c8/q-marble-nose (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 鼻 "nose", noun, card w1486720, scene q-marble-nose
- にぎやか "lively; bustling", adjective, card w1463480, scene q-lively-street
- コート "coat", noun, card w1049000, scene q-winter-coat

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# 鼻 "nose", noun: q-marble-nose
The card's sentence, which the scene must show: 花の匂いで鼻がかゆくなりました。 "The smell of the flower made my nose itch."
[surreal] Dry humour, museum mood: on a dark stone plinth, under one gallery spotlight, stands a huge NOSE of polished white marble, classical, beautifully carved: bridge, tip, wings, two nostrils, cut off cleanly at its base like a fragment of a statue; dark wall behind. A long-stemmed yellow daisy floats in from the right, calm, and stops just under it. The nostrils widen: a long, slow sniff, a faint golden thread of scent is drawn up into them. A pause. The nose twitches: a wing trembles, wrinkles run over the bridge, it leans back, back, holds its breath, and sneezes: a puff of air shoots out, all petals fly off the daisy and whirl away, the plinth rocks once. Hold: nose at rest, a bit crooked, before it the bald daisy, one petal sticking to its tip, the longest beat. Then the petals drift back.
Focus: the NOSE: about 0.75 u high, unmistakable at first glance in three-quarter view, real marble with soft veins and shine; its movements are smooth changes of its shape.
Avoid: a whole face, slime, pores, a clown nose, a hand.

# にぎやか "lively; bustling", adjective: q-lively-street
The card's sentence, which the scene must show: この通りは夜になるとにぎやかです。 "This street gets lively at night."
[landscape] A model of a narrow Japanese side street at dusk going to night, seen from the front and a little above, leaning to the viewer: four or five small open food stalls and bars on each side with cloth curtains in red, indigo and white, wooden fronts, stools. First it is empty and blue, shutters down, one cat. Then night comes: from the front to the back paper lanterns light up in strings, shutters rise, steam and smoke curl from grills, and people stream in from both ends: twenty or more small, rounded figures (instanced, stylised, each with its own colour, walking, stopping at stalls, raising a glass, turning to each other), a boy with a lantern, a waiter with a tray, a small drum. Everything moves warmly. Hold the street full of light, steam and people, the longest beat. Then it empties softly.
Focus: LIVELY: the change from empty and blue to full, warm and moving; dense but clear, no person bigger than 0.16 u. Figures as few instanced meshes (body, head), their walk in the shader or by instance matrices.
Avoid: writing on curtains and lanterns, a fight, a flat map view, hundreds of draw calls.

# コート "coat", noun: q-winter-coat
The card's sentence, which the scene must show: 寒い日には、このコートを着ます。 "I wear this coat on cold days."
[real object] A hallway corner: a dark wall, a tall wooden coat stand, and beside it a window with small panes: outside it snows heavily in blue dusk. On the stand hangs a heavy, long, camel-coloured wool COAT, the hero: broad lapels, two rows of dark horn buttons, belt with a buckle, deep pockets, one sleeve filled with a tucked-in red scarf. The window blows open a hand's breadth; snowflakes and a gust come in: the coat's hem swings heavily, the belt turns, the scarf's end flutters. Then the coat, quite by itself and calmly, wraps up: the lapels fold up round the empty neck, the buttons close one after another from top to bottom, the belt ties itself, the scarf winds round once: ready for the cold. The window closes. Hold: buttoned coat with raised collar and scarf before the snowy window, warm lamp light on the wool, the longest beat. Then it opens again softly.
Focus: the COAT: about 0.95 u high, thick real wool (fibre in the shader, heavy folds, soft shadows), clearly a winter overcoat.
Avoid: a ghost feeling (no face, no floating walk), a bathrobe look, a hand, a person.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
