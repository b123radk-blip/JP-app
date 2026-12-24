Folder: G:/AI/JP-app/.cache/scenes/r15/q-crane-kimono (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 着物 "kimono", card w1423240, scene q-crane-kimono
- 見物 "sightseeing; watching", card w1260000, scene q-open-top-bus
- 帰り "return; coming back", card w1221250, scene q-sled-way-back

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 着物 "kimono": q-crane-kimono
The card's sentence, which the scene must show: この着物には鶴が飛んでいます。 "Cranes are flying across this kimono."
[real object] A quiet dark tatami room, one soft light from the side as in a museum. In the middle on a black lacquer stand, sleeves spread to their full width, hangs a splendid silk KIMONO seen from the back: deep indigo above, melting into mist white and then sea green at the hem, a gold-brocade collar edge, heavy long sleeves, fine folds. On it, in white, gold and red, fly five cranes over stylised waves. The light passes over the silk, and the picture wakes: the waves at the hem begin to roll, the cranes beat their wings, glide from the left sleeve over the back to the right sleeve, one stretches its neck out over the edge of the cloth and leaves a single white feather, which sinks to the mat. Then each finds its place again. Hold: the whole kimono spread out, large, the cranes in the middle of their flight, the longest beat.
Focus: A KIMONO, the garment itself in its T shape with long wide sleeves: the biggest thing, filling the scene.
Avoid: a person wearing it (the card for twenty years old has that), a hanger with modern clothes, a flat poster: it is cloth with thickness and folds.

# 見物 "sightseeing; watching": q-open-top-bus
The card's sentence, which the scene must show: バスで町を見物しました。 "We went sightseeing in town by bus."
[characters] Dry humour. A bright day. A red open-top sightseeing bus, large, seen from the side, drives slowly from right to left in place while the sights glide past behind it: a pagoda with five roofs, an enormous bronze lion, a glass tower, a fountain, a tiny crooked old house squeezed in between. On the upper deck four tourists (toy: a couple with sun hats, a grandfather with a big camera, a woman with a straw hat and a folding map) all turn their heads at once to each sight, lift their arms and point, ah; the grandfather photographs every time a second too late. At the crooked little house a man in the window is drinking his tea; they look at him, he looks at them; he waves; the camera flashes softly. Hold: all of them on the open deck, heads turned and arms pointing at the pagoda, camera raised, the longest beat.
Focus: SIGHTSEEING: people who look at things for pleasure: hats, camera, map, pointing arms, all eyes on the sight.
Avoid: writing on the bus, real famous buildings, a bus driver as the hero, bright flashes.

# 帰り "return; coming back": q-sled-way-back
The card's sentence, which the scene must show: 行きは楽ですが、帰りは大変です。 "Going is easy; the way back is hard."
[landscape] Dry humour. A steep white hill in winter dusk, seen from the side as one long slope: at the top on the right a small wooden house with yellow windows and smoke, at the bottom on the left a bakery stall with a lantern. A father and his little daughter (toy, wool hats, scarves) sit on a wooden sledge before their house: off they go, whoosh, a spray of snow, scarves flying, in one second and a half they are at the bottom. They buy a big round loaf. They turn round. The hill has never been so high. The way BACK: he pulls the rope step by step, bent forward, she sits on the sledge with the loaf in her arms and points upward encouragingly; their long zigzag track grows behind them; the stars come out; the windows of home come nearer and glow. Hold: them small but clear half way up, all footprints behind, the lit house above, the longest beat. The door opens, warm light.
Focus: THE WAY BACK: there and BACK along the same hill, and the back is towards home: the lit house is the goal.
Avoid: an accident, a home-coming greeted at the door as the main thing (the kanji's card), a ski lift.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
