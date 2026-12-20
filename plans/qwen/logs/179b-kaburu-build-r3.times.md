Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 179b-kaburu-build.md

Wall time 14.8 min: the model's own turns 9.3 min (63%), tools 5.5 min (37%).
50 model turns, 22581 tokens written (40/s over its turns, prompt reading included); thinking 49193 characters vs 2208 of text and code; largest prompt 99393 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 50 | 9.3 min | 63% |
| try_value | 8 | 4.5 min | 30% |
| inspect (whole run) | 6 | 0.5 min | 3% |
| check_goals | 1 | 0.3 min | 2% |
| measure | 3 | 0.1 min | 1% |
| kit_try | 3 | 0.1 min | 1% |
| other shell | 11 | 0.0 min | 0% |
| own node scripts (measuring) | 6 | 0.0 min | 0% |
| read a file | 25 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 8.8 min, after other shell: 2090 tokens written, prompt 79670
- 0.4 min at 13.0 min, after try_value: 1230 tokens written, prompt 94648
- 0.3 min at 13.6 min, after read a file: 776 tokens written, prompt 97796
- 0.3 min at 11.9 min, after read a file: 928 tokens written, prompt 92082
- 0.3 min at 4.4 min, after own node scripts (measuring): 1447 tokens written, prompt 58629
- 0.3 min at 9.7 min, after own node scripts (measuring): 925 tokens written, prompt 85430
- 0.3 min at 10.2 min, after measure: 788 tokens written, prompt 87294
- 0.3 min at 14.0 min, after other shell: 511 tokens written, prompt 99393

## Timeline (tool runs over 10 s)

- 0.8 min: try_value, 36 s ()
- 1.8 min: try_value, 31 s ()
- 2.5 min: try_value, 32 s ()
- 3.2 min: try_value, 35 s ()
- 3.9 min: check_goals, 17 s ()
- 4.7 min: try_value, 33 s ()
- 5.4 min: try_value, 33 s ()
- 12.5 min: try_value, 34 s ()
- 14.2 min: try_value, 34 s ()
