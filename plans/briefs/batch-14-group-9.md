Folder: G:/AI/JP-app/.cache/scenes/r14/q-dog-president (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 社長 "company president; manager", card w1322920, scene q-dog-president
- 会話 "conversation; talk", card w1198880, scene q-talk-catch
- 教会 "church; congregation", card w1237030, scene q-church-hill

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 社長 "company president; manager": q-dog-president
The card's sentence, which the scene must show: うちの社長は犬です。 "Our company president is a dog."
[surreal] Dry humour, played completely straight. The corner office on the top floor: floor-to-ceiling windows with a skyline in evening light, a thick carpet, a gigantic dark desk with a brass lamp, a pen stand, a telephone and one silver bone on a cushion; behind it a high-backed black leather chair, turned away from us. Two employees in dark suits, a woman with a folder and a man with a chart that shows a rising red line, come in, stop before the desk and bow deeply. The chair turns round, slowly: in it sits a bulldog in a pin-stripe jacket with a silk tie, upright, paws on the desk, and looks at them for a long time. They hold their breath. He looks at the chart. He presses one paw on an ink pad and stamps the paper with his paw print. They bow, even deeper, and withdraw backwards. The chair turns back to the skyline. Hold: the bulldog in his great leather chair behind the giant desk, both employees bowing before him, the longest beat.
Focus: the COMPANY PRESIDENT: the biggest chair, the biggest desk, the view, everybody bows. The dog is central, dignified and well lit.
Avoid: writing on chart or door, an office tower from outside (the kanji's card), a cute puppy, tricks.

# 会話 "conversation; talk": q-talk-catch
The card's sentence, which the scene must show: 二人の会話が続きます。 "The two keep the conversation going."
[surreal] A Japanese saying taken literally: a conversation is a game of catch. A quiet grass bank by a river at the golden hour. Two old friends stand opposite each other, some steps apart: a woman of about sixty with short grey hair and a blue coat on the left, a man with a brown hat and cardigan on the right, each with a worn leather baseball glove on one hand. She opens her mouth, and a round, softly glowing white speech bubble comes out; she takes it like a ball and throws it over in a high calm arc. He catches it in his glove, listens to it at his ear, laughs, and his answer pops out, a warm yellow bubble; he throws it back. To and fro, white, yellow, white, yellow, now quicker, with a small spin; once one comes so low that he only just gets it; both laugh. Hold: a bubble in the middle of its arc between the two, she leaning forward to wait, he still with his arm out, the longest beat.
Focus: CONVERSATION: words go to and fro between two people, each in turn. The bubble is large, bright and always easy to follow, with the little tail of a speech bubble.
Avoid: writing or pictures in the bubbles, a telephone, both talking at once, a real ball, a quarrel.

# 教会 "church; congregation": q-church-hill
The card's sentence, which the scene must show: 丘の上に教会があります。 "There is a church on the hill."
[landscape] A green hill by the sea on a Japanese island, late afternoon after rain, a winding path with a low stone wall and a few camellia bushes with red flowers. On the top stands a small white wooden church with a slate-blue pointed tower, an open belfry, a simple cross at its tip, a round rose window over the double door and three tall arched windows in the side. Clouds move away, the sun strikes the hill, and the church lights up. The bell in the tower begins to swing, slowly, then fully; white doves fly up out of the belfry and circle once. The doors open by themselves, warm candle light falls down the steps, and through the coloured glass of the side windows long patches of red, blue and gold fall on the grass and wander with the sun. Hold: the white church on its hill, bell swinging, coloured light on the grass, the longest beat. Then dusk; the windows glow from inside.
Focus: the CHURCH: tower, cross, bell, arched coloured windows; seen whole and slightly from the side, clear against the sky.
Avoid: a wedding (another card), graves, a castle, a school, people.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
