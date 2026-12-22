# NOT DONE (written by qwen-watch)

pi ended (0) after 15.6 min without a report. Last lines of its output:

```
## みんな (w1202150) — plan 205, committed

**Story (idea 3, sharpened):** three people stand in a back row with a gold ring marking one empty front place, visible from t=0; a fourth girl stands apart, back turned. The leader beckons (1.0–1.6), she walks into the ring (1.6–3.2), the group settles (3.2–5.0), **all four raise their right hands and wave together (5.0–6.8)** — the last thing seen is everyone waving, no camera or flash anywhere. She walks back out (7.1–7.9). Loop 8 s.

**Files:** `plans/qwen/qplans/205-everyone/` — `plan.md`, `layout.json`, `goals.json` (30 goals), `objects.json` (new `place-ring`). No scene code written.

**Final checks:**
- `plan_lint`: **0 errors, 0 warnings**
- `plan_check`: **30 of 31 PASS** (2 probe goals BUILD until built), no TOO FAR reach

**Rounds:**
1. First staging (row in x, ring at 0.82) — 28/30; `guy2`/`grandpa` hidden behind `gal2` at start, `guy`'s wave hand too far. Restaged with the seat's diagonal in mind, ring enlarged to 0.34u, `grandpa` dropped to TEEN.
2. `nudge` — 28/30 → 29/30 (moved `guy2` z, `gal2` x); only the Idle↔Walk clip-cut snap left.
3. `nudge` again — 29/30 → **30/31** (moved `gal2` x/z); restored her ring keys to (0.55, 0.03, 0.35).

**Still failing, and why:** `moves smoothly: no snaps` — the blockout format hard-switches Idle↔Walk clips, so `gal2`'s foot jumps 0.19u at 1.6/3.2/7.1/7.9. The format cannot blend clips; the builder must use `a.poseBlend('Idle', t, 'Walk', 0.3, wk)` (as 139-sanpo does). Transient occlusion of `grandpa`/`guy2` while `gal2` walks in front of them is real but their `visible` goals are windowed around the walk.

Commit `395df2ce` on `agent-5`. Not pushed.

```
