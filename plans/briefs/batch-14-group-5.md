Folder: G:/AI/JP-app/.cache/scenes/r14/q-house-fire (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 火事 "fire; conflagration", card w1193950, scene q-house-fire
- 台風 "typhoon; hurricane", card w1596780, scene q-typhoon-eye
- 安全 "safety; security", card w1153930, scene q-rope-holds

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 火事 "fire; conflagration": q-house-fire
The card's sentence, which the scene must show: 隣の家が火事です。 "The house next door is on fire."
[cinematic] Night. A two-storey wooden house stands large in the middle right; orange light flickers behind its windows, then flames lick out of the upper two, smoke rolls up lit from below, sparks climb into the dark. Its neighbour on the left is dark, only the edge of its roof glows in the reflection. In front, on the street, the family from the house stands safe, wrapped in blankets, the cat in the father's arms, all heads turned to the fire. Revolving red light sweeps over everything: a red fire engine rolls in, its ladder rises and lengthens, a fire-fighter in a silver helmet at the top, a second at the hose below; two strong white arcs of water hit the windows, steam bursts up, the flames shrink, flare up once more, and sink. Hold: the burning house with flames out of the windows, ladder and both water jets on it, the longest beat. At last only wet black window holes and white steam in the blue light.
Focus: a building ON FIRE: flames out of the windows of a real house, not a camp fire. Flames bright, layered from yellow to red, moving.
Avoid: people in danger or hurt, screaming faces, a stove or a candle, writing on the engine.

# 台風 "typhoon; hurricane": q-typhoon-eye
The card's sentence, which the scene must show: 大きな台風が来ました。 "A big typhoon came."
[landscape] A piece of a green island as a model on a dark sea: cliffs, a fishing village of eight small houses, a lighthouse with a turning beam, a row of palms, three boats in the harbour. The sea is smooth, a last ray of sun. From the upper right a gigantic white spiral of cloud wheels in, thick arms and a clear round eye in the middle, just as in satellite pictures, but here as a solid, towering thing that is larger than the island. Its shadow falls on the village, the palms begin to bend, then lie almost flat, rain drives across in slanting sheets, waves climb the harbour wall, the boats leap at their ropes, a washing line with one shirt tears off and flies round and round in the spiral, a bright flash. Then the eye passes over: suddenly stillness, a round shaft of sun on the village, everything drips; then the other wall comes. Hold: the huge turning spiral over the small island, palms flat, waves high, the longest beat.
Focus: a TYPHOON: the great turning white spiral with its eye, wind and rain beneath. It must read as a cloud spiral at once and turn anticlockwise.
Avoid: a tornado funnel, a girl in the wind or an umbrella (other cards), people in danger, destroyed houses.

# 安全 "safety; security": q-rope-holds
The card's sentence, which the scene must show: ロープがあるから安全です。 "It's safe because there is a rope."
[cinematic] Dry humour. A high red rock face in low evening sun, far below a hazy valley with a silver river. A climber (toy, woman, white helmet, orange harness, chalk bag) climbs up from hold to hold; from her harness a thick bright yellow rope runs up through three shining karabiners to an anchor at the top and down out of the picture. She reaches for a small ledge, it crumbles, pebbles fall for a long, long time; both feet slip, she drops, a short way: the rope snaps tight, the karabiners flash one after another, and she swings gently to and fro over the abyss. She looks down. She looks at the rope, tugs it: it holds. Then she leans back comfortably in her harness as in an armchair, takes a small flask from her belt, pours a cup of tea and drinks, legs crossed, while a bird sits down on the rope. Hold: she hangs relaxed on the tight yellow rope over the deep valley with her tea, the longest beat.
Focus: SAFETY: helmet, harness and the strong yellow rope that holds. The rope is thick and bright and can be followed from her to the anchor.
Avoid: a long fall, fear, injury, a frayed rope, a climb as such (another card says to climb), signs.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
