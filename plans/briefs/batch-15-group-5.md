Folder: G:/AI/JP-app/.cache/scenes/r15/q-riverbank-uniforms (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- 高校生 "senior high school student", card w1283510, scene q-riverbank-uniforms
- 通う "to go to and from (a place)", card w1432850, scene q-boat-to-school
- 校長 "principal; head teacher", card w1279590, scene q-principal-speech

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# 高校生 "senior high school student": q-riverbank-uniforms
The card's sentence, which the scene must show: 高校生が夕日を見ています。 "High school students watch the sunset."
[cinematic] A grassy river embankment in late summer sun, everything gold and long shadows; behind it a wide glittering river and a railway bridge on which a small train crosses once. Three high school students of about seventeen (toy with adult proportions, tall and slim; two boys, one girl; school uniform: white short-sleeved shirts, loosened navy ties, dark trousers, dark skirt to the knee) sit in a row on the slope after school, seen half from the side: one with a baseball bat and a bag beside him, one with a guitar case, the girl with a pile of books and a canned drink. A bicycle leans at a post. One throws a pebble, one plays a few chords in the air, the girl shows something on the horizon; all fall silent and look into the sun, hair and ties moving in the wind. Hold: the three in uniform with their school bags against the big orange sun, the longest beat.
Focus: HIGH SCHOOL STUDENTS: nearly grown up, uniform with tie, school bags and club things. The three are large.
Avoid: little children with satchels, a classroom or school gate (other cards), romance as the theme, smoking, phones.

# 通う "to go to and from (a place)": q-boat-to-school
The card's sentence, which the scene must show: 私は船で学校に通っています。 "I go to school by boat."
[landscape] A quiet bay like a stage model: on the right a small island with one house and a jetty, on the left the shore with a little wooden school with a clock tower and its own jetty; mountains behind. A tiny old ferry boat with an open deck, blue and white, with a girl (toy, child, satchel, yellow hat) standing at the bow and an old skipper at the wheel goes from the house to the school in fresh morning light, and back at dusk with its lantern lit. Again: over in spring with petals on the water; back. Over in summer under towering clouds; back in warm evening light. Over in falling snow, she in a red scarf; back under stars. Each crossing is quicker than the one before, the boat's wake draws the same line on the water every time, like a well-worn path. Hold: the boat with her in the middle of the bay between house and school, the longest beat.
Focus: TO GO TO AND FRO regularly: the same way between the same two places, again and again, only light and season change.
Avoid: a storm, one single journey, a tunnel (the kanji's card), a flicker of day and night: changes are soft.

# 校長 "principal; head teacher": q-principal-speech
The card's sentence, which the scene must show: 校長先生の話は長いです。 "The principal's speech is long."
[characters] Dry humour. A school yard with a plain white school building and a flagless pole, morning. On a raised wooden platform with three steps behind a lectern with a microphone stands the principal (toy, elder, bald with grey sides, moustache, glasses, dark three-piece suit with a gold watch chain and a white flower in the lapel), large, one finger raised, and speaks with quiet pleasure, page after page of a high pile. Before him, seen from behind and smaller, three rows of pupils in caps stand straight. The sun wanders over the sky, shadows turn and grow long. A pupil's knees give a little; another sways; a snail creeps the full length of the platform's edge; a spider has spun a web between microphone and lectern; leaves settle on his shoulders. The sky is golden. He turns the last page, everyone breathes in with hope: he takes a second pile from beneath the lectern. Hold: him speaking on his platform above the drooping rows, the longest beat.
Focus: THE PRINCIPAL: the head of the school: elderly, dignified, above everyone on his platform before the school. He is by far the biggest figure.
Avoid: shouting or scolding, writing on pages, a company president, a lesson at a blackboard.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
