# Plan 191: 忙しい "busy; occupied" (card w1519290), new scene `q-busy`

Card: w1519290
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 8

A new card. The scene `q-busy` is a stub in `src/effects/vignettes/q-busy.js` (already registered; the catalog
line is in `src/effects/vcat-qw.js` — the builder rewrites its description, models and cost). Read
`plans/qwen/CHEATSHEET.md` first. Write no other scene file.

**The idea a child should get:** a clerk at a desk is doing three jobs at once — phone to one ear, stamping
papers with the other hand — while a customer waits beside her. Then she hands him his parcel and he jumps
with joy. Busy = too many things at once, all moving.

## Ideas
1. A clerk at a desk answers the phone with one hand and stamps papers with the other while a customer waits, then hands over his parcel. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A wall clock's hands spin fast round and round while a stack of letters on a desk grows taller by itself. Scores: instant 1, story 2, life 0, new 2, sense 1 = 6
3. A porter runs back and forth carrying a box, dropping papers, and picks everything up again. Scores: instant 2, story 2, life 2, new 2, sense 3 = 11

**Pick: idea 1**

Child test: three jobs at once — phone, stamp, parcel — with a customer waiting is what "busy" looks like.
Payoff: 5.2: the parcel is in the customer's hand and he jumps with joy; he looks at the parcel, 5.2 to 5.8.

Verb: hand-over

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat

## Layout

