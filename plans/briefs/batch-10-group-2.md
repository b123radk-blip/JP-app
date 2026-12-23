Folder: /home/claude/work/c10/q-news-studio (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ニュース "news", noun, card w1091500, scene q-news-studio
- ここ "here; this place", pronoun, card w1288810, scene q-sit-here
- 鶏肉 "chicken meat", noun, card w1253020, scene q-chicken-skewers

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# ニュース "news", noun: q-news-studio
The card's sentence, which the scene must show: テレビで今日のニュースを見ました。 "I watched today's news on TV."
[characters] A television news studio, seen from behind and beside the camera: in front, dark and big, a studio camera on its stand with a small red lamp; beyond it, in bright light, a curved desk where a NEWS presenter sits (toy, adult, bun or sidepart, dark-blue jacket, papers in the hands), and behind her a huge curved picture wall. She straightens her papers, looks into the camera, speaks calmly (small mouth and head movements, one hand turns up). On the wall the pictures change with a soft slide, drawn by a shader, with a turning globe between them: a rocket rising on its flame; a storm whirl over the sea seen from space; a runner breaking the tape. Each time a small picture also lands in the corner beside her head. At the end the globe turns behind her, she nods. Hold presenter, globe wall, camera, the longest beat.
Focus: NEWS: presenter at a desk with world pictures behind her and a camera before her.
Avoid: writing or fake writing, real people or places, disasters with victims, a plain living-room television (another card), a weather map with letters.

# ここ "here; this place", pronoun: q-sit-here
The card's sentence, which the scene must show: どうぞ、ここに座ってください。 "Please, sit here."
[characters] A long, empty park bench or a row of eight identical wooden seats in a small open-air theatre at dusk, all in blue half-light. In the middle sits an old lady (toy, elder, glasses, shawl), close to us. A dog (toyDog) stands at the far right end and looks about: sniffs one seat, jumps on the wrong one far from her, looks at her: she shakes her head softly, smiles, and pats the seat right beside herself twice with her flat hand, then points straight down on it with her finger: HERE. With each pat a warm round light grows on that very seat. The dog tilts its head, trots over, hops up exactly into the light, turns round once and sits, leaning against her. Hold: lady with her hand on the lit place, dog in it, the other seats dark, the longest beat. Then it hops down again.
Focus: HERE: the one place next to the speaker, lit, touched and pointed at.
Avoid: arrows, a map pin, a cross on the ground, more people, the dog hiding the place.

# 鶏肉 "chicken meat", noun: q-chicken-skewers
The card's sentence, which the scene must show: 鶏肉を炭で焼いています。 "I'm grilling chicken over charcoal."
[real object] A long, narrow charcoal grill of a Japanese street stall at night, close up: glowing red coals breathing under a grate, a small fan of smoke. On it lie five bamboo skewers with plump pieces of CHICKEN, alternating with green spring onion: first pale and raw-pink, then as they turn by themselves, one after another with a neat quarter turn, they go white, golden, brown, with dark grill marks, and shine; fat drips, small flames lick up and go; a brush dips into a clay pot and paints dark, glossy sauce along them. Beside the grill, on a wooden board, lies a whole golden roast drumstick; on the paper lantern above only a simple painted hen in red (no writing). At the end one finished skewer rises and turns in the light, steaming, a drop of sauce running. Hold it, the longest beat. Then all turn pale again softly.
Focus: CHICKEN MEAT: the pieces must read as chicken (drumstick, hen on the lantern help), juicy, large.
Avoid: a living hen near the fire, blood, a hand, writing, a big blaze.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
