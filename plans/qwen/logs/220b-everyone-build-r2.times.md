Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 220b-everyone-build.md

Wall time 3.4 min: the model's own turns 1.1 min (32%), tools 2.3 min (68%).
42 model turns, 15488 tokens written (234/s over its turns, prompt reading included); thinking 23142 characters vs 4554 of text and code; largest prompt 68261 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 42 | 1.1 min | 32% |
| try_value | 3 | 0.9 min | 27% |
| inspect (whole run) | 2 | 0.6 min | 19% |
| own node scripts (measuring) | 4 | 0.5 min | 13% |
| measure | 4 | 0.1 min | 3% |
| npm test | 2 | 0.1 min | 2% |
| cost check | 1 | 0.1 min | 1% |
| seat | 1 | 0.0 min | 1% |
| inspect --look (close-up) | 1 | 0.0 min | 1% |
| git | 4 | 0.0 min | 0% |
| read a picture | 6 | 0.0 min | 0% |
| other shell | 2 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.2 min, after measure: 1720 tokens written, prompt 36286
- 0.1 min at 3.2 min, after git: 2097 tokens written, prompt 65416
- 0.1 min at 0.3 min, after seat: 1434 tokens written, prompt 39132
- 0.1 min at 2.0 min, after read a picture: 1116 tokens written, prompt 55118
- 0.1 min at 1.8 min, after measure: 1093 tokens written, prompt 52978
- 0.1 min at 0.9 min, after try_value: 1179 tokens written, prompt 45401
- 0.0 min at 1.4 min, after measure: 663 tokens written, prompt 49162
- 0.0 min at 3.2 min, after git: 374 tokens written, prompt 64919

## Timeline (tool runs over 10 s)

- 0.5 min: try_value, 27 s ()
- 1.0 min: own node scripts (measuring), 18 s (node scripts/probe.mjs w1202150 --goals plans/qwen/qplans/220-everyone/goals.json --model )
- 1.5 min: try_value, 14 s ()
- 2.0 min: try_value, 14 s ()
- 2.5 min: inspect (whole run), 33 s (node scripts/orbit.mjs w1202150 --out plans/qwen/renders/220b-everyone-build.jpg 2>&1 / ta)
