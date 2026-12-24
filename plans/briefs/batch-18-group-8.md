Folder: G:/AI/JP-app/.cache/scenes/r18/q-sizzling-steak (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ステーキ "steak", card w1070280, scene q-sizzling-steak
- サラダ "salad", card w1057850, scene q-tossed-salad
- ごちそう "treat; entertainment", card w1593590, scene q-mouse-banquet

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# ステーキ "steak": q-sizzling-steak
The card's sentence, which the scene must show: 今夜はステーキを焼きます。 "Tonight I'm cooking steak."
[real object] A dark kitchen, one warm light, blue gas flames under a heavy black cast-iron pan with ridges. A hand with tongs (realistic, dark rolled sleeve) lays a thick STEAK in: deep red, a white rim of fat, fine marbling, coarse salt and pepper on it: at once a hiss, small drops dance, steam rises. It lies; its edge turns from red to brown, the colour climbs up the side. The tongs turn it over: a brown crust with dark crossed stripes, glossy. A piece of butter slides over it and melts, a sprig of rosemary, two garlic cloves; a spoon pours the foaming butter over it again and again. Then it lies on a wooden board: a rest; a long knife cuts: three slices fall to the side, brown outside, rose-pink inside, juicy. Hold: the steak in the pan with crossed grill stripes, butter melting, steam, dog's nose at the edge, the longest beat.
Focus: STEAK: thick, crusted, juicy, sizzling; the biggest thing in the picture.
Avoid: raw blood, a cow, a breaded cutlet or curry (other cards), smoke that hides it, burnt meat.

# サラダ "salad": q-tossed-salad
The card's sentence, which the scene must show: 庭の野菜でサラダを作りました。 "I made a salad from garden vegetables."
[real object] A garden table in fresh light, dark green background out of focus. In the middle a large wide bowl of olive wood with a lively grain. From above things fall in, slowed down, each with drops of water that fly off: light green curly lettuce, dark rocket, red radicchio, halved cherry tomatoes that show their seeds, cucumber slices, orange carrot ribbons, radish slices with pink rims, yellow pepper, olives, a few crumbs of white cheese. Two hands (realistic, white rolled sleeves) take wooden salad servers, reach under everything and lift: the whole SALAD goes up into the air, turns over like a coloured cloud, hangs there for a moment, glittering, and falls back into the bowl. A thread of golden oil, a squeeze of lemon, a turn of the pepper mill. Hold: the full bowl, everything visible on top, fresh, wet and bright, the longest beat.
Focus: SALAD: a bowl of mixed raw leaves and vegetables, crisp and colourful.
Avoid: a crate or garden with whole vegetables (other cards), a pot or steam, meat, plastic look.

# ごちそう "treat; entertainment": q-mouse-banquet
The card's sentence, which the scene must show: テーブルの上にごちそうが並んでいます。 "A feast is laid out on the table."
[cinematic] Dry humour. By candlelight, close to the floor under a big armchair: There mice have laid a long TABLE (a ruler-long wooden plank on cotton reels, a checked handkerchief as the cloth), with birthday-candle stumps in thimbles. Course after course is carried in by mice in white aprons, each dish as big as two of them, and set down: a whole golden round cheese, a roast chestnut on a saucer, a strawberry like a roast on a silver button, a tower of peas, a pie, a cream puff, a slice of ham rolled up, grapes, a nut open like a chest. The host, an old mouse with a white moustache and a bow tie, lifts a hazelnut-shell cup. The guests along both sides gaze, whiskers trembling; Then all sniff together, paws folded, and begin. Hold: the whole laden table in the candle glow, mice along both sides, host with raised cup, the longest beat.
Focus: A TREAT, a feast laid on for guests: the table bends under many splendid dishes. Food large, bright and varied.
Avoid: a family meal (another card), dirt, a cat attacking, a mousetrap, a party with balloons.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
