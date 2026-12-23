Folder: /home/claude/work/c8/q-tv-sofa (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- テレビ "television", noun, card w1080510, scene q-tv-sofa
- 厚い "thick", adjective, card w1275320, scene q-thick-book
- 郵便局 "post office", noun, card w1542430, scene q-post-counter

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# テレビ "television", noun: q-tv-sofa
The card's sentence, which the scene must show: 夜、ソファーでテレビを見ています。 "He is watching TV on the sofa at night."
[cinematic] A dark living room at night, seen from behind and a little above the sofa: the back of a soft sofa in front with a man's head and shoulders over it as a dark shape, one arm along the backrest, a bowl of snacks beside him. Before him, big and bright, a wide flat TELEVISION on a low wooden stand with a small plant and two speakers. On it real moving pictures drawn by a shader: slow blue sea waves with a boat, then (he lifts the remote a little, one press) a racing car on a red-white track, then a hot-air balloon over yellow fields: each about 2.5 s, changing with a soft wipe. The light of the screen colours the room, the stand, the edge of the sofa and his outline each time.
Focus: the TV: the biggest and only bright thing, its screen at least 0.75 u wide, facing us. Hold the last picture longest.
Avoid: channel numbers, logos, real programmes, flicker, a computer look, a face.

# 厚い "thick", adjective: q-thick-book
The card's sentence, which the scene must show: 左の本は薄くて、右の本は厚いです。 "The left book is thin; the right is thick."
[real object] A dark oak desk, warm side light. Two old books stand side by side, spines toward us, same height, same red-brown leather with gold bands: the LEFT one thin as a biscuit, the RIGHT one enormous, six times as thick, cream pages bulging between its covers. A right hand comes and pinches the thin one between thumb and finger: the fingers nearly touch. It lets go, moves to the thick one, opens wider and wider and can only just span it; it tries to lift it: the book rises a finger's breadth, sinks back with a soft thud, dust puffs, the thin one hops and falls over, leaning on its big neighbour. Hold: thin book leaning on the massive one, hand spread flat across the thick spine, the longest beat. Then the thin one stands up again by itself.
Focus: THICK: the difference in thickness, seen at once in the still; page edges with fine lines. Books about 0.6 u high, the thick one 0.4 u wide.
Avoid: writing on the spines, a stack, a library, the hand hiding both books.

# 郵便局 "post office", noun: q-post-counter
The card's sentence, which the scene must show: 郵便局で荷物を送りました。 "I sent a package at the post office."
[hands] Straight on to the counter of a tidy old POST OFFICE: polished wood counter with a brass edge, a dial scale with a steel plate, a rubber stamp on its ink pad, a tray of coloured postage stamps (little pictures, no writing), behind it a wall of wooden pigeonholes full of letters and rolls, a canvas sack in a frame, warm lamp. A customer's hand (left sleeve blue, from the lower front) pushes a brown paper parcel tied with string over the counter. The clerk's hand (dark-green sleeve with a light cuff, from the right) sets it on the scale: the needle swings; sticks two bright postage stamps in its corner; takes the rubber stamp and thumps it down on them: a round black postmark stays; then the parcel slides off along the counter to the sack side and drops into it. Hold: stamped parcel on the scale before the full pigeonholes, the longest beat.
Focus: POST OFFICE: parcel, scale, stamps and pigeonholes together say it; the parcel is the moving hero.
Avoid: letters or numbers, a shop till, faces, too many small things in front.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
