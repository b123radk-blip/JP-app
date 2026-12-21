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
Payoff: 5.2: the parcel is in the customer's hand and he jumps with joy; he looks at the parcel, 5.4 to 6.0.

Verb: hand-over

Skills: animate-beats, hold-a-prop, pose-a-person, read-from-the-seat

## Layout

Lengths in u (x from the kanji's right edge, y above the ground, z toward the learner). All people ADULT
(0.9u). The desk stands in front of the clerk, behind the customer's front hand.

| Thing | Name | Where / size |
|---|---|---|
| clerk | `gal2` | feet at (0.76, 0, 0.08), facing the learner (turn 0) |
| customer | `guy2` | feet at (1.15, 0, 0.12), facing the learner (turn 0) |
| desk | `desk` (library object, `setting: true`) | at (0.87, 0, 0.32), scale 1, front +z toward the learner |
| phone | `phone` (library object) | on the desk top (y 0.382) at (0.63, 0.382, 0.18), scale 4, standing, screen +z; turned edge-on (turn 90) at her ear |
| stamp | `stamp` (new object, objects.json) | on the desk top at (0.94, 0.382, 0.24), scale 4 |
| parcel | `parcel` (already-built object, objects.json) | on the desk top at (0.86, 0.382, 0.28), scale 1 (0.29 x 0.20 x 0.24u); in the hand-over at (0.95, 0.48, 0.08) |

Desk top is y 0.382 (desk height 0.382u). The desk spans x 0.578–1.162, z 0.141–0.459.

- **Phone** (`mesh.name = 'phone'`): `OBJECTS['phone'](u * 4, {})` in a Group; move/turn the Group with the
  layout keys. Built scene: `a.grip('R', phoneCentre, toward, 0.03 * u, k)` then `a.hold(phone, 'R', group, 0.03 * u)`
  while she lifts it; at the ear use `a.toEar('R', k)` and keep the phone placed from the hand every frame
  (never a fixed point while it moves). Phone keys: desk (0.62, 0.382, 0.34) 0–1.4; to the ear
  (0.67, 0.64, 0.12) 1.6–2.6 (phone centre at y 0.80, her ear height, turned edge-on); hold to 3.4; back to desk 3.4–3.7; desk thereafter.
- **Stamp** (`mesh.name = 'stamp'`): `OBJECTS['stamp'](u * 4, {})`, handle up (+y), on a Group. Built scene:
  `a.grip('L', stampCentre, toward, 0.04 * u, k)` then `a.hold(stamp, 'L', group, 0.04 * u)`; the stamp lifts
  and slams with the grip (body leans with each slam: `a.bow(0.15 * slamK)`). Keys: desk
  (0.94, 0.382, 0.24) 0–1.9; up (0.94, 0.52, 0.24) 1.9–2.2; hold up to 2.9; slam back to desk 2.9–3.2;
  desk thereafter (one long lift-and-slam, so the stamp stays up while the phone is at her ear). Stamp `userData.flies` is NOT set (it rests on the desk).
- **Parcel** (`mesh.name = 'parcel'`): `OBJECTS['parcel'](u * 1, {})` (already built, do not remake it), on a Group. Keys: desk
  (0.86, 0.382, 0.28) 0–4.1; to the hand-over point (0.95, 0.48, 0.08) 4.1–4.8; still 4.8–5.4; with the
  customer to (1.08, 0.48, 0.10) 5.4–6.0; back to the hand-over point 6.0–6.6; back to the desk
  (0.86, 0.382, 0.28) 6.6–7.4; desk thereafter. Built scene: giver `grip('R', parcelCentre, toward, 0.06 * u, k)`
  + `hold`, then taker `grip('L', parcelCentre, toward, 0.06 * u, k)` from 4.4 so both hold it 4.8–5.4.
  Grip the parcel's thin side faces (never its fat middle). On the return pass the same two grips in reverse.
- **Clerk** (`gal2`, name `gal2`): `pose('Idle', t)` then `gal2.alive(v, { loop: 8, look, lookK })` every frame, right after `pose()`.
  Right hand: reach the phone on the desk 1.2–2.2, then the ear 2.2–3.6 (see phone above); left hand: reach
  the stamp 1.8–3.6. Looks: at the phone 1.2–3.4, at the customer 4.4–5.4, at the parcel 3.8–4.4.
- **Customer** (`guy2`, name `guy2`): `pose('Idle', t)` then `guy2.alive(v, { loop: 8, look, lookK })` every frame, right after `pose()`. `visible` mins are 45/42, not 85: the desk in front of both people hides their legs from the seat (measured); heads, torsos and arms stay in view.

## Known plan-check fails (tried 6 layout passes; the blockout, not the story, is the limit)

- `clear` (both people): the blockout aims hands at a prop's box CENTRE, so arms pass through the fat
  parcel/stamp boxes. The built scene grips thin side faces (see Code notes) — the builder must re-check
  `clear` on the built scene and grip the parcel's side, not its middle.
- `sees: parcel` at the hand-over: the stamp sits in front of the parcel in the blockout's seat view.
  In the built scene the stamp is down on the desk by 3.2 s and the parcel is held at chest height;
  re-check `sees: parcel` on the built scene before accepting.. Left hand: reach the
  parcel (hand-over point) 4.4–5.4, hold to 6.0, hand back 6.2–6.8. Looks: at the parcel 4.4–6.0, at the
  clerk 1.0–4.4. Payoff jump: his group y 0 → 0.06 → 0 over 5.4–5.9 (smooth up and down, `bump`-style),
  parcel stays in his hand.
- Nothing is worn on a head or face. No `Verb` other than hand-over. Recipe motion stays `none`.

## Timing (loop 8 s; nothing moves while the strokes draw)

- 0 to 1.0: both `Idle`, phone/stamp/parcel on the desk. Customer looks at the clerk.
- 1.0 to 1.4: the phone shakes on the desk (small pitch wobble ±3°, builder only; layout keeps it still).
- 1.2 to 2.6: clerk's right hand takes the phone off the desk; 1.6 to 2.6 the phone travels to her ear.
  She looks at the phone, then talks (head toward phone 1.2–3.4).
- 1.8 to 3.2: left hand stamps once, high and slow (up 1.9–2.2, hold to 2.9, slam 2.9–3.2), body leaning
  with each slam. She is on the phone and stamping at the same time — the busy moment.
- 3.4 to 4.0: phone goes back on the desk, right hand free.
- 3.7 to 4.8: right hand takes the parcel off the desk and carries it to the hand-over point (0.95, 0.48, 0.08).
- 4.4 to 5.4: customer's left hand comes to the parcel; both hold it 4.8–5.4.
- **Payoff 5.2:** the parcel is his; 5.4 to 5.9 he jumps 0.06u, looking at the parcel.
- 6.0 to 7.4: he hands the parcel back (6.0–6.6) and she returns it to the desk (6.6–7.4), so the loop
  ends exactly where it started.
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
  — no FAIL, no TOO FAR reach, no snap, faults list empty or explained. Copy its Goals line into the report.

## Commit

`Qwen plans 忙しい (task 191)`
