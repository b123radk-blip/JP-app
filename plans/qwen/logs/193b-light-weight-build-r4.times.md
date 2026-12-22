Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 193b-light-weight-build.md

Wall time 2.1 min: the model's own turns 1.0 min (46%), tools 1.1 min (54%).
44 model turns, 12797 tokens written (224/s over its turns, prompt reading included); thinking 19688 characters vs 4264 of text and code; largest prompt 65359 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 44 | 1.0 min | 46% |
| inspect (whole run) | 1 | 0.3 min | 15% |
| try_value | 3 | 0.3 min | 15% |
| node --check | 1 | 0.3 min | 14% |
| npm test | 3 | 0.1 min | 5% |
| own node scripts (measuring) | 2 | 0.0 min | 2% |
| seat | 1 | 0.0 min | 1% |
| git | 4 | 0.0 min | 0% |
| other shell | 6 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.8 min, after try_value: 1228 tokens written, prompt 49489
- 0.1 min at 0.4 min, after read a file: 1288 tokens written, prompt 42898
- 0.1 min at 0.2 min, after read a file: 1045 tokens written, prompt 37551
- 0.1 min at 0.3 min, after seat: 927 tokens written, prompt 40802
- 0.1 min at 1.9 min, after git: 1517 tokens written, prompt 62609
- 0.1 min at 0.1 min, after read a picture: 823 tokens written, prompt 35167
- 0.1 min at 0.6 min, after read a file: 866 tokens written, prompt 47124
- 0.0 min at 0.6 min, after try_value: 557 tokens written, prompt 45712

## Timeline (tool runs over 10 s)

- 1.0 min: node --check, 17 s (node --check src/effects/vignettes/q-light-weight.js && echo SYNTAX-OK; node scripts/probe)
- 1.5 min: inspect (whole run), 19 s (node scripts/orbit.mjs w1252560 --out plans/qwen/renders/193b-light-weight-build.jpg 2>&1 )
