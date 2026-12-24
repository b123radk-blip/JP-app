Folder: G:/AI/JP-app/.cache/scenes/r18/q-mascot-job (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- アルバイト "part-time job; side job", card w1019420, scene q-mascot-job
- 中学校 "junior high school; middle school", card w1423650, scene q-floor-cloth-race
- 昼休み "lunch break; noon recess", card w1426290, scene q-digger-naps

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# アルバイト "part-time job; side job": q-mascot-job
The card's sentence, which the scene must show: 着ぐるみのアルバイトをしています。 "I work part-time in a mascot costume."
[characters] Dry humour. A square before an amusement park on a hot summer day: In the middle a giant fluffy pink rabbit mascot (a costume, head as big as an armchair, fixed happy grin, dungarees) hands out balloons, waves with both paws, dances three steps, is hugged by two small children. A round clock on a post without figures reaches the hour, a chime: the rabbit walks round the corner of the cart, sits down heavily on a box, takes hold of its own head with both paws: and lifts it OFF: inside, small and red in the face, is a student with glasses and hair stuck to his forehead (toy, about twenty). The park's manager comes, puts a small brown envelope into his paw, he bows, pats it, opens a thick text book on the rabbit's knee. Hold: him in the costume's body, rabbit head beside him, envelope and book in his paws, the longest beat.
Focus: PART-TIME JOB: a student who earns a little money with a funny job for a few hours: costume, pay envelope, study book.
Avoid: a known mascot, horror, children seeing him without the head, writing or signs on the envelope.

# 中学校 "junior high school; middle school": q-floor-cloth-race
The card's sentence, which the scene must show: 中学校ではみんなで掃除をします。 "At junior high, everyone helps clean."
[characters] Dry humour. The long wooden corridor of a Japanese JUNIOR HIGH SCHOOL after lessons: a row of windows with a sports ground and a chestnut tree behind, on the other side a sliding classroom door with a pane, shoe lockers at the end, buckets, brooms. Pupils of about thirteen (toy, between child and adult; dark stand-up collar uniforms and sailor collars with a white scarf, headscarves tied on for cleaning, indoor slippers with a coloured toe): three kneel in a row, hands on folded floor cloths, bottoms up like sprinters, side by side at one line. A girl with a broom lifts it like a starting flag. Off! They push their cloths along the boards at full speed, legs running, leaving three shining wet stripes. The one in front brakes too late, slides past the end into the pile of buckets. Hold: the three racing towards us with their cloths, stripes shining behind, the longest beat.
Focus: JUNIOR HIGH SCHOOL: uniforms, about thirteen, school corridor with classroom door; they clean their own school together.
Avoid: small children with satchels, older students at sunset (another card), a principal, punishment, skirts riding up: the girls stand with broom and duster.

# 昼休み "lunch break; noon recess": q-digger-naps
The card's sentence, which the scene must show: 昼休みは機械も休みます。 "At lunch break even the machines rest."
[characters] Dry humour. A building site under a high midday sun: brown earth, a half-built brick wall, planks, a crane far behind. A big yellow excavator digs, a road roller goes to and fro, a cement mixer turns, a man hammers, dust, everything shakes in the same rhythm. A steam whistle on a post puffs a white cloud: noon: and everything stops in the middle of its movement. Stillness, a lark. Three workers (toy, adult: helmets, overalls, one woman) sit down in a row on a stack of planks in the shade, set down their helmets, unpack wrapped lunch boxes and flasks. And behind them the machines rest too: the excavator lays its long arm down on the earth, folds in its bucket like a head on its paws and its lamps close slowly like eyes; the roller leans against it. Hold: people eating in a row, the machines asleep behind them, sun straight above, the longest beat.
Focus: LUNCH BREAK: work, stop, rest and eat at noon, work. The packed lunches and the sleeping digger are both clear.
Avoid: danger or accident, an office, a school canteen (another card), writing on machines, a clock with figures.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
