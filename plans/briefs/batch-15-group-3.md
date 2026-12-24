Folder: G:/AI/JP-app/.cache/scenes/r15/q-cat-meeting (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 集まる "to gather; to collect", card w1333550, scene q-cat-meeting
- 交通 "traffic; transportation", card w1272280, scene q-town-transport
- 人口 "population", card w1367300, scene q-village-plus-one

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 集まる "to gather; to collect": q-cat-meeting
The card's sentence, which the scene must show: 夜、公園に猫が集まります。 "Cats gather in the park at night."
[cinematic] Dry humour. A small town park at night, deep blue, one street lamp with a round pool of warm light on the sand, a bench, a dark bush, a wall behind. Empty. A black cat walks into the light and sits down. From the left a ginger one along the top of the wall, jumps down, sits. From under the bench a grey one. From behind the lamp post a fat white one, very slowly. Two striped ones side by side. All come from different directions and each takes its place, until eight cats sit in a neat circle in the light, facing the middle, tails round their paws, in complete silence, with shining eyes. A long, dignified pause. The fat one nods once. All nod. Hold: the circle of sitting cats in the lamp light, the longest beat. Then a window lights up somewhere, and they stroll off in all directions as if nothing had been.
Focus: TO GATHER: from many sides, one after another, to one place. The movement inward and the closed circle.
Avoid: fighting, food, chicks (the kanji's card), hands collecting things; cats drawn as identical copies: vary colour and size.

# 交通 "traffic; transportation": q-town-transport
The card's sentence, which the scene must show: この町は交通が便利です。 "This town has good transport."
[landscape] A town as a beautiful round model on a dark base, cut open at the front so that one sees into the ground, clear morning light. Everything runs on its own track and all of it at the same time, like clockwork: a yellow tram round the square, a red double bus over a stone bridge, a white train on a viaduct behind, a small ferry on the river, cars and bicycles waiting politely at a crossing while others cross, and below, in the cut earth, a lit underground train gliding into a tiled station. In the middle a plaza where all lines meet; tiny people change from one to the next. The lines light up one after the other as thin bright paths, each in its colour, and cross in the middle. Hold: everything moving, all five coloured paths glowing at once through the town, the longest beat.
Focus: TRAFFIC, TRANSPORT: many kinds of vehicles moving in one connected net. Vehicles large for the houses, in clear strong colours.
Avoid: a traffic jam, an accident, one single vehicle being the hero, writing on signs, more than 150k triangles.

# 人口 "population": q-village-plus-one
The card's sentence, which the scene must show: 村の人口が一人増えました。 "The village's population grew by one."
[characters] Dry humour. A tiny mountain village in summer light: four wooden houses, a well, a goat. In the middle stands a big wooden notice board with a little roof; on it hang, in a row on hooks, four simple flat wooden figures of people, painted, and the four inhabitants themselves stand before it: an old man with a moustache, his wife, a young farmer and his wife. The four figures on the board match them in colour. From the door of one house comes a thin small cry: all heads turn. The young father walks in and comes out with a wrapped baby in his arms. The old man, very officially, buttons his jacket, puts on a hat, takes a very small fifth figure from his pocket and hangs it on the fifth hook. All step back and look. The goat looks too: there is no hook for it. Hold: five figures on the board, large, and the five people beneath, the longest beat.
Focus: POPULATION: the board counts all who live here, one figure for each person. Board big and in the middle, the fifth figure clearly added.
Avoid: figures or writing on the board, a crowd, a stork, gravestones.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
