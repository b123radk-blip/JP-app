# Building scenes with Sonnet, cheaply

Claude Sonnet 5.6 builds a finished scene from a tested idea in one go. What costs is not the scene (about 4,000 tokens of
code) but what is loaded before and around it: every step re-reads all of it. So the builder gets one page and four tools.

## The steps, for a batch of about ten words
1. **Ideas as text.** `node scripts/scene-ideas.mjs words 公園 静か ...` prints the list; the agent `scene-ideas` writes four ideas
   a word to `plans/ideas/<batch>.json`.
2. **Blind guess.** `node scripts/scene-ideas.mjs blind plans/ideas/<batch>.json > list.txt`; the agent `scene-guesser` (Haiku) names
   what each teaches; `... score plans/ideas/<batch>.json guesses.txt` picks the first idea guessed at once. No idea guessed: new
   ideas for that word, nothing is built yet.
3. **A folder per word.** Commit, then `node scripts/scene-new.mjs 公園 静か --into ../scenes`.
4. **Build.** The agent `scene-builder` with: the folder, word, card id, scene name (all printed by step 3) and the idea. As many
   at once as the machine has pairs of cores.
5. **Look.** `node scripts/scene-check.mjs <scene>` in its folder: one sheet of the loop. `--blind x.jpg` gives the same without the word,
   for `scene-guesser`.
6. **Bring back.** `node scripts/scene-new.mjs --bring ../scenes/q-park ...`, `npm test`, look, commit.

