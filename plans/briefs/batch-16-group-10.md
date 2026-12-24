Folder: G:/AI/JP-app/.cache/scenes/r16/q-grass-airfield (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 飛行場 "airfield; airport", card w1485520, scene q-grass-airfield
- 屋上 "rooftop", card w1182710, scene q-rooftop-garden
- 立てる "to stand (something) up", card w1551530, scene q-egg-on-end

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 飛行場 "airfield; airport": q-grass-airfield
The card's sentence, which the scene must show: 飛行場に小さい飛行機が来ました。 "A small plane came to the airfield."
[landscape] Dry humour. A small country AIRFIELD on a green plateau in clear morning light, laid out like a model: one long mown grass runway with white boards along its edges and landing lamps, a red and white windsock on a mast, a round-roofed hangar with open doors and a yellow plane inside, a little control tower with glass all round. On the runway eight sheep are grazing. In the tower a lamp blinks; a shepherd dog trots out, sheep off in a line to the left, as they do every day. Over the hills comes a small red biplane, wobbles its wings, turns, sinks lower, its shadow runs to meet it, the wheels touch, a hop, grass flies, it rolls along the lamps and turns in before the hangar; the propeller stops. The sheep walk back on to the runway. Hold: the red plane just touching down between the lamps, windsock, tower and hangar in view, the longest beat.
Focus: AN AIRFIELD, the place: runway, windsock, hangar and tower all visible at once; the plane shows what it is for.
Avoid: a big airport hall (another card), a crash, writing or figures on the runway, military planes.

# 屋上 "rooftop": q-rooftop-garden
The card's sentence, which the scene must show: ビルの屋上で野菜を作っています。 "We grow vegetables on the roof."
[landscape] A city of tall grey and blue glass towers in morning haze, seen from high up; in the middle, large and close, the flat top of an old brick building: its ROOF, with a low wall round it, a wooden water tank on legs, a small stair hut with an open door, air vents, a railing. And on this roof a garden: raised wooden beds with red tomatoes on poles, cabbages, sunflowers, a bean arch, two white beehives, a deck chair, a line with a tea towel. A woman in rubber boots (toy, adult, straw hat, dungaree colours) comes up out of the stair door with a watering can, waters, picks a tomato, bites into it and leans on the low wall: deep below in the street canyon tiny cars crawl. A pigeon walks past the cabbages like an inspector. On a neighbouring roof somebody waves back. Hold: green garden on top of the building, the drop to the street and the towers all around, the longest beat.
Focus: THE ROOFTOP: clearly the top of a high building: its brick front falls away below, low wall and stair hut, other roofs around.
Avoid: danger at the edge, a garden on the ground, a crate of vegetables as hero (another card), writing on towers.

# 立てる "to stand (something) up": q-egg-on-end
The card's sentence, which the scene must show: 卵をテーブルに立てました。 "I stood an egg up on the table."
[hands] Dry humour, as still as a duel. A bare dark wooden table, black background, one light from above. On it lies a white egg on its side. Two hands (realistic, rolled white sleeves) come in left and right, slowly, take it between the finger tips, raise it on its blunt end, hold; the fingers open by a hair: it wobbles, tips, rolls in a curve; one finger stops it at the table's edge. Again: up, finer now, a slight turn to the left, half a hair to the right; dust falls in the light; the fingers open, one after the other, five, four, three, two; the last finger tip leaves: it STANDS. Alone, upright, with a small sharp shadow. The hands stay open on either side and do not dare to move. A fly comes, circles, and settles on the very top. It stands. Hold: the egg upright on the empty table between the two open hands, the longest beat. The fly takes off: tock, it lies again.
Focus: TO STAND something up: lying before, upright after, and it is the hands that do it.
Avoid: breaking the egg, an egg cup, a person getting up (the kanji's card), a chick.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
