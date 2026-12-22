Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 192b-soap-build.md

Wall time 6.7 min: the model's own turns 1.1 min (16%), tools 5.6 min (84%).
44 model turns, 15030 tokens written (233/s over its turns, prompt reading included); thinking 18218 characters vs 12982 of text and code; largest prompt 81502 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 44 | 1.1 min | 16% |
| try_value | 8 | 3.1 min | 46% |
| npm test | 2 | 1.0 min | 15% |
| check_goals | 2 | 0.7 min | 10% |
| inspect (whole run) | 1 | 0.6 min | 9% |
| orbit render | 1 | 0.2 min | 3% |
| cost check | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 0% |
| other shell | 9 | 0.0 min | 0% |
| git | 5 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 3 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.2 min, after other shell: 2423 tokens written, prompt 40421
- 0.1 min at 6.5 min, after run: 1663 tokens written, prompt 78453
- 0.1 min at 4.4 min, after try_value: 1219 tokens written, prompt 63013
- 0.1 min at 1.6 min, after check_goals: 790 tokens written, prompt 45244
- 0.1 min at 1.7 min, after measure: 703 tokens written, prompt 46407
- 0.1 min at 0.1 min, after other shell: 672 tokens written, prompt 39717
- 0.0 min at 2.5 min, after try_value: 703 tokens written, prompt 50600
- 0.0 min at 2.9 min, after try_value: 626 tokens written, prompt 53159

## Timeline (tool runs over 10 s)

- 0.3 min: npm test, 56 s (node --check src/effects/vignettes/q-soap.js && node --check src/effects/vcat-qw.js && npm)
- 1.2 min: check_goals, 21 s ()
- 1.8 min: try_value, 41 s ()
- 2.5 min: try_value, 21 s ()
- 2.9 min: try_value, 20 s ()
- 3.3 min: try_value, 20 s ()
- 3.6 min: try_value, 21 s ()
- 4.0 min: try_value, 22 s ()
- 4.5 min: check_goals, 20 s ()
- 4.8 min: try_value, 20 s ()
- 5.2 min: try_value, 20 s ()
- 5.7 min: orbit render, 13 s (node scripts/check-piece-costs.mjs vignette "^q-soap$" 2>&1 / tail -2; node scripts/orbit.)
- 5.9 min: inspect (whole run), 34 s (node scripts/inspect.mjs w1382590 --loop 7 --times 2,4.4 --goals plans/qwen/qplans/192-soa)
