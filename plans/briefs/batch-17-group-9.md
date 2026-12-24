Folder: G:/AI/JP-app/.cache/scenes/r17/q-tall-sandwich (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- サンドイッチ "sandwich", card w1058580, scene q-tall-sandwich
- ジャム "jam", card w1065680, scene q-jam-in-jars
- 消しゴム "eraser; rubber", card w1350080, scene q-erase-the-tail

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# サンドイッチ "sandwich": q-tall-sandwich
The card's sentence, which the scene must show: サンドイッチが高くなりすぎました。 "The sandwich got too tall."
[real object] Dry humour. A wooden board on a kitchen table, dark green wall, bright side light as in a cookery book. A slice of fresh bread with an open crumb and a brown crust lies there. In exact rhythm things come from above and land one on the other with a small soft bounce: a crisp lettuce leaf with drops, two slices of tomato, cheese with holes whose corners bend down, pink ham in folds, cucumber, boiled egg slices, onion rings, and a slice of bread: a perfect SANDWICH. A pause. Lid off: again lettuce, cheese, ham, tomato, a whole pickle, another slice of bread, and again, quicker and quicker, until the tower reaches past the top of the word and begins to lean. A hand (realistic, striped sleeve) comes, sets one olive on a stick on the very top. Hold: the towering sandwich with all its layers seen from the side, olive on top, the longest beat.
Focus: A SANDWICH: bread below and above, layered filling between, every layer to be recognised, fresh and appetising.
Avoid: a hamburger with round bun, collapse and mess, cooked bread, a mouth.

# ジャム "jam": q-jam-in-jars
The card's sentence, which the scene must show: 苺でジャムを作りました。 "I made jam from strawberries."
[real object] A farmhouse kitchen window in low evening sun. On an old iron stove stands a wide hammered copper pan; beside it a basket of dark red strawberries with green caps and a bowl of white sugar. Berries tumble in, sugar falls over them like snow, a wooden spoon turns slowly; they shine, sink, give up their juice, and it begins to bubble: thick, slow, glossy bubbles that burst with a soft plop, deep ruby red, steam. A spoon lets a thread run on to a cold plate: it stays. A ladle fills one glass jar after the other, the JAM sinks in heavily with pieces of fruit and tiny seeds; lids of checked cloth with string. Three jars stand in the window, the sun shines right through them and throws red patches on the sill. Hold: the glowing red jars with the light in them, spoon with a heap of jam in front, the longest beat.
Focus: JAM: thick, shining, red, with pieces of fruit, in jars and on bread.
Avoid: anything that looks like blood: it needs berries, seeds and gloss; writing on labels, a butter pan (another card), a mess.

# 消しゴム "eraser; rubber": q-erase-the-tail
The card's sentence, which the scene must show: 消しゴムで猫のしっぽを消しました。 "I rubbed out the cat's tail."
[surreal] Dry humour. A white sheet of drawing paper on a wooden desk, tilted to us, a pencil, a big new white ERASER in a blue paper sleeve. On the paper, in soft grey pencil lines, a sitting cat, simply and well drawn, with a much too long tail. The drawing blinks. A hand (realistic, cuff) takes the eraser between thumb and two fingers and rubs over the end of the tail: back and forth, the line gets pale and is gone, dark crumbs roll up. The drawn cat turns its head and looks at where its tail was. The cat puts one drawn paw on the paper beside the eraser and pushes; the hand takes the pencil and draws a new tail, short, elegant, with a ring; the cat tries it, swings it left and right, is satisfied. Hold: the eraser on the half-gone tail, crumbs, the cat looking at it, the longest beat.
Focus: THE ERASER: big, in front, clearly at work: line there, line gone, crumbs.
Avoid: writing on the sleeve, letters or sums on the paper, a real cat, damage to the paper.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
