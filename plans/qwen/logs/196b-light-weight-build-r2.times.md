Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 196b-light-weight-build.md

Wall time 1.5 min: the model's own turns 0.6 min (38%), tools 0.9 min (62%).
28 model turns, 8873 tokens written (258/s over its turns, prompt reading included); thinking 10401 characters vs 7288 of text and code; largest prompt 55164 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 28 | 0.6 min | 38% |
| inspect (whole run) | 1 | 0.5 min | 35% |
| try_value | 3 | 0.2 min | 16% |
| check_goals | 1 | 0.1 min | 4% |
| npm test | 1 | 0.1 min | 4% |
| measure | 1 | 0.0 min | 2% |
| own node scripts (measuring) | 1 | 0.0 min | 1% |
| git | 4 | 0.0 min | 1% |
| read a picture | 1 | 0.0 min | 0% |
| other shell | 1 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.2 min, after measure: 2612 tokens written, prompt 34303
- 0.1 min at 1.4 min, after git: 1372 tokens written, prompt 53565
- 0.0 min at 0.5 min, after try_value: 811 tokens written, prompt 40570
- 0.0 min at 0.6 min, after try_value: 1035 tokens written, prompt 43027
- 0.0 min at 0.0 min, after the prompt: 119 tokens written, prompt 16181
- 0.0 min at 0.1 min, after read a file: 408 tokens written, prompt 31111
- 0.0 min at 0.7 min, after check_goals: 297 tokens written, prompt 45936
- 0.0 min at 1.4 min, after read a picture: 139 tokens written, prompt 52738

## Timeline (tool runs over 10 s)

- 0.8 min: inspect (whole run), 32 s (node scripts/orbit.mjs w1252560 --out plans/qwen/renders/196b-light-weight-build.jpg 2>&1 )
