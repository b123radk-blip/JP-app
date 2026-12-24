Folder: G:/AI/JP-app/.cache/scenes/r16/q-first-school-photo (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 入学 "admission; entrance", card w1465850, scene q-first-school-photo
- 医学 "medicine; medical science", card w1159810, scene q-skeleton-study
- 文学 "literature", card w1505190, scene q-book-world

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 入学 "admission; entrance": q-first-school-photo
The card's sentence, which the scene must show: 入学の日に写真を撮りました。 "We took a photo on her first school day."
[characters] A spring morning before a school gate with two stone pillars, garlands of paper flowers, a big cherry tree in full bloom, petals drifting. In the middle stands a very small girl (toy, child, bob, navy blazer dress, white collar, yellow hat) with a brand-new shining red school satchel that is almost as big as she is: from behind she is only satchel and legs. Left and right her parents in their best clothes, he in a dark suit, she in a pale dress suit with a corsage. A camera on a tripod stands before them, its little lamp blinks; the father ran from it to his place, tie flying. They stand straight. A petal lands on her nose; she squints at it, the satchel pulls her backward, over she tips on to it like a beetle, legs in the air, just as the lens clicks; all three laugh; again: now perfect. Then she lets go of the hand and walks through the gate alone. Hold: the three before the gate with cherry blossom, she with the giant satchel, the longest beat.
Focus: ENTERING SCHOOL for the first time: tiny pupil, brand-new huge satchel, festive gate, spring blossom.
Avoid: writing on gate or banner, a crowd of pupils (another card), a bright camera flash, tears.

# 医学 "medicine; medical science": q-skeleton-study
The card's sentence, which the scene must show: 姉は医学を勉強しています。 "My big sister is studying medicine."
[cinematic] Dry humour. A student's room late at night, one green desk lamp, rain on the window. At a desk with towers of thick books sits a young woman (toy, adult, dark ponytail, glasses, white coat over a sweater); before her a brass microscope, a stethoscope, and a model of the human HEART, dark red and blue vessels on a stand, that beats softly. Beside the desk hangs a full teaching skeleton on its stand, ivory, friendly rather than frightening. She compares a bone in her hand with the picture in the book, writes, yawns. When she looks away the skeleton leans over and looks into the book too. She turns: it hangs still. She counts her own ribs with one finger; behind her it counts its own. Her head sinks on to the page; the skeleton takes the blanket from the chair and lays it round her shoulders. Hold: she at work between heart model, microscope and the skeleton reading over her shoulder, the longest beat.
Focus: MEDICINE as a science one studies: skeleton, heart model, microscope and white coat together in one picture.
Avoid: horror, blood, a patient or examination (the kanji's card), pills, a red cross, letters in the books.

# 文学 "literature": q-book-world
The card's sentence, which the scene must show: 彼女は文学が好きです。 "She loves literature."
[surreal] A quiet old library corner, brown and gold, tall shelves going up into the dark. In the middle on a reading desk lies one enormous old book, open, thick cream pages, leather, a red ribbon; on a stool before it a woman (toy, adult, long hair, dark green dress) turns a page. Out of the paper, cut from the page itself like fine white paper sculpture and lit warm from within, a world rises: first a sailing ship on folding paper waves with a whale beneath it. She turns the page: it folds flat, and a knight on a horse with a windmill unfolds. She turns: a snowy town with a bridge, two lovers with an umbrella beneath a lantern. Her face is lit by each of them. At last the white ship sails up out of the book, round her head and in among the shelves, where many books begin to glow. Hold: she before the giant book, the paper sculptures standing in the light above its pages, the longest beat.
Focus: LITERATURE: books as art that open worlds: the great book is the source of everything. Three clearly different stories.
Avoid: letters or signs on the pages, a school desk with homework, a scroll and brush (the kanji's card), a magazine.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
