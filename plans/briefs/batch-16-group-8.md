Folder: G:/AI/JP-app/.cache/scenes/r16/q-strawberry-layers (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ケーキ "cake", card w1047860, scene q-strawberry-layers
- 売り場 "selling area; counter", card w1588550, scene q-bed-department
- コンピュータ "computer", card w1053350, scene q-room-size-computer

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# ケーキ "cake": q-strawberry-layers
The card's sentence, which the scene must show: ケーキをきれいに切りました。 "I cut the cake neatly."
[real object] A strawberry CAKE like in a good pastry shop, seen close up on a white porcelain stand, dark blue background, one soft light: round, snow-white whipped cream with neat rosettes at the rim, six shiny red strawberries with small seeds, a dust of sugar. A hand with a long knife dips the blade in a glass of hot water, wipes it, measures by eye, and cuts, straight down through the soft body, once, twice, three times: six pieces, exact as a star. A silver cake server slides under one and draws it slowly out: and now the inside is seen: golden sponge, cream, a layer of sliced strawberries, sponge, cream. It is set on a plate before the cake, a fork beside it. In the gap that stays the layers shine as well. A finger steals a dab of cream from the rim. Hold: the slice with all its layers large in front, the cake with the gap behind, the longest beat. Then piece and cream slide back.
Focus: CAKE, appetising: cream, strawberries and above all the layers in the cut face.
Avoid: candles and a birthday (another card), a grandmother baking (another card), a mess, plastic look: cream is soft and matt.

# 売り場 "selling area; counter": q-bed-department
The card's sentence, which the scene must show: ベッド売り場で寝てしまいました。 "I fell asleep in the bed department."
[characters] Dry humour. The bed department of a store: a bright wide floor, five made-up beds in a row in perspective, each in another colour with a plain price tag hanging from it (no writing), a lamp on a stand, an escalator end and a counter with a cash desk behind; a sales assistant (toy, woman, uniform suit, bun). A tired man in a suit (toy, adult, moustache, two shopping bags) tests the first bed with one finger. The next: sits, bounces twice, nods seriously. The next: lies down for a moment only, shoes over the edge, hands folded, as one does when trying. His eyes close. The assistant waits politely. She looks at the ceiling. She coughs. She takes the next customer round him; that one too presses the mattress beside him. The lights go down one by one, she covers him with the show blanket and hangs the price tag on his toe. Hold: him fast asleep on the display bed in the middle of the row, price tags all round, assistant beside, the longest beat.
Focus: A SALES AREA in a store: goods in a row, price tags, counter, assistant, customers. Clearly a shop, not a bedroom.
Avoid: a hotel, a bedroom with walls, writing, undressing: he keeps all his clothes on.

# コンピュータ "computer": q-room-size-computer
The card's sentence, which the scene must show: 昔のコンピュータは大きかったです。 "Computers used to be huge."
[real object] A machine hall of the nineteen-sixties, cool light, polished floor. A row of tall COMPUTER cabinets in light blue and cream enamel fills the scene: big reels of tape that jerk forward and back behind glass, rows of small amber and green lamps in waves, a desk with switches, a round green screen, thick cables, a printer that folds out paper in long zigzags. An engineer (toy, adult, white coat, bow tie, glasses), tiny before it, throws a big lever: the giant wakes, lamp after lamp, reels whirr, it calculates; the floor trembles a little; he puts on ear muffs. The result: a paper strip, one green light. He is deeply impressed. Then a cat trots in with a slim modern laptop under its paw, pushes it on to the desk, taps one key: the little screen shines and shows the same answer at once. Giant and laptop side by side. Hold: the whole wall of lamps and turning reels, laptop open before it, the longest beat.
Focus: A COMPUTER, the old one and the new one: both must be readable as computers: screen and keyboard clear on the desk in front.
Avoid: writing or figures on screens and paper, a spaceship, a robot, quick flicker: the lamps change softly.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