The agents are in `.claude/agents/`; a session started in this repo has them. (A chat that attached the repo later does not:
give a general agent the page's text instead. It works the same but loads every tool of that chat first.)

## Looks (owner, 2026-12-22)
Not a kids' app, and no single style: real objects close up, cinematic mood, landscapes, graphic shapes, hands, surreal pictures and stylised
characters are all welcome, as the word asks. Only explicit or vulgar things are out, and still nothing low-poly. The idea writer names a look
for every idea and mixes them over a batch; the toy characters are one look among several.

## What counts as clear (owner, 2026-12-22)
The meaning is written on the card. So the question is not "can the word be guessed blind?" but "seeing the word and the scene together, does
a person at once get why, with the meaning as the scene's focus?" The model for this is 欲しい `q-want-watch`: a man who can't leave a lit watch in a
shop window. A blind guesser says "watch"; a person sees that he wants it. A blind guess is a hint: rebuild only when it shows the scene
says something that contradicts the word (早い read as "late"), or when a person looking at word and scene together doesn't get it.

## What was learned (2026-12-22, seven scenes)
- Faces decide what people name. The first 難しい and 早い were guessed "frustrated" and "surprised". Calm faces unless the word is a feeling.
- A quality needs its opposite in the picture (an easy putt beside the absurd hole; one early girl, two on time).
- People on time must be IN their seats when the bell rings, or the scene says "late".
- Shared people: `src/effects/vignettes/toy-people.js` (line-up: vignette `toy-lineup`, page 1-7). About 20,000-34,000 triangles and
  4-5 draw calls each; a frame costs about 0.3 ms of script on a cloud core while moving, under 0.1 ms standing still.
  Not yet tried in the headset: check the frame rate with みんな (five people).

## The lean page, measured (2026-12-22)
| | full brief, 5 scenes | one page, 2 scenes (公園 静か) |
|---|---|---|
| tokens reported at the end | 170,000-187,000 | 110,000 and 125,000 |
| of which loaded before any work (a chat with every tool; about 80,000, from an agent that wrote one small file) | about 80,000 | about 80,000 |
| the work itself | 90,000-107,000 | 30,000 and 45,000 |
| tool calls, minutes | 21-31, 7-15 | 15 and 18, 5 |

The four-tool agent (measured on three scenes in three looks: 声 graphic, 欲しい cinematic, 海 landscape): 73,000-95,000 tokens in all,
7-9 minutes. A guess of three finished scenes: 25,000 (it was 70,000). Haiku: 声 "voice" at once; 海 "lighthouse, sea"; 欲しい "watch, look".
Blind guess of the finished scenes by Haiku: 静か "quiet" at once; 公園 "swing, slide, playground" (a place needs more than its two
biggest things: bench, path or fountain in view).

## Batch 1, the other eight (2026-12-22): 窓 箱 銀行 薬 元気 海 声 欲しい
Haiku's guess of the finished scenes, one guesser each (a small sample: the same scene can get another answer next time):

| word | guess | |
|---|---|---|
| 窓 箱 | window; box | first guess |
| 薬 銀行 | pill, medicine; money, bank | second |
| 声 | breath, air, voice, speak | third, after five versions |
| 海 | wave, dolphin, boat, ocean | fourth; the breaker was lowered once, no change |
| 元気 | happy, jumping | near, not named |
| 欲しい | happy, excited | **not named**, three versions: "yellow, happy", "sad", "happy". Needs a new idea |

- An idea guessed as text can still fail as a picture (欲しい scored 3 of 3 as text). Guess the picture before restyling it: the
  first 声 was thrown out for its looks, then turned out to be the only version named.
- What comes out of a mouth: gold tube = trumpet, thin lines = wind, orange = fire. Mint with the open throat in view works best.
- A wistful face reads "sad", a hopeful one "happy": wanting has to show in something other than the face.
- `scene-new.mjs 海` takes the kanji card when a kanji and a word are written alike, and would replace its scene: give the card id (`w1201190:q-sea-open`).
- `scene-ideas.mjs score` only knows the card's own wording: "energetic" for 元気 (lively) counts as a miss. Read the guesses too.

## Batch 2 (2026-12-22): 町 橋 冬 春 隣 明るい 財布 暇 辛い 弱い, looks mixed
Ideas for all ten in one call (37,000 tokens), the owner approved one idea a word, then each word got a full page of art direction
(`plans/briefs/<scene>.md`: look, beats, focus, mood, colours, what to avoid) and one builder. 83,000-108,000 tokens a word, 6-10 minutes
each, three at a time; no scene was rebuilt. Small repairs afterwards: a scene lapping over the word (use `at` / `size` in the card's
vignette), cars driving off the land, flames cut off at the top of their sheet, a sky that swallowed the props (looked at two others with
`look.mjs --recipes`), resting hands lying palm up.
- The page of direction is what lifts the result: say what the light does, what is held longest, and what the scene must NOT become.
- Close-up hands were the weakest part (`createHand` has capsule fingers). Since then: `src/effects/pieces/real-hand.js`, a realistic hand (generic-hand of the WebXR input
  profiles, MIT, refined by `scripts/build-hand.mjs`) with poses, a pinch and a grip that fit the thing held. 暇 and 明るい use it; about 38 older scene files still have the old one.
- Realistic hands need realistic arms: the elbow in line behind the fingers, coming in from the side.
- `real-hand-limits.js`: published joint ranges, applied to every pose and wrist; `scene-check` names a wrist that was asked for more. (The thumb's base has no fitting published
  number: judged by eye. Fingers through a prop are not checked.)

## Batch 3 (2026-12-22): 朝 一緒 秋 塩 低い 寒い 暑い 箸 暗い 封筒, looks mixed, hands where the word needs them
69,000-111,000 tokens a word (83,000 on average, 827,000 in all) plus 27,000 for the ideas of all ten; 6-16 minutes each, three at a time. None was rebuilt.
The dearest was 封筒 (two hands, a flap and a letter that must stay inside: 111,000); hands holding one thing cost no more than other scenes (塩 81,000, 箸 85,000).
- A hold that has to be right (chopsticks) is worth making once as a tool: a search over the hand's joints with contacts, clearances and the joint limits
  (`real-hand-sticks.js`), then a scene just says where the tips go.
- Small repairs afterwards: salt grains that lay in a smile, see-through ovals for steam, grey paper, 220k triangles in the wood (what lies inside the crowns is left out now: 158k),
  and a white-out as the loop's reset (no flashes: this is watched in a headset).
- Link `node_modules` in the repo before `scene-new.mjs`, or the word folders have none.

## Batch 4 (2026-12-22): 色 机 大勢 緑 甘い バス コーヒー 丸い 薄い ペン
68,000-99,000 tokens a word (81,000 on average, 814,000 in all) plus 31,000 for the ideas; 6-19 minutes each (three builders and the checks share two cores). None was rebuilt.
- New hold: a pen in the writing grip (`h.pen` / `h.placePen`), found with the same search as the chopsticks.
- `scene-check` now counts triangles and stops at 160k: the first 色 had 378k, nearly all in the rounded corners of window frames (156k looks the same).
- Anything searched or planned at load (the 320 walkers of 大勢: 0.7 s) is worked out beforehand and stored as numbers, or the headset stutters when the card opens.
- Ask for the length of the key moment: 薄い had its best picture (a block beside a line) for one second; it is held for two now.
- A lathe's or tube's seam shows as a crease once the shape is bent: turn it to the back.

## Batch 5 (2026-12-22): これ もう ない 痛い 椅子 可愛い ギター カメラ 玄関 危ない, the first with abstract words
79,000-99,000 tokens a word (89,000 on average, 887,000 in all) plus 30,000 for the ideas; 7-11 minutes each. None was rebuilt.
- Abstract words work when the one difference they carry stands side by side: これ the near pear against two far ones, もう the hourglass that is through against the one still running,
  ない the bare hook between full ones. まだ can use the same two hourglasses the other way round.
- Watch for a picture that says the opposite: the pale trace of the missing key was so crisp that a key seemed to hang there. "Not there" needs less, not more.
- A glow's colour speaks: red means warning or pain, gold means good.
- [characters] men: give an adult an adult's hair, a mustache or glasses, plain clothes; the toy with short black hair and dots reads as a child.
- `scene-check` counts meshes now and stops at 45 (ギター had 88, 17 after joining parts of one material).

## Tool and grouping test (2026-12-23): same effort, same directions, new tools
Token counts are the ones the agents report at the end; the re-reading of a growing conversation inside a run is not in them.

| | Before | After |
|---|---|---|
| 封筒 again | 111,000, 37 steps | 89,000, 19 steps |
| コーヒー again | 90,000, 26 steps | 93,000, 21 steps |
| 玄関 again | 96,000, 16 steps | 94,000, 17 steps |
| まだ alone, reusing もう's hourglass | (89,000, the average of batch 5) | 92,000, 31 steps |
| それ あれ どれ, one builder | (3 x 89,000) | 116,000 for all three, 43 steps, 12 minutes |

- **Quality held**: two blind judges (order swapped) gave the new versions 86 points in all and the shipped ones 87, and split on コーヒー and 玄関. The shipped versions stay.
- **`hand-moves.js` and `scene-kit.js` do not save tokens** worth counting (7% over the three, all of it from 封筒). Keep them for fewer faults, not for cost.
- **Grouping does**: about 39,000 a card. Reusing another word's parts from a new builder (まだ) saves nothing: the saving is one builder reading and learning once.
- Tested on one closely related group only. Unrelated words in one builder: not tried yet.
- Fixed on the way: a sleeve that pointed its open end at the viewer, and one that jumped 17 degrees after a `put` (now measured from the wrist, with a test).

## Batch 6 (2026-12-23): 砂糖 村 また | 狭い エレベーター 野菜 | タクシー 涼しい レコード ネクタイ: unrelated words in one builder
Two builders made three unrelated words each, four words were built alone; same length of directions, same effort. Tokens as the agents report them.

| | Tokens a card | Minutes a card | Blind judge: clarity / craft |
|---|---|---|---|
| Three in one (154,000 and 135,000) | 48,000 | 4.7 | 7.8 / 7.0 |
| Alone (105,000 74,000 74,000 91,000) | 86,000 | 7.2 | 8.5 / 6.8 |

- **Grouping unrelated words works**: 44% fewer tokens a card. The judge's three best were all from the groups (村 エレベーター 野菜), one of them a third card. The lower clarity is また alone (4): its idea, not its making; without it the groups have 8.6.
- One judge, one look at six stills each: good enough to go on, not a measurement to the decimal.
- So: groups of three from now on, one card finished and committed before the next, an abstract word with an idea that shows its meaning in a still.
- Touched up afterwards: the street of タクシー leaned to the viewer (the eye is level with the ground), wallpaper below the floor in 狭い, a kinked handle and spoon in 砂糖 (`G.tube` is nearly straight between its points), old autumn leaves in 涼しい, a grey shirt in ネクタイ. The builder page has these now.

## Sentences that tell the scene (owner, 2026-12-23)
The example sentence says what happens in the picture (また: 風で帽子がまた飛んでしまいました。"The wind has blown his hat off again."). Written with the directions, for every new scene.
- Everyday words, polite form, the card's word in it, at most 21 characters; English at most 43 characters, or it takes a second line that touches the Japanese.
- True for the scene, and natural Japanese first: rather a plain sentence than a complete description.
- `scripts/set-scene-sentences.mjs`, the text also in `scripts/data/manual-sentences.json`; then verify-sentences, build:font, voice:list, review:list. Both analysers must read it as written; when they are wrong (箱 at the start), another wording.
- A changed sentence is silent until VOICEVOX has made its clip again (the app compares the texts). All stay `needsNativeReview`.
- `node scripts/study-shot.mjs <dir> <id>:<s>` photographs the real study card.

## Batch 7 (2026-12-23): マッチ 廊下 もっと | 花瓶 プール 短い | パン 本棚 まっすぐ | ナイフ 角 うるさい: all in groups, sentences first
126,000-142,000 tokens a group (541,000 in all, 45,000 a card) plus 27,000 for the ideas; 12-22 minutes a group. None was rebuilt.
- The sentence is written before the directions and stands in them: the scene is built to show it.
- A group's builder corrected the directions: a car from the back left cannot turn right round the corner building. Check left and right from the driver's seat, not from the picture.
- Touched up: road wider than its two cars (まっすぐ), a fluted cone of cheese made a loose heap (もっと: rounded top, uneven foot, no regular waves round it), ナイフ from a flat blue sky to a warm dark one and a real toasted crumb. Silver, glass and steam need a dark or warm ground.
- Look at every new card with `study-shot.mjs` as well: the study view stands further left than scene-check.

## Round 8 (2026-12-23): 24 words in eight groups (テレビ 厚い 郵便局 | 鼻 にぎやか コート | バター いつも ホテル | ポスト 細い 誕生日 | 醤油 便利 門 | かばん ちょっと レストラン | コップ 沢山 アパート | シャワー すぐに 雑誌)
123,000-185,000 tokens a group, 1,177,000 in all, 49,000 a card, plus 26,000 for the ideas (2 a word are enough). None was rebuilt.
- Checked group by group on one combined sheet (8 moments a scene), then all on the study card.
- 鼻: a nose alone, all round bulges, can be taken for something rude from far off. A body part needs its neighbours: it is a piece of a marble face now (cheeks, lip and mouth in the same distance field).
- An awning, a lamp or a sign needs its posts, or it floats.

## Round 9 (2026-12-23): 24 words in eight groups
ボタン 毎朝 デパート | カレー つまらない 食堂 | ベッド フォーク 若い | ラジオ 横 クラス | ポケット パーティー 飴 | とても 明日 セーター | 綺麗 頭 スプーン | 警官 まずい 去年
132,000-160,000 tokens a group, 1,168,000 in all, 49,000 a card, plus 26,000 for the ideas. None was rebuilt.
- What goes into a pocket, a box or a slot is cut off exactly at its opening (`clipBelow` in q-deep-pocket-parts.js), not deeper: skin showed through the cloth.
- The thing that carries the meaning must also be lit in its key moment (横: the lying lamp was the darkest thing).
- The sentence uses the meaning on the card: 綺麗 says "pretty", so the sentence is about the garden, not about the clean glass.

## Round 10 (2026-12-23): 24 words in eight groups, eight of them small or abstract
テーブル いいえ カップ | ニュース ここ 鶏肉 | シャツ おととし お酒 | スカート 易しい ストーブ | トイレ いくつ スポーツ | ハンカチ 次 フィルム | カレンダー たて お菓子 | お腹 死ぬ ノート
114,000-162,000 tokens a group, 1,136,000 in all, 47,000 a card, plus 27,000 for the ideas. None was rebuilt.
- Abstract words that worked: おととし as two hops back over three snow globes, ここ as the one lit, patted seat, いいえ as the waving palm before the heaped plate, 次 as the row that moves up.
- A long skirt stays below the knee in a spin: the eye is at ground level and looks under a hem that rises.
- 死ぬ: an insect at the end of summer, quiet, no comedy.

## Round 11 (2026-12-23): 40 small words in eleven families
この その あの どの | そこ あそこ どこ そば | こちら そちら あちら どちら | おじいさん おばあさん おばさん | 妹 奥さん あなた | はい ええ そう ああ | さあ じゃ では それでは | それから そうして でも しかし | どう いかが どうして なぜ | いくら いつ どなた | どんな こんな 皆さん
126,000-166,000 tokens a group, 1,592,000 in all, 40,000 a card. Four related words in one place (one hat shop, one flat with a cat) cost no more than three unrelated ones. None was rebuilt.
- A family shares the place and the people; only the thing that differs in meaning changes (whose hand, how far, which one is lit).
- Builders named helper files freely (`-set`, `-props`, `-hall-parts`) and `scene-new --bring` left them behind: the whole app would not start. It now brings every new file, and `test/imports.test.mjs` fails when an import points at nothing.
- The dictionary's first sense is not always the one the word is taught for: どうして now says "why; for what reason" (JMdict sense 2), いかが "how about; how". Look at meaning, sentence and scene together before building.

## Round 12 (2026-12-23): the last 42 words in fourteen groups; every card in the deck now has a scene
キロ グラム メートル | ゼロ 零 二十歳 | かたかな 平仮名 テスト | ボールペン テープ テープレコーダー | ワイシャツ ズボン はく | ページ ドア 開 | する やる 勤める | いる かかる たばこ | いい よく 結構 | りっぱ 余り 豚肉 | 他 辺 うち | 今朝 今晩 毎晩 | 生徒 留学生 おまわりさん | もしもし どうぞ どうも
123,000-157,000 tokens a group, 1,909,000 in all, 45,000 a card. None was rebuilt.
- Meanings set to the sense the scene and sentence use (all JMdict): キロ "kilogram; kilometre", 他 "other; the rest", かかる "to take (time or money)".
- A kana verb's sentence must contain the word as written on the card (やる, not やります): the content check wants to see it.
- Two people on nothing look unfinished: every indoor scene gets a floor (ズボン got one afterwards).

## After round 12: 頼む, and the check that found it
The full `npm run e2e` showed that 頼む still pointed at an empty stub (a plan for the local models that was never built). It got q-please-mind-dog (106,000 tokens, built alone). `test/no-stubs.test.mjs` now fails when a deck card has no real scene. Run the e2e after every round, with nothing else running: it opens all 855 cards.

## Round 13 (2026-12-24): the first 12 words of N4, on Brad's PC, in four groups
見える 出発 運転 | 美しい 生きる 計画 | 試合 親切 変わる | 注意 意見 食事
146,000-165,000 tokens a group, 620,000 in all, 52,000 a card; three builders at once, 25 minutes, 2.1 minutes a card. None was rebuilt.
- Meanings set to the sense the scene and sentence use: 運転 "driving", 注意 "care; caution".
- Animals carry a word without any people: the peacock (美しい), the tortoise that outlives everybody (生きる), the chameleon (変わる).
- Many thin things in front of a big one hide it: thirty paper ribbons became sixteen, and the ship larger (出発).
- A kanji with a dark look (発) needs a lighter sky than `golden`: `dawn`.
- 富士山 is read differently by the two checkers; the sentence says 高い山.

## Round 14 (2026-12-24): 30 N4 words in ten groups, ten builders at once
送る 返事 住所 | 運ぶ 無理 集める | 間に合う 通る 運転手 | 赤ちゃん 起こす 入院 | 火事 台風 安全 | 思い出す 考える 決める | 見つかる 正しい だめ | 運動 水泳 楽しむ | 社長 会話 教会 | 空気 上がる 用意
141,000-179,000 tokens a group, 1,608,000 in all, 54,000 a card. None was rebuilt; five got a small fix from the director.
- Meanings set to the sense the scene and sentence use: 無理 "impossible", 起こす "to wake; to wake up".
- Abstract words that worked: 会話 as a game of catch with speech bubbles, 住所 as three pictures that lead to one door, だめ as crossed forearms.
- A smooth plain tube rising from somebody's lap can look rude: the plaster leg (入院) got a pyjama knee, a standing foot and toes.
- Hands fade out before they leave the table, not under it (送る). A sleeve whose elbow comes straight at the viewer shows its open end (だめ): lead it out to the side, but let the wrist check have the last word.
- One stray bright thing (a red shirt in the typhoon) takes the eye off the word: leave it out.

## Round 15 (2026-12-24): 30 N4 words in ten groups, ten builders at once
始める 急ぐ 最後 | 十分 最も 大事 | 集まる 交通 人口 | もらう 両方 おもちゃ | 高校生 通う 校長 | 背中 気持ち 安心 | 聞こえる 小鳥 発音 | 着物 見物 帰り | 下がる 向かう 別れる | テニス 引き出し ピアノ
136,000-164,000 tokens a group, 1,516,000 in all, 51,000 a card; 20 minutes from the start to the last commit. None was rebuilt; three got a small fix from the director.
- Meanings set to the sense the scene and sentence use: 最後 "end; last", 向かう "to go towards; to head towards".
- Abstract words that worked: 十分 as the third plank, the first one that reaches; 最も as nesting dolls down to a grain under a lens; 発音 as two ribbons of sound that match at last; 帰り as the slow way back up a sledge hill.
- Little figures of people never hang from hooks, not even painted wooden ones (人口): they stand on a shelf now.
- Fur or grass scattered with 0.618 for the height AND 2.4 for the angle falls into one spiral line, because both are the golden ratio: the bear (背中) was bare below the waist. Two independent steps: 0.7549 and 0.5698.
- `sky:morning` and `sky:golden` are brown-orange round a scene that has its own blue sky: `day` for those (通う).
- The end-to-end test failed on the graphics card and passed unchanged with software drawing: seven notes of the card's shader compiler counted as console warnings, no errors. The round had been pushed before the director had read that result; the page says now to read it first.

## Round 16 (2026-12-24): 30 N4 words in ten groups, ten builders at once
最初 終わり 遅れる | 思う 決まる 合う | 遊び 熱心 細かい | 入学 医学 文学 | 下げる 部長 止める | 正月 近所 今夜 | 冷える 水道 鳴る | ケーキ 売り場 コンピュータ | 間違える おかしい 変える | 飛行場 屋上 立てる
130,000-176,000 tokens a group, 1,562,000 in all, 52,000 a card; 22 minutes from the start to the last commit. None was rebuilt; four got a small fix from the director.
- Meanings set to the sense the scene and sentence use: 最初 "beginning; first", 合う "to fit; to match", 細かい "small; fine; minute", 下げる "to lower".
- A child never falls on her back in a skirt with her legs up (入学): she sways on her heels and is caught. Briefs with a fall say "trousers" or leave the fall out.
- Nothing long and round hangs at a hip (a sausage, 熱心): a bone, held at the chest.
- A held shoe seen from the side reads as food without heel, opening and laces (遅れる).
- `sky:golden` was too brown once more (近所): `day`.
- `['hand']` is the third argument of `VM` in vcat-qw.js; anywhere else the hand silently doesn't load.

## Round 17 (2026-12-24): 30 N4 words in ten groups, ten builders at once
花見 旅館 乗り物 | やっと 足りる 無くなる | コンサート アナウンサー 新聞社 | カーテン ガラス ごみ | 太る ひどい 真面目 | 動く 止む 開く | 小学校 遠く 通り | ガソリン オートバイ しっかり | サンドイッチ ジャム 消しゴム | いただく 知らせる 写す
135,000-170,000 tokens a group, 1,492,000 in all, 50,000 a card; about 22 minutes of building (the usage limit stopped it for three and a half hours in the middle; every builder went on from where it was). None was rebuilt; four cards got a small fix from the director.
- Meanings set to the sense the scene and sentence use: 無くなる "to be lost; to be missing", ひどい "terrible; awful", しっかり "tightly; firmly", 知らせる "to notify; to let know".
- Somebody who flies, falls or hangs wears trousers (アナウンサー): in a headset one can look from below.
- `sky:sunset` is a loud red all round the scene and drowns red and orange things (ガソリン, オートバイ): `dusk`.
- A thing in the background needs its own ground under it, not only a hill behind it (無くなる, the cubs in the shoe).
- Briefs are 141 to 160 words again; they had grown to 180. The scenes are none the worse for it.

## Round 18 (2026-12-24): 30 N4 words in ten groups, ten builders at once
見つける 会場 昼間 | ほとんど はっきり すっかり | プレゼント ベル ビル | アルバイト 中学校 昼休み | うまい どんどん もし | 建てる 急行 ガソリンスタンド | スーツ ひげ アクセサリー | ステーキ サラダ ごちそう | 押し入れ 忘れ物 エスカレーター | 点く くれる 楽しみ
130,000-171,000 tokens a group, 1,483,000 in all, 49,000 a card; 23 minutes from the start to the last commit. None was rebuilt; six cards got a small fix from the director.
- Meanings set to the sense the scene and sentence use: どんどん "rapidly; steadily", 急行 "express (train)".
- Abstract words that worked: もし as an ostrich with a second self drawn in light that flies; はっきり as a blurred town that is sharp only inside a pair of glasses; ほとんど as the last slice nobody dares to take.
- `sky:dawn` is as red as `sunset` (見つける, 建てる): `forest` and `day`.
- An animal that "looks in from the edge of the picture" is a loose head in the headset, which has no edge (ステーキ): whole animal or none. The same for a child's arms from below the floor (プレゼント).
- A scene that fades its hands itself must leave their material `transparent`: switched off, the sleeve ends in an open tube (スーツ).
- Brad ended the run after this round. Directions for a round 19 (30 cards, sentences checked) are written: `plans/drafts/19.json`; copy it to `plans/rounds/19.json` to start.

## To look at (Brad)
Scenes the director was not fully happy with, one line each.
- Round 15: 高校生 `q-riverbank-uniforms`: the faces look younger than seventeen.
- Round 15: 交通 `q-town-transport`: busy; is each vehicle large enough in the headset?
- Round 15: 見物 `q-open-top-bus`: 153k triangles and 42 draw calls, the heaviest of the round: watch the frame rate.
- Round 15: 小鳥 `q-bird-on-hand`: the bird is small on purpose; is it large enough?
- Round 16: 細かい `q-watch-parts`: 45 draw calls; the hand's thumb can look like a thumbs-up.
- Round 16: 合う `q-old-key-fits`: dim and fairly small; does the matching shape show?
- Round 16: 遅れる `q-late-groom` and おかしい `q-funny-mirror`: about 150k triangles and 40 draw calls each: watch the frame rate.
- Round 16: 間違える `q-wrong-door`: the bears are partly hidden behind the door.
- Round 16: 売り場 `q-bed-department`: does it say "department" or only "beds"?
- Word list: ぶどう (w1498880) is listed as "martial arts"; the N4 word is probably "grape". Left out until Brad decides.
- Round 17: 太る `q-hamster-too-round`: the hamster is small in the picture; does the growing show?
- Round 17: 真面目 `q-serious-guard`: 42 draw calls and about 150k triangles: watch the frame rate.
- Round 17: 旅館 `q-mountain-inn`: 43 draw calls; the people are tiny beside the house.
- Round 17: コンサート `q-night-concert`: the raised arms of the crowd look like pegs; 42 draw calls.
- Round 17: 通り `q-tree-lined-street`: in winter a dark round halo stands in the blue sky.
- Round 18: はっきり `q-sharp-in-lens`: does the sharp picture sit inside the lenses for both eyes?
- Round 18: ビル `q-window-cleaner`: the cleaner and the people in the offices are small; the tower reaches high above the word.
- Round 18: くれる `q-dog-gives-ball`: the throws are quick and the dog's back hides part of the hand then.
- Round 18: アクセサリー `q-magpie-jewels`: a black bird on a dark sky; bright enough?
- Round 18: 昼休み `q-digger-naps`: 43 draw calls: watch the frame rate.
