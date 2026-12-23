Folder: /home/claude/work/c12/q-turn-page (work only there). THREE cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- ページ "page", card w1120410, scene q-turn-page
- ドア "door", card w1087820, scene q-red-door
- 開 "to open", card 958b, scene q-push-open

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.
The sentences below are put on the cards later; leave the ones in the card files alone.

# ページ "page": q-turn-page
The card's sentence, which the scene must show: 本のページをめくります。 "I turn the pages of the book."
[surreal] A huge, old, beautiful book lies open on a reading desk in dark, warm light, cream PAGES with gilded edges, slightly curved. A breeze lifts the corner of the right page, it bends in a long, soft arc, light shining through the paper, and turns over: and out of the fresh double page rises, cut from paper like a pop-up, a mountain with a village; next page: it folds flat, a new one turns, a sailing ship on paper waves rises; next page: a forest with deer. Each page's turning is slow, big and near. Hold: the page standing upright in the middle of its turn, light through it, with the ship behind, at least 2 s, and the last open pages.
Focus: PAGE: the single leaf of paper in its turn.
Avoid: writing (thin grey lines at most), a magazine, a hand.

# ドア "door": q-red-door
The card's sentence, which the scene must show: 赤いドアを開けました。 "I opened the red door."
[surreal] Played straight. In the middle of a quiet green meadow under a grey sky stands, all alone, without a wall or house, a DOOR: bright red, panelled, with a brass knob, a knocker and a white frame, a doormat before it. Grass sways round it; a sheep walks once behind it from one side to the other, to show there is nothing there. The knob turns, the door opens slowly toward us: and through it one sees not the meadow but a dazzlingly blue summer sea with white sails and a beach; light, a gull and some spray come out through the frame, a wave rolls up to the threshold and wets the mat. The sheep looks in. Hold: the open red door with the sea in it, the longest beat. Then it closes with a soft click.
Focus: the DOOR: 0.95 u high. The sea lives only inside the frame (stencil or a shader plane with parallax).
Avoid: a gate, a white-out.

# 開 "to open": q-push-open
The card's sentence, which the scene must show: ぐいと押すとドアは開いた。 "With a firm push, the door opened."
[cinematic] The card's kanji 開 shows two door wings. A dim stone hall: a gigantic two-winged metal door, twice as high as a man, with round bosses and bands, tightly shut, dust on it. A small man (toy, work clothes, rolled-up sleeves) stands before it, puts one hand on it, both hands, his shoulder, digs in his feet, slides back, spits in his hands, takes a run, and pushes with all his body, legs straight: a crack: a hair-fine line of gold light from top to bottom; he pushes: both wings swing slowly apart, the light widens over him and over the floor, dust dances; beyond lies a wide, bright morning valley. He stands in the light, arms still stretched out. Hold: both wings wide OPEN, him small in the light, the longest beat.
Focus: OPENING: from shut dark to open bright.
Avoid: a temple gate or wooden house door, white-out.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
