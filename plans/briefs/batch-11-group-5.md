Folder: /home/claude/work/c11/q-little-sister (work only there). THREE cards by one builder, in this order; they are a family:
- 妹 "younger sister", card w1524590, scene q-little-sister
- 奥さん "(someone's) wife", card w1179330, scene q-his-wife
- あなた "you", card w1223615, scene q-is-it-yours

Three words for people near to us; three different places. Toy people as actors.

What they share (place, people, props) goes into ONE parts file, q-little-sister-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# 妹 "younger sister": q-little-sister
The card's sentence, which the scene must show: 妹は私より小さいです。 "My little sister is smaller than me."
[characters] A wooden door frame in a sunny hallway with a row of small pencil notches on it. A big brother (toy, a schoolboy) stands straight with his back to the frame; beside him his LITTLE SISTER (toy, small child, two buns, yellow dress), a good head shorter. She looks up at his height, stretches, goes on tiptoe, puts a thick book under her feet, then a second one, wobbles: still shorter. He lays his flat hand on her head, moves it over level to himself: it meets his chest. She puffs up her cheeks a little; then he lifts her up onto his shoulders: now she is the tallest, throws up her arms. Hold: side by side, her on tiptoe on the books and still smaller, light on her, the longest beat.

# 奥さん "(someone's) wife": q-his-wife
The card's sentence, which the scene must show: 彼の奥さんは医者です。 "His wife is a doctor."
[characters] Morning at the front door of a small house, garden gate, two bicycles. On the wall by the door hangs a framed wedding picture of the same couple (him in a dark suit, her in white with a veil). The husband (toy, glasses, apron, a wooden spoon in his hand) stands on the step; his WIFE (toy, sidepart or bun, white doctor's coat, stethoscope, bag) comes out past him, stops, he straightens her collar, hands her a lunch box; he turns to us, lays a hand on his chest and with the other presents her with an open palm, proud: my wife; she smiles, shows her ring hand on his arm, gets on her bicycle and rides out, he waves with the spoon. Hold: the two on the step, his presenting hand, light on her, wedding picture between them, the longest beat.

# あなた "you": q-is-it-yours
The card's sentence, which the scene must show: これはあなたの傘ですか。 "Is this your umbrella?"
[cinematic] A rainy evening street, wet reflections, blurred lights. A friendly man (toy, adult, hat, raincoat) picks up a fine red umbrella that lies on the pavement, shakes off the drops, looks left, looks right: nobody. Then he looks straight at US, his eyes light up; he comes forward two steps until he is big and near, bows a little and holds the umbrella out toward us, handle first, and with the other hand, open and palm up, points directly at us: you? A soft light falls from him onto the empty place in front of the picture. He tilts his head, waits, holds it out a bit further. Hold: him near and large, looking at us, open hand toward us, the longest beat. The hand must really point to the viewer.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
