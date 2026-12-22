> **Build from Qwen's own plan** (planning task 205-plan-everyone.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `place-ring` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['place-ring'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Recheck: plans/qwen/goals/205b-everyone-build.layout.json
Wait: 205b-everyone-build-obj-place-ring.md
Blind: q-\w+-qp\.js
Reviewer: local
Model: glimmer-basalt-mix
Card: w1202150
# Plan 205: みんな "everyone; everybody" (card w1202150), new scene `q-everyone`

Inspect: --loop 8

## Ideas
1. A boy stands alone beside a large tree while a loose ring of people waits around its trunk with one wide gap left open beside him. People arrive from different sides and shuffle into the ring, turning to face the tree, until the gap is the only empty place left. A woman hurries around the trunk, steps into the gap, and the last thing seen is an unbroken ring of people around the tree with no gap remaining. Scores: instant 3, story 3, life 2, new 2, sense 3 = 13
2. [no person] A single bird calls from a bare branch while other birds are still spread out across several nearby trees. Birds fly in one by one and settle along the branch, shuffling nearer to their neighbours, until the branch is thick with birds and only a short bare stretch remains near the end. The last bird lands on that stretch, tucks its head down, and the last thing seen is a branch crowded with birds from one end to the other with no bare perch left. Scores: instant 1, story 2, life 3, new 3, sense 3 = 12
3. A photographer sets a camera on a low tripod while a loose cluster of people gathers behind a fence, one place at the front of the cluster left empty. People shift and joke among themselves, then turn toward the camera one by one as the photographer counts down, until only the empty front place is left. A last man hurries in, steps into that front place, waves, and the last thing seen is the cluster turned toward the camera as the flash fires, with no empty place in front. Scores: instant 2, story 2, life 3, new 1, sense 3 = 11

**Pick: idea 3**

Settled: idea 3 (tested on a fresh model before the plan)

**What the fresh-model feedback changed (idea 3 read as "group photo"):** the camera, tripod, fence and flash are
**cut** — they are what said "photo". The empty front place, the last person filling it, and the ending are made
bigger, earlier and last instead: a bright gold ring marks the empty front place from t = 0; the girl who is left
out on the far right walks in and fills it; and the last thing seen is **all four people raising a hand and waving
together at once** — nobody left out, nobody still standing still.

Payoff: 6.2: the front place is filled, and everyone waves together (the wave starts 5.0, 1.8 s after she stops in the ring, and stays on screen 5.0–6.8).

**The idea a child should get:** three people stand together in a loose group, and one gold-ringed place in front
of them is empty. A fourth person stands apart, turned away. Someone beckons her; she walks in and fills the
empty place. Then **everyone** — all four, at the same moment — raises a hand and waves at the learner. The last
thing seen is four hands up together: everybody is here, nobody is left out. That is みんな.

Skills: pose-a-person, animate-beats, read-from-the-seat. (No `Verb:` — no verb template covers joining a group
and waving together, and nobody holds a thing, so there is no `touches` goal.)

## Code

