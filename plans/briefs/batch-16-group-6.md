Folder: G:/AI/JP-app/.cache/scenes/r16/q-new-year-mochi (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 正月 "New Year", card w1377030, scene q-new-year-mochi
- 近所 "neighbourhood; neighborhood", card w1242350, scene q-over-the-fence
- 今夜 "this evening; tonight", card w1289520, scene q-tent-tonight

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 正月 "New Year": q-new-year-mochi
The card's sentence, which the scene must show: 正月に餅を焼きました。 "We grilled rice cakes at New Year."
[real object] New Year's morning in an old Japanese house, seen close up. Behind through an open sliding door the first sun of the year rises red over snowy hills, straight from the horizon. On the left in the alcove the New Year offering: two round white rice cakes one on the other on a wooden stand with a small orange with a leaf on top, beside it bamboo and pine in a straw-bound pot. In front a round clay charcoal grill with a wire net and glowing coals; on it four square white rice cakes. A hand with long cooking chopsticks turns one: golden stripes. Then they begin to swell: one gets a bubble, the skin cracks, it puffs up into a fat white balloon, leans on its neighbour, slowly breathes out; the next one follows, steam rises in the sun. Chopsticks lift one, a long white string stretches. Hold: puffed-up rice cakes on the grill before the red first sun, offering and pine beside it, the longest beat.
Focus: NEW YEAR in Japan: first sunrise, the two-storey rice cake with orange, pine and bamboo, and the swelling mochi, all in one picture.
Avoid: fireworks, champagne, a calendar, writing, a flag; the grill must not hide the sun.

# 近所 "neighbourhood; neighborhood": q-over-the-fence
The card's sentence, which the scene must show: 近所の人に野菜をあげました。 "I gave some vegetables to a neighbour."
[characters] Dry humour. Three small houses in a row, different roofs, three little gardens side by side with low wooden fences between them, evening sun, seen from in front like a stage. In the left garden an old man (toy, elder, straw hat) has harvested far too many cucumbers. He looks at them, lays an armful over the fence: the neighbour in the middle (toy, woman, apron) takes them, bows, now has too many cucumbers, disappears, comes back with a jar of pickled ones and a cake, and passes them over the next fence to the right: a young father with a baby on his back takes them, bows, vanishes, comes back with a fish. The fish wanders back over both fences to the left. The old man looks at the fish, bows, disappears, and comes with even more cucumbers. All three laugh over their fences. Hold: the three neighbours at their fences, things passing from hand to hand between the houses, the longest beat.
Focus: THE NEIGHBOURHOOD: houses side by side, people who live next to each other and know each other. All three houses in view.
Avoid: a quarrel, high walls, a single house, a shop.

# 今夜 "this evening; tonight": q-tent-tonight
The card's sentence, which the scene must show: 今夜は庭で寝ます。 "Tonight I'm sleeping in the garden."
[cinematic] A house with a garden; the sky passes in one slow breath from orange to deep night blue. On the lawn stands a small canvas tent; a father and a boy (toy, both in pyjamas, the boy with a stuffed rabbit) carry pillows out of the lit door, bow to the house as if for a long journey, and crawl in. A lantern is lit inside: the tent glows like a paper lamp, their two shadows are big on the cloth: the shadow hands make a dog, a bird. The house's window shows their bedroom: two empty made beds; the cat walks in, looks, and lies down across the best one. Crickets, a hedgehog crosses the lawn, an owl on the ridge pole; one star falls. The lantern goes down to a glimmer. A foot in a striped sock sticks out of the tent. Hold: the glowing tent under the night sky, the empty beds in the window behind, the longest beat.
Focus: TONIGHT: this one night, different from the others: evening becomes night before our eyes, the beds stay empty.
Avoid: the moon as hero or a girl star-gazing (other cards), mountains and camping trip, fear, a campfire.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
