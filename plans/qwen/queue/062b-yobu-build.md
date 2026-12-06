> **Build from Qwen's own plan** (planning task 062-plan-yobu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 062: 呼ぶ "to call out (to); to call" (card w1266440), scene `q-call`

Card: w1266440
Model: basalt
Reviewer: local
Inspect: --loop 8

**The idea a child should get:** a boy stands beside the word and *shouts across the field to a friend who is far away and
turned the other way*. He cups both hands round his mouth, tips his body in toward her and bawls out; **five yellow arcs
of sound** leave his mouth and travel away to the right, each one growing as it goes and fading out before it reaches her.
She hears it: her head whips round first, then her whole body turns round to face him, and she lifts a hand and waves
back. He beckons her over ("come here") with his hand at his chest. Then everything goes back to how it was, so the loop
starts again: he is calling to her, and she is answering. The three things that say 呼ぶ are the cupped hands at his
mouth, the arcs of sound crossing the space between them, and her turning round to answer.

It is a different story from every other card in the batch: no waiting, no door, no key, nothing worn on anybody, no
walking in from off the picture, nothing held — one boy calls, one girl far away answers. Neither of them moves from
their spot.

Skills: pose-a-person, animate-beats, read-from-the-seat. (No `Verb:` — no verb template covers calling, and nothing is
held, so there is no `touches` goal and no hold-a-prop skill.)

## Code

- The scene is `q-call`: replace the stub `src/effects/vignettes/q-call.js` (it already exports `SCENES` and is already
  registered; the card `content/cards/w1266440.json` already points at `{ "type": "q-call" }`). Start the file with a
  comment describing the scene beat by beat. The rest of the card's recipe (`ivory`, `draw`, `sky:day`) stays and the
  recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-call': VM(...)` in `src/effects/vcat-qw.js` (line 21 is the stub). Keep the description and the
  models `['guy2', 'gal2']`; the cost is `pdc('guy2', 'gal2') + 1` (the two people and the one instanced mesh of sound
  arcs) so `node scripts/check-piece-costs.mjs vignette "^q-call$"` says `0 cost mismatches`.
- The numbers below are the checked layout `plans/qwen/qplans/062-yobu/layout.json` (run with
  `node scripts/plan-check.mjs w1266440 plans/qwen/qplans/062-yobu/layout.json --goals plans/qwen/qplans/062-yobu/goals.json
  --times 1.2,2.2,3.6,5.0`): **20 of 20 goals PASS, every reach OK against the arm, no snap, no fault at any moment.**
  The goals are `plans/qwen/qplans/062-yobu/goals.json`; they are the last word on when each beat happens.
- Imports: `THREE`; `acts`, `inOut` from `./timeline.js`; `actor` from `./model-kit.js`; `TEEN` from `./q-common.js`;
  `G` from `../pieces/shape-kit.js`; `many` from `../pieces/kit-things.js`. No new helpers.

## The people and the sound arcs (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the boy who calls | `guy2`: `actor('guy2', TEEN * u)` (measured 0.78 tall: hips 0.23, chest 0.38, shoulders 0.46, head bone 0.53, top 0.78; **arm 0.23**, his mouth at about (0.45, 0.71, 0.13) while he faces 52°) | feet at `(0.4, 0, 0.12)`; he faces **40°** at rest (three-quarters to the learner, tilted toward her) and **52°** while he calls. He never walks: his feet stay on that spot for the whole loop |
| the friend far away | `gal2`: `actor('gal2', TEEN * u)` (the same measured body) | feet at `(1.12, 0, -0.28)`: 0.72u further right than him and 0.4u deeper, so she reads as far off. She faces **160°** at rest (her back three-quarters to the learner and to him) and **20°** once she has turned round. She never walks either |
| the sound arcs | `voice`: one `many()` mesh of 5 copies of `G.torus(0.1*u, 0.013*u, Math.PI*0.75, 0, 0, 0, -Math.PI*0.375)` in gold #ffd75e, glow 0.9, **1 draw call**; `rings.name = 'voice'` and `rings.userData.flies = true` (they are in the air on purpose: without `flies` inspect calls every one FLOATS ABOVE and counts it as passing into a body) | in front of the boy's mouth, at heights 0.53 to 0.79 and z 0.2 to 0.05, from x 0.58 to about 0.99 — they never reach her. From the learner's seat the group shows 8% as big as the kanji (the goal asks 5) |

