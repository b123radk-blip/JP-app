Folder: G:/AI/JP-app/.cache/scenes/r18/q-wrapped-bicycle (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- プレゼント "present; gift", card w1116840, scene q-wrapped-bicycle
- ベル "bell", card w1120010, scene q-desk-bell
- ビル "multi-floor building", card w1106010, scene q-window-cleaner

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# プレゼント "present; gift": q-wrapped-bicycle
The card's sentence, which the scene must show: このプレゼントは誰からでしょうか。 "I wonder who this present is from."
[real object] Dry humour. A living-room floor of warm wood, evening lamp, a shelf behind. Presents stand there: a small square one in blue with a white bow, a round one in gold, and in the middle, large, a PRESENT wrapped most carefully in red paper with white dots and a giant silver bow: and it is unmistakably a bicycle: two round wheels wrapped, frame wrapped, handlebars wrapped, bell wrapped, every spoke hinted at in the paper folds. A hand (realistic, cardigan sleeve) ties the last loop, puts a second tiny bow on the wrapped bell, strokes the paper smooth, draws back, content: nobody will guess. The wrapped bell goes ring by itself, muffled. The hand comes back and lays a finger on it: shh. A child's two small hands appear at the lower edge... and feel along a wheel. Hold: the bicycle-shaped present with its giant bow among the ordinary parcels, the longest beat.
Focus: A PRESENT: gift paper, ribbon, big bow, a loving hand. The comic shape comes second: paper and bow must be bright and clear.
Avoid: an unwrapped bicycle, Christmas figures, writing on a tag, a birthday cake.

# ベル "bell": q-desk-bell
The card's sentence, which the scene must show: 受付のベルを鳴らしました。 "I rang the bell at the front desk."
[real object] Dry humour. The reception desk of a grand old hotel: dark polished mahogany with a brass edge, behind it a wall of small pigeon holes with keys on red tassels, a green lamp, a big fern. In the middle of the empty desk, large, a shining brass desk BELL: domed cap, little button on top, black base: the whole room is mirrored in its dome. A gloved finger comes down: ding! A fine ring of light runs out over the wood, the button jumps up. Nobody. The finger drums. Ding. Ding ding. A key swings on its hook; the fern moves: from behind it a very old page boy's cap rises, sinks. Ding: suddenly six small doors of the pigeon holes open and out of each a mouse in a tiny red cap looks and bows. The finger draws back, astonished. Hold: finger on the bell, its dome trembling with rings of light, the longest beat.
Focus: A BELL: the brass desk bell is by far the biggest and brightest thing.
Avoid: a temple bell or a bicycle bell (other cards), an alarm, a door bell, writing or figures.

# ビル "multi-floor building": q-window-cleaner
The card's sentence, which the scene must show: 高いビルの窓を拭いています。 "He's cleaning a tall building's windows."
[landscape] Dry humour. A glass office TOWER, tall and slim, goes up through the whole picture and beyond; behind it smaller buildings of the city in blue haze, clouds mirrored in its panes, far below tiny cars and trees. On two ropes before the glass front hangs a narrow platform with a rail; on it a window cleaner (toy, adult, orange helmet, harness, blue overalls, moustache) with a long squeegee and a bucket. He soaps a pane: white foam, draws the rubber down in one line: behind it the picture becomes clear: an office with people who sit in a meeting and all look at him. The platform rises a floor: soap, wipe: a man who dances alone with a broom, freezes. Next: a cat on a desk, which lays its paw on the glass opposite his hand. Hold: the whole high building with him small before it, one row of panes shining clean, city far below, the longest beat.
Focus: A MULTI-STOREY BUILDING: height, many floors, rows of windows, the street far below. The tower is much bigger than everything else.
Avoid: danger or falling, a rooftop garden (another card), a house, writing on the building.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
