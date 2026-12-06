# Report: 108-object-teacup3

## What I changed
`src/effects/pieces/objects/teacup3.js` only (the stub replaced). Nothing else was touched: no scene, no plan, no other object.

**What the object is made of** (three draw calls, the third only in the steam state):
1. `teacup3` - the cup, one `solidProp` with three coloured parts: a narrow dark foot ring
   (`G.cyl` r 0.0125 u, 0 to 0.0062 u), the indigo outside as a lathe from a closed underside (r 0.0168 at 0.005 u,
   sides straight and opening slightly) up to the glaze line at y = 0.036 u, and the pale cream part as a second lathe
   over that line, across the rim (outer r 0.0215, inner r 0.0181 - a wall 0.0034 u = 0.08 of the 0.043 u width) and
   down the inside wall to a floor at 0.010 u, so the top is a real hollow and not a lid. The two glaze bands share one
   circle at the glaze line, so there is no overlap and no z-fighting.
2. `tea` - one flat thin disc (`G.cyl` r 0.0172, 0.0008 u thick) at y = 0.0442 u = the rim (0.052) minus 0.15 of the
   height, pale green 0x9dc46b, never domed.
3. `steam` (only when `opts.steam`) - three `G.tube` strands, r 0.0012 u, leaving the opening at 0.053 u at 120° apart
   on a 0.0072 u circle, each a sine that swings wider as it rises, tops at 0.071-0.076 u.

Measured: length 0.043 u (x), height 0.052 u (y), depth 0.043 u (z) plain; 0.077 u tall with the steam; bottom at 0 u;
centre 0,0; 1048 triangles plain, 2488 with steam; about 61 px wide at the learner's seat. The vessel keeps exactly its
shape and size in both states (only the steam group appears).

## Where I left the plan, and why
Nowhere. One geometry change after the first check, for a defect the brief names:

- **Steam not wavy enough (before/after).** First build: the strands were a 5-point tube with `sin(t*1.7*pi)*w*t`,
  `w` 0.0030-0.0032 u; in `.cache/object/teacup3-opts/views.png` at the card view they read as near-straight sticks
  with one small kink, not the "wavy wisps" the brief asks for. After: 7 points, `sin(t*2.4*pi)*w*(0.3+0.7*t)` with
  `w` 0.0044-0.0046 u, tube segments 22 -> 30; the card view now shows a clear S in every strand. Measured side effect:
  the steam-state height 0.076 u -> 0.077 u (still inside `[0.049,0.085]`), `cx`/`cz` still 0 u, triangles 2104 -> 2488
  (budget 8000), draw calls unchanged at 3.

## Checks (paste the real last lines of each)
`node --check src/effects/pieces/objects/teacup3.js` - printed nothing.

`node scripts/object-verify.mjs "plans/qwen/queue/108-object-teacup3.md"` (last run, plain then opts):

```
  PASS has something to see: 2 meshes
  PASS length about 0.042u: 0.043u
  PASS height about 0.048u: 0.052u
  PASS depth about 0.042u: 0.043u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1048
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 33.9%
...
  PASS state len within [0.032,0.053]u: 0.043u
  PASS state h within [0.049,0.085]u: 0.077u
  PASS state d within [0.032,0.053]u: 0.043u
  PASS state cx within [-0.01,0.01]u: 0u
  PASS state cz within [-0.01,0.01]u: 0u
  PASS rests on y = 0: bottom at 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 2488
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 31.5%
VERIFY COMPLETE: geometry passed; paired blind state questions still required
```

Colours as the card shows it, plain: `#333399 59.3%` (indigo), `#ffffcc 33.9%` (cream band), `#003333 6.8%` (dark foot);
opts adds `#ffffff 6.9%` for the steam. Same shares from the back - the cup is round, so every side reads alike.

I did not run `npm test` or `check-piece-costs`: this task changes one file in the object library and the task names
`object-verify.mjs` as its check.

## What I see in the render (each of the six views, one line each, and any fault left)
Plain, `.cache/object/teacup3/views.png`:
- **as the card shows it:** a tall handleless cup, pale cream over the top third, deep indigo below, a dark narrower foot
  ring under it; the tell reads.
- **three-quarter:** the same outline from an angle, the glaze line still level all the way round.
- **side:** identical to the card view (round body), cream band unbroken.
- **back:** identical; nothing is one-sided, so no fault here.
- **from above:** a flat pale-green disc fills the circular opening, set clearly below the rim; no dome.

Opts, `.cache/object/teacup3-opts/views.png`:
- **as the card shows it:** the same cup with three thin white wavy strands rising above the opening; the vessel is the
  same size.
- **three-quarter / side / back:** two or three strands visible over the rim in each, waving.
- **from above:** the strands leave the green surface through the opening; the tea still reads.

Fault left: none I could see. The steam strands are opaque white tubes, so at the seat they read as solid curls rather
than vapour - acceptable at this size, but a translucent material would be more steam-like.

## Inspection
Not run: this is an object task with no scene, so `inspect.mjs` / `motion` / `seat` have nothing to measure; the task's
check is `object-verify.mjs`, whose lines are pasted above.