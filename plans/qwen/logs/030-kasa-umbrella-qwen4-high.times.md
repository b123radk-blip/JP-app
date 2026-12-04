Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 030-kasa-umbrella-qwen4-high.md

Wall time 6.7 min: the model's own turns 2.3 min (34%), tools 4.4 min (66%).
70 model turns, 27505 tokens written (200/s over its turns, prompt reading included); thinking 0 characters vs 66475 of text and code; largest prompt 81472 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 70 | 2.3 min | 34% |
| try_value | 10 | 3.0 min | 45% |
| inspect (whole run) | 2 | 0.5 min | 7% |
| check_goals | 5 | 0.4 min | 6% |
| orbit render | 2 | 0.2 min | 3% |
| npm test | 3 | 0.1 min | 2% |
| measure | 2 | 0.0 min | 1% |
| cost check | 2 | 0.0 min | 1% |
| other shell | 12 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| node --check | 4 | 0.0 min | 0% |
| read a file | 21 | 0.0 min | 0% |
| edit / write code | 11 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.2 min, after read a file: 2727 tokens written, prompt 32595
- 0.2 min at 6.5 min, after other shell: 2322 tokens written, prompt 78888
- 0.2 min at 0.4 min, after edit / write code: 2644 tokens written, prompt 35355
- 0.1 min at 3.6 min, after measure: 1062 tokens written, prompt 52101
- 0.1 min at 5.5 min, after inspect (whole run): 905 tokens written, prompt 69323
- 0.1 min at 3.5 min, after try_value: 780 tokens written, prompt 50774
- 0.1 min at 3.1 min, after try_value: 785 tokens written, prompt 47334
- 0.1 min at 1.0 min, after read a file: 789 tokens written, prompt 43046

## Timeline (tool runs over 10 s)

- 0.8 min: try_value, 11 s ()
- 1.1 min: try_value, 11 s ()
- 1.3 min: try_value, 96 s ()
- 3.0 min: try_value, 10 s ()
- 3.4 min: try_value, 10 s ()
- 3.8 min: try_value, 10 s ()
- 4.0 min: try_value, 11 s ()
- 4.4 min: try_value, 10 s ()
- 4.8 min: try_value, 10 s ()
- 5.3 min: inspect (whole run), 13 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1301940 --goals plans/qwen/goals/030-kasa-umb)
- 6.0 min: inspect (whole run), 16 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1301940 --goals plans/qwen/goals/030-kasa-umb)