Lengths in u (x from the kanji's right edge, y above the ground, z toward the learner). All people ADULT
(0.9u), `pose('Idle', t)`, facing the learner (turn 0). The desk stands in front of both people.

| Thing | Name | Where / size |
|---|---|---|
| clerk | `gal2` | feet at (0.74, 0, 0.24) |
| customer | `guy2` | feet at (1.30, 0, 0.14) |
| desk | `desk` (library object, `setting: true`) | at (0.80, 0, 0.52), scale 1.2, front +z toward the learner; top y 0.458 |
| phone | `phone` (library object, `mesh.name = 'phone'`) | scale 3, on the desk top (y 0.458) at (0.48, 0.458, 0.42); at her ear (0.59, 0.68, 0.24) |
| stamp | `stamp` (new object, objects.json, `mesh.name = 'stamp'`) | scale 2 (box 0.096 x 0.128 x 0.096), on the desk top at (0.66, 0.458, 0.32); lifted to y 0.56 |
| parcel | `parcel` (already-built object, objects.json, `mesh.name = 'parcel'`) | scale 1.2 (box 0.30 x 0.21 x 0.25), on the desk top at (1.10, 0.458, 0.28); in the hand-over at (1.02, 0.52, 0.26) |

**Layout order matters:** `guy2` comes before `gal2` in `layout.json` `things`, so the giver's hand is the
last one processed and she is the `heldBy` holder during 4.6–5.9 — that is what keeps her arm/fist exempt
from `clear` while her fist supports the parcel from below.

- **Phone**: keys: desk (0.48, 0.458, 0.42) 0–1.6; to the ear (0.59, 0.68, 0.24) 1.6–2.6; hold to 3.4;
  back to the desk 3.4–3.7; desk thereafter. Built scene: `a.grip('R', phoneCentre, toward, 0.03 * u, k)`
  then `a.hold(phone, 'R', group, 0.03 * u)` while she lifts it; at the ear use `a.toEar('R', k)` and keep
  the phone placed from the hand every frame (never a fixed point while it moves).
- **Stamp**: keys: desk (0.66, 0.458, 0.32) 0–1.9; up (y 0.56) 1.9–2.2; hold up to 2.9; slam back to the
  desk 2.9–3.2; desk thereafter (one long lift-and-slam, so the stamp stays up while the phone is at her
  ear). Built scene: `a.grip('L', stampCentre, toward, 0.04 * u, k)` then `a.hold(stamp, 'L', group, 0.04 * u)`;
  the stamp lifts and slams with the grip (body leans with each slam: `a.bow(0.15 * slamK)`). Stamp
  `userData.flies` is NOT set (it rests on the desk).
- **Parcel**: keys: desk (1.10, 0.458, 0.28) 0–4.4; to the hand-over point (1.02, 0.52, 0.26) 4.4–5.0;
  still 5.0–6.0; back to the desk 6.0–6.8; desk thereafter. The giver's left hand takes it off the desk
  (named reach 3.7–4.6), then supports it from **below** with the fist at (1.02, 0.47, 0.26) (4.6–5.9) —
  the parcel's bottom face rests on her palm. The taker's right hand grips the parcel's **low right face**
  at (1.19, 0.56, 0.22) (4.6–6.0), then exits to (1.34, 0.50, 0.34) (6.0–7.0) so his arm never drags
  through the box on the way back. After 5.9 the giver's left hand returns the parcel by named reach
  (5.9–7.4). Built scene: grip the thin faces, never the fat middle — giver `grip('L', parcelCentre, toward,
  0.06 * u, k)` from below, taker `grip('R', parcelCentre, toward, 0.06 * u, k)` on the right face; `hold`
  for one hand only.
- **Clerk** (`gal2`, name `gal2`): `pose('Idle', t)` then `gal2.alive(v, { loop: 8, look, lookK })` every
  frame, right after `pose()`. Right hand: reach the phone 1.2–3.7. Left hand: reach the stamp 1.5–3.4,
  then the parcel as above. Looks: at the phone 1.6–2.8, at the customer 4.4–5.4, at the parcel 3.8–4.4.
- **Customer** (`guy2`, name `guy2`): `pose('Idle', t)` then `guy2.alive(v, { loop: 8, look, lookK })` every
  frame, right after `pose()`. Right hand: grip the parcel 4.6–6.0, exit 6.0–7.0. Looks: at the parcel
  5.2–5.8. Payoff hop: his group y 0 → 0.05 → 0 over 6.2–6.4 (smooth up and down, `bump`-style), after his
  hand has left the parcel. `visible` mins are 45/38, not 85: the desk in front of both people hides their
  legs from the seat (measured); heads, torsos and arms stay in view.
- Nothing is worn on a head or face. No `Verb` other than hand-over. Recipe motion stays `none`.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.2: both `Idle`, phone/stamp/parcel on the desk. Customer looks at the clerk.
- 1.2 to 3.7: clerk's right hand takes the phone off the desk; 1.6 to 2.6 the phone travels to her ear.
  She looks at the phone, 1.6–2.8.
- 1.5 to 3.4: left hand stamps once, high and slow (up 1.9–2.2, hold to 2.9, slam 2.9–3.2), body leaning
  with each slam. She is on the phone and stamping at the same time — the busy moment.
- 3.7 to 4.6: left hand takes the parcel off the desk and lifts it.
- 4.6 to 5.9: she supports the parcel from below; 4.6 to 6.0 the customer's right hand grips its low
  right face. Both hold it 5.4–5.8.
- **Payoff 5.2:** the parcel is in the customer's hand; 6.2 to 6.4 he jumps 0.05u, looking at the parcel.
- 5.9 to 7.4: she returns the parcel by named reach; it comes back to the desk 6.0–6.8. The loop ends
  exactly where it started.
- 7.4 to 8.0: both `Idle`, everything on the desk.

## Code notes (Stage 4)

- Imports: `const { L, W, toWorld } = places(stage, group)` from `./helpers.js`; `timeline`, `inOut`, `bump`
  from `./timeline.js`; `actor` from `./model-kit.js`; `OBJECTS` from `../pieces/objects/index.js`.
  `a.local(x, y, z)` is in the person's own heights (y 0.55 = chest), not u. Hand/look points are `W(...)`;
  `.position` points are `L(...)`.
- Every frame is a pure function of t (no state, no `Math.random`); end of loop = start of loop.
- `a.grip` gets the prop's live middle every frame. `a.hold(prop, side, group, r)` for one hand only.
- The phone's `toEar` and the stamp's slams are eased with `timeline(v, { phone: [1.4, 0.8], ... })`;
  no hard clip switches (`poseBlend` if a clip ever changes — here only `Idle` is used).
- Catalog: rewrite the `q-busy` line in `src/effects/vcat-qw.js` with the real description, models
  `['gal2', 'guy2']` and the real draw-call cost (models 6 + 6, plus desk/phone/stamp/parcel object costs).

## Goals and checks

- `node scripts/plan-lint.mjs plans/qwen/qplans/191-busy/plan.md` — 0 errors.
- `node scripts/plan-check.mjs w1519290 plans/qwen/qplans/191-busy/layout.json --goals plans/qwen/qplans/191-busy/goals.json`
  — 28 of 28 PASS (2 probe goals only once built), no goal FAIL, no snap. One reach report line stays
  "TOO FAR by 0.04" (guy2's exit point at (1.34, 0.50, 0.34)): the IK clamps the fist to arm's length at
  (1.24, 0.51, 0.27), which is outside the parcel and measured clean — keep the far target so the hand
  exits decisively. Faults list has only explained entries: the parcel's ribbon tails (`tailA`/`tailB`)
  are sunk into the parcel by the object's own build (objects.json), and guy2's 0.05u hop floats him at
  6.25 — the intended payoff.

## Commit

`Qwen plans 忙しい (task 191)`
