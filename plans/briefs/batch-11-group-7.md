Folder: /home/claude/work/c11/q-come-on (work only there). FOUR cards by one builder, in this order; they are a family:
- さあ "come on; now then", card w1005110, scene q-come-on
- じゃ "well then", card w1005900, scene q-well-bye
- では "well then; now (let us begin)", card w1008450, scene q-lets-begin
- それでは "well (I will be going now)", card w1406050, scene q-taking-leave

Four little words with which one starts or ends something. Four different places. Toy people as actors, adults.

What they share (place, people, props) goes into ONE parts file, q-come-on-parts.js, used by all; each scene has its own <scene>.js (and its own -parts.js if it needs one). They must still be told apart at a glance: different light, different sky, different picture.
Finish one card completely (write, check, fix, `--final`, commit with the word as message) before the next. The last deserves as many looks at its picture sheet as the first. The key moment, the picture that says the word, is held at least 2 s and is large. Aim for 8 to 12 tool calls a card.
These are small words: their meaning lies in WHERE things are and in clear, big gestures: arms and heads must be read from the seat; people at least 0.6 u tall unless the scene says otherwise. Not a nursery: good light, real materials, dry humour.
The sentences below are put on the cards later; leave the ones in the card files alone. No writing, question marks or thought bubbles.

# さあ "come on; now then": q-come-on
The card's sentence, which the scene must show: さあ、出かけましょう。 "Come on, let's go out."
[characters] A hallway in the morning, coat hooks, umbrella stand. A dog (toyDog) dances before the closed front door, leash in its mouth, tail whirling. The man (toy, scarf, boots) still sits on the step tying his shoe, slow; the dog pulls his sleeve; he slaps both hands on his knees, stands up, swings his arm in a big, inviting circle from inside to outside: COME ON!, pulls the door wide: blinding-soft spring light, hills, blossom, a path; wind blows in petals; he points forward with his whole arm, one foot already over the step, the dog shoots out, comes back, circles him. Hold: open door, forward-pointing arm, dog leaping, the longest beat.

# じゃ "well then": q-well-bye
The card's sentence, which the scene must show: じゃ、また明日。 "Well then, see you tomorrow."
[cinematic] A quiet crossroads in the blue hour, one street lamp. Two friends (work clothes, bags) come walking and talking up to the lamp, where their ways part; they stop, one looks at her watch-less wrist, lifts a hand: WELL THEN; both take a step backward, wave at shoulder height, turn, go off left and right, each into her own street with lit windows at its end; after three steps both turn round at the same moment and wave once more. Hold: both under the lamp half turned away, hands raised, ways parting, the longest beat.

# では "well then; now (let us begin)": q-lets-begin
The card's sentence, which the scene must show: では、始めましょう。 "Well then, let's begin."
[cinematic] A concert hall, dark, seen from beside the conductor. An orchestra as a half circle of dim shapes with gleaming instruments (violins, cellos, a harp, a drum; four or five instanced or simple figures). They still tune, bows move in disorder, heads turn. The conductor (toy, tailcoat, white hair) steps up on his stand, bows, turns to them, taps the desk with his baton twice, and raises both arms, very slowly: NOW THEN: every head turns to him, every bow lifts at the same moment and stops in the air, the light gathers on him, silence, he breathes in; then his arms fall and all bows move as one, warm light spreads over the orchestra. Hold the breathless moment with raised arms and raised bows, the longest beat.

# それでは "well (I will be going now)": q-taking-leave
The card's sentence, which the scene must show: それでは、失礼します。 "Well, I'll be going now."
[characters] A tidy Japanese living room with straw mats, a low table with two empty tea cups, a hanging picture, evening sun through paper doors. A guest in a dark suit sits upright on a cushion across from an old host in a kimono-like robe. The guest sets down his cup, lays both hands on his thighs, a short nod: WELL THEN; rises, takes his briefcase, bows deep; the host bows; the guest walks backward to the sliding door, bows again, slides it open, steps out, bows once more in the gap, smaller, and slides it slowly shut, his bowing shadow still on the paper. Hold: guest bowing at the open door with his case, host bowing by the table, the longest beat.

Work: first read /home/claude/jp-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Keep the scene right of the word: nothing at x < 0.12. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. The machine is slow and shared: command timeouts of 5 minutes, nothing in the background.
