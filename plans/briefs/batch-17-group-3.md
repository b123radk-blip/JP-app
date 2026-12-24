Folder: G:/AI/JP-app/.cache/scenes/r17/q-night-concert (work only there). 3 cards by one builder, in this order. Each gets its own look, its own two files (<scene>.js and <scene>-parts.js) and the full care of a card built alone.
- コンサート "concert", card w1051970, scene q-night-concert
- アナウンサー "announcer; presenter", card w1017330, scene q-announcer-in-storm
- 新聞社 "newspaper company", card w1362400, scene q-printing-house

Finish one card completely (write, check, fix, `--final`, commit with the word as message) before you write the next. The last deserves as many looks at its picture sheet as the first: usually 3 to 5 rounds for each card. The aim of 10 to 14 tool calls is per card.

# コンサート "concert": q-night-concert
The card's sentence, which the scene must show: 夏の夜のコンサートに行きました。 "I went to a concert on a summer night."
[cinematic] A big open-air stage at night. At first dark: only the outlines of a roof truss, loudspeaker towers, and in front the black silhouettes of many heads and shoulders, a murmur. One spotlight falls: a singer (toy, adult, long hair, silver jacket) at a microphone stand with a red electric guitar, behind her a drummer at a shining kit and a man at the keyboards. She lifts the arm: beams of light in violet, gold and turquoise open like a fan above the stage and swing slowly, haze glows, the drums beat, and the crowd raises its arms: hundreds of little lights sway left and right in the same slow time like a field. She holds the microphone out to them; they sing. Paper snippets of gold sink down over all. Hold: the lit stage with the band in the middle, the sea of raised hands and lights in front, the longest beat.
Focus: A CONCERT: musicians on a stage AND an audience before them. Singer and guitar large and bright, crowd as dark foreground.
Avoid: fast strobe or flashes, an orchestra with a conductor (another card), known musicians, more than 150k triangles: the crowd is simple silhouettes.

# アナウンサー "announcer; presenter": q-announcer-in-storm
The card's sentence, which the scene must show: アナウンサーが風の中で話しています。 "The announcer is speaking in the wind."
[characters] Dry humour. A sea wall in a gale, grey-green sea with white spray leaping up behind, a bent palm, torn clouds. In the middle stands a television ANNOUNCER (toy, woman, yellow raincoat over a neat blouse with a bow, perfect smooth hair, a small ear piece) with a big microphone with a blue foam ball in her hand, very upright, and speaks into the camera calmly and pleasantly as if in a studio. Left in front, seen from behind, the cameraman with a big shoulder camera with a red lamp, held by a rope round his waist. She goes on speaking. Her hair stands out sideways like a flag; her feet leave the ground, she holds on to a lamp post with one hand, lies flat in the air, and goes on speaking into the microphone, calm. She lands, smooths her hair, bows. Hold: her in the wind before camera and spray, microphone at her mouth, the longest beat.
Focus: THE ANNOUNCER: a person whose job is speaking to the public: microphone, camera with red lamp, professional calm.
Avoid: a news desk (another card), fear or injury, writing, a typhoon seen from above (another card).

# 新聞社 "newspaper company": q-printing-house
The card's sentence, which the scene must show: 新聞社は夜も忙しいです。 "A newspaper office is busy at night too."
[cinematic] A city street at night, wet and dark; in the middle an old stone corner building, cut open at the front like a doll's house, the only house with every window lit: a NEWSPAPER company. Top floor: an editor with an eye shade and rolled sleeves, two reporters at desks with lamps and telephones, papers flying from hand to hand, a photographer hangs wet pictures on a line. In the basement, huge, the printing press: big steel cylinders turn, a wide white band of paper races up, over and down in loops, is cut and folded, and finished newspapers (pictures and grey lines, no letters) ride out in a long overlapping row on a belt. At the door they are tied into bundles and thrown on to a small van; it drives off as the sky turns pink. Hold: the cut-open house in full work, desks above, roaring press below, papers streaming out, the longest beat.
Focus: NEWSPAPER COMPANY: a firm that makes newspapers: writing above, printing below, a folded newspaper large and clear at the exit.
Avoid: readable letters, a shop selling papers, a television studio, people in danger at the machine.

Work: first read G:/AI/JP-app/.claude/agents/scene-builder.md and follow that version where it differs from yours. Leave the sentences on the cards alone. Keep the scene right of the word: nothing at x < 0.12. Indoor scenes have a floor, and people stand on it. Check the loop once with `--n 12` when it is nearly done, looking for stiff or odd moments between the poses. Other builders share the machine: command timeouts of 5 minutes, nothing in the background.
