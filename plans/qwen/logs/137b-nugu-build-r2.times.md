Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 137b-nugu-build.md

Wall time 5.3 min: the model's own turns 2.5 min (48%), tools 2.7 min (52%).
65 model turns, 67702 tokens written (443/s over its turns, prompt reading included); thinking 158394 characters vs 8411 of text and code; largest prompt 149704 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 65 | 2.5 min | 48% |
| try_value | 6 | 1.6 min | 31% |
| inspect (whole run) | 5 | 0.4 min | 7% |
| check_goals | 2 | 0.3 min | 6% |
| orbit render | 1 | 0.1 min | 2% |
| npm test | 2 | 0.1 min | 1% |
| own node scripts (measuring) | 13 | 0.1 min | 1% |
| measure | 2 | 0.1 min | 1% |
| seat | 1 | 0.0 min | 0% |
| other shell | 9 | 0.0 min | 0% |
| node --check | 3 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 0.2 min, after measure: 12389 tokens written, prompt 39200
- 0.2 min at 2.7 min, after other shell: 6176 tokens written, prompt 101665
- 0.2 min at 1.1 min, after read a file: 5118 tokens written, prompt 65886
- 0.2 min at 0.6 min, after read a file: 4577 tokens written, prompt 56521
- 0.1 min at 3.3 min, after own node scripts (measuring): 3713 tokens written, prompt 111755
- 0.1 min at 0.0 min, after read a file: 2337 tokens written, prompt 33211
- 0.1 min at 3.8 min, after measure: 2822 tokens written, prompt 118513
- 0.1 min at 5.2 min, after other shell: 2510 tokens written, prompt 146980

## Timeline (tool runs over 10 s)

- 1.2 min: try_value, 20 s ()
- 1.8 min: try_value, 20 s ()
- 2.9 min: try_value, 20 s ()
- 3.4 min: try_value, 20 s ()
- 4.0 min: try_value, 19 s ()
- 4.4 min: check_goals, 10 s ()
- 4.8 min: inspect (whole run), 13 s (cd G:/AI/JP-app; node scripts/inspect.mjs w1416400 --goals plans/qwen/qplans/137-nugu/goal)
