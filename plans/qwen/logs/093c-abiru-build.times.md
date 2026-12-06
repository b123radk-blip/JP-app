Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 093c-abiru-build.md

Wall time 8.0 min: the model's own turns 1.8 min (23%), tools 6.2 min (77%).
57 model turns, 41646 tokens written (381/s over its turns, prompt reading included); thinking 97760 characters vs 14310 of text and code; largest prompt 104332 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 57 | 1.8 min | 23% |
| try_value | 5 | 2.5 min | 32% |
| inspect (whole run) | 5 | 1.9 min | 24% |
| check_goals | 4 | 0.6 min | 8% |
| npm test | 2 | 0.4 min | 5% |
| cost check | 1 | 0.3 min | 4% |
| motion | 2 | 0.1 min | 2% |
| orbit render | 2 | 0.1 min | 2% |
| measure | 4 | 0.1 min | 1% |
| seat | 3 | 0.0 min | 0% |
| other shell | 16 | 0.0 min | 0% |
| own node scripts (measuring) | 5 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 4.6 min, after own node scripts (measuring): 4739 tokens written, prompt 73532
- 0.1 min at 5.6 min, after measure: 3408 tokens written, prompt 81210
- 0.1 min at 1.3 min, after own node scripts (measuring): 3218 tokens written, prompt 40820
- 0.1 min at 3.0 min, after other shell: 3367 tokens written, prompt 60876
- 0.1 min at 0.5 min, after other shell: 865 tokens written, prompt 34735
- 0.1 min at 6.5 min, after inspect (whole run): 2302 tokens written, prompt 85970
- 0.1 min at 0.4 min, after read a file: 1996 tokens written, prompt 30144
- 0.1 min at 7.9 min, after other shell: 2484 tokens written, prompt 101635

## Timeline (tool runs over 10 s)

- 0.0 min: check_goals, 18 s ()
- 0.6 min: try_value, 38 s ()
- 1.5 min: check_goals, 19 s ()
- 1.9 min: cost check, 19 s (cd /g/AI/JP-app && node --check src/effects/vignettes/q-shower3.js && node scripts/check-p)
- 2.4 min: inspect (whole run), 32 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1547450 --loop 8 --times 0.5,1.8,2.2,3.0,4.1,)
- 3.2 min: try_value, 38 s ()
- 3.8 min: inspect (whole run), 33 s (cd /g/AI/JP-app && node --check src/effects/vignettes/q-shower3.js && node scripts/inspect)
- 4.7 min: try_value, 39 s ()
- 5.7 min: try_value, 37 s ()
- 6.6 min: npm test, 19 s (cd /g/AI/JP-app && npm test 2>&1 / tail -6 && node scripts/check-piece-costs.mjs vignette )
- 7.1 min: inspect (whole run), 32 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1547450 --loop 8 --times 0.5,1.8,2.2,3.0,4.1,)
