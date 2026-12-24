Folder: G:/AI/JP-app/.cache/scenes/r17/q-behind-the-curtain (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- カーテン "curtain; curtains", card w1036290, scene q-behind-the-curtain
- ガラス "glass; pane", card w1040380, scene q-glass-fish
- ごみ "rubbish; trash", card w1369900, scene q-sort-the-rubbish

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# カーテン "curtain; curtains": q-behind-the-curtain
The card's sentence, which the scene must show: カーテンの後ろに誰かいます。 "There's somebody behind the curtain."
[cinematic] Dry humour. A drawing room at night, one table lamp, thunder far away. A tall window hidden by a heavy floor-length CURTAIN of dark red velvet, gold cord, tassels, deep folds on a brass pole with rings. The curtain moves a little. There is no wind. There is a bulge in it, about as high as a person, and it breathes. Under the hem two shiny black shoes look out. A hand (realistic, dressing-gown sleeve) comes in from the right, holds a candlestick, trembles, takes the edge of the cloth between two fingers, waits, waits: and draws it aside with one pull, rings rattling: there stands a tall coat stand with a hat, a coat and shoes beneath it: and on it a big sleepy parrot that slowly breathes. Hand sinks. It draws the curtain shut again. Hold: the closed velvet curtain with the breathing bulge and the shoes, the hand at its edge, the longest beat.
Focus: THE CURTAIN: large, heavy cloth with real folds that hides and is drawn; it fills the scene.
Avoid: morning light and opening (another card), a theatre stage (another card), a knife, real terror, a shower curtain.

# ガラス "glass; pane": q-glass-fish
The card's sentence, which the scene must show: 熱いガラスで魚を作りました。 "I made a fish out of hot glass."
[hands] A glass-blower's workshop, almost black, one round furnace mouth with orange glow. Two hands (realistic, dark rolled sleeves) turn a long steel pipe steadily; on its end hangs a drop of molten GLASS, glowing like honey, soft, sagging, always turned back into shape. Breath goes in: it swells to a globe. Steel pincers pull a fin, a second, draw out a tail that curls by itself, press an eye; a thread of blue is laid round it and sinks in. The glow fades from orange to dark red to nothing, and then one sees what it is: clear, hard, transparent, with blue veins, a fish. A tap on the pipe: it comes free. It is set down on a dark table: tink. A ray of morning light goes through it and throws a patch of dancing blue and gold on the table: like water. Hold: the finished clear glass fish with its play of light, large, the longest beat.
Focus: GLASS, the material: soft and glowing first, then clear, hard and shining, light passes through it.
Avoid: breaking glass, a drinking glass or a window pane as hero, a live fish, burnt fingers: hands keep to pipe and tools while it glows.

# ごみ "rubbish; trash": q-sort-the-rubbish
The card's sentence, which the scene must show: ごみは分けて捨ててください。 "Please sort your rubbish."
[characters] Dry humour. A tidy corner of a Japanese side street in early morning light: a low wall, a lamp post, a row of four big bins with open lids, each in another colour, each with a simple picture on it: a bottle, a can, a newspaper, an apple core; over the last a green net against crows. A man in a bathrobe (toy, adult, ruffled hair) shuffles up with one huge bulging bag of RUBBISH and wants to drop it all into the first bin. A small old lady with an apron and a broom stands there suddenly; He opens the bag. Bottle: clink, bin one. Can: clonk, bin two. Newspaper, folded, tied. Banana skin under the net. He holds up a rubber duck: both think. She takes it, puts it in her apron pocket, nods. Hold: open bag, bottle, can, peel and paper around the four bins, the two at work, the longest beat.
Focus: RUBBISH: a big bag full of recognisable waste, and the bins where it goes.
Avoid: disgust, slime, a dump, writing, a dirty street.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
