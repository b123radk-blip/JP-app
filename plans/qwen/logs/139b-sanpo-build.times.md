Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 139b-sanpo-build.md

Wall time 8.3 min: the model's own turns 7.2 min (87%), tools 1.0 min (12%).
101 model turns, 196999 tokens written (456/s over its turns, prompt reading included); thinking 587686 characters vs 28918 of text and code; largest prompt 166890 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 101 | 7.2 min | 87% |
| inspect (whole run) | 2 | 0.2 min | 3% |
| orbit render | 1 | 0.2 min | 3% |
| check_goals | 2 | 0.2 min | 2% |
| other shell | 57 | 0.1 min | 2% |
| npm test | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 0% |
| cost check | 4 | 0.0 min | 0% |
| git | 6 | 0.0 min | 0% |
| own node scripts (measuring) | 9 | 0.0 min | 0% |
| read a file | 23 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.7 min at 3.6 min, after other shell: 22447 tokens written, prompt 162944
- 0.4 min at 2.7 min, after other shell: 11480 tokens written, prompt 134365
- 0.4 min at 3.2 min, after own node scripts (measuring): 10667 tokens written, prompt 150413
- 0.3 min at 5.5 min, after cost check: 10775 tokens written, prompt 91439
- 0.3 min at 5.2 min, after read a file: 8505 tokens written, prompt 80747
- 0.2 min at 6.2 min, after own node scripts (measuring): 8081 tokens written, prompt 113299
- 0.2 min at 2.4 min, after other shell: 6533 tokens written, prompt 127181
- 0.2 min at 5.8 min, after other shell: 7612 tokens written, prompt 102943

## Timeline (tool runs over 10 s)

- 7.1 min: inspect (whole run), 14 s (node scripts/inspect.mjs w1303620 --goals plans/qwen/qplans/139-sanpo/goals.json --loop 8 )
- 7.6 min: orbit render, 14 s (node scripts/orbit.mjs w1303620 --times 0.6,2.4,4.3 --out plans/qwen/renders/139-sanpo.jpg)
