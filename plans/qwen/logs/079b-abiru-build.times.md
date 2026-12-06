Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 079b-abiru-build.md

Wall time 3.8 min: the model's own turns 1.3 min (34%), tools 2.5 min (66%).
55 model turns, 32449 tokens written (419/s over its turns, prompt reading included); thinking 66028 characters vs 15620 of text and code; largest prompt 91796 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 55 | 1.3 min | 34% |
| try_value | 2 | 1.7 min | 45% |
| inspect (whole run) | 4 | 0.3 min | 9% |
| orbit render | 1 | 0.1 min | 3% |
| check_goals | 1 | 0.1 min | 3% |
| measure | 3 | 0.1 min | 2% |
| npm test | 1 | 0.0 min | 1% |
| inspect --look (close-up) | 1 | 0.0 min | 1% |
| other shell | 15 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| own node scripts (measuring) | 7 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.5 min, after read a file: 6266 tokens written, prompt 53490
- 0.1 min at 0.3 min, after own node scripts (measuring): 3551 tokens written, prompt 42847
- 0.1 min at 0.1 min, after read a file: 3304 tokens written, prompt 35944
- 0.1 min at 3.7 min, after other shell: 2555 tokens written, prompt 89034
- 0.1 min at 1.2 min, after read a picture: 1952 tokens written, prompt 70176
- 0.0 min at 3.2 min, after motion: 1036 tokens written, prompt 77311
- 0.0 min at 1.0 min, after own node scripts (measuring): 952 tokens written, prompt 68456
- 0.0 min at 0.1 min, after other shell: 925 tokens written, prompt 30871

## Timeline (tool runs over 10 s)

- 1.4 min: try_value, 91 s ()
- 2.9 min: try_value, 11 s ()
