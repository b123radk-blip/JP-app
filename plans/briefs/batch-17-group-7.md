Folder: G:/AI/JP-app/.cache/scenes/r17/q-school-rabbits (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 小学校 "primary school; elementary school", card w1347870, scene q-school-rabbits
- 遠く "far away; distant place", card w1177820, scene q-far-off-ship
- 通り "street; road", card w1432920, scene q-tree-lined-street

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 小学校 "primary school; elementary school": q-school-rabbits
The card's sentence, which the scene must show: 小学校でうさぎを飼っています。 "We keep rabbits at our primary school."
[characters] The yard of a PRIMARY SCHOOL on a bright morning: a low cream building with three rows of windows, coloured paper flowers and handprints on the panes, a big round clock over the door without figures, a climbing frame, a horizontal bar, a flower bed with sunflowers sown in pots. In front a wooden rabbit hutch with a red roof and wire door. Three small children (toy, child, yellow hats, red, blue and green stiff school satchels, short trousers or skirts) squat before it with carrots. One reads the carrot's size, one strokes a white rabbit on her lap, one wants to give his whole lunch. A brown rabbit hops out, past them, over the yard and in at the school door; behind the window of the classroom its ears travel along the row of panes from left to right. Hold: the three with their satchels and the rabbits before the school building, the longest beat.
Focus: PRIMARY SCHOOL: small children with satchels and yellow hats, and their school large behind them.
Avoid: teenagers in uniform, a school gate (other cards), an animal hurt, writing.

# 遠く "far away; distant place": q-far-off-ship
The card's sentence, which the scene must show: 遠くに小さい船が見えます。 "I can see a small ship far away."
[landscape] Dry humour. A high green headland with a white wooden bench in front on the right, and beyond it, layer behind layer, the wide sea: near waves dark and clear, then paler, then only bands of light blue haze up to the horizon. Quite FAR AWAY on that line a dot: a tiny steamer with a thread of smoke. On the headland stands an old captain (toy, elder, white beard or moustache, navy cap, pipe-less) with a brass telescope on a tripod. He points at the dot with his whole arm; his arm is long, the dot hardly bigger than a crumb. A gull sets off towards it and gets smaller, smaller, smaller, and is still not there. Hold: him in front, large, arm pointing over all the layers of sea to the tiny ship on the horizon, the longest beat.
Focus: FAR AWAY: great depth: big things near, the ship tiny in the haze, and the gull that needs so long.
Avoid: a ship in harbour, an island close by, a storm, a lighthouse, a cat (another card).

# 通り "street; road": q-tree-lined-street
The card's sentence, which the scene must show: この通りには大きい木が並んでいます。 "Big trees line this street."
[landscape] A broad old town STREET seen from its middle, running straight away from us to a small fountain in the distance: two rows of tall plane trees left and right meet overhead like the roof of a church, behind them tall house fronts with balconies, cafe tables, a kiosk, lamp posts, a pavement with benches, a cobbled roadway. It breathes through a year in one slow movement: tender green and blossom; deep green shade with sun spots that wander over the stones, a cyclist passes; gold, leaves sail down, a street sweeper pushes them into a heap; bare branches with a chain of warm lamps lit in blue dusk, a little snow; and green again. All the time people walk along it and turn into doors, a dog carries a long loaf home, always along the same stones. Hold: the whole street in golden leaves with its two rows of trees leading into depth, the longest beat.
Focus: A STREET: one strong perspective with houses, trees, pavement and people who use it. The roadway itself is visible to its end.
Avoid: neon and night life (another card), a country road, a corner with a turning car (another card), writing on shops.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
