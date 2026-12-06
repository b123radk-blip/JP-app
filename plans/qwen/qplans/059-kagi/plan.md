# Plan 059: 鍵 "key" (card w1260490), scene `q-key-door`

Card: w1260490
Model: basalt
Reviewer: local
Inspect: --loop 8

A word card for 鍵 (かぎ), "key". The scene acts the meaning out: a man at a locked door puts a key into the keyhole,
turns it with a click, and the door swings open. The goals are numbers in `plans/qwen/qplans/059-kagi/goals.json`; the
blockout is already checked against the real models (`plans/qwen/qplans/059-kagi/layout.json`, 13 of 13 PASS, no snaps,
no reach too far). Read `plans/qwen/CHEATSHEET.md` first and the skills below. You write the code; the plan gives the
numbers.

**The idea a child should get:** a door is shut and locked. A man holds up a long brass key with a ring at the top,
shows it, then puts it into the lock on the door and turns it. *Click.* The door swings open. He takes the key back and
holds it up again. The thing everyone cares about is the key, and what it does: it turns in the lock and opens the door.

Skills: `act-it-out`, `hold-a-prop`, `pose-a-person`, `animate-beats`, `read-from-the-seat`.
Verb: `unlock-open` — its seven goals are copied into `goals.json` with this scene's timings.

## Code

- The scene is `q-key-door`. Card w1260490 already carries `"vignette": { "type": "q-key-door-qp" }`; build the scene
  and point the card at it, or build it under the name `q-key-door-qp` to match the card. Its catalog line is in
  `src/effects/vcat-qw.js` (`'q-key-door-qp': VM(pdc('guy3') + 6, '鍵 (guy3): a man at a locked door puts a key into
  the keyhole, turns it with a click, and the door swings open', ['guy3'])`) — keep the description and the model; set
  the cost so `check-piece-costs` passes.
- The stub is `src/effects/vignettes/q-key-door.js` (or `q-key-door-qp.js`): replace it with the scene, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat.
- Examples to read first: `src/effects/vignettes/q-eat.js`, `q-drink.js`, `q-meet.js` (gestures, `grip`, `hold`); the
  made-key-in-lock layout in `plans/qwen/layouts/examples/` is the same gesture (a man, a key, a lock) — match its
  proportions and its upright-key-then-turn-to-insert flow.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the man | `guy3` at `ADULT` height: `actor('guy3', u)` | feet at x 0.95, z 0.02, turned −14° (a touch toward the door), `Idle` |
| the key | `key` (`key.name = 'key'`), brass #e0a828, one `solidProp` built along its own z | held in his right hand the whole loop |
| the door | `door` (`door.name = 'door'`), wood #8a5a30 | a slab hinged at its left edge |
| the lock | `lock` (`lock.name = 'lock'`), dark #241a10 | on the door's front face; moves with the door |
| the doorway | `doorway`, warm light #ffe4a0 | behind the door: the lit opening it reveals |

- **The man (`guy3`, ADULT, top at y 1.0):** an arm is 0.3u; his hand reaches up to about y 0.9 and out about 0.3 from
  the shoulder. He stands to the RIGHT of the door (x 0.95) so he never hides the kanji, and leans a little toward it
  (`bow` k 0.2 while he inserts and turns, 1.0 to 2.8). His right hand is on the key the whole loop. Don't move him;
  everything is within his reach (the blockout reach is 0.24u from the shoulder against a 0.3u arm).
- **The key:** built along its own **z** so a roll turns it about its length. One `solidProp`, brass #e0a828:
  - shaft `G.box(0.032u, 0.032u, 0.42u, 0, 0, 0)` (along z, centred on the origin);
  - bow (the ring you hold) `G.torus(0.08u, 0.02u, Math.PI*2, 0, 0, 0.27u)` at the +z end;
  - two teeth `G.box(0.05u, 0.02u, 0.03u, 0.025u, -0.032u, -0.13u)` and `G.box(0.035u, 0.02u, 0.03u, 0.015u, -0.032u,
    -0.16u)` at the −z end (they point into the lock).
  The whole key is about 0.56u long — long on purpose, so it still reads **big** (≥ 8% of the kanji) when he holds it
  up at the start. It stays in his hand, so `key.userData.flies` is not set.
- **Grip the key, palm against it, never the fist inside** (`hold-a-prop`): `a.grip('R', ...)` then `a.hold(key, 'R',
  group, ...)` every frame. Where his hand sits is his choice — on the bow (the ring) when he holds the key up, on the
  shaft just outside the door when it is in the lock (the bow is then out toward the learner). The lean (`bow`) is what
  lets his hand reach the lock.
