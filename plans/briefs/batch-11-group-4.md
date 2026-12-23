Folder: /home/claude/work/c11/q-grandpa-fishing (work only there). THREE cards by one builder, in this order; they are a family:
- おじいさん "grandfather; old man", card w1002320, scene q-grandpa-fishing
- おばあさん "grandmother; old woman", card w1002330, scene q-grandma-cake
- おばさん "aunt", card w2261500, scene q-aunt-tree

Three older relatives, three different moods and places; toy people as the actors, but each scene well lit and grown-up like a good painting. Make each older person unmistakable: white or grey hair, glasses, their own way of sitting and moving.

What they share (place, people, props) goes into ONE parts file, q-grandpa-fishing-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# おじいさん "grandfather; old man": q-grandpa-fishing
The card's sentence, which the scene must show: おじいさんは孫と釣りをしています。 "Grandpa is fishing with his grandson."
[landscape] Early morning on a misty lake: a wooden jetty, reeds, a red sun low over the water. Grandfather (toy, elder, bald with white rim, white mustache, straw hat, blue work jacket, a pipe-free, kind face) sits big and broad on the jetty with a fishing rod, beside him, very small, his grandson with a tiny rod, both seen three-quarters. The boy copies everything: grandfather crosses his feet, the boy too; grandfather scratches his chin, the boy too; the float dips; grandfather lays his big hand over the small one on the rod, together they pull: a silver fish jumps in a high arc over both heads and splashes back into the lake; both look after it, look at each other. Hold: the two side by side, big and small, the longest beat. Grandfather is the hero, lit warm.

# おばあさん "grandmother; old woman": q-grandma-cake
The card's sentence, which the scene must show: おばあさんがケーキを焼きました。 "Grandma baked a cake."
[real object, characters] An old farmhouse kitchen, sun through a small window, copper pans, a big black oven. Grandmother (toy, elder, white bun, round glasses, flowered apron) opens the oven with thick mitts, warm glow on her face, draws out a golden, high, steaming cake, carries it to the table, sprinkles sugar like snow from high up, very seriously, cuts her head to one side, takes a tiny pinch, tastes, nods; blows a kiss of flour from her palms. A cat on the chair follows the cake with its whole head. Hold: grandmother behind her steaming cake, hands on her hips, proud, the longest beat.

# おばさん "aunt": q-aunt-tree
The card's sentence, which the scene must show: おばさんは母の妹です。 "My aunt is my mother's younger sister."
[surreal] A strong old tree in a garden at golden hour; on its branches hang framed, living portraits like fruit (each one toy bust, small movements): at the top a grandmother; from her branch two branches go down: on the left MOTHER (green dress, brown bob), on the right her younger sister, the AUNT (yellow dress, curly hair, big earrings, the liveliest of all); under mother, on a lower twig, the CHILD, a schoolboy. A warm light climbs like sap: from the child up to mother, up to grandmother, and down again to the other side: to the aunt: her frame lights up, she laughs, leans out of her frame and waves to the boy across the tree; he waves back. Hold: aunt glowing, waving, the way of light still faintly seen on the branches, the longest beat. At most five toy people.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
