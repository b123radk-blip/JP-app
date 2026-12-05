Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 039-souji-sweep-qwen4-touches.md

Wall time 28.1 min: the model's own turns 19.3 min (69%), tools 8.5 min (30%).
129 model turns, 193550 tokens written (167/s over its turns, prompt reading included); thinking 476002 characters vs 52666 of text and code; largest prompt 179929 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 129 | 19.3 min | 69% |
| check_goals | 17 | 3.6 min | 13% |
| inspect (whole run) | 7 | 2.9 min | 10% |
| try_value | 3 | 1.4 min | 5% |
| measure | 10 | 0.2 min | 1% |
| orbit render | 1 | 0.1 min | 0% |
| npm test | 1 | 0.1 min | 0% |
| other shell | 26 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 13 | 0.0 min | 0% |
| node --check | 9 | 0.0 min | 0% |
| read a picture | 8 | 0.0 min | 0% |
| edit / write code | 20 | 0.0 min | 0% |
| read a file | 20 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.5 min at 8.3 min, after measure: 14430 tokens written, prompt 145265
- 1.3 min at 2.1 min, after read a file: 13958 tokens written, prompt 74027
- 1.2 min at 6.9 min, after own node scripts (measuring): 12012 tokens written, prompt 132033
- 1.2 min at 3.6 min, after inspect (whole run): 13045 tokens written, prompt 93219
- 1.0 min at 10.5 min, after check_goals: 8654 tokens written, prompt 165890
- 0.9 min at 1.2 min, after own node scripts (measuring): 9680 tokens written, prompt 61037
- 0.8 min at 16.1 min, after measure: 8883 tokens written, prompt 63747
- 0.6 min at 27.4 min, after other shell: 6122 tokens written, prompt 161290

## Timeline (tool runs over 10 s)

- 6.2 min: check_goals, 11 s ()
- 9.8 min: check_goals, 11 s ()
- 10.3 min: check_goals, 12 s ()
- 11.6 min: check_goals, 12 s ()
- 12.5 min: check_goals, 12 s ()
- 13.1 min: inspect (whole run), 18 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1399790 --times 0.5,1.5 --loop 8 --people 2>&)
- 13.6 min: check_goals, 12 s ()
- 14.3 min: try_value, 25 s ()
- 14.8 min: inspect (whole run), 15 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1399790 --times 0.5 --loop 8 --people 2>&1 / )
- 15.5 min: check_goals, 12 s ()
- 17.1 min: check_goals, 12 s ()
- 17.7 min: check_goals, 12 s ()
- 18.1 min: check_goals, 12 s ()
- 18.7 min: check_goals, 12 s ()
- 19.8 min: check_goals, 12 s ()
- 20.4 min: check_goals, 12 s ()
- 20.9 min: check_goals, 12 s ()
- 21.2 min: inspect (whole run), 14 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1399790 --times 4 --loop 8 --people 2>&1 / gr)
- 21.8 min: try_value, 29 s ()
- 22.7 min: check_goals, 17 s ()
- 23.1 min: check_goals, 16 s ()
- 23.5 min: try_value, 33 s ()
- 24.7 min: check_goals, 16 s ()
- 25.2 min: inspect (whole run), 91 s (cd /g/AI/JP-app && node scripts/inspect.mjs --help 2>&1 / head -30)
- 26.7 min: inspect (whole run), 32 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1399790 --times 0.5,1.5,3,5.8,7.5 --loop 8 --)
