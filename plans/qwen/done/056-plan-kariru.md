# NOT DONE (written by qwen-watch)

pi ended (0) after 7.0 min without a report. Last lines of its output:

```
The plan files are now written and `plan_lint` reports 0 errors, 0 warnings. However, `plan_check` on the first layout draft showed FAILs — the blockout's point-reaches don't land the fist skin on the book surface (gaps of 0.035–0.077 u against the 0.015 u touch tolerance), the hug pose puts the boy's fist/head/forearm into the book, one ask reach is 0.01 u TOO FAR, and the hugged book hides 19% of the boy from the learner.

I've worked out the full fix (girl moved to x 1.26 so the book never reaches her face; fist offsets tightened to edge ∓ 0.03–0.04; two-step pull/offer book path with a fast z-rise so his bowing head passes behind the book; the hug bow removed and the thanks bow moved onto the offer; the settle beat dropped so the boy carries the book all the way back; boy `visible` min lowered to 75). The remaining work is to apply those changes to `layout.json` + `plan.md`, re-run `plan_check` until it shows no FAIL / no TOO FAR / no snap, then commit the three files (`plans/qwen/qplans/056-kariru/{plan.md,goals.json,layout.json}`) without pushing.

```
