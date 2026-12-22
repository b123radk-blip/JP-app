Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 192b-soap-build.md

Wall time 2.7 min: the model's own turns 1.0 min (36%), tools 1.7 min (64%).
39 model turns, 13874 tokens written (239/s over its turns, prompt reading included); thinking 23821 characters vs 7800 of text and code; largest prompt 65432 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 1.0 min | 36% |
| try_value | 3 | 1.0 min | 38% |
| inspect (whole run) | 1 | 0.3 min | 12% |
| orbit render | 1 | 0.2 min | 6% |
| run | 8 | 0.1 min | 3% |
| npm test | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 3 | 0.0 min | 0% |
| check_goals | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |
| git | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.8 min, after read a file: 2835 tokens written, prompt 48386
- 0.1 min at 0.3 min, after own node scripts (measuring): 1986 tokens written, prompt 36562
- 0.1 min at 0.1 min, after measure: 1214 tokens written, prompt 31506
- 0.1 min at 2.5 min, after run: 1732 tokens written, prompt 63239
- 0.0 min at 0.8 min, after try_value: 504 tokens written, prompt 41426
- 0.0 min at 1.7 min, after try_value: 760 tokens written, prompt 53845
- 0.0 min at 0.0 min, after read a file: 482 tokens written, prompt 25545
- 0.0 min at 2.4 min, after read a picture: 307 tokens written, prompt 60033

## Timeline (tool runs over 10 s)

- 0.4 min: try_value, 21 s ()
- 1.0 min: try_value, 21 s ()
- 1.4 min: try_value, 19 s ()
- 1.9 min: orbit render, 10 s (node scripts/orbit.mjs w1382590 --out plans/qwen/renders/192b-soap-build.jpg 2>&1 / tail -)
- 2.1 min: inspect (whole run), 20 s (node scripts/inspect.mjs w1382590 --loop 7 --times 2,4.4 --goals plans/qwen/qplans/192-soa)
