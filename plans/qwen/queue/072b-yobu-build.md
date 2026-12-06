> **Build from Qwen's own plan** (planning task 072-plan-yobu.md; that task broke its blind). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

# Plan 072: 呼ぶ "to call out (to); to call" (card w1266440), new scene `q-call2`

Card: w1266440
Model: basalt
Reviewer: local
Inspect: --loop 8

## Ideas

1. **She calls the dog** (a person + an animal + the voice made visible): a schoolgirl stands beside the word and
   calls her dog, hand cupped to her mouth. Three white **voice arcs** pop out of her mouth and travel to the dog on
   the right; the dog answers with a happy pose (`gesture-positive`, its feet on the ground), it **trots over** to her
   while she throws both hands up and a little burst pops above it. She **calls once more** — the arcs fly again — and the dog happily trots back to its
   spot, so the loop closes where it started.
   *instant 3* (calling a dog is the most familiar "yobu" there is, and the arcs make the *voice* itself visible),
   *story 3* (call → the voice travels → the dog answers → it comes → a second call sends it home),
   *life 3* (the dog answers and trots twice, over and back; she cups her hand, raises both arms and watches it),
   *new 2* (a person calling is the plain action, but the arcs and the two-way recall game are not a person standing).
   **Total 11 — picked.**
2. **No person: a cat answers its name.** A cat sits by its empty bowl; two sound rings sweep over it from off the
   picture (an owner it cannot see calls), its head whips round, and it trots to the bowl. *instant 2* (a child reads
   "cat hears", not "call"), *story 3*, *life 2* (nothing on screen reacts except the cat), *new 3*. Total 10.
