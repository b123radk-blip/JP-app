Card: w1404975
Model: glimmer-basalt
Reviewer: local
Inspect: --loop 7

# Plan 203: 早い "early; soon" — a boy through the school gate before the bell

## Ideas
1. A woman hurries toward a bus stop as a bus pulls in and its doors open. She sprints for the step while the doors begin to close, then leaps aboard just in time. The doors shut behind her with her safely inside. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A rooster on a fence crows as the first pale light breaks over the hills. Hens scatter around the fence while the sky stays deep blue and everything else stays still. The rooster keeps crowing alone in the gathering light. Scores: instant 2, story 2, life 2, new 3, sense 3 = 12
3. A boy stands alone at a school gate with his bag while the street stays empty. He walks through the gate and heads inside as a distant bell rings. He is already through the gate while no one else is on the street. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

**The idea a child should get:** the street is empty, one boy is already through the school gate, and only then does the bell ring — he got there before anyone, before the start.

**Child test:** the gate stands empty on one side and the boy stands inside it on the other while the bell swings — he was first.

Payoff: 4.2: the bell rings after he is already through the gate and he cheers with his arms up (`Victory`), facing the learner. He reacts 0.3 s after the bell starts swinging (3.9), and stands inside the gate, in view, from 3.3 to 5.0 (1.7 s).

**Why idea 3, strengthened:** the settled idea was judged "the boy just stands and then walks through the gate, with nobody reacting to him being first". So the walk is only the setup: the emptiness (no second person anywhere), the look at the gate while he waits, the bell ringing *after* he is through (3.9), and his cheer facing the learner (4.2) are what say "first / early". Nothing after the cheer teaches a second story: he just walks back out to close the loop.

## Scene

`q-early` in `src/effects/vignettes/q-early.js` (the stub; builder replaces the whole file). Catalog line in `src/effects/vcat-qw.js`: replace the stub line with a real `VM(dc, desc, ['guy2'])` — desc: "a boy carries his school bag alone through a school gate; the bell rings only after he is inside, and he cheers". Draw calls: guy2 6 + school-gate 3 + school-bag 3 + bell 3 + path 1 = 16. No other models, no particles, no `parts`, no motion (the scene moves the boy itself; recipe motion stays `none`).

Layout: `plans/qwen/qplans/203-early/layout.json` (checked with plan-check). Goals: `plans/qwen/qplans/203-early/goals.json`. Objects: `plans/qwen/qplans/203-early/objects.json` (both new, made by object tasks before the build; place with `"object"` at scale 1 — real size beside the boy).

Loop: 7 s (`acts(ctx, t, 7)`). All seconds below are seconds into the loop (`v`, after the last stroke). The end of the loop (boy outside, facing left, bell still) is identical to the start.

### People

- `guy2`, KID height `0.55 * u` (`actor('guy2', KID * u)` from `q-common.js`), name `guy2`. Feet on the path (path top is y = 0). He carries the bag in his **left** hand the whole loop — facing −90° his left hand is on the learner's side (+z), and facing the learner it is at +x; his right hand stays free. (The right hand hangs on the far side when facing −90°, so a right-hand bag is hidden behind him from the seat.) The walk line is z = 0.25 while facing −90° (in front of the gate plane, through the opening's mouth), z = 0.15 when facing the learner. While walking the bag rides about 0.10u ahead of him (toward −x) and 0.01u behind the walk line in z, so it never covers him from the seat.
- Every frame: `a.pose(...)` first, then `a.alive(v, { loop: 7, look: ..., lookK: ... })` right after it. Clips: `Idle` 0–1.0, `Walk_Carry` 1.0–3.3, `Idle` 3.3–4.2, `Victory` 4.2–4.6, `Idle` 4.6–5.0, `Walk_Carry` 5.0–6.8, `Idle` 6.8–7.0. Switch clips with `poseBlend` over 0.15 s at each change — never a hard switch. (`Victory` is 1.9 s; play its first ~0.4 s, the arms-up phase.)
- Facing: turn −90° (faces −x, to the left, toward the kanji) while walking; turn 0° (faces the learner) over 3.3–3.9, stepping from z = 0.25 to z = 0.15; back to −90° over 4.9–5.0, stepping back to z = 0.25, so the walk-back starts already facing −90°. Ease the turn over the key span.

### Props (all `mesh.name` exactly as named)

