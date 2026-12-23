Folder: /home/claude/work/c10/q-long-skirt (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- スカート "skirt", noun, card w1067470, scene q-long-skirt
- 易しい "easy; simple", adjective, card w1157000, scene q-two-puzzles
- ストーブ "(room) heater; stove", noun, card w1070790, scene q-wood-stove

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# スカート "skirt", noun: q-long-skirt
The card's sentence, which the scene must show: 彼女は長いスカートをはいています。 "She is wearing a long skirt."
[characters] A grassy hilltop in golden evening light, wind in the grass. A woman (toy, adult, ponytail, cream blouse, flat shoes) wears a wonderful long, pleated SKIRT in deep coral red that reaches to her ankles. She stands with her back half to us, looks out over the land; the wind takes the skirt, it billows to one side like a flag, pleats opening and closing. She smooths it with her hand, starts to turn, slowly, then faster, arms out: the skirt opens into a wide, swinging bell, a great round fan of pleats, light running round it; it swings on when she stops, wraps round her legs, swings back, comes to rest. Hold the skirt spread wide in the turn as long as it lasts, then resting in the wind, the longest beat.
Focus: the SKIRT: your own cloth mesh over the toy's body (at least 40 pleats, vertex shader), by far the biggest and brightest thing. It always covers the legs to below the knee.
Avoid: showing legs above the knee or underwear, a wedding dress, a dancer's stage, a curtain look.

# 易しい "easy; simple", adjective: q-two-puzzles
The card's sentence, which the scene must show: この問題はとても易しいです。 "This problem is very easy."
[hands] A table seen from above and leaning to us, warm light, two puzzles side by side. LEFT: a man's left hand (brown sleeve) over a chaos of hundreds of tiny grey pieces, all alike, a big grey frame almost empty: it picks up one piece, tries it, turns it, it does not fit, puts it back, taps the table, tries another. RIGHT: a picture of a sunny face-free landscape (a big sun over a green hill) made of only FOUR large, thick, coloured wooden pieces: a right hand (yellow sleeve) takes the last piece, drops it into its gap with a satisfying click, the picture lights up, the hand gives a thumb up; and takes it out and does it again, effortless. The left hand stops, one tiny piece between its fingers, still searching. Hold: finished bright four-piece picture with the thumb up beside the endless grey, the longest beat.
Focus: EASY: the right side: big, bright, finished in one move, against the hard one.
Avoid: a children's toy look (fine wood, good colours), writing, faces, ticks and crosses.

# ストーブ "(room) heater; stove", noun: q-wood-stove
The card's sentence, which the scene must show: ストーブの前で手を温めます。 "I warm my hands in front of the stove."
[cinematic] A dark mountain cabin in a snowstorm: outside the small window snow drives past, frost covers its panes, the wood walls are blue with cold. In the middle a squat, black cast-iron STOVE on curved legs, with a glass door, a round top, a long black pipe going up, a stack of split logs beside it, a kettle on top. A log flies in, the door shuts, and behind its glass the fire comes up: a glow, then real orange flames (shader); warm light spreads over floor and walls, the iron ticks and shines, the kettle begins to steam and its lid to dance; the frost on the window melts from the middle outward, drops run. From the lower right two cold hands (realistic, thick knitted grey sleeves) come up before the stove, palms to the fire, rub each other, open again. Hold: glowing stove, warming hands, storm outside, the longest beat. Then the fire sinks.
Focus: the STOVE: about 0.75 u high, clearly a heater standing in a room.
Avoid: a kitchen cooker, an open fireplace, a fire that gets out, writing, burning fingers (keep them well away).

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
