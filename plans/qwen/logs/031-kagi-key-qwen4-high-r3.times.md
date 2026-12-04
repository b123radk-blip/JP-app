Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 031-kagi-key-qwen4-high.md

Wall time 4.5 min: the model's own turns 3.0 min (67%), tools 1.5 min (33%).
42 model turns, 37365 tokens written (208/s over its turns, prompt reading included); thinking 89140 characters vs 9934 of text and code; largest prompt 80348 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 42 | 3.0 min | 67% |
| try_value | 5 | 0.5 min | 12% |
| inspect (whole run) | 3 | 0.3 min | 7% |
| npm test | 5 | 0.3 min | 6% |
| orbit render | 1 | 0.1 min | 3% |
| check_goals | 2 | 0.1 min | 3% |
| other shell | 7 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| measure | 3 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.6 min at 2.3 min, after try_value: 8008 tokens written, prompt 56118
- 0.5 min at 0.8 min, after other shell: 6920 tokens written, prompt 38139
- 0.3 min at 0.5 min, after inspect (whole run): 3998 tokens written, prompt 33644
- 0.2 min at 1.4 min, after measure: 2868 tokens written, prompt 47539
- 0.2 min at 4.2 min, after git: 2175 tokens written, prompt 77945
- 0.2 min at 0.3 min, after own node scripts (measuring): 1957 tokens written, prompt 29595
- 0.1 min at 2.9 min, after measure: 1950 tokens written, prompt 64373
- 0.1 min at 2.1 min, after try_value: 1565 tokens written, prompt 53858

## Timeline (tool runs over 10 s)

- 3.9 min: inspect (whole run), 14 s (node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/031-kagi-key-qwen4-high.json --)
