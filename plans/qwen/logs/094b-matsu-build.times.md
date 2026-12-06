Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 094b-matsu-build.md

Wall time 3.3 min: the model's own turns 2.2 min (66%), tools 1.1 min (34%).
62 model turns, 54976 tokens written (419/s over its turns, prompt reading included); thinking 131359 characters vs 16670 of text and code; largest prompt 134949 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 62 | 2.2 min | 66% |
| inspect (whole run) | 2 | 0.3 min | 9% |
| try_value | 2 | 0.3 min | 9% |
| npm test | 3 | 0.1 min | 4% |
| check_goals | 1 | 0.1 min | 2% |
| motion | 4 | 0.1 min | 2% |
| orbit render | 1 | 0.1 min | 2% |
| measure | 1 | 0.1 min | 2% |
| node --check | 2 | 0.0 min | 1% |
| other shell | 21 | 0.0 min | 1% |
| own node scripts (measuring) | 5 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| seat | 4 | 0.0 min | 1% |
| git | 7 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| read a file | 13 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 0.4 min, after read a file: 13507 tokens written, prompt 54741
- 0.2 min at 0.2 min, after other shell: 6082 tokens written, prompt 43578
- 0.2 min at 1.0 min, after other shell: 5818 tokens written, prompt 77971
- 0.1 min at 1.3 min, after own node scripts (measuring): 4238 tokens written, prompt 87538
- 0.1 min at 2.3 min, after seat: 2377 tokens written, prompt 114031
- 0.1 min at 3.2 min, after git: 2667 tokens written, prompt 131994
- 0.1 min at 1.2 min, after other shell: 1774 tokens written, prompt 84310
- 0.1 min at 1.4 min, after other shell: 2488 tokens written, prompt 92091

## Timeline (tool runs over 10 s)

- 2.8 min: inspect (whole run), 11 s (node scripts/orbit.mjs w1410590 --out plans/qwen/renders/094b-matsu-build.jpg 2>&1 / tail )
