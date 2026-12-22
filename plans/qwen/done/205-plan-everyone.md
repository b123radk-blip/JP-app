# みんな (w1202150) — plan 205, round 2

**Idea in one sentence:** three people stand in a back row with a gold ring marking one empty front place, a fourth
girl stands apart with her back turned, she is beckoned in, fills the ring, and then all four raise a hand and
wave together — everybody is here, nobody is left out.

**Why a child gets it:** the empty ring is visible and bright from t = 0, so the missing person is obvious before
she moves; she walks into exactly that ring (1.6–3.2), and the last thing seen (5.0–6.8) is four hands up at the
same moment — the group is complete. No camera, flash or fence, so nothing else can be the story.

**Files:** `plans/qwen/qplans/205-everyone/` — `plan.md`, `layout.json`, `goals.json`, `objects.json` (new
`place-ring`). No scene code written.

**Final checks (round 2):**
- `plan_lint`: **0 errors, 0 warnings**
- `plan_check`: **31 of 31 PASS** (2 probe goals BUILD until built), no snaps, no TOO FAR reach.

**Rounds:**
1. First staging (row in x, ring at 0.82) — 28/30; `guy2`/`grandpa` hidden behind `gal2` at start, `guy`'s wave
   hand too far. Restaged with the seat's diagonal in mind, ring enlarged to 0.34u, `grandpa` dropped to TEEN.
2. `nudge` — 28/30 → 29/30 (moved `guy2` z, `gal2` x); only the Idle↔Walk clip-cut snap left.
3. `nudge` again — 29/30 → 30/31 (moved `gal2` x/z); restored her ring keys to (0.55, 0.03, 0.35). The one
   remaining FAIL was the blockout's hard Idle↔Walk cut: `gal2`'s foot jumped 0.19u at 1.6/3.2/7.1/7.9.
4. Round 2: the blockout now keeps `gal2` on `Idle` for the whole loop and glides her along her keys (as
   139-sanpo does in its layout) — the built scene still blends to `Walk` with `a.poseBlend` — so the snap is
   gone: **31 of 31 PASS, no snaps**. Goals unchanged.

**What could still look unnatural:** in the blockout `gal2` glides on `Idle`, so only the built scene's
`poseBlend` walk will show her feet actually stepping; the transient occlusion of `grandpa`/`guy2` while she
walks in front of them is real but their `visible` goals are windowed around the walk. `grandpa` is only 71%
visible at t = 0, just above his 70% goal.

Commit `395df2ce` (round 1) + this round-2 fix. Not pushed.