- `school-gate` — object `"school-gate"`, scale 1, at `L(0.8, 0, 0)`, turn 0 (front +z toward the learner, length along x). Size [1.01, 0.9, 0.08]u: posts at x = 0.8 ± 0.42 (0.38 and 1.22), opening between the inner post faces about 0.72u wide — the boy (about 0.2u wide) walks through it. Static the whole loop. Bright dark blue against the sunrise backdrop; the sign board is a plain light slab, no writing.
- `bell` — a `solidProp` shape, gold, built with origin at the hook (top): dome `G.sphere(0.055*u, 0, -0.045*u, 0)` merged with rim `G.cyl(0.055*u, 0.065*u, 0.02*u, 0, -0.085*u, 0)`, colour `0xd8a420`. Placed at `L(1.32, 0.92, 0)` — just right of the right gate post, hanging from its top. It swings about its origin (pitch only): still 0–3.9, then −18° at 4.05, +22° at 4.2, +14° at 4.35, −8° at 4.5, back to 0 at 4.7 and still to 7.0. No `flies`. The clapper is a **separate** thing (see below) so the `moves` goal can measure it.
- `clapper` — a `solidProp` sphere `G.sphere(0.02*u, 0, 0, 0)`, colour `0x8a6208`, name `clapper`. It hangs at (1.32, 0.805, 0) and follows the bell's swing on the arc: z = +0.036 at 4.05, −0.043 at 4.2, −0.028 at 4.35, +0.016 at 4.5, back to 0 at 4.7. (A child mesh's track does not show the holder's pitch in the blockout, so the clapper is keyed on its own.)
- `schoolBag` — object `"school-bag"`, scale 1, held in the boy's **left** hand, keyed on the layout's keys. Idle hang `L(boy x + 0.09, 0.19, boy z + 0.15)`; carry pose `L(boy x − 0.10, 0.255, 0.24)` (Walk_Carry holds both hands forward); during the turn it sweeps at hip height y = 0.22, z = 0.40, from (0.37, 0.22, 0.40) at 3.45 through (0.26, 0.22, 0.40) at 3.75 to (−0.05, 0.19, 0.06) at 3.95, then comes forward to z = 0.30 at 4.0 and is raised `L(0.33, 0.38, 0.17)` from 4.2 to 4.9 so the Victory arms-up pose does not drag the hand across his face. The bag is never put down and never floats free: every frame `a.grip('L', toWorld(bag.position + bag centre), new THREE.Vector3(0, 0, 1), 0.04 * u, 1)` then `a.hold(schoolBag, 'L', group, 0.04 * u)` — grip radius 0.04u, palm facing +z (the bag's front). If the grip fights the walk clip, use `a.handTo('L', W(...))` to the bag's live centre instead, but `touches` must stay within 0.03u.
- `path` — `box` [1.8, 0.015, 0.8]u, `#d8cdb4`, bottom at `L(0.85, -0.015, 0.05)` so its top is exactly y = 0. Static. This is the ground the boy walks on; there is no other ground, fence or person — the emptiness is the point.

### Beats

| v (s) | Who / what | Where at the end of the beat |
|---|---|---|
| 0–1.0 | Boy `Idle` outside the gate, looking at the gate (`looks` at `[0.8, 0.6, 0.25]`, goal window 0.5–0.8). Bag in left hand. | Boy at (1.45, 0, 0.25), facing −90°; bell still |
| 1.0–3.3 | Boy `Walk_Carry` left through the gate opening (line z = 0.25, in front of the gate plane); bag in the carry pose. | Boy at (0.18, 0, 0.25), facing −90°, inside the gate |
| 3.3–3.9 | Boy turns to face the learner (turn 0), stepping to z = 0.15; bag sweeps at hip height in front of him. | Boy at (0.18, 0, 0.15), facing 0° |
| 3.9–4.2 | The bell starts to swing (pitch 0 → −18° at 4.05 → +22° at 4.2); the clapper swings away. Boy faces the learner. | Bell mid-swing; boy still inside |
| 4.2–4.6 | **Payoff:** boy plays `Victory` (arms up, cheering), facing the learner, while the bell keeps swinging (+14° → −8° → 0 by 4.7). Bag raised with him. | Boy at (0.18, 0, 0.15) |
| 4.6–5.0 | Boy back to `Idle`, still facing the learner. | Boy at (0.18, 0, 0.15) |
| 5.0–6.8 | Boy turns back to −90° by 5.0 (stepping to z = 0.25), then `Walk_Carry`s back out to the right. | Boy at (1.45, 0, 0.25), facing −90° |
| 6.8–7.0 | Boy `Idle`, exactly the t = 0 pose. Loop closes. | Same as t = 0 |

Layout note: plan-check reports one foot snap at each hard clip switch (Idle/Walk_Carry/Victory) — the right foot jumps 0.12u in one frame. The blockout has no clip blending; the built scene switches with `poseBlend` over 0.15 s, which is what removes them (same convention as `139-sanpo`). No other snap is expected. Final plan-check: 24 of 25 PASS; the only FAIL is that clip-switch snap. All reaches OK, no TOO FAR.

Rest: 1.0 s at the start — under 1.5 s, and `a.alive()` keeps him breathing and glancing throughout.

## Code notes

Imports: `THREE`, `acts, timeline` from `./timeline.js`, `actor` from `./model-kit.js`, `KID` from `./q-common.js`, `places` from `./helpers.js` (`const { L, W, toWorld } = places(stage, group)`), `solidProp` from `../pieces/kit-rig.js`, `G` from `../pieces/shape-kit.js`, `OBJECTS` from `../pieces/pieces/objects/index.js` — check the real import path used by a finished scene that uses `OBJECTS` (e.g. `q-pour.js` style) and copy it; do not invent it.

- Build order: `group`, boy first (`actor('guy2', KID * u)`), then `school-gate` (`OBJECTS['school-gate'](u, {})`, `name = 'school-gate'`), `bell` (make above, `name = 'bell'`), `clapper` (make above, `name = 'clapper'`), `schoolBag` (`OBJECTS['school-bag'](u, {})`, `name = 'schoolBag'`), `path` (`solidProp([[G.box(1.8*u, 0.015*u, 0.8*u, 0, 0.0075*u, 0), 0xd8cdb4]])`).
- Boy position every frame from `timeline` / `between`: x = 1.45 → 0.18 over 1.0–3.3, hold, 0.18 → 1.45 over 5.0–6.8; z = 0.25 while facing −90°, 0.15 while facing 0° (ease between, 3.3–3.9 and 4.9–5.0), y always 0. Use eased interpolation (`inOut` / smooth), never a jump: the motion check fails any snap.
- Turn: `a.group.rotation.y` = −90° (in radians) easing to 0° over 3.3–3.9 and back over 4.9–5.0. `a.alive()` looks: at the gate point `W(0.8, 0.6, 0.25)` for v < 1.0; at the street `W(1.3, 0.4, 0.1)` for 3.4–3.9; at the bell's live position (`toWorld(bell.position)`) for 3.9–4.2; no fixed look otherwise.
- Bag: set its position from the layout's keyed values (idle hang, carry, hip-height sweep, raised) with eased interpolation between keys, then `grip` + `hold` every frame as above.
- Bell pitch: keyed values from the Props section, eased between keys. Clapper position keyed the same way.
- No state, no `Math.random`: every frame is a pure function of `t`. Pre-reveal (strokes still drawing, `A.u < 0`): show the t = 0 pose.

Skills: animate-beats, pose-a-person, hold-a-prop, read-from-the-seat
Verb: (none — no verb template matches walking through a gate)

## Checks before done

1. `node --check src/effects/vignettes/q-early.js`
2. `npm test`
3. `node scripts/check-piece-costs.mjs vignette "^q-early$"` — 0 cost mismatches
4. `node scripts/motion.mjs w1404975 --goals plans/qwen/qplans/203-early/goals.json` — Snaps: none; boy moves left 1.0–3.3 and right 5.0–6.8, bell turns 3.9–4.5
5. `node scripts/inspect.mjs w1404975 --loop 7 --times 0.5,2,4.3,5 --goals plans/qwen/qplans/203-early/goals.json` — all goals PASS, no fault expected
6. `node scripts/orbit.mjs w1404975 --out plans/qwen/renders/203-early.jpg` and look at it

## Lint notes
- rests: school-gate has static keys at y = 0 the whole loop; it never bobs or lifts — the warning comes from the boy walking through its opening, not from the gate moving.
- words: school-gate / school-bag briefs now give shapes and numbers; the sign board carries 3 thin dark box bars, not drawn writing.

Commit: `Qwen builds 早い (task 203b)` — code, catalog line, render. Then the report in `plans/qwen/done/203b-early-build.md` as `Qwen report: 203b-early-build.md`.
