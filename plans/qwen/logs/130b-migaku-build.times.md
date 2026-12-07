Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 130b-migaku-build.md

Wall time 13.5 min: the model's own turns 7.0 min (51%), tools 6.5 min (48%).
119 model turns, 198088 tokens written (475/s over its turns, prompt reading included); thinking 567798 characters vs 34129 of text and code; largest prompt 179304 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 119 | 7.0 min | 51% |
| cost check | 8 | 3.6 min | 27% |
| check_goals | 4 | 1.9 min | 14% |
| try_value | 1 | 0.3 min | 2% |
| own node scripts (measuring) | 15 | 0.3 min | 2% |
| seat | 2 | 0.1 min | 1% |
| orbit render | 2 | 0.1 min | 1% |
| other shell | 57 | 0.1 min | 1% |
| npm test | 1 | 0.0 min | 0% |
| motion | 2 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 28 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 0.5 min, after other shell: 12594 tokens written, prompt 63862
- 0.3 min at 8.1 min, after own node scripts (measuring): 11360 tokens written, prompt 93780
- 0.3 min at 13.1 min, after read a picture: 7130 tokens written, prompt 147894
- 0.3 min at 5.9 min, after read a file: 9186 tokens written, prompt 170079
- 0.3 min at 4.9 min, after own node scripts (measuring): 8071 tokens written, prompt 138955
- 0.3 min at 1.0 min, after other shell: 7754 tokens written, prompt 82914
- 0.3 min at 5.6 min, after motion: 7465 tokens written, prompt 158880
- 0.2 min at 7.3 min, after read a file: 6297 tokens written, prompt 59912

## Timeline (tool runs over 10 s)

- 1.8 min: cost check, 31 s (cd /g/AI/JP-app && node scripts/check-piece-costs.mjs vignette "^q-polish3$" 2>&1 / tail -)
- 2.6 min: check_goals, 91 s ()
- 8.6 min: try_value, 17 s ()
- 9.1 min: cost check, 180 s (cd /g/AI/JP-app && node scripts/check-piece-costs.mjs vignette 2>&1 / grep -i "polish\/mis)
