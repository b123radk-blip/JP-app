Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 164-150b-fuku-build-basalt-high.md

Wall time 1.7 min: the model's own turns 1.0 min (62%), tools 0.6 min (37%).
30 model turns, 25735 tokens written (414/s over its turns, prompt reading included); thinking 60144 characters vs 8955 of text and code; largest prompt 81792 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 30 | 1.0 min | 62% |
| inspect (whole run) | 1 | 0.3 min | 17% |
| check_goals | 1 | 0.1 min | 7% |
| npm test | 3 | 0.1 min | 6% |
| orbit render | 1 | 0.1 min | 6% |
| other shell | 17 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| read a picture | 2 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.7 min, after check_goals: 4066 tokens written, prompt 65508
- 0.1 min at 0.2 min, after other shell: 3354 tokens written, prompt 49753
- 0.1 min at 0.4 min, after other shell: 3281 tokens written, prompt 58705
- 0.1 min at 1.4 min, after inspect (whole run): 1700 tokens written, prompt 72549
- 0.1 min at 1.6 min, after other shell: 1903 tokens written, prompt 79776
- 0.1 min at 1.5 min, after other shell: 1067 tokens written, prompt 78392
- 0.0 min at 1.5 min, after read a picture: 1041 tokens written, prompt 75248
- 0.0 min at 0.6 min, after other shell: 2068 tokens written, prompt 62072

## Timeline (tool runs over 10 s)

- 1.1 min: inspect (whole run), 16 s (cd G:/AI/JP-app; node scripts/inspect.mjs w1370760 --goals plans/qwen/qplans/150-fuku/goal)
