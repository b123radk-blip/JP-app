Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 093b-abiru-build.md

Wall time 19.5 min: the model's own turns 15.3 min (79%), tools 3.8 min (19%).
132 model turns, 442800 tokens written (481/s over its turns, prompt reading included); thinking 1206229 characters vs 59551 of text and code; largest prompt 177470 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 132 | 15.3 min | 79% |
| check_goals | 5 | 1.6 min | 8% |
| try_value | 2 | 0.8 min | 4% |
| inspect (whole run) | 9 | 0.4 min | 2% |
| seat | 3 | 0.3 min | 2% |
| orbit render | 2 | 0.1 min | 1% |
| measure | 4 | 0.1 min | 1% |
| npm test | 2 | 0.1 min | 1% |
| motion | 3 | 0.1 min | 0% |
| other shell | 42 | 0.1 min | 0% |
| cost check | 2 | 0.0 min | 0% |
| kit_try | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 21 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a file | 34 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |
| edit / write code | 10 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.7 min at 17.6 min, after measure: 23913 tokens written, prompt 79180
- 0.6 min at 7.9 min, after read a file: 16458 tokens written, prompt 126499
- 0.5 min at 14.3 min, after inspect (whole run): 15583 tokens written, prompt 144684
- 0.5 min at 3.4 min, after check_goals: 14465 tokens written, prompt 146820
- 0.5 min at 13.0 min, after try_value: 15763 tokens written, prompt 105340
- 0.5 min at 13.7 min, after measure: 15015 tokens written, prompt 128170
- 0.5 min at 2.1 min, after read a file: 13453 tokens written, prompt 116586
- 0.4 min at 11.7 min, after read a file: 13268 tokens written, prompt 82219

## Timeline (tool runs over 10 s)

- 3.1 min: check_goals, 15 s ()
- 5.5 min: try_value, 10 s ()
- 8.5 min: check_goals, 21 s ()
- 10.8 min: check_goals, 21 s ()
- 12.3 min: try_value, 40 s ()
- 14.8 min: check_goals, 20 s ()
- 16.6 min: seat, 10 s ()
- 17.0 min: check_goals, 20 s ()
