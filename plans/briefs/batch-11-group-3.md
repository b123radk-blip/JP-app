Folder: /home/claude/work/c11/q-way-here (work only there). FOUR cards by one builder, in this order; they are a family:
- こちら "this way (by me; polite)", card w1004500, scene q-way-here
- そちら "that way; where you are (polite)", card w1006780, scene q-way-to-you
- あちら "that way over there (polite)", card w1483185, scene q-way-over-there
- どちら "which way (of two)", card w1189360, scene q-way-which

Four polite direction words, four different places, one idea: an open hand, palm up, that shows a direction, and a soft path of light on the floor in that direction. Adults only (toy people), elegant and calm.

What they share (place, people, props) goes into ONE parts file, q-way-here-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# こちら "this way (by me; polite)": q-way-here
The card's sentence, which the scene must show: こちらへどうぞ。 "This way, please."
[cinematic] The entrance hall of a fine old restaurant or theatre: dark wood, a red curtain. An usher (dark tailcoat, white gloves) stands beside a tall double door in the middle. He bows to US, opens the door right beside himself: warm golden light and a glimpse of a set table or a stage; he steps aside, stays close to it, and shows with his open palm into it, across his own body, bowing again; a path of light runs from our feet to HIM. Hold: usher by his open door, hand inviting, light path toward him, the longest beat.

# そちら "that way; where you are (polite)": q-way-to-you
The card's sentence, which the scene must show: 今からそちらへ行きます。 "I'm coming over to you now."
[landscape] Two houses on two small hills in the blue evening, a road over a little bridge between them. LEFT, near and large, the speaker, a man on the telephone in his lit doorway; RIGHT, a woman on the telephone at her lit window, her house the one that shines most. He nods, looks across to HER side, holds out his open palm toward her house, hangs up, puts on his hat, takes a pie, and sets off: his small figure with a lantern walks along the road, over the bridge, up to her; the road lights up before him in her direction. She waves from the window. Hold: him on the bridge on his way, her house bright, the longest beat.

# あちら "that way over there (polite)": q-way-over-there
The card's sentence, which the scene must show: 出口はあちらです。 "The exit is over that way."
[cinematic] A huge, quiet museum hall seen from the front: two rows of columns, a dinosaur skeleton or a tall statue in half-dark, polished floor. In front, near us, a visitor with a rucksack and folded plan asks a guard (dark uniform, cap); the guard turns, points with a long, open, flat hand far into the depth of the hall: there, very far off and small, stands a bright doorway with daylight and trees behind it. A thin path of light on the floor runs from their feet all the way to it. The visitor bows and walks off, smaller and smaller. Hold: guard with stretched hand, far bright door, the longest beat.

# どちら "which way (of two)": q-way-which
The card's sentence, which the scene must show: 海はどちらですか。 "Which way is the sea?"
[landscape] Open heathland in low sun, a fork: two equal white paths, one left behind a dune, one right behind a dune, exactly alike, a post with two blank wooden arms. A traveller with a straw hat, a swimming ring over the shoulder and a picnic basket stands at the fork, back half to us; looks left, takes a step, stops; looks right, takes a step, stops; puts a hand behind the ear and listens: from both sides a seagull flies up; he turns to us with both palms up, one toward each path. Hold: him in the middle with both hands out, two equal paths, the longest beat. No sea is seen.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
