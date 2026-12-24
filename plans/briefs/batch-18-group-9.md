Folder: G:/AI/JP-app/.cache/scenes/r18/q-futon-closet (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 押し入れ "closet; (built-in) wardrobe", card w1589110, scene q-futon-closet
- 忘れ物 "lost article; thing left behind", card w1519230, scene q-lost-property
- エスカレーター "escalator", card w1028580, scene q-escalator-dog

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 押し入れ "closet; (built-in) wardrobe": q-futon-closet
The card's sentence, which the scene must show: 布団を押し入れに入れました。 "I put the futon away in the closet."
[characters] Dry humour. A Japanese room in the morning: straw mats, paper window with sun, and along the back wall, large, a built-in CLOSET with two wide sliding doors of cream paper with a fine bamboo pattern and round dark finger pulls. A mother (toy, adult, apron, ponytail) slides one door aside: inside, a deep cupboard with one shelf at half height: above blankets and pillows, below a fan, boxes, a rolled carpet. She folds the mattress in three, whoomp, lifts it, up; the quilt, up, presses it with her shoulder; The door slides open a crack from inside, a small hand comes out, takes the comic book from the floor and vanishes. She opens it with one pull: on the upper shelf on the fresh bedding lies her son (toy, child, pyjamas) with a torch and a cat, quite at home. Hold: the open closet with the two shelves, bedding above, she pushing the futon in, the longest beat.
Focus: THE CLOSET for bedding: sliding doors, deep, one shelf in the middle, futon inside.
Avoid: a wardrobe with hinged doors and clothes hangers, a bed, a small room, fear or being locked in.

# 忘れ物 "lost article; thing left behind": q-lost-property
The card's sentence, which the scene must show: 駅には忘れ物がたくさんあります。 "The station has lots of lost property."
[real object] Dry humour. The lost-property office of a railway station: On the shelves, each with a small blank paper tag on a string, sit the THINGS LEFT BEHIND: at least nine umbrellas in a stand, single gloves in a row like birds, hats, a teddy bear, a violin case, a set of false teeth in a glass, a wooden leg of a table, a trombone, a cactus, a goldfish in a bowl that swims round. The clerk (toy, elder, peaked cap, sleeve protectors) brings in the newest on a trolley: a stuffed crocodile; A man rushes in from the right, points: his briefcase; it is handed over; he bows, hurries off: and on the counter lies his hat. The clerk looks at the hat, looks after him, sighs, ties a tag on it. Hold: the full shelves with all the odd tagged things, clerk with the hat in his hand, the longest beat.
Focus: THINGS LEFT BEHIND: many different forgotten objects, each tagged and waiting for its owner. The hat on the counter shows how it happens.
Avoid: writing on tags, a shop with prices, a thief, one single umbrella (the kanji's card).

# エスカレーター "escalator": q-escalator-dog
The card's sentence, which the scene must show: 犬がエスカレーターに乗っています。 "A dog is riding the escalator."
[real object] Dry humour. A department store or station in clear cool light: large in the picture an ESCALATOR seen exactly from the side, running up from the lower left to the upper right: silver ribbed steps that come out flat at the bottom, rise, become stairs, and flatten out at the top; black rubber handrail gliding along over a glass side with a steel edge; It runs evenly all the time. A small, very upright dachshund with a red lead (nobody at the other end) waits at the bottom, lets one step pass, lets another pass, hops on with a neat jump and sits down. It rides up through the picture, looks straight ahead like a business man. At the top it hops off just in time, turns round, trots to the other side, and is back at the bottom. Hold: the dog sitting on its step half way up, steps and handrail moving, the longest beat.
Focus: THE ESCALATOR: moving steps, handrail, slope, unmistakable, filling the picture.
Avoid: paws or lead caught, an ordinary staircase, a lift (another card), writing.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
