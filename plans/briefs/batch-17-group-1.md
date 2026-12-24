Folder: G:/AI/JP-app/.cache/scenes/r17/q-blossom-picnic (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 花見 "cherry blossom viewing", card w1194660, scene q-blossom-picnic
- 旅館 "ryokan; traditional Japanese inn", card w1553130, scene q-mountain-inn
- 乗り物 "vehicle; conveyance", card w1600530, scene q-vehicle-parade

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 花見 "cherry blossom viewing": q-blossom-picnic
The card's sentence, which the scene must show: 川のそばで花見をしました。 "We had a blossom picnic by the river."
[characters] Dry humour. A river bank in spring under one enormous old cherry tree in full bloom, a pale pink roof of blossom over the whole picture, petals sinking in soft sun, paper lanterns on a string. Beneath it on a blue picnic sheet, shoes set neatly in a row beside it, sit a father, a mother, an aunt (toys, light spring clothes) and a grandfather; between them a black lacquer box with rice balls, rolled egg and skewers of pink, white and green dumplings, a flask, cups. All eat and pour and nobody looks up at the flowers. Only the grandfather has laid his head back and looks and looks. A petal sinks, turning, for a long time, and lands exactly in his cup. He shows it to the others: they stop, look into the cup, then all look up at once, mouths open a little. Hold: all on the sheet looking up into the blossom, the longest beat.
Focus: BLOSSOM VIEWING: the tree in bloom and people who sit under it to look at it, eating and drinking.
Avoid: a single flower (the kanji's card), drunkenness, a school gate with a satchel girl (another card), writing on lanterns.

# 旅館 "ryokan; traditional Japanese inn": q-mountain-inn
The card's sentence, which the scene must show: 山の中の古い旅館に泊まりました。 "We stayed at an old inn in the hills."
[landscape] Blue winter evening in a narrow mountain valley, snow falling quietly, a dark river with white caps on its stones. Above it, large, a traditional Japanese INN: three storeys of dark wood under heavy tiled roofs with snow, long galleries with railings, rows of paper windows, a red arched bridge leading to a wide entrance with a short dark-blue curtain and two stone lanterns. A couple with a suitcase (toy, winter coats) comes over the bridge, leaving prints. The entrance lights up gold; the landlady in a kimono steps out, kneels and bows with her hands on the floor; their shoes are put on a shelf, slippers stand ready. Then window after window glows, storey by storey; behind the paper one sees shadows: somebody spreads thick bedding on the floor, somebody carries in a tray, somebody pours tea. Hold: the whole inn lit in the snow above the river, landlady bowing at the entrance, the longest beat.
Focus: A TRADITIONAL INN: Japanese wooden house, paper windows, slippers, the bowing landlady in a kimono, guests with luggage.
Avoid: a modern hotel by the sea (another card), a temple, a castle, bathing people, writing.

# 乗り物 "vehicle; conveyance": q-vehicle-parade
The card's sentence, which the scene must show: 色々な乗り物が走っています。 "All sorts of vehicles are going by."
[graphic] A long gently curved bridge from left to right against one plain warm yellow sky, few flat strong colours, everything seen exactly from the side, exact rhythm like a music box. Over it passes a procession of everything one can RIDE, one after the other, each with one rider in a red scarf: a unicycle, a scooter, a tricycle, a horse cart, a round little car, a double bus, a steam roller; below on the water a rowing boat and a paddle steamer; above in the sky a hot-air balloon and a red propeller plane. The rider is the same small cat every time, always serious. All bob in the same beat, wheels turning. The unicycle falls behind, pedals like mad and overtakes the bus. At last a snail comes, with the cat on it. Hold: bridge, water and sky full, at least seven different vehicles in the picture at the same time, large, the longest beat.
Focus: VEHICLES: many different things to ride, with the same rider to tie them together. Each has a clear silhouette.
Avoid: a model town with traffic (another card), a crash, one vehicle as the hero, writing.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
