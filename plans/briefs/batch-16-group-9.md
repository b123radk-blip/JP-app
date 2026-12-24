Folder: G:/AI/JP-app/.cache/scenes/r16/q-wrong-door (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 間違える "to make a mistake (in)", card w1215330, scene q-wrong-door
- おかしい "funny; amusing", card w1190860, scene q-funny-mirror
- 変える "to change; to alter", card w1510650, scene q-paint-the-wall

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 間違える "to make a mistake (in)": q-wrong-door
The card's sentence, which the scene must show: 部屋を間違えてしまいました。 "I went into the wrong room."
[surreal] Dry humour, played straight. A hotel corridor with a dark red carpet, brass lamps, three equal green doors in a row, no numbers. A man (toy, adult, moustache, striped pyjamas, towel round his neck, toothbrush) comes from the right, a key in his hand, quite sure of himself, opens the middle door and steps in: warm light, and at a small round table sit three large brown bears with napkins, tea cups raised, a cake between them. Silence. Everybody looks at everybody. A spoon clinks. The biggest bear slowly puts down its cup and points politely with one claw-less paw to the next door on the left. The man bows, deeply, draws the door shut without a sound. He looks at the key, at the door, breathes out, opens the left one: an ordinary bed. Hold: him in the open door in pyjamas, the three bears at tea looking at him, the longest beat. As he closes his door, the bears' door opens again: one holds out the slipper he lost.
Focus: TO MAKE A MISTAKE: he picks the wrong one of several equal things, and knows it at once. All doors are the same.
Avoid: danger, open mouths with teeth, a person bathing or undressed, a red cross or buzzer, numbers.

# おかしい "funny; amusing": q-funny-mirror
The card's sentence, which the scene must show: 鏡の中の顔がおかしいです。 "My face in the mirror looks funny."
[characters] A fairground in the evening, strings of coloured lamps. A row of two big distorting mirrors in curly golden frames, one tall and wavy, one bulging. In front of them stands a very serious gentleman (toy, adult, grey suit, bowler hat, moustache, stiff umbrella) and adjusts his tie. In the first mirror his reflection has a head like a pear, a neck as long as a giraffe's and tiny legs; he tips his hat: the reflection tips a hat as wide as a wagon wheel. His moustache twitches. He takes a step to the right: now he is as broad as a barrel, with ears like sails and enormous cheeks. He bends his knees: the belly runs down into his shoes and up again. A snort escapes him; he tries to be serious; both of him shake; he laughs until he has to hold on to his umbrella. The dog next to him looks at its own sausage-shaped self and is delighted. Hold: him large in front, his absurd reflection beside him, both laughing, the longest beat.
Focus: FUNNY: the comic picture in the mirror and somebody who has to laugh at it. Reflection big and clearly his: same hat, tie, moustache.
Avoid: horror, a clown, mocking real bodies: it is the glass that bends; a plain bathroom mirror.

# 変える "to change; to alter": q-paint-the-wall
The card's sentence, which the scene must show: 壁の色を黄色に変えました。 "I changed the wall's colour to yellow."
[real object] A room corner in cold grey: grey plaster wall with fine cracks, a grey window with rain, a wooden floor covered with a sheet, a chair with a drooping plant; everything a little sad. A hand (realistic, rolled denim sleeve with paint spots) lifts a paint roller out of a tray, heavy with sun-yellow paint, and sets it to the wall: a broad glossy band, wet, with tiny dots of spray at its edge; up, down, the next band beside it. With every band the room changes: the light turns warm, behind the window the clouds open, the plant lifts its leaves, a bud opens, wood glows honey brown. Half grey, half yellow, a sharp wet edge between. The last band; the roller goes back to the tray. One forgotten grey spot: a finger dabs it. Hold: the wall exactly half and half with the roller at the edge, grey and dull on one side, yellow and alive on the other, the longest beat. At the end grey dusk softly brings the first picture back.
Focus: TO CHANGE something: a hand does it, before and after side by side on the same wall.
Avoid: a chameleon (the card for changing by itself), paint cans with writing, a rainbow of colours, spilled paint.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
