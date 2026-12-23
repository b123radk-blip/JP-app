Folder: /home/claude/work/c7/q-bread-tear (work only there). THREE cards by one builder, in this order. They have nothing to do with each other: each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- パン "bread", noun, card w1103090, scene q-bread-tear
- 本棚 "bookshelf", noun, card w1522980, scene q-bookshelf-fly
- まっすぐ "straight (ahead)", adverb, card w1580600, scene q-straight-road

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The third deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# パン "bread", noun: q-bread-tear
The card's sentence under the scene, which the scene must show: 焼きたてのパンは中が柔らかいです。 "Freshly baked bread is soft inside."
[real object] A rustic country LOAF, big, oval, scored in a leaf pattern, deep golden brown to dark on the ridges, dusted with flour, on a floured oak board, dark background, warm light from behind and the side, a linen cloth, a few ears of wheat. It steams. Two hands (left and right, light flour on them) take it at both ends, press, and tear it slowly in the middle: the crust cracks along the score, flakes jump, the soft white inside stretches in strands, then lets go, and thick steam rolls out of the open halves. The halves are turned a little toward us so that one looks straight into the airy, irregular holes of the crumb. Hold the two open halves, white and steaming, the longest beat. Then the halves close softly (a fade) to the whole loaf.
Focus: BREAD: crust and crumb: a real, uneven, blistered crust (colour and bumps by shader noise and geometry) and an open crumb with big and small holes in cream white, not foam and not cheese. Loaf about 0.8 u wide.
Avoid: a toaster, slices in a bag, a cake look, a stone look, fingers sinking through the crust, faces.

# 本棚 "bookshelf", noun: q-bookshelf-fly
The card's sentence under the scene, which the scene must show: 本棚に本がきれいに並んでいます。 "Books are neatly lined up on the bookshelf."
[surreal] Played straight, a quiet library mood: a tall, solid BOOKSHELF of dark walnut with four boards, a cornice and a plinth, a brass picture lamp on top, a rug, an armchair's edge or a small ladder beside it. It is empty. Then books come flying in from the right and from above, calm as birds, their covers beating slowly like wings; each one closes, turns, slides spine outward into its place and stands. Row after row fills, faster and faster, in lovely worn colours (oxblood, bottle green, navy, ochre, cream) with gold bands, different heights and thicknesses, two or three leaning, one lying flat on top of others. The last one flies in, finds the only gap, pushes in and is level with the rest. The lamp comes on. Hold the full shelf in warm light, the longest beat. Then the books slip out again in a quick, quiet wave or fade.
Focus: BOOKSHELF: large (about 1.0 u high, 0.75 wide), true wood, the full rows of spines read at once. Books as instanced meshes with rounded spines and cream page blocks; at most 60 to 70.
Avoid: writing on spines (gold lines only), a shop, magic sparkles, a wobbling or breaking shelf, books passing through boards.

# まっすぐ "straight (ahead)", adverb: q-straight-road
The card's sentence under the scene, which the scene must show: この道をまっすぐ行くと、海に出ます。 "Go straight down this road to the sea."
[landscape] A wide green plain in summer as a model landscape, seen from above and behind: in front a fork. One road goes off to the left and winds in many loops over the fields; the other, pale and sharp with a white centre line, runs ruler-STRAIGHT away from us to the horizon, where the blue sea glitters under a small white sun, with a lighthouse exactly at its end. Fields in different greens and yellow, a few round trees, tiny farmhouses, cloud shadows drifting. Two small cars start side by side at the fork: a blue one takes the winding road and swings left and right and left without getting on; a red one drives straight, never turning, smaller and smaller, down to the sea, and stops at the lighthouse whose lamp lights up. The blue one is still in its loops halfway. Hold: the straight road like a drawn line to the bright sea, the longest beat. Then both cars fade and start again.
Focus: STRAIGHT: the one perfectly straight pale line in the middle of the picture against the tangled one beside it, leading the eye to the sea. The plain leans well toward the viewer; perspective makes the road narrow with distance.
Avoid: arrows, signs, a race feeling, a road through a town, the winding road crossing the straight one more than at the fork.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