Nothing else: no ground, no trees, no bubble, no held thing. Both people are 0.78 tall and about half the kanji's size on
screen (measured 46-53%), both fully in the picture (the boy 100%, the girl 95% — the 5% she loses is behind the arcs at
their left end).

## Timing (loop 8 s; nothing moves while the strokes draw)

Body turn: 0° faces the learner, **+° turns a person toward +x**. Every beat is back where it started by t = 8.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 0.8 | `Idle` both: the boy at 40° with his hands at his sides, the girl far away at 160° | the start pose |
| 0.9 – 1.3 | **he gathers breath and cups his hands**: his body turns 40° → 52°, his chest tips forward, both hands come up to his mouth | right hand (0.42, 0.63, 0.15), left hand (0.40, 0.62, 0.16) — 0.05u apart, cupped under his mouth |
| 1.3 – 3.2 | **the shout**: he holds the cup, leaning in; the five arcs of sound leave his mouth one after another and travel to the right, each growing (0.55 → 1.3×) and shrinking to nothing before it gets near her | the arcs from x 0.58 out to about 0.88 |
| 2.4 – 2.8 | **she hears it**: her head turns toward him first (a 20° lead) | head −0.35 rad about y |
| 2.5 – 3.3 | her whole body turns round, 160° → 20°, to face him | body 20° |
| 3.2 – 3.6 | his hands come down from his mouth to his sides | the start pose |
| 3.3 – 4.6 | **she answers**: her right hand comes up beside her head and waves at him (the hand moves side to side, one turn every 0.9 s) | her hand at (0.98, 0.62, −0.24) |
| 4.2 – 4.6 | his right hand comes out from his side to chest height, palm toward her | hand (0.49, 0.45, 0.23) — 0.21u from his shoulder, arm 0.23 |
| 4.5 – 5.4 | **he beckons "come here"**: that hand moves out and back once, 0.035u each way | — |
| 5.3 – 6.2 | she waves back (a second wave, the same gesture) | — |
| 5.6 – 6.0 | his hand goes back down to his side | the start pose |
| 6.3 – 7.3 | she turns back round, 20° → 160°, her hand down; his body turns back to 40° (done by 6.6) | the start pose |
| 7.3 – 8.0 | `Idle`: exactly the pose of t = 0, so the loop closes | the start pose |

The two rests (0 to 0.8 and 7.3 to 8) are 1.5 s of the 8 s loop; the call, the answer and the beckon fill the rest.

## The kit calls (the same seconds and points as the checked layout)

```js
const D = Math.PI / 180, u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, LOOP = 8;
const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
const boy = actor('guy2', TEEN * u), girl = actor('gal2', TEEN * u);
boy.group.position.copy(P(0.4, 0, 0.12)); girl.group.position.copy(P(1.12, 0, -0.28));   // once
const rings = many([[G.torus(0.1 * u, 0.013 * u, Math.PI * 0.75, 0, 0, 0, -Math.PI * 0.375), 0xffd75e]], 5, 0.9);
rings.name = 'voice'; rings.userData.flies = true; group.add(boy.group, girl.group, rings);
// every frame:
const A = acts(ctx, t, LOOP), pre = A.u < 0, v = pre ? -1 : A.v;
const lean = inOut(v, 0.9, 0.7, 5.6, 6.6), cup = inOut(v, 0.9, 0.4, 3.2, 0.4), beck = inOut(v, 4.2, 0.4, 5.6, 0.4);
const head = inOut(v, 2.4, 0.4, 6.4, 7.2), turn = inOut(v, 2.5, 0.8, 6.3, 7.3);
const wA = inOut(v, 3.3, 0.3, 4.4, 4.7), wB = inOut(v, 5.3, 0.3, 6.0, 6.3);
const wob = 0.03 * Math.sin((v - 3.4) * Math.PI * 2 / 0.9);            // the wave: her hand swings side to side
boy.pose('Idle', t); girl.pose('Idle', t);                          // ALWAYS first, every frame
boy.group.rotation.y = (40 + 12 * lean) * D;
boy.turn('Torso', 0.1 * inOut(v, 1.1, 0.4, 3.0, 3.5), 0, 0);        // he tips in toward her while he shouts
boy.turn('Head', -0.06 * lean, 0.12 * lean, 0);                     // …and lifts his chin to her
boy.handTo('R', P(0.42, 0.63, 0.15), cup);                          // the cup at his mouth
boy.handTo('L', P(0.4, 0.62, 0.16), cup);
boy.handTo('R', P(0.49 - 0.035 * Math.sin((v - 4.5) * Math.PI * 2 / 0.9), 0.45, 0.23), beck);   // the beckon: out and back once
girl.group.rotation.y = (160 - 140 * turn) * D;
girl.turn('Head', 0, -0.35 * head * (1 - turn), 0);                 // her head leads the turn, then settles
girl.handTo('R', P(0.98 + wob, 0.62, -0.24), wA);                   // her answer: a hand up beside her head, waving
girl.handTo('R', P(0.99 + wob, 0.61, -0.23), wB);                   // …and a second wave
```

