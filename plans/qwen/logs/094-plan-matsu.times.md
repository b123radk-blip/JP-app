Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 094-plan-matsu.md

Wall time 6.1 min: the model's own turns 3.6 min (59%), tools 2.4 min (39%).
83 model turns, 85657 tokens written (400/s over its turns, prompt reading included); thinking 204104 characters vs 20087 of text and code; largest prompt 178737 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 83 | 3.6 min | 59% |
| own node scripts (measuring) | 32 | 1.4 min | 22% |
| inspect (whole run) | 11 | 0.9 min | 15% |
| look.mjs | 3 | 0.1 min | 1% |
| other shell | 20 | 0.0 min | 0% |
| read a picture | 8 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 1.2 min, after own node scripts (measuring): 12530 tokens written, prompt 97171
- 0.3 min at 0.9 min, after own node scripts (measuring): 6466 tokens written, prompt 89715
- 0.2 min at 2.3 min, after edit / write code: 6982 tokens written, prompt 130037
- 0.2 min at 0.7 min, after own node scripts (measuring): 4503 tokens written, prompt 83651
- 0.2 min at 5.6 min, after read a picture: 4210 tokens written, prompt 24887
- 0.2 min at 0.3 min, after other shell: 3824 tokens written, prompt 59615
- 0.1 min at 4.4 min, after read a picture: 832 tokens written, prompt 168900
- 0.1 min at 0.5 min, after own node scripts (measuring): 3049 tokens written, prompt 66385

## Timeline (tool runs over 10 s)

- 1.8 min: own node scripts (measuring), 15 s (cd /g/AI/JP-app && node scripts/plan-check.mjs w1410590 plans/qwen/qplans/094-matsu/layout)
- 2.8 min: inspect (whole run), 22 s (cd /g/AI/JP-app && for t in 0.5 2 3.5 5.6 7 8.5; do echo "--- t=$t"; node scripts/inspect.)
