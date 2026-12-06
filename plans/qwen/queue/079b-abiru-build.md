> **Build from Qwen's own plan** (planning task 079-plan-abiru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 079: 浴びる "to dash over oneself; to take" (card w1547450), scene `q-shower2`

Card: w1547450
Model: basalt
Reviewer: local
Inspect: --loop 7

A new word card. The meaning is **to dash (water) over oneself; to take (a shower)** — the example sentence is
さっとシャワーを浴びた "she grabbed a shower". The scene plays to the right of the word. This plan is in words, with
**goals** in `plans/qwen/qplans/079-abiru/goals.json` and a checked layout in `plans/qwen/qplans/079-abiru/layout.json`
(`plan_check`: 13 of 13 goals PASS, "no measured faults at any moment"). Read `plans/qwen/CHEATSHEET.md` and the skill
`plan-a-card` first.

## Ideas

1. **Shower (a person).** A woman stands under a standing shower; water dashes down from the head over her. She flinches
   at the cold, then throws both arms up into the water and tips her head back — *ahh, a refreshing shower*. Scores:
   instant 3, story 3, life 3, new 2 = **11**.
2. **Bucket over one's own head (a person).** She tips a bucket onto her own head; water pours out, she shivers. Very
   literal "over oneself", but her arms only reach to y≈0.83 and her head is at 0.93, so she cannot hold a bucket above
   her head. Scores: instant 3, story 2, life 2, new 2 = **9**.
3. **A dog in the pour (no person).** A shiba stands under a watering can's stream, gets soaked, then shakes water off.
   Scores: instant 2, story 2, life 3, new 3 = **10**.

**Pick: idea 1 (the shower).** Highest total, and it matches the card's sentence (シャワーを浴びた) and its indoor
backdrop. The water dashing down from above onto her, and her throwing her arms up into it, is the meaning at a glance.

Payoff: 3.6: her arms go up over her head into the dashing water and her head tips back — she gasps, relaxed; the dash
lands on her and she reacts.

**Child test:** what is on screen *is* the meaning — water pouring down from a shower head over a person who lifts her
arms into it.

**Verb:** none of the verb templates (sweep, hand-over, wear-face, wear-head, unlock-open, leap, eat-drink) fit "shower";
the scene is a standing reaction, so no `Verb:` line. Motion goals carry the beats instead.

## Code

- `src/effects/vignettes/q-shower2.js` is a stub: replace it with the scene `q-shower2`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card uses it.
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-shower2': VM(...)`). Keep the description; name the model
  (`gal2`) and set the cost so the cost check passes.