- The cup points are measured: 0.21u and 0.23u from his shoulders against an arm of 0.23u (`plan_check` says OK on both),
  and the fist lands on them. **Do not raise them to his mouth (0.71):** from the shoulder that is 0.31u and the layout
  calls it TOO FAR; y 0.63 is just under his chin and still reads as cupping his mouth, especially with the head tipped.
- Her answer is a **reach, not `a.wave`**: measured with `kit_try`, `a.wave('R', 1, t)` on gal2 puts her right hand at
  about (0.94, 0.76, −0.17), which is 0.35u from her shoulder bone and so reads TOO FAR in the layout (the gesture twists
  the shoulder as well as bending the elbow; a straight reach cannot go there). The plan's point (0.98, 0.62, −0.24) is
  0.19u from her shoulder against an arm of 0.23u — beside her head, toward him — and the `wob` sine adds the wave.
- The arcs: for each i of 5, `f = shout ? (((v - 1.3) * 0.55 + i / 5) % 1) : 0`, then
  `rings.set(i, x, y, z, k)` with x from `0.58*u` to `0.88*u`, y 0.66 → 0.62 and z 0.2 → 0.05 (measured in group space
  from the boy's mouth), `k = f > 0.02 ? (0.55 + 0.7 * f) * Math.min(1, 5 * (1 - f)) * shout : 0` and `rings.commit()`
  every frame (`shout` is `!pre && v > 1.3 && v < 3.2`). This is the same pattern as the rings of sound in
  `q-music.js` (`q-bell-ring`), lines 195 and 209 — copy that shape, not its story.
- The arcs are 0.1u-radius tori scaled per instance, so the biggest is 0.13u; they stay left of x 1.0, well clear of the
  girl at x 1.12, and `flies` keeps inspect from calling them floating or passing into anybody.

## Goals and checks

- The goals file is `plans/qwen/qplans/062-yobu/goals.json` (16 goals). While building, after every change run `check_goals`
  with card w1266440, goals `plans/qwen/qplans/062-yobu/goals.json`, loop 8.
- What they pin down: the arcs show (8%, needs 5) while he shouts; the boy (100%), the girl (95%) and the word (100%) are
  in the learner's picture; both of his hands lift at least 0.08u into the cup and stay there within 0.1u while he calls;
  she turns at least 60° inside 2.4 to 3.3 s; her hand lifts 0.06u at 3.3 and 0.05u at 5.3; his beckoning hand lifts 0.05u;
  the two heads stay at least 0.6u apart (0.78u measured: he is calling *across* to her, not standing next to her);
  each of them stays on their spot; and nothing passes into either of them.
- The `moves` goals' windows are the hand's **travel** (the reach's start to +0.4 s), not its hold.
- Then the README's checks in order: `node --check src/effects/vignettes/q-call.js`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-call$"`, `node scripts/motion.mjs w1266440 --goals
  plans/qwen/qplans/062-yobu/goals.json` (its timeline must match the beat table above), one full inspect
  (`node scripts/inspect.mjs w1266440 --goals plans/qwen/qplans/062-yobu/goals.json --loop 8 --times 1.2,2.2,3.6,5.0
  --out plans/qwen/renders/062-yobu`) and the orbit render. Ask yourself: does a child see a boy shouting across to
  someone far away, and that someone turning round to answer?
- If a goal fails after four tries of the same kind, leave it failing and say so in the report.

## Commit

`呼ぶ: a boy shouts across the field and his far-off friend turns round and answers (plan 062)`, then the report as the
README says.