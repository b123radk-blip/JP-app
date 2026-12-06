> **Build from Qwen's own plan** (planning task 091-plan-matsu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bus2` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bus2'](u * scale, opts)` gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 091: 待つ "to wait" (card w1410590), scene `q-wait3`

Card: w1410590
Model: basalt
Reviewer: local
Inspect: --loop 7

A new word card: 待つ (まつ), meaning **to wait** (the example sentence is 電話を切らずにお待ちください, "please hold the
line a moment"). The scene plays to the right of the word (about 1u of room); the word itself stays in view. This plan
is in words, with **goals** in `plans/qwen/qplans/091-matsu/goals.json`, a checked layout in
`plans/qwen/qplans/091-matsu/layout.json` and the things the meaning rests on in
`plans/qwen/qplans/091-matsu/objects.json`. Read `plans/qwen/CHEATSHEET.md` and the skill `plan-a-card` first.

## Ideas

1. [no person] **A shiba waits for the bus at a bus stop.** A shiba stands beside a little bus-stop sign on the road,
   head turned down the empty street, weight shifting, ears pricked — waiting. A red city bus (library object `bus2`)
   pulls up from the right and stops in front of it; the dog darts up to it (two excited dashes along the ground) and
   its tail whips. Scores: instant 3 (a dog waiting by the roadside is *the* picture of waiting), story 3 (wait, wait
   — then the bus comes), life 3 (the glance down the road, the dash, the tail), new 3 (an animal acting, not a person
   standing) = **12**.
2. **A woman waits for the bus (a person).** She checks her watch, shifts her weight, cranes down the road; the bus
   pulls up and she hops and waves. Scores: instant 3, story 3, life 2, new 1 (a person standing and doing the plain
   action) = **9**.
3. **A person at a crossing with a traffic light.** They wait at the red light; when it turns green they step off.
   Needs a new traffic-light object, and the red/green reset at the loop's end reads as a glitch. Scores: instant 2,
   story 2, life 1, new 2 = **7**.

**Pick: idea 1 (the shiba).** Highest total, and it needs no new object: the bus is in the library, the dog is a
Quaternius model. A child who has never seen the word sees a dog that has been standing at the roadside watching the
empty street, and then the thing it watched for arrives and it runs up to it: someone waited, and the waiting ended.

Payoff: 4.2: the bus pulls up and stops in front of the dog; 0.15 s later (4.35) the dog darts up to it with joy (two
ground dashes, 4.35 to 4.9), and the stopped bus with the delighted dog stays on screen until 5.7.

**Child test:** what is on screen *is* the meaning — a dog stands waiting beside a bus-stop sign, staring down the
empty road; a bus finally pulls up and stops in front of it, and the dog runs up to it.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fits "wait";
the scene is a wait-then-arrival reaction, so no `Verb:` line. The motion goals carry the beats.

## Code

- `src/effects/vignettes/q-wait3.js` is a stub: replace it with the scene `q-wait3`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered and the card already uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-wait3': VM(...)`). Name the models (`shiba`, and the bus is the
  library object `bus2`, whose draw calls count too) and set the cost so the cost check passes.
- Examples: `src/effects/vignettes/q-animals.js` (a Quaternius animal posed with clips), `plans/qwen/qplans/079-abiru/`
  (a beats-and-goals plan of the same shape).

## The people, the animal and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the dog | `actor('shiba', 0.45 * u)`, `dog.group.name = 'shiba'` | feet at x 0.40, z 0.16, facing the learner (turn 0) |
| the bus | the library object `bus2` (`group.name = 'bus2'`), `scale 0.75` (0.58 long, 0.26 tall, 0.20 deep) | pulls up along x at z −0.18 (behind the dog's line), stopped with its middle at x 0.95, turn 180° (front toward −x, the way it drove in) |
| the bus-stop sign | `sign` (`sign.name = 'sign'`), one `solidProp` | post on the ground at x 0.75, z 0.06, 0.56 tall, blue disc on top facing the learner |

- **The sign** (a layout shape, not an object): `solidProp([[G.cyl(0.02*u, 0.026*u, 0.52*u, 0, 0.26*u, 0), 0x8a8f98],
  [G.cyl(0.1*u, 0.1*u, 0.024*u, 0, 0.55*u, 0.012*u, Math.PI / 2), 0x2a6adb], [G.box(0.12*u, 0.03*u, 0.028*u, 0,
  0.55*u, 0.012*u), 0xf4f6f8]])` — a grey post, a blue disc facing the learner with a white bar across it. It stands
  between the dog and the bus's line (z 0.06, the bus's near side at z −0.08): nothing intersects.
- **The bus is the meaning's carrier**: it is the thing the dog waited for. `OBJECTS['bus2'](u * 0.75)` once at setup,
  moved by its group every frame; never draw your own bus. Set `busG.userData.moves = 'its wheels drive it in and out'`
  so the realism check knows the vehicle moves by itself (the blockout marks it `flies` for the same reason).
