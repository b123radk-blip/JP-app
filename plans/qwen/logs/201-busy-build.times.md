Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 201-busy-build.md

Wall time 11.6 min: the model's own turns 4.8 min (41%), tools 6.8 min (59%).
41 model turns, 16465 tokens written (57/s over its turns, prompt reading included); thinking 21732 characters vs 13269 of text and code; largest prompt 82172 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 41 | 4.8 min | 41% |
| npm test | 3 | 5.4 min | 46% |
| inspect (whole run) | 1 | 0.7 min | 6% |
| try_value | 6 | 0.5 min | 4% |
| check_goals | 1 | 0.1 min | 1% |
| seat | 1 | 0.0 min | 0% |
| measure | 1 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| other shell | 8 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.7 min at 0.3 min, after other shell: 3808 tokens written, prompt 39908
- 0.4 min at 1.9 min, after try_value: 1605 tokens written, prompt 53758
- 0.4 min at 11.1 min, after git: 1487 tokens written, prompt 80313
- 0.3 min at 2.8 min, after try_value: 662 tokens written, prompt 64329
- 0.3 min at 1.2 min, after check_goals: 787 tokens written, prompt 46570
- 0.3 min at 9.8 min, after npm test: 191 tokens written, prompt 75297
- 0.2 min at 3.2 min, after try_value: 1146 tokens written, prompt 66374
- 0.2 min at 7.8 min, after npm test: 184 tokens written, prompt 75020

## Timeline (tool runs over 10 s)

- 4.1 min: npm test, 103 s (node --check src/effects/vignettes/q-busy.js && npm test 2>&1 / tail -5; node scripts/chec)
- 6.0 min: npm test, 112 s (npm test 2>&1 / grep -B5 -A15 "fail\/FAILED\/not ok" / head -60)
- 8.0 min: npm test, 108 s (git stash -q && npm test 2>&1 / grep -c "✖"; git stash pop -q; sed -i "s/'q-busy': VM(pdc()
- 10.1 min: inspect (whole run), 43 s (node scripts/orbit.mjs w1519290 --out plans/qwen/renders/201-busy-build.jpg 2>&1 / tail -3)
