Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 215b-door-build.md

Wall time 4.3 min: the model's own turns 1.1 min (24%), tools 3.2 min (75%).
39 model turns, 8893 tokens written (141/s over its turns, prompt reading included); thinking 5500 characters vs 11238 of text and code; largest prompt 53519 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 1.1 min | 24% |
| npm test | 1 | 2.4 min | 55% |
| cost check | 3 | 0.3 min | 7% |
| inspect (whole run) | 1 | 0.2 min | 5% |
| try_value | 1 | 0.1 min | 3% |
| check_goals | 4 | 0.1 min | 3% |
| other shell | 5 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 4.1 min, after git: 1253 tokens written, prompt 51864
- 0.1 min at 0.3 min, after other shell: 1281 tokens written, prompt 33900
- 0.1 min at 0.6 min, after check_goals: 826 tokens written, prompt 36403
- 0.1 min at 1.0 min, after check_goals: 692 tokens written, prompt 40783
- 0.1 min at 0.2 min, after other shell: 271 tokens written, prompt 32680
- 0.1 min at 0.9 min, after measure: 572 tokens written, prompt 38080
- 0.0 min at 0.9 min, after check_goals: 399 tokens written, prompt 39518
- 0.0 min at 0.1 min, after read a file: 295 tokens written, prompt 28416

## Timeline (tool runs over 10 s)

- 1.4 min: npm test, 141 s (npm test 2>&1 / tail -5)
- 3.8 min: inspect (whole run), 13 s (node scripts/orbit.mjs w1266970 --out plans/qwen/renders/215b-door-build.jpg 2>&1 / tail -)
