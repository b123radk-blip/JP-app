Folder: G:/AI/JP-app/.cache/scenes/r13/q-fuji-appears (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 見える "to be seen; to be visible", card w1259140, scene q-fuji-appears
- 出発 "departure; leaving", card w1340000, scene q-paper-ribbons
- 運転 "driving", card w1172830, scene q-grandma-drives

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 見える "to be seen; to be visible": q-fuji-appears
The card's sentence, which the scene must show: 窓から高い山が見えます。 "A high mountain is visible from the window."
[landscape] The room of an old inn just before sunrise, seen from inside: dark wood, tatami in front, one very wide open window whose frame fills the scene, on the low sill a tea bowl with a thread of steam and a sleeping grey cat. Outside there is only thick white fog: nothing at all to see. The fog thins from below: first the near reeds of a lake, then a line of black firs, then, high above where nobody expected it, a snowy tip that glows pink; the last veil slides sideways and the whole of Mount Fuji stands there, huge, blue flanks, white cap, with its mirror image in the still lake. The cat lifts its head and looks at it too. The sun touches the snow and turns it gold. Hold: the complete mountain in the window frame, clear as glass, the longest beat. Then new fog rolls in from the right, softly, until all is white again.
Focus: VISIBLE: first there is nothing, then the mountain can be seen. The mountain is the biggest and brightest thing, framed by the window.
Avoid: a person looking or pointing, binoculars, eyes (another card says to look); fog that seems to be smoke; a mountain cut off by the frame.

# 出発 "departure; leaving": q-paper-ribbons
The card's sentence, which the scene must show: 船が港を出発しました。 "The ship departed from the harbour."
[cinematic] Golden evening in a harbour. A big old white passenger ship with a black hull, a red funnel and rows of lit round windows lies at the stone quay, side to us, a little turned. Between its rail and the quay hang some thirty long paper ribbons in many colours, as Japanese ferries have at a farewell: they sag and sway. Small simplified figures at the rail and on the quay hold them. The gangway is drawn in, the thick rope is lifted from the bollard and drops with a splash, the funnel blows one round white puff (no sound). Slowly the gap of dark water opens; the ribbons rise, stretch, go tight in a fan of colour, and snap one after another, the ends flying in the wind. The ship slides out towards the low sun, a white wake behind it, everybody waves. Hold: the ship clearly away from the quay, its wake between, the torn ribbons fluttering, the longest beat.
Focus: DEPARTURE: the gap between ship and quay grows and the ribbons tear. The ship is large and whole in the picture.
Avoid: an arriving ship (it never comes back in view: fade through the sun's glare to close the loop), a rocket, a train, writing or flags on the ship.

# 運転 "driving": q-grandma-drives
The card's sentence, which the scene must show: 祖母は速い車を運転します。 "My grandmother drives a fast car."
[hands] Dry humour. We sit just behind the driver of an open old sports car and look over the dashboard: a big thin wooden steering wheel with three metal spokes, round dials with needles and no figures, a red bonnet, a low windscreen, a rear-view mirror. Two hands of an old lady hold the wheel at ten to two: wrinkled, lace cuffs, a pearl bracelet, cream leather gloves with open knuckles. A coast road with a white middle line runs towards us, sea on the right, rocks and pines on the left. Bends come: the hands turn the wheel to the left, the road swings, then to the right, hand over hand; one hand drops to the gear lever, pulls it, the needle jumps, the landscape flies. A pink knitted cover sits on the gear knob and a small knitted dog nods on the dashboard. A slow tractor is overtaken with a tiny polite wave of two fingers. Hold: both gloved hands steering through a long bend, wheel turned, road sweeping by, the longest beat.
Focus: DRIVING: hands on the wheel, and the road answers to every turn. The wheel is the biggest thing and complete.
Avoid: hands sinking into the wheel or letting go of it for long, a crash, a taxi or bus, readable dials; no floating hands: sleeves reach out of the lower edge.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
