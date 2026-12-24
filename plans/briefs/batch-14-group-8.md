Folder: G:/AI/JP-app/.cache/scenes/r14/q-park-exercise (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 運動 "exercise; physical training", card w1172910, scene q-park-exercise
- 水泳 "swimming", card w1371320, scene q-swim-race
- 楽しむ "to enjoy; to take pleasure in", card w1207270, scene q-coaster-grandpa

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 運動 "exercise; physical training": q-park-exercise
The card's sentence, which the scene must show: 毎朝みんなで運動します。 "Everyone exercises together each morning."
[characters] Dry humour. Early morning in a small Japanese park: long shadows, a big ginkgo, dewy grass, an old portable radio on a tree stump sending out little rings of sound. Six people in two rows do gymnastics to it in perfect time, as neighbours do on summer mornings: an old man in a white vest, two old ladies with sun hats, a businessman in shirt and tie with his briefcase beside him, a schoolboy half asleep, and at the front a tiny, very old lady in a red tracksuit who leads. Arms up and out, bend to the left, bend to the right, swing the arms round, knees, jump, always together. Only the businessman is always one beat late and bends the wrong way; he notices, corrects himself, and is late again. A pigeon on the stump stretches one wing, then the other. Hold: all with arms stretched high and out in the morning sun, the leader in front, the longest beat.
Focus: EXERCISE: healthy movement of the body, all in the same rhythm. Clear big positions: arms high, side bend, jump with landing on the ground.
Avoid: ball games or sport equipment (another card), weights, competition, dancing with music notes.

# 水泳 "swimming": q-swim-race
The card's sentence, which the scene must show: 水泳の選手が飛び込みました。 "The swimmers dived in."
[cinematic] An indoor competition pool, seen from the side and cut open like an aquarium, so that we look at the surface and under it: bright turquoise water, light patterns wandering on the tiled floor, three lanes with red and white floating ropes. On three starting blocks stand swimmers in full-length dark racing suits, caps in red, yellow and white, goggles, bent forward, fingers at the edge, quite still. A lamp flashes: all three shoot off, stretched like arrows, cut into the water with three neat splashes, glide under water in a veil of silver bubbles, kick, come up and swim crawl: arms swing over, legs drum, foam flies. The yellow cap wins ground, the red one draws level; they stretch out, hands hit the wall together. Hold: the three swimming at full speed side by side in their lanes, half above and half under water, the longest beat. Then the water calms down and they stand on their blocks again.
Focus: SWIMMING as a sport: lanes, caps, goggles, starting dive, crawl. Water clear, bright and alive.
Avoid: a night pool or a fish (other cards), a beach, drowning, bare bodies: suits cover from shoulder to knee; no digits.

# 楽しむ "to enjoy; to take pleasure in": q-coaster-grandpa
The card's sentence, which the scene must show: 祖父だけが楽しんでいます。 "Only my grandfather is enjoying it."
[characters] Dry humour. A roller-coaster car, red with brass trim, seen from in front and slightly from the side, large; behind it the white wooden track, a blue sky, clouds, a fair far below. In the front row sit a grandfather of over eighty (toy, white moustache, flat cap turned backwards, bow tie) and beside him his big strong grandson of twenty; behind them two young women. The safety bars are down. The car creeps up: the young ones cling to the bar, faces pale; grandfather looks round and points out the view. At the top it stops for a moment. Then down: wind, the track rushes, hair stands up straight; the three young ones scream with eyes shut and mouths wide open; grandfather throws both arms up and laughs with his whole face. A curve: all tip to one side, he waves at us. Hold: steep descent, his arms high and radiant face, the three others in terror beside and behind him, the longest beat.
Focus: TO ENJOY: his pleasure, made twice as large by the terror of the others. His face and raised arms are the biggest and brightest.
Avoid: a merry-go-round and drums (the kanji's cards), anyone standing up or falling, sickness, writing.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
