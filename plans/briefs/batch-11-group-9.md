Folder: /home/claude/work/c11/q-how-look (work only there). FOUR cards by one builder, in this order; they are a family:
- どう "how (is it?)", card w1008910, scene q-how-look
- いかが "how about; would you like (polite)", card w2845606, scene q-how-about-tea
- どうして "why", card w1466940, scene q-why-wet
- なぜ "why", card w1577120, scene q-why-blue

Four question words: two "how about", two "why". Four different places. Toy people as actors, adults (one child).

What they share (place, people, props) goes into ONE parts file, q-how-look-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# どう "how (is it?)": q-how-look
The card's sentence, which the scene must show: この服はどうですか。 "How do these clothes look?"
[characters] Dry humour. A clothes shop with a fitting booth and curtain. A woman sits before it on a stool, chin on hand. The curtain sweeps open: the man steps out in a much too large checked suit, turns round once, spreads his arms, looks at her: HOW? She tips her flat hand left and right: so-so. Curtain. Again: a shiny silver disco suit with flares: arms out: how? She slowly shakes her head. Curtain. Again: a simple, perfect dark-blue suit: he comes out quite shyly, spreads his arms, looks at her: how? She gets up, both thumbs up. Hold: him with open arms and asking, tilted head before her, the longest beat (in the last suit). Draw his clothes as own meshes over the toy.

# いかが "how about; would you like (polite)": q-how-about-tea
The card's sentence, which the scene must show: お茶はいかがですか。 "Would you like some tea?"
[cinematic] A night train's dining car or a fine old café by a window with passing lights. A steward (white jacket, gloves, neat hair) comes up to US with a silver tray: a teapot, a cup on its saucer, three little cakes. He bows, bends toward us, holds the tray out into the foreground so that it is big and near, lifts the lid: steam curls; he looks at us with raised brows and a small tilt of the head, his open hand moves invitingly over the tray: WOULD YOU LIKE? he pours a cup, turns its handle toward us and pushes it a hand's breadth nearer; waits, tilts his head to the other side. Hold: him bent toward us, tray near, steam, inviting hand, the longest beat.

# どうして "why": q-why-wet
The card's sentence, which the scene must show: どうして床がぬれていますか。 "Why is the floor wet?"
[characters] Dry humour, like a detective film: a kitchen at night, one lamp, long shadows. A man in pyjamas steps barefoot into a big puddle on the floor, lifts his foot, looks down: WHY? He crouches, takes a magnifying glass, follows drops over the tiles, up the cupboard door, along the edge of the table: there stands a round fish bowl, half empty, tilted, the goldfish looking at him; and beside it sits a cat with one dripping wet paw held up, looking hard into another direction. He looks at the paw, the bowl, the puddle, scratches his head. Hold: man with the glass between puddle and wet-pawed cat, head tilted, the trail of drops shining, the longest beat. Fish unharmed.

# なぜ "why": q-why-blue
The card's sentence, which the scene must show: 空はなぜ青いのですか。 "Why is the sky blue?"
[landscape] A green hilltop under an enormous, glowing, deep blue sky with one small cloud; the sky fills most of the picture. A child (toy, girl, red dress) and her grandfather (toy, elder, white beard or mustache, hat) lie or sit on the grass. She points straight up with her whole arm, turns her face to him: WHY? He looks up, opens his mouth, lifts a finger, stops, scratches his head, pushes back his hat, looks at the sky from the side, shrugs with a big smile; she laughs, points again; for a moment the sunlight over them opens softly into a fan of faint colours of which only the blue stays and spreads over the sky. Hold: small pair, pointing arm, puzzled grandfather, immense blue, the longest beat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