- The scene is `q-everyone`: replace the stub `src/effects/vignettes/q-everyone.js` (it already exports `SCENES`
  and is registered; the card `content/cards/w1202150.json` already points at `{ "type": "q-everyone" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the card's recipe (`ivory`, `draw`,
  `sky:noon`) stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-everyone': VM(...)` in `src/effects/vcat-qw.js` (currently a stub). Rewrite it with the
  real description and models `['guy', 'guy2', 'grandpa', 'gal2']`; cost `pdc('guy', 'guy2', 'grandpa', 'gal2') + 1`
  (four people and the one place-ring mesh) so `node scripts/check-piece-costs.mjs vignette "^q-everyone$"` says
  `0 cost mismatches`.
- The numbers below are the checked layout `plans/qwen/qplans/205-everyone/layout.json` and the goals
  `plans/qwen/qplans/205-everyone/goals.json`. The object is `plans/qwen/qplans/205-everyone/objects.json`
  (`place-ring`, made by its own object task before the build).
- Imports: `THREE`; `acts`, `inOut` from `./timeline.js`; `actor` from `./model-kit.js`; `ADULT`, `TEEN` from
  `./q-common.js`; `OBJECTS` from `../pieces/objects/index.js` for the built `place-ring`. No new helpers.
  Points: `L(x, y, z)` for a `.position` and `W(x, y, z)` for a hand or a look, with `places(stage, group)`
  from `./helpers.js`: `const { L, W, toWorld } = places(stage, group)`; name every mesh in the table below.
  **Checked layout result:** `node scripts/plan-check.mjs w1202150 plans/qwen/qplans/205-everyone/layout.json
  --goals plans/qwen/qplans/205-everyone/goals.json` gives **31 of 31 PASS** (2 BUILD probes), no snaps, no TOO FAR
  reach. The only faults left are transient occlusions of `grandpa`/`guy2` while `gal2` walks in front of them
  (their `visible` goals are windowed around the walk). The blockout keeps `gal2` on `Idle` for the whole loop
  and glides her along her keys (as 139-sanpo does in its layout): a hard Idle↔Walk clip cut in the blockout
  jumps her foot 0.19u in one frame. In the built scene `gal2` must still walk properly with
  `a.poseBlend('Idle', t, 'Walk', 0.3, wk)` — do not hard-switch clips.

## The people and the place (lengths in u: x from the kanji's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the leader | `guy`: `actor('guy', ADULT * u)` | feet `(0.22, 0, 0.02)`, facing 0 (the learner) for the whole loop |
| the man in back | `guy2`: `actor('guy2', ADULT * u)` | feet `(1.30, 0, -0.05)`, facing 0 |
| the grandpa in back | `grandpa`: `actor('grandpa', TEEN * u)` (shorter and narrower, so he clears `guy2` and `gal2` on screen) | feet `(1.66, 0, -0.08)`, facing 0 |
| the girl left out | `gal2`: `actor('gal2', ADULT * u)` | starts `(1.676, 0, 0.396)` facing **160°** (back turned away); walks to the place `(0.55, 0.03, 0.35)`, facing 0; walks back at the end |
| the empty front place | `place-ring`: `OBJECTS['place-ring'](u, {})`, `place.name = 'place'` | centre `(0.55, 0, 0.35)`, 0.34u across — the front-left of the group, empty until `gal2` fills it |

The seat camera is diagonal (screen position ≈ x + 0.9z), so the back row sits far right in x and `gal2`'s place
is front-left: that keeps all four separated on screen. `gal2` stands apart to the right with her back turned, so
at t = 0 the group visibly has someone missing. Nobody holds or wears anything.

## Timing (loop 8 s; nothing moves while the strokes draw)

Body turn: 0° faces the learner, **+° turns a person toward +x**. Every beat is back where it started by t = 8.
Every person calls `a.pose('Idle', t)` first, then `a.alive(v, { loop: 8 })` right after it (breath, weight
shift, glances — nobody stands frozen); in the built scene `gal2` blends to `Walk` while she moves (see the kit
calls below; the layout glides her on `Idle` only). Everyone looks at what the beat table says.

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.0 | `Idle` all: the back row faces the learner, the gold `place` ring stands empty in front, `gal2` stands apart at 160° | the start pose |
| 1.0 – 1.6 | **the beckon:** `guy`'s right hand comes out toward `gal2` at chest height (hand `(0.30, 0.48, 0.14)`); the back row looks at `gal2` | guy's hand out, heads turned to her |
| 1.6 – 3.2 | **`gal2` walks in:** `Walk` from `(1.676, 0, 0.396)` to the ring `(0.55, 0.03, 0.35)`, turning 160° → 0° as she goes; the back row keeps looking at her | she stands on the ring, facing the learner |
| 3.2 – 5.0 | she stops (`Idle`); the group settles, all facing the learner, the ring now filled | all four together |
| 5.0 – 6.8 | **the payoff — everyone waves together:** all four raise their **right** hand beside their head at the same moment and wave side to side (one turn every 0.9 s). Wave hands: guy `(0.09, 0.74, 0.13)`, guy2 `(1.17, 0.74, 0.06)`, grandpa `(1.53, 0.53, 0.02)`, gal2 `(0.42, 0.74, 0.46)` | four hands up at once, no one left still |
| 6.8 – 7.1 | hands come down; the group is back to `Idle` | the back-row pose |
| 7.1 – 7.9 | `gal2` walks back out (`Walk`) to `(1.676, 0, 0.396)`, turning back to 160° | the start pose |
| 7.9 – 8.0 | `Idle`: exactly the pose of t = 0, so the loop closes | the start pose |

The rests are 0–1.0 and 7.9–8.0; the beckon, the walk-in, the settling and the wave fill the rest.

## The kit calls (the same seconds and points as the checked layout)

```js
const D = Math.PI / 180, u = stage.u, group = new THREE.Group(), LOOP = 8;
const { L, W, toWorld } = places(stage, group);
const guy = actor('guy', ADULT * u), guy2 = actor('guy2', ADULT * u);
const grandpa = actor('grandpa', TEEN * u), gal2 = actor('gal2', ADULT * u);
guy.group.position.copy(L(0.22, 0, 0.02)); guy2.group.position.copy(L(1.30, 0, -0.05));
grandpa.group.position.copy(L(1.66, 0, -0.08)); gal2.group.position.copy(L(1.676, 0, 0.396));   // once
const place = OBJECTS['place-ring'](u, {}); place.name = 'place'; place.position.copy(L(0.55, 0, 0.35));
group.add(guy.group, guy2.group, grandpa.group, gal2.group, place);
// every frame:
const A = acts(ctx, t, LOOP), v = A.u < 0 ? -1 : A.v;
const walk = inOut(v, 1.6, 0.4, 3.2, 0.4), back = inOut(v, 7.1, 0.4, 7.9, 0.4);
const beck = inOut(v, 1.0, 0.4, 1.6, 0.4), waveK = inOut(v, 5.0, 0.4, 6.8, 0.4);
const wob = 0.03 * Math.sin((v - 5.4) * Math.PI * 2 / 0.9);            // the wave: hands swing side to side
guy.pose('Idle', t); guy2.pose('Idle', t); grandpa.pose('Idle', t);
gal2.poseBlend('Idle', t, 'Walk', 0.3, Math.max(walk, back));          // blend, never hard-switch clips
guy.alive(v, { loop: LOOP }); guy2.alive(v, { loop: LOOP }); grandpa.alive(v, { loop: LOOP }); gal2.alive(v, { loop: LOOP });
// positions / turns (straight between the keyed moments):
guy.group.rotation.y = 0; guy2.group.rotation.y = 0; grandpa.group.rotation.y = 0;
gal2.group.position.copy(L(1.676 - 1.126 * walk + 1.126 * back, 0.03 * walk - 0.03 * back, 0.396 - 0.046 * walk + 0.046 * back));
gal2.group.rotation.y = (160 - 160 * walk + 160 * back) * D;
guy.handTo('R', W(0.30, 0.48, 0.14), beck);                            // the beckon
guy.handTo('R', W(0.09 + wob, 0.74, 0.13), waveK);                     // everyone waves together:
guy2.handTo('R', W(1.17 + wob, 0.74, 0.06), waveK);
grandpa.handTo('R', W(1.53 + wob, 0.53, 0.02), waveK);
gal2.handTo('R', W(0.42 + wob, 0.74, 0.46), waveK);
// looks: the back row watches gal2 walk in (1.6–3.2); gal2 looks at guy while beckoned (1.0–1.6)
```

Use `a.look` / the layout's `looks` equivalent for the head turns toward `gal2` (guy, guy2, grandpa, t 1.6–3.2)
and toward `guy` (gal2, t 1.0–1.6); if the kit has no look-at helper in this build, turn each head with
`a.turn('Head', 0, 0, ±0.3 * inOut(...))` toward her instead — never twist a neck past 75°.

## Goals and checks

- After every change: `check_goals` with card w1202150, goals `plans/qwen/qplans/205-everyone/goals.json`, loop 8.
- The wave is the meaning: all four `moves` goals (right hand up, 5.0–5.5) and the two `point` goals (hands
  beside the head, 5.6–6.6) must pass together — one person not waving fails the card.
- `gal2`'s foot must be on the ring (3.4–5.0) and the ring must show big while it is still empty (0–3.2).
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-everyone$"`. Then one full inspect run:
  `node scripts/inspect.mjs w1202150 --goals plans/qwen/qplans/205-everyone/goals.json --loop 8 --times
  0.5,2.4,4.0,6.2 --out plans/qwen/renders/205-everyone`. Then the orbit render:
  `node scripts/orbit.mjs w1202150 --times 2.4,4.0,6.2 --out plans/qwen/renders/205-everyone.jpg`.
  Ask yourself: would a child see that one person was missing, she joins, and then **everyone** waves together?

## Commit

`みんな: the last person joins and everyone waves together (plan 205)`, then the report as the README says.
Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.
