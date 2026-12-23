Folder: /home/claude/work/c11/q-yes-roll-call (work only there). FOUR cards by one builder, in this order; they are a family:
- はい "yes", card w1010080, scene q-yes-roll-call
- ええ "yes (soft, friendly)", card w1001140, scene q-yes-of-course
- そう "so; in that way", card w2137720, scene q-do-it-so
- ああ "ah!; oh!", card w1565440, scene q-ah-i-see

Four small answers; four different places and lights. Toy people as actors, adults.

What they share (place, people, props) goes into ONE parts file, q-yes-roll-call-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# はい "yes": q-yes-roll-call
The card's sentence, which the scene must show: はい、ここにいます。 "Yes, I'm here."
[characters] The deck of a small sailing ship in bright sea wind. A captain (peaked cap, beard, list on a board) walks along a row of three sailors in striped shirts, taps the list, looks at the first: his arm shoots straight up, he nods hard, stands to attention: YES. The second the same, faster. The third, small, stands behind a barrel, nobody sees him; the captain looks round, lifts his shoulders; then an arm shoots up from behind the barrel, up on tiptoe, waving, and he jumps out nodding with his whole body. Captain nods, ticks. Hold: all three with straight raised arms, the last one lit, nodding, the longest beat.

# ええ "yes (soft, friendly)": q-yes-of-course
The card's sentence, which the scene must show: ええ、いいですよ。 "Yes, that's fine."
[characters] A park bench in late golden light, falling leaves. A lady (scarf, hat) sits alone in the middle with her handbag and shopping on both sides, reading. An elderly gentleman with a stick comes, lifts his hat, shows with a small, modest gesture on the bench: may I? She looks up, smiles, and nods, slowly and softly, twice, eyes closing: yes, of course; she gathers bag and shopping onto her knees and moves over; the free place glows warm; he sits down, bows, both look into the leaves. Hold: her soft nod with a hand inviting to the free place, the longest beat. The nod is large and slow enough to be read.

# そう "so; in that way": q-do-it-so
The card's sentence, which the scene must show: 私もそうします。 "I'll do it that way, too."
[characters] A light wooden dance or tai-chi hall in the morning, paper screens. The teacher (grey hair, dark loose clothes) stands on the left and shows a pose, slowly: one arm forward, one up in a curve, one knee raised. On the right the pupil (orange shirt) looks closely, tries: wrong arm; looks again at the teacher, points at her arm, at his own: like that? and now does it exactly SO: the same line of arms, knee and head, at the same angle; a fine line of light runs along the teacher's arms and then along his in the same curve. Then a second pose: he follows at once, exactly the same. Hold: both in the very same pose side by side, the same light line on both, the longest beat.

# ああ "ah!; oh!": q-ah-i-see
The card's sentence, which the scene must show: ああ、わかりました。 "Ah, now I see!"
[characters] Dry humour. A man (vest, rolled sleeves) sits on the floor of a new, empty room before a strange thing of wooden boards with many screws lying about; he turns it, looks through it, sits on it: it tips and he slides off; he puts it on his head; sits down, chin in hand, brows drawn. The lamp above him swings. He turns his head slowly upside down to look at the thing between his own knees: stops: his eyes go wide, mouth opens round, head comes up, forefinger up, and his fist drops into his palm: AH! He turns the thing over in one move: it is a perfect chair. He sits down on it, the light goes warm. Hold the moment of the open mouth, raised finger, lit face with the thing behind him the right way up, the longest beat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
