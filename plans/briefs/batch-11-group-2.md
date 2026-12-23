Folder: /home/claude/work/c11/q-cat-there (work only there). FOUR cards by one builder, in this order; they are a family:
- そこ "there (where you are)", card w1006670, scene q-cat-there
- あそこ "over there (far from us both)", card w1000320, scene q-cat-far
- どこ "where", card w1577140, scene q-cat-where
- そば "close by; beside", card w1403830, scene q-cat-close

One place for all four: a cosy old living room at evening that opens at the back with a wide window onto roofs under a big moon. The same two grown-ups: the SPEAKER, a woman (toy, ponytail, green cardigan) on the left near us, and the LISTENER, a man (toy, glasses, grey sweater) in an armchair on the right; and one fine, slender black-and-white CAT (your own smooth model, about 0.3 u, tail that moves; clearly a cat). The words differ only in WHERE the cat is. A soft warm light marks its place.

What they share (place, people, props) goes into ONE parts file, q-cat-there-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# そこ "there (where you are)": q-cat-there
The card's sentence, which the scene must show: そこに猫がいます。 "There's a cat there, next to you."
The man looks for the cat in the wrong direction, bends over his left armrest; the cat sits right beside HIM, on the floor at his right side, washing its paw. She stands on her side of the room and points at that spot by his chair, with a calm stretched finger, twice. He turns round: the cat looks up at him. Hold: pointing woman here, lit spot with the cat at his side there, the longest beat.

# あそこ "over there (far from us both)": q-cat-far
The card's sentence, which the scene must show: あそこに猫がいます。 "There's a cat over there."
Both stand together at the left front, small of back to us, before the wide open window; far away on the ridge of the highest roof, tiny but clear, the cat walks and sits down before the big full moon as a dark shape with a bright rim, its tail curling. She points out and up to it with a long arm, he leans over her shoulder and follows with his eyes. Hold: two people near and dark, the cat far off in the moon, the longest beat.

# どこ "where": q-cat-where
The card's sentence, which the scene must show: 猫はどこにいますか。 "Where is the cat?"
No cat to be seen by them: the man lifts the sofa cushion, looks under the armchair, into a vase; the woman opens a cupboard door and closes it, looks behind the curtain; both stop in the middle, back to back, turn up their palms and look round: where? Only we can see it: the cat lies quite relaxed on top of the tall bookcase above their heads, tail hanging down and swinging like a pendulum between the two of them. Hold: both with raised palms, searching, tail above them, the longest beat.

# そば "close by; beside": q-cat-close
The card's sentence, which the scene must show: 猫は私のそばにいます。 "The cat is close by me."
The woman walks slowly through the room; the cat stays pressed to her leg the whole way, step for step, so close that its flank touches her; she stops, it stops; she sits down on a low stool, it sits down leaning against her side; its tail lies round her ankle. The man in his far armchair pats his knee, calls: it looks over once and leans closer to her. Hold: woman with the cat close at her side, a wide empty carpet between them and the man, the longest beat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
