Folder: /home/claude/work/c10/q-shirt-on-line (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- シャツ "shirt; undershirt", noun, card w1061520, scene q-shirt-on-line
- おととし "the year before last", noun, card w1576060, scene q-three-globes
- お酒 "sake; alcohol", noun, card w1329015, scene q-sake-counter

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# シャツ "shirt; undershirt", noun: q-shirt-on-line
The card's sentence, which the scene must show: 白いシャツを外に干しました。 "I hung a white shirt outside to dry."
[real object] A bright, windy day on a hill above the sea: a clothes line between two wooden posts, white clouds sailing. In the middle, held by two wooden pegs, hangs a big, plain, white short-sleeved cotton SHIRT with a round ribbed neck, still a little wet; at the sides, smaller, a pair of striped socks. A gust: the shirt fills, puffs up its chest as if somebody were in it, both sleeves rise and wave, it leans into the wind, flutters, falls flat, takes a deep breath and swells again; drops fly off it in the sun and get fewer, the cloth gets lighter and brighter. Sun shines through the thin cotton, showing its seams and the hem's double stitching. Hold: the shirt full of wind with arms spread before the blue sea, the longest beat.
Focus: the SHIRT: about 0.8 u wide, real cloth movement (vertex shader), true T-shirt cut.
Avoid: a ghost feeling, print or writing, a collar and buttons (another card), a person.

# おととし "the year before last", noun: q-three-globes
The card's sentence, which the scene must show: おととし、この町に来ました。 "I came to this town the year before last."
[surreal] A dark wooden shelf with THREE equal glass snow globes on turned wooden feet, side by side. RIGHT: this year: in full colour, lit, alive: a small town square with a big tree, a red-roofed house, a man in a yellow jacket who waves from its door, birds. MIDDLE: last year: the same square, paler, half light, the house only half built with scaffolding, the tree smaller. LEFT: THE YEAR BEFORE LAST: palest at first, sleeping: the same square almost empty, a sapling, and at its edge a tiny train stop. A warm light stands on the right globe; it lifts like a firefly, hops back over to the middle one (soft glow, short stop), hops back once more, and lands on the left one: this one wakes up: colour flows in, snowflakes whirl, a small train stops, the man in the yellow jacket gets off with a suitcase, puts it down, looks round and breathes in. Hold: the left globe brightest, two steps back from now, the other two dim, the longest beat. Then the light flies home.
Focus: TWO steps back in time: the two hops, and the same place growing from left to right.
Avoid: figures, calendars, arrows, more than three globes, small things that cannot be read (globes at least 0.4 u wide).

# お酒 "sake; alcohol", noun: q-sake-counter
The card's sentence, which the scene must show: 友達とお酒を飲みました。 "I drank sake with a friend."
[cinematic] A tiny Japanese bar at night, seen across its worn wooden counter: a red paper lantern (no writing), shelves with bottles in brown, green and blue glass, warm steam. On the counter in front, big and clear, a white ceramic SAKE flask with a blue ring and two small matching cups, a dish of beans. Behind it, on our side of the light, two friends (toy people, adults, grey and brown jackets, seen three-quarters) sit side by side. One lifts the flask with both hands and pours for the other; the other pours for him; they raise the cups, a small bow, they touch them, drink in one sip, breathe out long, cheeks turning a little rosy, shoulders sinking. The lantern sways. Hold: raised cups, flask in front, rosy, content faces, the longest beat. Then they pour again.
Focus: SAKE: flask and cups in front, about 0.3 u high, white and shining, clear liquid in the stream; the friends are the second thing.
Avoid: drunkenness, spilling, tea look (cups tiny, flask with a narrow neck), wine, writing on bottles.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
