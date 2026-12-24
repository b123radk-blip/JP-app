Folder: G:/AI/JP-app/.cache/scenes/r15/q-tennis-grandma (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- テニス "tennis", card w1080000, scene q-tennis-grandma
- 引き出し "drawer", card w1601650, scene q-drawer-town
- ピアノ "piano (instrument)", card w1106400, scene q-grand-piano

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# テニス "tennis": q-tennis-grandma
The card's sentence, which the scene must show: 祖母はテニスがとても強いです。 "My grandmother is very good at tennis."
[characters] Dry humour. A red clay tennis court in bright sun with crisp white lines and a net, seen from the long side and leaning a little to us, a hedge behind, a high umpire's chair with a small owl-like umpire in a white cap. On the right a grandmother (toy, elder, white bun, sun visor, white tennis dress to the knee, wool cardigan round the shoulders) with an old wooden racket; on the left a sporty young man (headband, modern outfit). The yellow ball flies: he runs, leaps, stretches, dust flies up, he is everywhere at once; she stands still, takes half a step and returns each ball with a small flick. The umpire's head goes left, right, left. In between she takes a sip of tea from a cup on the net post and returns that ball too, without looking. Hold: her stroke, racket meeting the yellow ball, he far off in full stretch, net between, the longest beat.
Focus: TENNIS: racket, net, yellow ball in a high arc, court with white lines, all visible in one still.
Avoid: writing or figures on a scoreboard, injury, table tennis, the ball too small: make it bigger than life.

# 引き出し "drawer": q-drawer-town
The card's sentence, which the scene must show: 引き出しの中に小さい町があります。 "There is a tiny town in the drawer."
[surreal] An old oak chest with three broad drawers and round brass knobs, true wood, scratches, warm lamplight in a dark room. A hand (realistic, plain cuff) takes the top knob and pulls: the drawer slides out towards us: folded socks. Push, closed. The second: spoons and string. Closed. The bottom one sticks; a jerk; it slides out far, tilted a little to us, and a glow comes out of it: in the drawer lies a tiny town at night, with roofs, lit windows, a church tower, a canal, a tram that rounds the corner and rings, chimney smoke that rises over the drawer's edge. The hand draws back a little, astonished, then one finger very carefully straightens a leaning street lamp. In a window a tiny light goes out: good night. The hand pushes the drawer in, gently, softly, to the last centimetre; a line of light remains. Hold: the DRAWER pulled far out, the town shining in it, the longest beat.
Focus: A DRAWER: the sliding in and out of the chest, knob, front, box with sides. It must be seen as a drawer at all times: other drawers above it.
Avoid: a cupboard with doors, a suitcase, a face, anything creepy.

# ピアノ "piano (instrument)": q-grand-piano
The card's sentence, which the scene must show: 誰もいない部屋でピアノが鳴りました。 "In the empty room, the piano played."
[cinematic] A large empty room of an old house at night, tall window, moon, floor boards with a long pale rectangle of light, one white curtain moving. In the middle a black GRAND PIANO, three legs, lid propped open, the whole curve of its body shining, gold-coloured strings and iron frame visible inside, 40 or more white and black keys in front. An empty stool. A single key goes down by itself: deep in the body one string trembles and lights up gold. Then a second, a third; keys run in waves from left to right and back, small felt hammers nod, strings shimmer in a travelling glow, dust dances in the moonlight above them. And now we see it: on the pedal sits a small mouse, and on the keys its whole family is racing up and down. Hold: the whole piano, keys rippling, strings glowing, mice at work, the longest beat. One wrong note: all look at the smallest one.
Focus: A PIANO: the unmistakable outline of a grand with open lid, legs and keyboard, large, seen from the front right so that keys and strings both show.
Avoid: horror, a pianist, movers (another card has a piano on stairs), notes as symbols.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