- **The door and the lock** are one group hinged at its left edge (the group origin is the hinge; the group sits at
  world x 0.28). In the group's local space: the slab `G.box(0.42u, 1.12u, 0.05u, 0.21u, 0.56u, 0)` (wood #8a5a30,
  `door.name = 'door'`), so the hinge edge is at local x 0 and the free edge at x 0.42; the lock
  `G.box(0.08u, 0.11u, 0.03u, 0.35u, 0.52u, 0.035u)` plus a keyhole cylinder
  `G.cyl(0.013u, 0.013u, 0.06u, 0.35u, 0.5u, 0.05u, Math.PI/2, 0, 0)` (dark #241a10, `lock.name = 'lock'`,
  `lock.userData.flies = true` so it is not read as floating off the door face). With the group at x 0.28 the lock is
  at world x 0.63, y 0.52, on the door's front (+z) face. The doorway (warm light #ffe4a0, `G.box(0.46u, 1.16u,
  0.03u)`) stands behind at (0.49, 0, −0.16): the lit opening the door reveals when it swings.

## Timing (loop 8 s; nothing moves while the strokes draw)

The key is held **upright** (bow up, toward the learner) when it is out, and turned to **lie along z** (teeth into the
lock) to go in. Times are seconds after the last stroke.

- 0 to 1.0: **show the key.** `Idle`. guy3 holds the key up at about (0.68, 0.56, 0.34), upright (pitch −85°, bow up,
  teeth down), the ring toward the learner. The key reads big here (the `big` goal is this window).
- 1.0 to 1.8: **put it in the lock.** guy3 leans in (`bow` k 0.2). The key travels to the lock — first to about
  (0.63, 0.55, 0.30) still upright (1.4), then down into the lock at (0.63, 0.52, 0.25) as it turns to lie along z
  (pitch −85° → 0) by 1.8. The teeth go into the keyhole; the bow stays outside the door.
- 1.8 to 2.6: **turn it — the click.** The key rolls about its length (roll 0 → 90°) in the lock. It stays put while it
  turns (the goals check this): the centre does not drift, only the turn.
- 2.6 to 3.2: hold. guy3 straightens up (the `bow` ends at 2.8).
- 3.2 to 3.8: **take it back.** The key comes out of the lock and turns upright again: upright at the lock (0.63, 0.55,
  0.30) at 3.6, back to the held-up place (0.68, 0.56, 0.34) at 3.8.
- 3.6 to 4.6: **the door swings open.** The door group turns −72° about its hinge (the free edge swings toward the
  learner and to the left, away from the man), revealing the lit doorway. Finish the key's withdrawal by 3.8 so it is
  not carried off by the swinging lock.
- 4.6 to 5.6: the door stays open; guy3 holds the key up again.
- 5.6 to 7.2: the door swings shut (turn back to 0), so the loop closes.
- 7.2 to 8.0: `Idle`, the door closed, the key held up — exactly the t 0 pose, so the loop ends where it started.

## Goals and checks

- After every change: `check_goals` with card w1260490, goals `plans/qwen/qplans/059-kagi/goals.json`, loop 8.
- The seven `unlock-open` goals: the key goes into the lock (away ≥ 0.08u, t 1–1.8); it turns in the lock (≥ 60°, t
  1.8–2.6); it stays put while it turns (drift ≤ 0.02u, turn ≤ 120°, t 1.9–2.5); the door swings open (≥ 60°, t
  3.6–4.6); a hand is on the key the whole time (right hand within 0.02u); the key's tip is in the lock, not through
  the door (`clear`, except guy3 and the lock); and the key shows big (≥ 8%, t 0–1). Plus `visible guy3 ≥ 85` and
  `visible kanji ≥ 95`.
- **The blockout's two faults are expected and are not yours to chase** — they are grip/turn artefacts of the layout's
  point-reach (its hand reaches for the key's *middle*), which a real grip does not have:
  - "guy3 PASSES INTO key (FistR)": the blockout puts the fist at the key's middle, i.e. in the shaft. In the scene the
    palm rests **against** the key (above), never the fist inside it.
  - "key SUNK INTO guy3 at t 1.5 and t 3.5": the blockout turns the key linearly while the arm reaches to it, so the
    long key sweeps across the forearm at the midpoint of each turn. In the scene, turn the key **in the lock** (clear
    of the body) and carry it upright; if any sweep remains, turn it in the lock before carrying, or in two small steps.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-key-door"`. Then one full inspect and the orbit render and look at
  them: would a child see a key turn in a lock and a door open? Above all `held.jpg` (the key in his hand from three
  sides): the fist must rest on the key, not inside it.

## Commit

`鍵: a man turns a key in a door lock and the door swings open (plan 059)`, then the report as the README says.