3. **Calling a taxi** (the card's own sentence タクシーを呼んでください): a person waves at the road; a sedan drives
   in from off the picture and stops; the person jumps and raises a hand. *instant 3*, *story 3*, *life 2*,
   *new 2*. Total 10 — and a car driving across the scene risks the realism rules (things sliding with nothing
   pushing them) and eats the whole 1u of room.

Idea 1 wins: the call is *shown* (arcs leaving the mouth) and answered (the dog comes when called, goes when
called), so both halves of 呼ぶ land, and nothing slides that was not asked to move.

Payoff: 4.6 s: the dog's first call is answered — it trots up to her and jumps; she throws both hands up and a little
burst pops above the dog. The calling worked.

**Child test:** what is on screen *is* the meaning — she opens her hand to her mouth and calls, the white voice arcs
fly from her mouth to the dog, and the dog comes when it is called.

No `Verb:` — `plans/qwen/verbs/index.json` has no verb for calling (sweep, hand-over, wear-face, wear-head,
unlock-open, leap, eat-drink), and nothing here is a stroke, a tilt, a carry, a handing over or a wearing: she holds
nothing and touches nothing.

Skills: pose-a-person (the hand cupped to the mouth by `handTo`, both hands up at the payoff, `a.alive` with a `look`
at the dog so her head follows it; never `a.nod` alone, which comes out ~0), animate-beats (the two call windows, the
dog's clip changes blended with `poseBlend` — never a hard switch — the dog turning round at 6.3 and 7.5, and the
loop closing on its starting pose), read-from-the-seat (the arcs must read against the day sky and the dog must not
hide behind the girl).

## Code

- The scene is `q-call2`: replace the stub `src/effects/vignettes/q-call2.js` (it already exports `SCENES`, is
  already registered, and the card `content/cards/w1266440.json` already points at `{ "type": "q-call2" }`). Start
  the file with a comment describing the scene beat by beat. The rest of the recipe (`ivory`, `draw`, `sky:day`)
  stays and the recipe's motion stays `none` — the scene never touches `stage.glyph`.
- Its catalog line is `'q-call2': VM(1, ...)` in `src/effects/vcat-qw.js` (line 31). Write it as
  `VM(pdc('gal2') + 9, ...)`: the girl (her model) plus the dog (5 dc), the three voice arcs (3) and the burst (1) —
  and the models `['gal2', 'dog']`, so `node scripts/check-piece-costs.mjs vignette "^q-call2$"` says
  `0 cost mismatches`. The description, for example:
  `呼ぶ (gal2, dog): a schoolgirl calls her dog — hand cupped to her mouth, white voice arcs fly from her mouth to
  the dog, which answers with a happy pose, trots over to her, and trots back home when she calls again`. 
- Imports: `THREE`; `acts`, `inOut` from `./timeline.js`; `between` from `./helpers.js`; `actor` from `./model-kit.js`; `createModel` from
  `../models.js`; `TEEN`, `pop` from `./q-common.js`; `G` from `../pieces/shape-kit.js`; `solidProp` from
  `../pieces/kit-rig.js`; `burst` from `../pieces/kit-things.js`. No new helpers (`const D = Math.PI / 180` locally,
  as `q-photo.js` does).

## The people and the props (lengths in u: x from the word's right edge, +x the learner's right, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the schoolgirl | `gal2`: `actor('gal2', TEEN * u)` (`TEEN` = 0.75 from `q-common.js`, a schoolkid) | feet at `(0.34, 0, 0.14)`, turned **+40°** (facing the learner's right, her face a little toward the dog) the whole loop; she never walks — every move is in place |
| the dog | `dog`: `createModel('dog', { height: 0.5 * u })`, `dog.group.name = 'dog'` | feet at `(1.02, 0, 0.02)`, turned **270°** (facing the girl, −x) at the start; it trots to `(0.80, 0, 0.10)` when called and back when called again |
| the voice arcs | `voice1`, `voice2`, `voice3` — one `solidProp` torus arc each, white #ffffff, emissive 0.9 | see below; in the air between the girl's mouth and the dog's head, `userData.flies = true` |
| the joy burst | `sparkle` (`sparkle.name = 'sparkle'`; `burst(u, { s: 0.20, color: 0xffe27a })`; `burst` is already `flies`) | at `(0.80, 0.66, 0.10)`, right above the dog's head at the payoff; **hidden (scale 0) except 4.6–5.25** |

- **The voice arcs are three partial torus rings facing the learner** (they live in the xy plane, so from the seat
  they read as the ")))" of a sound icon), built about their own middle:
  `voice1`: `solidProp([[G.torus(0.09 * u, 0.013 * u, 1.7, 0, 0, 0, -0.85), 0xffffff]], 0.9)`,
  `voice2`: the same with radius `0.12 * u`, `voice3`: radius `0.15 * u`. The arc is 1.7 rad wide, spun by −0.85 rad
  so it is centred on +x: it **bulges toward the dog and its gap faces the mouth**. The wire is 0.013u — thicker than
  the 0.011u minimum. Each mesh gets its own name (`voice1.name = 'voice1'` ...) and `userData.flies = true`.
- **Their places** (middle of each arc's box): `voice1` at `(0.54, 0.56, 0.20)`, `voice2` at `(0.68, 0.53, 0.14)`,
  `voice3` at `(0.82, 0.50, 0.08)` — a line from the girl's mouth (about `(0.42, 0.60, 0.24)`, 0.13u in front of
  her chest at her +40° facing) down to the dog's head (about `(0.85, 0.40, 0.02)`). While an arc lives it drifts
  **+x by 0.06u** (the voice travelling): `x = base + 0.06 * k`, its scale from `pop`.
- **The arcs' two call windows** are a pure function of `v` — the first call and the second use the same three
  meshes: `voice1` visible 1.5–2.5 and 5.95–6.6; `voice2` 1.75–2.75 and 6.15–6.8; `voice3` 2.0–3.0 and 6.35–7.0.
  Each arc's amount: `k = inOut(v, a, 0.25, b, 0.3)` for the first call (`a, b` = 1.5/2.2, 1.75/2.45, 2.0/2.7) plus
  `inOut(v, a2, 0.2, b2, 0.25)` for the second (5.95/6.35, 6.15/6.55, 6.35/6.75), clamped to 0..1; then
  `pop(voiceI, k, x, y, z)` with the drifting `x` (a kit `pop`, never a hand-written fade; `pop` also hides it at
  k ≤ 0.01, so the arc is out of the picture between calls).
- **Her arm** is 0.23u at `TEEN` height (0.75u tall), her shoulder is at y ≈ 0.46 and a hand reaches up to about
  y 0.69. Every reach below is inside that (checked with the real model in `plans/qwen/qplans/072-yobu/layout.json`);
  don't move the people. She touches nothing: no grip, no hold, nothing worn.
- **The dog's facing**: 270° faces −x (the girl) at the start; between 6.3 and 6.8 it turns round through 360°
  (its face sweeps past the learner — a key turn of 270° → 450°, the same facing) so 450° (= +x, the way home)
  during the trot back, and 450° → 270° (through 360° again) between 7.5 and 7.9 so it ends facing the girl as at
  t = 0. Its clips: `idle` at rest, `walk` while it trots (2.6–4.6 and 6.8–7.5), `gesture-positive` (0.3 s, a happy
  jump) at 4.6–5.0 — **blended with `poseBlend` over ~0.3 s, never switched in one frame** (scene-lint fails hard
  clip switches). Its feet stay on the ground the whole loop — the fault scanner calls any lift over 0.02u FLOATS
  ABOVE — so the joy is the happy pose, the burst and her hands up, not a jump.
- Clear ground: the girl's body spans about x 0.22–0.46 (turned 40°) and the dog's nose at its closest (0.80)
  reaches about x 0.52: a gap of ~0.06u and the `beyond` goal keeps it honest; nobody passes into anybody.

## Timing (loop 8 s; nothing moves while the strokes draw; every change is back where it started by t = 8)

| s | what happens | where things end up |
|---|---|---|
| 0.0 – 1.2 | `Idle` both: she stands at +40° watching the dog (`a.alive` with `look` at a point on the dog's body, `lookK = inOut(v, 0.4, 0.5, 7.4, 0.5)` — **one** long window: she watches the dog from 0.9 to 6.9 and is back at rest by 7.9; four overlapping look windows snapped the head 8° in one frame, this does not) | — |
| 1.2 – 1.6 | **the first call**: her right hand comes up to her mouth (`handTo('R', a.at('mouth', ...), k)`, `k = inOut(v, 1.2, 0.3, 2.4, 0.3)`); she keeps watching the dog | hand at her mouth by 1.6 |
| 1.5 – 3.0 | **the voice travels**: `voice1` pops at 1.5, `voice2` at 1.75, `voice3` at 2.0; each grows, drifts +x 0.06 and shrinks away by 0.3 s after its hold (last one gone at 3.0) | all arcs gone |
| 2.4 – 2.6 | **the dog answers**: the voice reaches it — it sets off at once | — |
| 2.6 – 4.6 | **the dog trots over**: `walk` clip, group x 1.02 → 0.80, z 0.02 → 0.10, facing 270° the whole way (it walks towards her), feet on the ground | at `(0.80, 0, 0.10)`, facing her |
| 4.6 – 5.0 | **the payoff**: the dog does `gesture-positive` (a happy pose, its feet on the ground); the **burst** pops above it (`pop(sparkle, between(v, 4.6, 0.12) * (1 - between(v, 5.08, 0.17)), ...)`, full size 4.72–5.08, gone by 5.25) | burst gone; dog on the ground |
| 4.6 – 5.5 | **she throws both hands up** beside her head (`handTo` both, k `inOut(v, 4.6, 0.3, 5.3, 0.4)`), still watching the dog | hands down by 5.5 |
| 5.5 – 5.7 | a breath: both `Idle`-ish, the dog idles at her feet facing her | — |
| 5.7 – 6.1 | **the second call**: her right hand to her mouth again (`k = inOut(v, 5.7, 0.3, 6.6, 0.3)`) | hand at her mouth |
| 5.95 – 7.0 | **the voice travels again**: the same three arcs, same drift, windows 5.95–6.6, 6.15–6.8, 6.35–7.0 | all arcs gone by 7.0 |
| 6.3 – 6.8 | the dog **turns round** (270° → 450°, through 360°) where it stands | facing +x |
| 6.8 – 7.5 | **the dog trots home**: `walk` clip, group x 0.80 → 1.02, z 0.10 → 0.02 | at its starting spot |
| 7.5 – 7.9 | it **turns back** to face the girl (450° → 270°, through 360°) | facing her, as at t = 0 |
| 7.9 – 8.0 | `Idle` exactly as at the start (no look, no hand up), so the loop ends where it began | — |

Rest is 1.2 s at the start and 0.1 s at the end in the **layout**; the built scene's `alive` breath and glances fill
the two short pauses. Nothing is thrown away at the wrap: both stand in their starting poses and facings at both
ends, the arcs and the burst are hidden at both ends, and the dog's turn keys close on 270°.

## Kit calls (the same seconds and numbers as the layout)

```js
const a = actor('gal2', TEEN * u);                       // her feet: (B.maxX + 0.34*u, floor, 0.14*u)
const dog = createModel('dog', { height: 0.5 * u });     // dog.group.name = 'dog'
a.group.rotation.y = 40 * D;                             // turned 40 deg towards the dog, every frame, whole loop
// arcs: three solidProp torus arcs (G.torus(R*u, 0.013*u, 1.7, 0, 0, 0, -0.85) with the colour 0xffffff inside
//   the [geo, colour] pair: solidProp([[geo, 0xffffff]], 0.9)), R = 0.09 / 0.12 / 0.15, white,
//   emissive 0.9; voice1.name = 'voice1' ...; userData.flies = true on each
// sparkle: const sp = burst(u, { s: 0.20, color: 0xffe27a }); sp.name = 'sparkle';
const loop = 8;
step(t) {
  const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
  const kArc = (a1, b1, a2, b2) => Math.min(1, inOut(v, a1, 0.25, b1, 0.3) + inOut(v, a2, 0.2, b2, 0.25));
  const k1 = kArc(1.5, 2.2, 5.95, 6.35), k2 = kArc(1.75, 2.45, 6.15, 6.55), k3 = kArc(2.0, 2.7, 6.35, 6.75);
  pop(voice1, k1, B.maxX + (0.54 + 0.06 * k1) * u, floor + 0.56 * u, 0.20 * u);
  pop(voice2, k2, B.maxX + (0.68 + 0.06 * k2) * u, floor + 0.53 * u, 0.14 * u);
  pop(voice3, k3, B.maxX + (0.82 + 0.06 * k3) * u, floor + 0.50 * u, 0.08 * u);
  pop(sparkle, between(v, 4.6, 0.12) * (1 - between(v, 5.08, 0.17)), B.maxX + 0.80 * u, floor + 0.66 * u, 0.10 * u);
  // the girl: pose first, then her gestures
  a.pose('Idle', t);                                      // ALWAYS first, every frame, before any gesture
  a.group.position.set(B.maxX + 0.34 * u, floor, 0.14 * u);
  const kCall = inOut(v, 1.2, 0.3, 2.4, 0.3) + inOut(v, 5.7, 0.3, 6.6, 0.3);      // hand cupped to the mouth
  const kUp = inOut(v, 4.6, 0.3, 5.3, 0.4);                                     // both hands up at the payoff
  a.handTo('R', a.at('mouth', new THREE.Vector3(), 0.02, -0.01, 0.05), Math.min(1, kCall) * (1 - kUp));
  a.handTo('L', a.local(0.26, 0.78, 0.10), kUp, { out: 0.9, down: 0.4 });
  a.handTo('R', a.local(-0.26, 0.78, 0.10), kUp, { out: 0.9, down: 0.4 });
  // where she looks: the dog's body (0.3u above its feet, not the feet themselves), one long window from the
  // first call to the last (four overlapping windows snapped it); the dog moves, so the point follows it
  const lookAt = TMP.set(B.maxX + dogX(v) * u, floor + 0.30 * u, dogZ(v) * u);   // TMP: one module-level Vector3
  const lookK = inOut(v, 0.4, 0.5, 7.4, 0.5);
  a.alive(v, { loop, look: lookAt, lookK });
  // the dog: clips blended, never switched in one frame; its feet stay on the ground (a hop over 0.02u is a FLOATS ABOVE fault)
  const d = between(v, 4.6, 0.25) * (1 - between(v, 4.9, 0.2));                  // gesture-positive blend
  dog.poseBlend('idle', t, 'gesture-positive', Math.max(0, v - 4.6), d);
  dog.group.position.set(B.maxX + dogX(v) * u, floor, dogZ(v) * u);              // dogX / dogZ: the keyed paths below
  dog.group.rotation.y = dogTurn(v) * D;                                         // 270 -> 450 -> 270
}
```

- `dogX / dogZ / dogTurn` are the layout's keys as pure functions of `v` (write them as `between` chains, exactly the
  layout's numbers): x 1.02 → 0.80 over 2.6–4.6 and back 0.80 → 1.02 over 6.8–7.5; z 0.02 → 0.10 and back; turn
  270 → 450 over 6.3–6.8 and 450 → 270 over 7.5–7.9. The walk clips play while x moves (2.6–4.6, 6.8–7.5); blend
  `idle → walk → idle` over 0.3 s at each change too (`poseBlend`), so no clip ever switches in one frame.
- **She holds and touches nothing**: no `grip`, no `hold`, nothing worn, so there is no contact to get wrong. The
  `clear` goals check her body and the dog against everything.
- The arcs are in the air on purpose (`userData.flies` skips FLOATS ABOVE for them) and are kit `pop`s, never a
  hand-written fade. The burst sits **above** the dog (y 0.66, its bottom ≈ 0.56, the dog's top ≈ 0.5) and never in front of the dog's
  head from the seat during its `big` window.
- `a.handTo('R', a.at('mouth', ...), k)` is the cupped-hand call; the offsets (0.02, −0.01, 0.05) keep the fist a
  little in front of and below the mouth so it does not cover the face (the `sees` of her face is not a goal, but a
  hand over the mouth for 1.4 s would read as eating). At the payoff both hands go to `a.local(±0.26, 0.78, 0.10)`
  — 0.22u from the shoulders, inside the 0.23u arm (as 071's raised hand at local 0.24/0.74/0.10 was).
- **Tried on the real model with `kit_try`** (gal2 at 0.34, 0, 0.14, turned 40°, the two calls, the hands-up and the
  look): **no snap** at 1.2, 4.6 or 5.7; her head turns 59–61° toward the dog (the neck limit is 75°) and her hips
  stay put (0u); at t+1.9 her right hand is at the mouth landmark (0.51, 0.61, 0.01 — the live `a.at('mouth')`, the
  head being turned toward the dog), and at t+5.05 both hands are up at y 0.70 (0.06 above her head), inside the arm.
  The first version of this scene gave the look in four overlapping windows: the head swung 8° in one frame at 1.2 and
  5–6° at 4.6 and 5.7 — the single long window `inOut(v, 0.4, 0.5, 7.4, 0.5)` is the fix; keep it. The layout's look
  is the **point** `[1.02, 0.30, 0.02]`, not the name `"dog"`: `createModel` does not name its group, so the blockout
  cannot find a model by name and would silently drop the look (the goal then measured a face 71° off). The built
  scene passes the dog's live position (at 0.30u, its body, not its feet) every frame, so it follows the dog.

## Goals and checks (Stage 3 — taken from the checked layout)

- The goals are in `plans/qwen/qplans/072-yobu/goals.json`; the checked layout is
  `plans/qwen/qplans/072-yobu/layout.json`. `plan_lint` gives **0 errors, 1 warning** (the `looks` one, explained
  below — the look is in the layout, not in goals.json), and `plan_check` gives **19 of 19 PASS, no fault at any
  moment, no snap**, and every reach OK (0.22u against a 0.23u arm). The numbers the goals were taken from:
  - the dog shows **73%** of the kanji (goal ≥ 10); the burst **7%** at t+4.75 (goal ≥ 5 at s 0.20 — s 0.14 showed
    only 3% and failed);
  - her face is **25°** off the dog while she calls (measured with `node scripts/motion.mjs w1266440
    --recipe <layout effect> --goals <a file holding only the looks goal> --loop 8` — see the `looks` note below;
    the layout's look is the point `[1.02, 0.30, 0.02]`, the dog's body at its spot);
  - the dog trots **0.20u left** on the first call and **0.19u right** on the second (goals ≥ 0.15 / 0.12); it waits
    **0u** while she gets ready (goal ≤ 0.03); it stops **0.24u** from her hips (goal ≥ 0.1);
  - the voice arc travels **0.03u right** in its window (goal ≥ 0.03); she is 100% visible, the dog 100%, the word
    100%; nothing passes into her or into the dog at any of the 32 moments; her hips stay 0.09u from her spot
    (goal ≤ 0.15).
- After every change while building: `check_goals` with card w1266440, goals `plans/qwen/qplans/072-yobu/goals.json`,
  loop 8.
- The `moves` goals are the two trots (`dir left` = towards the kanji, `dir right` = away) and the arc drift;
  `still` is the dog waiting at its spot.
- **No `looks` goal in goals.json — do not add one.** The look itself is required (she watches the dog from the first
  call to the last) and it is in the **layout**: `"looks": [{ "at": [1.02, 0.30, 0.02], "t": [0.4, 7.4] }]`, the one
  long window. `scripts/lib/goals.mjs` — which every `inspect.mjs` / `plan_check` run judges goals.json with, and which
  knows only `point + near`, `offset + from`, `visible`, `big`, `faces`, `rests`, `count`, `fits` and `clear` — calls a
  `looks` goal an *unknown goal* and FAILs it at every moment, although `scripts/lib/motion.mjs` measures it fine
  (`gal2's face is up to 25° off dog (needs ≤ 30°)` at t+1.5–2.3; the head turns 53° toward the dog at t+0.2–0.8 and
  back at t+7–7.53 in the beat timeline). Those are library files no agent may change, so the watching stays where it
  can be checked: the layout's `looks`, the beat timeline's `gal2 head` line, and the body rules (`joints move as a
  body can`, `alive`). This is why `plan_lint`'s warning `no looks goal` is expected here and left standing. While
  building, run `node scripts/motion.mjs w1266440 --goals <goals.json> --loop 8` and read the `gal2 head` line: the
  head must be toward the dog from about t+0.8 to about t+7, not frozen and not snapping (four overlapping look
  windows did snap; the one long one does not).
  The burst's `big` window 4.75–5.05 is where its pop is full size (rises 4.6–4.72, falls 5.08–5.25); a smaller burst
  (s 0.14) showed only 3% of the kanji and failed the min 5 — s 0.20 shows about 8% (as plan 071's did).
- If `clear: gal2` or `clear: dog` complains, `measure` the two at the failing moment (`what: "gal2 hips,dog"`) and
  move the dog's arrival point further from her (x 0.80 → 0.84) — never shrink the dog.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-call2$"`. Then one full inspect run and look at it, above all
  `overview.jpg` (do the arcs read as a voice flying to the dog?) and `faults.jpg`:
  `node scripts/inspect.mjs w1266440 --goals plans/qwen/qplans/072-yobu/goals.json --loop 8 --times 0.5,1.8,3.6,4.8,6.2,7.2 --out plans/qwen/renders/072-yobu`. Then the orbit render:
  `node scripts/orbit.mjs w1266440 --times 1.8,3.6,4.8 --out plans/qwen/renders/072-yobu.jpg`. Ask yourself: would
  a child see a girl calling a dog, the voice flying, and the dog coming?

## Commit

`呼ぶ: a schoolgirl calls her dog — voice arcs fly to it, it trots over and jumps; she calls again and it trots home (plan 072)`, then the report as the README says. Paste the last Goals lines, and add one line per round: what you changed, and the N of M PASS you got.