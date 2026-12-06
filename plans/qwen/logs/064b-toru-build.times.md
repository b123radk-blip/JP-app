Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 064b-toru-build.md

Wall time 3.2 min: the model's own turns 1.7 min (54%), tools 1.5 min (46%).
49 model turns, 43752 tokens written (429/s over its turns, prompt reading included); thinking 99913 characters vs 19523 of text and code; largest prompt 114310 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 49 | 1.7 min | 54% |
| try_value | 2 | 0.5 min | 16% |
| check_goals | 3 | 0.4 min | 11% |
| inspect (whole run) | 1 | 0.3 min | 8% |
| orbit render | 1 | 0.1 min | 4% |
| npm test | 2 | 0.1 min | 4% |
| motion | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| other shell | 16 | 0.0 min | 1% |
| own node scripts (measuring) | 4 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| cost check | 2 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 12 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.4 min, after other shell: 8191 tokens written, prompt 58022
- 0.2 min at 1.4 min, after own node scripts (measuring): 4019 tokens written, prompt 85869
- 0.1 min at 1.1 min, after measure: 4179 tokens written, prompt 76124
- 0.1 min at 3.0 min, after other shell: 3639 tokens written, prompt 110399
- 0.1 min at 0.2 min, after other shell: 3236 tokens written, prompt 49190
- 0.1 min at 0.7 min, after other shell: 2428 tokens written, prompt 66683
- 0.1 min at 1.3 min, after check_goals: 1738 tokens written, prompt 82054
- 0.1 min at 1.0 min, after check_goals: 1429 tokens written, prompt 74156

## Timeline (tool runs over 10 s)

- 1.6 min: try_value, 15 s ()
- 1.9 min: try_value, 15 s ()
- 2.6 min: inspect (whole run), 16 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1298790 --goals plans/qwen/qplans/064-toru/go)
