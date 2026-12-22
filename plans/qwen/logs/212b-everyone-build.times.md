Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 212b-everyone-build.md

Wall time 2.5 min: the model's own turns 0.4 min (17%), tools 2.1 min (83%).
29 model turns, 6704 tokens written (266/s over its turns, prompt reading included); thinking 3581 characters vs 8830 of text and code; largest prompt 51575 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 29 | 0.4 min | 17% |
| npm test | 1 | 1.4 min | 56% |
| inspect (whole run) | 1 | 0.4 min | 16% |
| try_value | 2 | 0.1 min | 5% |
| check_goals | 2 | 0.1 min | 2% |
| seat | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| git | 2 | 0.0 min | 0% |
| other shell | 4 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| read a file | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 2.4 min, after git: 1306 tokens written, prompt 50020
- 0.0 min at 0.1 min, after other shell: 1005 tokens written, prompt 31433
- 0.0 min at 0.4 min, after try_value: 506 tokens written, prompt 37090
- 0.0 min at 0.1 min, after other shell: 324 tokens written, prompt 28572
- 0.0 min at 2.4 min, after read a picture: 205 tokens written, prompt 48103
- 0.0 min at 0.0 min, after the prompt: 94 tokens written, prompt 14451
- 0.0 min at 2.5 min, after git: 383 tokens written, prompt 51575
- 0.0 min at 0.3 min, after measure: 377 tokens written, prompt 35319

## Timeline (tool runs over 10 s)

- 0.5 min: npm test, 84 s (npm test 2>&1 / tail -8)
- 2.0 min: inspect (whole run), 24 s (node scripts/orbit.mjs w1202150 --out plans/qwen/renders/212b-everyone-build.jpg 2>&1 / ta)