- Examples: `src/effects/vignettes/q-pour.js` (a person, `grip`/`hold`), `q-common.js` (`ADULT`/`TEEN`/`KID`, `person`).
- **Alive:** every frame, right after `who.pose('Idle', t)`, call `who.alive(v, { loop, look, lookK })` on `gal2`
  (`look` = the shower head's world point, `lookK` rising during the look window 2.0–5.6): breath, weight shift and the
  glance up at the water. Nobody stands frozen; the motion check fails a still person.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` (`ADULT` from `q-common.js`) | feet at x 0.62, z 0.05, facing the learner |
| the shower pole | `shower` (`shower.name = 'shower'`): a standing pole, one `solidProp` | base on the ground at x 0.62, z −0.30 (behind her), up to y 1.18 |
| the shower head | `showerhead` (`showerhead.name = 'showerhead'`): arm + head disc, one `solidProp` | arm from the pole top forward over her, head disc at x 0.62, y 1.13, z 0.10 (above and just in front of her head) |
| the water | `water` (`water.name = 'water'`): a shower spray | from the shower head (y 1.13) dashing down over her head and body |

- **The shower is one fixture, drawn as two pieces** so the blockout's bounding boxes stay clear of her: the pole
  (`shower`, resting on the ground behind her) and the head assembly (`showerhead`, the arm + disc above her head,
  marked `flies` because it is pole-mounted in the air, not resting on the ground). In the built scene join them into one
  fixture; the split is only a measuring artifact. Pole `G.cyl(0.03*u, 0.038*u, 1.18*u)` at the origin; head
  `G.box` arm + `G.cyl` disc as in `layout.json`.
- **The water is the meaning's carrier:** a shower spray. Build it as a `many()` pool of `DROP(u, 0x7fd0ff)` droplets
  (`kit-things.js`) falling from the shower head (y≈1.13) down over her head and body, spread across the head's width
  (≈0.2 u), each droplet cycling down and resetting (a pure function of `t`, staggered by `rand(i)`); mark the pool so it
  is water in the air (`flies`). The layout shows the water as a short light-blue stream just above her head (marked
  `flies`) for measuring; the built scene is the full droplet spray dashing over her.

## Timing (loop 7 s; nothing moves while the strokes draw)

- 0 to 1.2: `Idle`, standing under the shower, the spray already falling on her. Calm.
- 1.2 to 1.7: **the cold flinch** — a quick small shrink (`bow` up to 0.22, in and out): the water hits her and she
  curls in for a moment.
- 1.8 to 5.6: **she washes and enjoys the shower** — a continuous hand path (chained `handTo` reaches, each easing into
  the next, no hold longer than ~0.8 s): right hand rubs her left shoulder (0.52, 0.70, 0.12) → across her chest
  (0.60, 0.58, 0.16) → **up over her head (0.48, 0.76, 0.10) at 3.2–4.0, the payoff** → down (0.56, 0.64, 0.13) → up
  again (0.50, 0.72, 0.11); left hand mirrors on her right (0.78, 0.62, 0.10) → up (0.80, 0.76, 0.09) → down
  (0.74, 0.66, 0.10). Her head tips back and `looks` up at the shower head the whole time (2.0 to 5.6). Her arms only
  reach to y≈0.83, so the "up" hands stay at y≤0.78.
- 5.6 to 6.0: the reaches ease out; her arms drop back to her sides.
- 6.0 to 7.0: `Idle`, so the loop ends where it started.

Every moved thing (arms, head, the flinch) is back at its t = 0 place by the loop's end. The water falls the whole loop
(it never needs to come back; it is continuous).

## Skills

`animate-beats` (the beats, the loop closing), `pose-a-person` (the arms-up and head-back gesture), `read-from-the-seat`
(how it reads), `act-it-out` if a realism rule trips.

## Goals and checks

- After every change: `check_goals` with card w1547450, goals `plans/qwen/qplans/079-abiru/goals.json`, loop 7.
- The `clear` goal excludes the water: the spray dashing over her is the whole point, so droplets touching her are not a
  fault. If `clear` FAILs on the pole or arm, move the shower back / up so nothing solid touches her (the layout already
  keeps the pole behind her and the head above her).
- **Why the `flies` showerhead overlaps the `shower` box (plan_lint warns "flies"):** the head's arm is bolted to the
  top of the pole — they are one fixture, so their boxes meet at the joint on purpose; `flies` only skips the floating
  check and `plan_check` measures no PASSES INTO there. In the built scene they are joined, not two loose pieces.
- **Why there is no `looks` goal (plan_lint warns "no looks goal"):** the goals-file `looks` key is checked by
  `motion.mjs`, but `inspect.mjs` (which `plan_check` also runs) does not filter it and reports "unknown goal", so a
  `looks` goal would FAIL `plan_check`. The head-turn toward the water is instead in the layout (`"looks"` on `gal2`,
  turned with `a.alive`) and in the beats above; the motion check's alive/joints rules cover the head. This is the one
  plan_lint warning, explained.
- Run the checks from the README in order: `node --check`, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-shower2$"`, then `motion`, `orbit`, `inspect --goals`, `seat`.

## Commit

`浴びる: a woman takes a refreshing shower, water dashing over her (plan 079)`, then the report as the README says.