Folder: G:/AI/JP-app/.cache/scenes/r18/q-tailor-suit (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- スーツ "suit (clothing)", card w1066680, scene q-tailor-suit
- ひげ "moustache; mustache", card w1601810, scene q-beard-with-birds
- アクセサリー "accessory (fashion); jewelry", card w1015220, scene q-magpie-jewels

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# スーツ "suit (clothing)": q-tailor-suit
The card's sentence, which the scene must show: 新しいスーツを作りました。 "I had a new suit made."
[real object] A tailor's workshop, dark green walls, one tall window with soft light, a shelf with rolls of cloth, a big pair of shears, chalk, reels. In the middle on a wooden stand a tailor's dummy without a head. Round it a SUIT comes into being: then flat pieces of midnight-blue wool with a fine stripe fly in and lay themselves round it: back, fronts, collar, one sleeve, the other; white tacking threads run along the seams in quick even stitches; two hands (realistic, waistcoat sleeves with sleeve garters) draw a chalk line, set a pin, smooth the lapel; the white threads are pulled out all at once; a waistcoat beneath, a white shirt, a dark red tie, trousers with a sharp crease; three horn buttons, tock tock tock; The dummy turns once round in the light. Hold: the finished suit on the stand, jacket, waistcoat, trousers, tie, large and in full light, the longest beat.
Focus: A SUIT: the whole outfit, jacket and trousers of the same cloth, as an elegant object.
Avoid: a person dressing (other cards), a dress, an iron, writing on labels, a ghostly mood.

# ひげ "moustache; mustache": q-beard-with-birds
The card's sentence, which the scene must show: 祖父のひげはとても長いです。 "My grandfather's beard is very long."
[characters] Dry humour. A summer garden bench under an apple tree. On it sits a grandfather (toy, elder, bald on top, kind eyes, checked shirt, braces), large, facing us, with a BEARD: snow-white, thick, wavy, so long that it flows over his chest, over his lap, over his knees, down to the grass and along it. It is made of many soft wavy strands that move a little in the wind; a full moustache with turned-up tips above. A sparrow comes, looks, slips into it at chest height; a second with a straw in its beak follows; He lifts a strand carefully: a nest with three open beaks. The granddaughter (toy, child) comes, follows the beard from its end up to him, gives him a kiss on the cheek and fetches a pencil, a biscuit, his glasses out of it. Hold: him with the whole long beard spread before him, bird looking out of it, the longest beat.
Focus: BEARD and moustache: the biggest, brightest thing in the picture; it grows from his chin and cheeks and flows.
Avoid: Father Christmas (no red, no sack), a wizard, dirt or lice, shaving, a barber (another card).

# アクセサリー "accessory (fashion); jewelry": q-magpie-jewels
The card's sentence, which the scene must show: 鳥がアクセサリーを集めています。 "The bird is collecting jewellery."
[real object] Dry humour. The crown of a bare old tree at dusk, violet sky, close up on a big untidy nest of dark twigs in the fork. A magpie, black and white with a long blue-green shining tail, lands with something glittering in its beak: a golden ring with a red stone. It lays it into the nest, steps back, tilts its head, moves it a little to the left. In the nest it sparkles already: a pearl necklace hung over a twig, drop earrings on two buds, a silver bracelet, a brooch like a beetle, a chain with a green pendant, a hair comb. It flies off, comes back with an earring, holds it to one side of its head and looks at itself in a hand mirror that leans there. Hold: the nest full of shining jewellery with the magpie beside it, wearing a necklace, the longest beat.
Focus: JEWELLERY, ACCESSORIES: several different pieces one can name: ring, necklace, earrings, bracelet, brooch; large and brilliant.
Avoid: a theft from a person, a treasure chest, a crown, flashes: the sparkle is soft.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
