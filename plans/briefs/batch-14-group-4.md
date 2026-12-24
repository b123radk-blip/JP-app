Folder: G:/AI/JP-app/.cache/scenes/r14/q-baby-laughs (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 赤ちゃん "baby; infant", card w1383260, scene q-baby-laughs
- 起こす "to wake; to wake up", card w1223660, scene q-cat-wakes-dad
- 入院 "hospitalization; hospitalisation", card w1465720, scene q-grandpa-ward

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 赤ちゃん "baby; infant": q-baby-laughs
The card's sentence, which the scene must show: 赤ちゃんが笑いました。 "The baby laughed."
[characters] Dry humour. A bright living room with a wooden floor and a rug. In the middle, large, a baby (toy, about nine months, one curl, round cheeks, a yellow bib, dungarees) sits in a wooden high chair with a spoon in its fist and looks out sternly. Three adults try to make it laugh: the father pops out from behind his hands; the baby does not move. The grandmother shakes a rattle and puffs up her cheeks; nothing: one slow blink. An uncle in a suit has put a colander on his head and dances with stiff arms; the baby turns its head away. They give up, exhausted, arms hanging. Then the old basset hound in front of the chair sneezes, so that its ears fly up. The baby stares, its mouth twitches, and it laughs with its whole body, drums with the spoon, legs kicking; the adults look at each other, then at the dog. Hold: the laughing baby in the high chair, dog below, adults around, the longest beat.
Focus: a BABY: big head, one curl, bib, high chair, chubby hands. It is the biggest figure and always in the middle.
Avoid: crying, feeding or nappies, a stork, danger; the baby is safely strapped in and dressed.

# 起こす "to wake; to wake up": q-cat-wakes-dad
The card's sentence, which the scene must show: 毎朝猫が父を起こします。 "The cat wakes my father every morning."
[cinematic] Dry humour. A bedroom at dawn, blue light, a first orange stripe through the curtains. In a big wooden bed, seen from the side and a little from above, a father sleeps on his back, only his head with ruffled hair and moustache on the pillow, the quilt with its large checks up to his chin, rising and falling. A fat white cat jumps up on the foot end; the quilt gives under each paw as it walks up along him and sits down on his chest. It looks at him for a long time. It lays one paw on his nose. He wrinkles it, sleeps on. It lifts his eyelid with the paw: the eye looks, closes again. It pushes, very slowly, looking elsewhere, a small empty tin bowl from the bedside table: it falls. His eyes fly open. The cat purrs and points with its head at the bowl. Hold: cat on his chest, paw on his nose, his eyes just opening, the longest beat.
Focus: TO WAKE SOMEBODY: the one who is awake does it to the one who sleeps. Two states of his face: deeply asleep, then wide awake. Cat and face large and close together.
Avoid: an alarm clock, a cock, somebody waking by themself (the kanji's card), claws, a cat sitting on a head.

# 入院 "hospitalization; hospitalisation": q-grandpa-ward
The card's sentence, which the scene must show: 祖父は入院しています。 "My grandfather is in hospital."
[characters] A light hospital room, pale green wall, window with a tree, shining floor. In a white hospital bed with rails and raised back lies a grandfather (toy, white eyebrows, light-blue striped pyjamas), one leg in a thick white plaster hung up on a sling, a drip stand with a clear bag beside him, a small monitor with a calm green wave. A nurse in a pale uniform comes with a tray, shakes up his pillow, checks the drip, nods. The granddaughter comes in from the right with a basket of fruit and sits down on the chair; she takes out a thick pen and draws a small cat on his plaster; he bends over to see it, laughs, and his hanging leg swings; the nurse holds it still with one finger and raises an eyebrow. He takes an apple as if nothing had been. Hold: him in the hospital bed with plaster leg up, drip and monitor beside him, granddaughter at the bedside, the longest beat.
Focus: being IN HOSPITAL as a patient: bed with rails, drip, leg in plaster, nurse. He is cheerful and clearly staying there.
Avoid: blood, needles, an ambulance (the kanji's card), masks with fear, writing, a red cross.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
