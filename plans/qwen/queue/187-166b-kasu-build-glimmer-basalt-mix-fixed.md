> **Build from Qwen's own plan** (planning task 166-plan-kasu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `umbrella` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['umbrella'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 166: 貸す "to lend; to loan" (card w1411160), scene `q-lend`

> **Blind rerun (187-166b-kasu-build-glimmer-basalt-mix-fixed):** the same plan as 166b-kasu-build, to measure the builder kit (tag "fixed"); the scene file is back to its stub. Build it from this plan alone: do not look at earlier versions of the scene in git history or at any report, loop record, log or render in plans/qwen/ from earlier runs of this card.

Card: w1411160
Model: glimmer-basalt-mix
Reviewer: local
Inspect: --loop 9

The word 貸す (かす), "to lend; to loan", JLPT N5. **Blind plan**: written from `plans/qwen/CHEATSHEET.md`,
`plans/haiku/PLANNING.md`, the plan-a-card skill, `docs/MODELS.md` and the numbers `plan_check` measures; no other
card's story was read. The layout is checked with the real people (`plans/qwen/qplans/166-kasu/layout.json`), so the
numbers below are known to work; a builder writes the code.

**The idea a child should get:** a man offers his closed umbrella to a friend; she takes it, the rain starts, she
raises it and uses it — and then she brings it **back to his hand**. The whole meaning of lending is in that one
loop: **the thing leaves its owner, is used by the friend, and comes home to him.** The return trip (6.3–8.6 s) is
what makes it 貸す "lend" and not 借りる "borrow" (043's book) or a plain give: the umbrella ends where it began,
in his hand. The rain and the raised furl say *why* it was lent.

## Ideas
1. A man (guy) offers his closed red-and-cream umbrella by its hook to a friend (gal2); she takes it, rain starts behind, she raises it, then carries it back into his hand. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
2. [no person] An umbrella standing by a doorway in sun tips over, walks out on its tip like a cane into the rain, opens over a wilted flower and folds itself back home; the flower stands up again. Scores: instant 2, story 3, life 3, new 3, sense 1 = 12
3. A man passes a gold coin into a friend's open palm and a light arrow arcs from the coin back to his own hand (the "come back" path); the coin stays with the friend. Scores: instant 2, story 2, life 1, new 1, sense 2 = 8

**Pick: idea 1**

Payoff: 3.8: the rain is falling and the closed umbrella stands raised in the friend's hand — the borrowed thing is
doing the job it was lent for; it stays raised until 6.3 s, and he waves at 4.3–5.1 while watching her.

Child test, one sentence: a child sees the umbrella go out of one hand, get used in the rain, and come back to the
same hand — going out and coming back is lending.

Verb: hand-over (every template goal is in goals.json, sides adapted: he offers with his **left**, she takes with her
**right**; the template's "it goes from the giver to the taker" is joined by the return goal "the lent umbrella comes
back to the owner", which is the lending half).

Skills: `animate-beats` (every beat below, the loop closing), `hold-a-prop` (palms on the hook, never inside the
furl), `pose-a-person` (Idle, reaches, the wave, the looks), `read-from-the-seat` (the seat goals),
`fix-a-failing-goal` in every repair round.

## The people and the umbrella (lengths in u: x from the kanji's right edge, y up from the ground line, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the owner (the lender) | `guy` at `ADULT` height: `actor('guy', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.34, z 0.16, turned 35° toward the friend (`group.rotation.y = 35 * D`) |
| the friend | `gal2` at `ADULT` height | feet at x 0.91, z 0.10, turned −25° toward him |
| the umbrella | `umb.name = 'umbrella'`, the library object: `OBJECTS['umbrella'](u, { closed: 1 })` (`OBJECTS` from `../pieces/objects/index.js`), scale `k = 1` | position from the path table below, `rotation.y = π` (180°) **every frame** so the hook faces the owner |
| the rain | `rain.name = 'rain'`, one `many()` pool of 24 drops | strip x 0.85–1.20, z −0.40…−0.15, behind and right of the two; visible only 3.4–6.4 s |

- Both people are 0.93u tall (measured: guy hips 0.27, chest 0.44, shoulders 0.53, one arm 0.27; gal2 hips 0.28,
  chest 0.46, shoulders 0.55, one arm 0.28). They stand 0.57 apart, more than their widths: no body passes into the other.
- **The umbrella is the library object, never kit shapes.** Closed, it is a red-and-cream furl about 0.44u long with a
  gold hook at the bottom end: its parts (measured at scale 1, local u): hook-end ball at (0.154, 0.132, 0.110), shaft
  middle at (0.030, 0.176, 0.043), tip at (−0.116, 0.321, −0.103); the furl's radius peaks at the middle (max 0.123u).
  With `rotation.y = π` the hook sits at `umb.position + (−0.154, 0.132, −0.110) * u` — toward the owner — and the tip
  at `umb.position + (0.116, 0.321, 0.103) * u` — up and toward the friend. It shows 14% as big as the kanji.
- **Held, never inside a fist.** Palms rest against the hook ball: his left from one side, her right from the other. The fat middle of the furl (radius up to 0.123u) stays clear of both fists:
  measured over the whole loop, no skin point of either hand is inside the umbrella mesh.
- Reaches are tight by design: his left arm (0.27u) only just reaches the offered hook (0.26u from the shoulder), and
  her right arm (0.28u) reaches the hook from 0.26u. Don't move the people or the path points without re-running plan_check.

### The umbrella's path (its position, i.e. the pivot near the hook end) and the palms that hold it

All keys carry `rotation.y = π`. The palm points are where the goals check the hands (u).

| Beat | The umbrella at | Palms on it |
|---|---|---|
| REST (in his hand, the start and the end) | (0.56, 0.24, 0.20) | his left fist about [0.39, 0.36, 0.02] |
| OFFERED (held out between them, 1.0–3.0 and 6.7–7.9) | (0.79, 0.268, 0.230) | his left about [0.55, 0.38, 0.07] (to 1.8), her right about [0.72, 0.38, 0.06] |
| RAISED (held up in front of her in the rain, 3.4–6.3) | (0.78, 0.46, 0.34) | her right about [0.70, 0.55, 0.17] |

**The prop's live position is what every hand aims near, never a fixed table point:** move the umbrella along the path
below and let both hands grip its live hook (code notes). Both hold the same hook ball from opposite sides: his fist
comes from the left, hers from the right, 0.17u apart, so no fist touches the other. The folded canopy starts just
above the hook and is fat: a fist any higher up the shaft is inside it.

## Timing (loop 9 s; nothing moves while the strokes draw: `const v = A.u < 0 ? 0 : A.v`)

Both stand `Idle` (`who.pose('Idle', t)` first, every frame, before any gesture), then `a.alive(v, { loop: 9, ... })`.

- 0.0–0.6 **rest**: he holds the umbrella at REST by its hook (left palm on the ball), she stands at 0.91. He starts
  looking at her at 0.9.
- 0.6–1.0 **he offers it**: the umbrella travels REST → OFFERED (`timeline` beat `offer: [0.6, 0.4]`), his left fist
  travels with it to about [0.55, 0.38, 0.07] (grip amount 1 over [0.6, 1.8]).
- 1.0–1.4 **she reaches**: her right fist eases from her side to the hook, about [0.72, 0.38, 0.06], on the side away from his. She looks at him from 1.3.
- 1.4–1.8 **both hold it** (the moment a child reads as "he lends it to her"): the umbrella stands still at OFFERED
  (1.0–3.0); her palm is on it from 1.4, his from before, he lets go at 1.8.
- 1.8–2.2 **he lets go**: his left fist eases back to his side and hangs there.
- 2.2–3.0 **the two look at each other** over the exchanged umbrella (his look [0.9, 2.8], hers [1.3, 2.8]).
- 3.0–3.4 **she raises it**: OFFERED → RAISED (beat `raise: [3.0, 0.4]`), her right fist travels with it to
  about [0.70, 0.55, 0.17] (her grip stays 1).
- 3.4–6.4 **the rain falls** (pool visible 3.4–6.4; drops fall and wrap, see code notes): she holds the closed
  umbrella up in front of her; he looks at her [3.9, 5.0], she looks back at him [4.4, 5.6].
- 4.3–5.1 **he waves good-bye**: his right fist to [0.26, 0.76, 0.28] (amount `inOut(v, 4.3, 0.4, 5.1, 0.4)`), a
  little wag on top; his left hand hangs at his side.
- 6.3–6.7 **she lowers it back**: RAISED → OFFERED (beat `lower: [6.3, 0.4]`), her fist back to
  about [0.72, 0.38, 0.06]; the rain stops at 6.4 but she keeps holding it.
- 6.7–7.9 **he takes it back**: his left fist eases to the hook again, about [0.55, 0.38, 0.07] (grip 1 over
  [6.7, 7.9]); the umbrella stands still at OFFERED until 7.9. She lets go at 7.4 (her grip window ends, her hand
  eases back to her side over 0.4 s).
- 7.9–8.3 **he draws it home**: OFFERED → REST (beat `home: [7.9, 0.4]`), his left fist back to
  about [0.39, 0.36, 0.02].
- 8.3–9.0 **rest**: everything at its t = 0 place and pose: the loop ends where it started.

## Code notes (the builder writes `src/effects/vignettes/q-lend.js`)

- `src/effects/vignettes/q-lend.js`: the scene `q-lend`, exported as `SCENES` (the stub file exists and is registered;
  rewrite it). Start the file with a comment describing the scene beat by beat with the seconds above.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-lend': VM(1, '(a stub until Qwen builds it…)', [])`): the
  builder rewrites it with the real description (the plan's words), the models `['guy', 'gal2']`, and the cost so
  `node scripts/check-piece-costs.mjs vignette "^q-lend$"` says `0 cost mismatches` (two people at 6 dc each, the
  umbrella object, and the rain pool: one `dc` per pool). The card already points at the scene
  (`content/cards/w1411160.json`, `"vignette": { "type": "q-lend" }`), so nothing needs wiring up.
- Imports: `actor`, `ADULT` (`./model-kit.js`, `./q-common.js`), `OBJECTS` (`../pieces/objects/index.js`), `many`,
  `G`, `timeline`, `inOut` (`./timeline.js`), `places` (`./helpers.js`). Name every helper you add in the Imports line.
- **Points**: `const { L, W, toWorld } = places(stage, group);` once. Every number in this plan is an `L` point (use it for
  `.position`); a hand or a look needs the same place as a world point: `W(x, y, z)`, or `toWorld(p)` for a scene point
  you already have. An `L` point given to a hand misses by the whole offset of the scene.
- Every frame, in this order: `a.pose('Idle', t)` for both, then `a.alive(v, { loop: 9 })`, then the beats.
- **The umbrella**: `const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella'; group.add(umb);`
  Every frame set `umb.position` from the path (the REST/OFFERED/RAISED lerps on the four beats above, eased by the
  `timeline` beats `offer/raise/lower/home`, each 0.4 s) and `umb.rotation.y = Math.PI`. It never turns any other way.
- **The hands** hold the live hook ball, every frame, after the umbrella is placed:
  `const hook = toWorld(umb.position.clone().add(new THREE.Vector3(-0.154, 0.132, -0.110).multiplyScalar(u)));`
  his left: `guy.grip('L', hook, new THREE.Vector3(0.8, 0.3, 0.5).normalize(), 0.02 * u, kg)`, with `kg` 1 from 0 to 1.8 and
  from 7.1 to 9, 0 from 2.2 to 6.7 (`1 - inOut(v, 1.8, 0.4, 6.7, 0.4)`);
  her right: `gal.grip('R', hook, new THREE.Vector3(-0.6, 0.3, 0.6).normalize(), 0.02 * u, kh)`, with `kh` 1 from 1.4 to 7.4
  (`inOut(v, 1.0, 0.4, 7.4, 0.4)`).
  His right hand waves: `guy.handTo('R', W(0.26, 0.76, 0.28), kw)`, `kw = inOut(v, 4.3, 0.4, 5.1, 0.4)`, with a small wag.
  These numbers were built and measured: 24 of 24 goals. The `about` points above are where the fists end up, to check
  against with `measure`; do not aim at them.
- **The looks**: he turns his head to gal2 over [0.9, 2.8] and [3.9, 5.0]; she to guy over [1.3, 2.8] and
  [4.4, 5.6]: `alive`'s `look: W(0.91, 0.8, 0.10)` for him and `look: W(0.34, 0.8, 0.16)` for her, with `lookK` the
  larger of the two windows' `inOut(v, from, 0.4, to, 0.4)`.
- **The rain**: `const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true;` drops placed in the strip (x 0.85 + (i % 7) * 0.058,
  y 0.12 + 0.13 * floor(i / 7) + 0.04 * (i % 3), z −0.40 + (i % 5) * 0.062, all times u); every frame each drop's y
  falls and wraps (period about 0.5 s, pure function of v); the pool is hidden (scale 0) outside [3.4, 6.4].
- No particle pops over a face during a `sees` window; nothing moves faster than about 0.3 s except the rain.

## Goals and checks

- `plans/qwen/qplans/166-kasu/goals.json` holds every requirement as a number: the six hand-over touch/still/move
  goals (verb template, adapted sides), the return goal, the two `clear` goals, the umbrella's `big` (8), the
  umbrella's `sees` (60) while it changes hands, three `visible` goals (85 / 80 / 95), four `looks` goals (max 45),
  the rain `spread`, and two probe questions (what the red thing is; what changes from picture 1 to picture 3).
- `node scripts/plan-check.mjs w1411160 plans/qwen/qplans/166-kasu/layout.json --goals plans/qwen/qplans/166-kasu/goals.json`
  passes with no fault, no TOO FAR reach and no snap: "Goals the layout can check: 24 of 24 PASS (2 more only once
  built)" — the two BUILD lines are the probe questions, asked once the scene is built. The `touches`
  goals are what `grip` is for; the motion goals follow from the keys and beats above.
- The one fault plan_check still lists is explained, not fixed: while she holds the umbrella raised
  (3.25–4.75 and 5.5–6.5) 18% of her shows behind the furl — 82% visible, over the 80 goal. The raised umbrella
  crossing her is the story (she is using what was lent); the furl is thin (0.26u) and she reads clearly beside it.
- Then the usual order: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-lend$"`, `node scripts/motion.mjs w1411160 --loop 9 --goals ...`
  (Snaps `none`, the beat timeline against the list above), one full inspect run with `--loop 9` and the orbit render.
- Both people are turned 35°/−25° away from the learner, so their faces are seen in three-quarter view: no `sees`
  goal for either one's eyes. Their bodies, the umbrella and the kanji must all stay in the learner's picture.

## Commit

`貸す: a man lends his umbrella to a friend, who uses it in the rain and brings it back (plan 166)`, then the report
as the README says.