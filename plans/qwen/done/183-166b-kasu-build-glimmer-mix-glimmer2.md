# NOT DONE (written by qwen-watch)

pi ended (timed out) after 30.1 min without a report. Last lines of its output:

```

```

## Round 2

What I changed (only `src/effects/vignettes/q-lend.js`):

- F1: `RAISED` set to the plan's `(0.84, 0.488, 0.210)` and the raised `hp` target to the plan's `(0.773, 0.612, 0.089)`, lower-bow fudge kept. The t+3.5 SUNK INTO fault is gone. Gal2's touch at 3.8-7.4 then measured 0.048u, so I nudged only `hp` by the seat-reported direction (umbrella would move left/up/away, so the hand target moves the opposite way): raised `hp` is now `(0.793, 0.582, 0.119)` and the 3.8-7.4 touch goal passes (touching at t+3.8).
- F2: both `guy.group.position.set` lines (setup and per-frame) changed from `B.maxX + 0.42 * u` to `B.maxX + 0.34 * u` (z and rotation unchanged).

Checks: `node --check` clean; `npm test` pass 118 / fail 0 (1 skipped); `check-piece-costs` 0 cost mismatches; motion snaps none, 13 of 13 motion goals pass.

Goals lines of the last run (`check_goals w1411160`, goals `plans/qwen/qplans/166-kasu/goals.json`, loop 9): 22 of 24 PASS. The t+3.5 SUNK fault is gone, but two failures remain and are NOT fixed:

```
FAIL hand-over: no fist inside the thing, friend: fails at t+3.5, t+6.5 of 18 moments; t+3.5: model gal2 PASSES INTO mesh white/red #f2ede1/#d63a2f: 5 skin points inside it, near the bones ShoulderR, Neck, ShoulderL; t+6.5: model gal2 PASSES INTO mesh white/red #f2ede1/#d63a2f: 108 skin points inside it, near the bones FistL, FistR, UpperLegL
FAIL hand-over: the owner's palm is on the umbrella while it travels out (t+0.5 to t+1.7): fails at 5 of 7 moments; t+1: 0.064u from skin to surface (0 of 475 skin points within 0.01u); to meet the hand the umbrella would move 0.044u left, 0.037u up, 0.028u away (needs \u2264 0.015)
```

Why left: the F2 move puts guy's left arm at full extension (hand 0.274u from the left shoulder at t+1, arm 0.27u), so his hand stops short of the furl at 0.064u; three `gp` nudges tried in `try_value` (toward shoulder, away, and a pure -0.08u shift) did not bring it within 0.015u, so `gp` was left at the round-1 value. The gal2 clear faults at t+3.5/t+6.5 come from the raised/lowering umbrella (with the code's existing `-0.15, -0.17, 0.12` recentring offset) crossing her shoulder/neck and leg; F1 forbade moving `RAISED` again, so they were not chased. Both need a design decision (e.g. dropping the recentring offset so the path constants are the layout's) for Opus.
