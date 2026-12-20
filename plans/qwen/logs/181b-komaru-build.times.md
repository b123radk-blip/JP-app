Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 181b-komaru-build.md

Wall time 8.0 min: the model's own turns 4.4 min (55%), tools 3.6 min (45%).
35 model turns, 13953 tokens written (53/s over its turns, prompt reading included); thinking 14733 characters vs 11669 of text and code; largest prompt 74332 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 35 | 4.4 min | 55% |
| try_value | 5 | 2.1 min | 26% |
| check_goals | 3 | 0.6 min | 8% |
| npm test | 1 | 0.5 min | 6% |
| inspect (whole run) | 1 | 0.2 min | 3% |
| orbit render | 1 | 0.1 min | 1% |
| measure | 3 | 0.1 min | 1% |
| cost check | 1 | 0.0 min | 0% |
| other shell | 10 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 7.4 min, after git: 1672 tokens written, prompt 72405
- 0.2 min at 2.3 min, after check_goals: 1209 tokens written, prompt 52873
- 0.2 min at 7.8 min, after git: 289 tokens written, prompt 74332
- 0.2 min at 0.4 min, after other shell: 1029 tokens written, prompt 40170
- 0.2 min at 7.2 min, after read a picture: 194 tokens written, prompt 71996
- 0.2 min at 7.7 min, after edit / write code: 92 tokens written, prompt 74114
- 0.2 min at 3.1 min, after measure: 622 tokens written, prompt 55985
- 0.2 min at 4.2 min, after try_value: 547 tokens written, prompt 59320

## Timeline (tool runs over 10 s)

- 1.0 min: check_goals, 12 s ()
- 2.1 min: check_goals, 12 s ()
- 2.5 min: try_value, 25 s ()
- 3.2 min: try_value, 24 s ()
- 3.8 min: try_value, 25 s ()
- 4.4 min: try_value, 25 s ()
- 4.9 min: try_value, 25 s ()
- 5.6 min: check_goals, 13 s ()
- 5.9 min: npm test, 30 s (npm test 2>&1 / tail -15; node scripts/motion.mjs w1289590 --goals plans/qwen/goals/181b-k)
- 6.8 min: inspect (whole run), 13 s (node scripts/inspect.mjs w1289590 --times 0.5,1.5,2.25,5,6.2 --goals plans/qwen/goals/181b)