- **Alive:** every frame, right after `dog.pose('idle', t)`, call `dog.alive(v, { loop, look, lookK })` on the shiba
  (`look` = the road point `[B.maxX + 1.8*u, 0.22*u, -0.18*u]` until 3.0, then the stopped bus's middle; `lookK` rises
  over each look window 0.8–3.0 and 3.2–5.8): breath, weight shift and the head turned down the road. Nobody stands
  frozen; the motion check fails a still animal.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 0.8: the dog stands by the sign, `idle`, head turning toward the road (the look eases in).
- 0.8 to 2.8: **the wait.** The dog stands at the kerb, head turned down the empty road (+x), weight shifting
  (`alive`), its body easing a little toward the road (turn 0° → 12° by 2.0 → 6° by 2.8, back to 0° by 3.4 as the bus
  comes): it keeps craning after sounds down the street. The bus is off the picture (hidden, at x 2.3). This is the
  waiting half of the meaning: nothing comes.
- 2.8 to 4.2: **the bus comes.** The bus appears off the picture at x 2.3 (hidden ends at 2.6; it pops in off-view) and
  drives in decelerating (ease out), stopping with its middle at x 0.95, z −0.18 at 4.2. The dog's head tracks it (the
  look target switches to the bus at 3.2).
- **Payoff 4.2:** the bus stops in front of the dog. 4.35 to 4.9 the dog **darts up to it**: two excited dashes along
  the ground, its group x 0.40 → 0.51 by 4.52 and back to 0.40 by 4.64, then 0.40 → 0.50 by 4.76 and back to 0.40 by
  4.88 (ease each with `bump`, not linear). **The dog's feet stay on the ground** (no y keys): a leaping dog reports
  FLOATS ABOVE in the fault scan and reads as floating, so the joy is the dashes plus the poseBlend below. 4.4 to 5.2
  `poseBlend('idle', t, 'gesture-positive', 0.3, k)` and back by 5.8 — the tail and ears whip with joy.
- 4.9 to 5.8: the dog stands by the sign looking at the stopped bus; the bus waits (`still`).
- 5.8 to 6.8: the bus pulls away the way it came (back out to the right, x 0.95 → 2.3, ease in), hidden again from
  6.9. **Why it leaves the way it came:** the loop must end where it started (the bus gone, the dog waiting), and a
  bus may not drive on past the word (it would cover the kanji); easing it back out of the picture is the loop-safe
  exit — it reads as the bus pulling off.
- 6.8 to 7: the dog is `idle` looking down the road again, exactly as at t = 0: the loop closes. Every moved thing
  (the dog's dashes, the looks, the bus) is back at its t = 0 place by the loop's end.

## Objects

`objects.json` reuses the library object **`bus2`** (the red city bus: the thing waited for — a box would ruin it).
The sign is a layout shape (post + disc); the dog is a model; nothing new needs making.

## Skills

`animate-beats` (the beats, the loop closing, the dash easing), `pose-a-person` (the shiba's clips, the look, the
poseBlend), `read-from-the-seat` (how it reads).

## Goals and checks

- After every change: `check_goals` with card w1410590, goals `plans/qwen/qplans/091-matsu/goals.json`, loop 7.
- Cause and result: the bus driving in (`moves bus2 … dir left`) is the cause; the dog's dash (`moves shiba … dir
  right`, windowed on the first dash's way out 4.35–4.55 — a net measure, so the window must end at the dash's far
  end, before the dog darts back) and the bus standing at the stop (`still bus2`) are the result — neither passes with
  the other taken away.
- The two `probe` goals are the picture questions: one on the key thing at the stop (its window `[4.5, 4.75]` is the
  stop with the dog mid-dash — `inspect` reads a goal's `t[1]`, so a single-moment `[4.6]` would crash it), one strip
  over the payoff.
- **No faults, by design:** the dog's joy stays on the ground (dashes along x, no y keys), so the whole-loop fault
  scan reports nothing — the dog's feet rest on the kerb line at every moment. Do not turn the payoff into a leap:
  a leaping dog reports FLOATS ABOVE (gap > 0.02u) and the fault scan fails it.
- The checked layout passes 13 of 13 goals (`plan_check`: the dog shows 29% as big as the kanji, the bus 42% and
  92% visible at the stop, the bus moves left 1.35u and stands still, the dog dashes 0.11u right, no snaps, every move
  caused). The two `probe` goals are BUILD until the scene exists.
- **Why there is no `looks` goal:** the goals-file `looks` key is checked by `motion.mjs`, but `inspect.mjs` (which
  `plan_check` also runs) does not filter it and reports "unknown goal", so a `looks` goal would FAIL `plan_check`.
  The head turns are instead in the layout (`"looks"` on the shiba, turned with `a.alive`) and in the beats above;
  the motion check's alive rule covers the animal. This is the one plan_lint warning to expect, explained.
- Run the checks from the README in order: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-wait3$"`, then `motion`, `orbit`, `inspect --goals`, `seat`.

## Commit

`待つ: a shiba waits at the bus stop until the bus pulls up (plan 091)`, then the report as the README says.