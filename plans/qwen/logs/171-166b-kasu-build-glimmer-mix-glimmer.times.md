Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 171-166b-kasu-build-glimmer-mix-glimmer.md

Wall time 4.9 min: the model's own turns 2.8 min (58%), tools 2.1 min (42%).
8 model turns, 4043 tokens written (24/s over its turns, prompt reading included); thinking 4134 characters vs 4154 of text and code; largest prompt 40381 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 8 | 2.8 min | 58% |
| check_goals | 1 | 1.6 min | 32% |
| npm test | 1 | 0.5 min | 10% |
| other shell | 3 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.2 min at 1.3 min, after other shell: 2438 tokens written, prompt 36955
- 0.5 min at 0.8 min, after other shell: 571 tokens written, prompt 34298
- 0.3 min at 0.3 min, after read a file: 321 tokens written, prompt 25454
- 0.2 min at 0.0 min, after the prompt: 345 tokens written, prompt 13873
- 0.2 min at 0.6 min, after other shell: 149 tokens written, prompt 31375
- 0.1 min at 2.5 min, after edit / write code: 126 tokens written, prompt 39428
- 0.1 min at 3.2 min, after npm test: 93 tokens written, prompt 40381
- 0.1 min at 4.8 min, after check_goals: 0 tokens written, prompt 0

## Timeline (tool runs over 10 s)

- 2.7 min: npm test, 29 s (grep -n "export.*inOut\/export function inOut\/export const rand" -A6 src/effects/vignette)
- 3.2 min: check_goals, 94 s ()
