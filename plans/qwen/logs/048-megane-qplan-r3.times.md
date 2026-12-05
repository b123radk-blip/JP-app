Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 048-megane-qplan.md

Wall time 8.7 min: the model's own turns 4.4 min (50%), tools 4.3 min (50%).
31 model turns, 46980 tokens written (180/s over its turns, prompt reading included); thinking 120596 characters vs 6678 of text and code; largest prompt 106331 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 31 | 4.4 min | 50% |
| try_value | 3 | 2.6 min | 29% |
| check_goals | 2 | 0.9 min | 10% |
| inspect (whole run) | 2 | 0.5 min | 6% |
| orbit render | 1 | 0.2 min | 3% |
| npm test | 2 | 0.1 min | 1% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| other shell | 6 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 13 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.5 min at 0.8 min, after read a file: 16557 tokens written, prompt 51435
- 0.8 min at 2.2 min, after read a file: 8985 tokens written, prompt 71002
- 0.4 min at 0.4 min, after seat: 4274 tokens written, prompt 43169
- 0.3 min at 8.3 min, after other shell: 3224 tokens written, prompt 102379
- 0.2 min at 6.3 min, after try_value: 1993 tokens written, prompt 86962
- 0.2 min at 0.1 min, after read a file: 1755 tokens written, prompt 31854
- 0.1 min at 5.3 min, after try_value: 1195 tokens written, prompt 84684
- 0.1 min at 8.2 min, after other shell: 975 tokens written, prompt 101372

## Timeline (tool runs over 10 s)

- 3.0 min: check_goals, 26 s ()
- 3.5 min: try_value, 51 s ()
- 4.4 min: try_value, 51 s ()
- 5.4 min: try_value, 51 s ()
- 6.6 min: check_goals, 26 s ()
- 7.3 min: orbit render, 14 s (cd /g/AI/JP-app && node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/)
- 7.5 min: inspect (whole run), 30 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/048-megane-q)
