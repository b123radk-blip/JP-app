Folder: /home/claude/work/c11/q-what-kind-dog (work only there). THREE cards by one builder, in this order; they are a family:
- どんな "what kind of", card w1009330, scene q-what-kind-dog
- こんな "this kind of; like this", card w1004880, scene q-this-big-fish
- 皆さん "everyone (polite address)", card w1202170, scene q-hello-everyone

Two words about kinds, one greeting. Three places.

What they share (place, people, props) goes into ONE parts file, q-what-kind-dog-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# どんな "what kind of": q-what-kind-dog
The card's sentence, which the scene must show: どんな犬が好きですか。 "What kind of dog do you like?"
[characters] A sunny park meadow, a dog lady with a bundle of leashes. In a row sit five very different DOGS, all facing us: tiny with huge ears; long as a sausage with short legs; big and shaggy so that no eyes are seen; tall, thin, grey and elegant; round and white like a cloud (own smooth models or toyDog changed strongly in shape). A man walks along the row, bends to each: each shows its own way: the tiny one hops, the long one rolls over, the shaggy one shakes, the tall one crosses its paws, the round one bounces. The lady opens her hand along the row, asking: WHAT KIND? He stands back, finger on his chin, looks from one to the next. Hold: five different dogs in one row, man wondering, the longest beat.

# こんな "this kind of; like this": q-this-big-fish
The card's sentence, which the scene must show: こんなに大きい魚でした。 "The fish was this big!"
[characters] Dry humour. A fishermen's pub, wooden table, net on the wall, lamp. A fisherman (yellow oilskin, beard) tells his story to two friends: holds his hands apart: LIKE THIS; the friends lean in; he spreads them wider: like this!; gets up on the bench, stretches his arms as wide as they go: SUCH a fish!; between his hands a huge, shimmering, see-through fish of light grows with each move, as he sees it in his mind. Behind him his wife comes in and lays the real fish on the table: no longer than a finger. All look at it, at his arms; he slowly brings his hands together to its true size. Hold: him with widest arms and the great glowing fish between his hands, the longest beat.

# 皆さん "everyone (polite address)": q-hello-everyone
The card's sentence, which the scene must show: 皆さん、こんにちは。 "Hello, everyone."
[cinematic] A small theatre, seen from the back of the stage over the shoulder of the speaker or from the side so that both are seen: a woman in a bright blue dress steps into the spotlight before a full, dark house: rows and rows of heads (instanced, 40 to 60, different colours). She opens both arms wide, from one end of the rows to the other, takes them all in, and bows: EVERYONE. As her open hands sweep over the hall, row after row lights up warm, faces turn up, and all wave back with one hand, a wave that runs from left to right through the whole house. Hold: her open arms before all the lit, waving people, the longest beat. All means all: nobody stays dark.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
