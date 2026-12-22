Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 218b-face-build.md

Wall time 5.0 min: the model's own turns 0.7 min (13%), tools 4.3 min (87%).
19 model turns, 4239 tokens written (106/s over its turns, prompt reading included); thinking 714 characters vs 7007 of text and code; largest prompt 45867 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 19 | 0.7 min | 13% |
| inspect (whole run) | 1 | 3.7 min | 73% |
| check_goals | 1 | 0.2 min | 4% |
| try_value | 1 | 0.2 min | 4% |
| cost check | 1 | 0.1 min | 2% |
| git | 2 | 0.1 min | 2% |
| own node scripts (measuring) | 1 | 0.0 min | 1% |
| other shell | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |
| read a file | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 4.7 min, after git: 1076 tokens written, prompt 44586
- 0.1 min at 0.1 min, after other shell: 1036 tokens written, prompt 30540
- 0.1 min at 0.1 min, after other shell: 216 tokens written, prompt 28243
- 0.0 min at 4.6 min, after read a picture: 170 tokens written, prompt 44331
- 0.0 min at 0.0 min, after the prompt: 79 tokens written, prompt 14462
- 0.0 min at 0.9 min, after try_value: 144 tokens written, prompt 35595
- 0.0 min at 4.9 min, after edit / write code: 81 tokens written, prompt 45695
- 0.0 min at 4.6 min, after own node scripts (measuring): 85 tokens written, prompt 42511

## Timeline (tool runs over 10 s)

- 0.4 min: check_goals, 13 s ()
- 0.7 min: try_value, 12 s ()
- 0.9 min: inspect (whole run), 220 s (npm test 2>&1 / tail -5; node scripts/orbit.mjs w1217730 --out plans/qwen/renders/218b-fac)
