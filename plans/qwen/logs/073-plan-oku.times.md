Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 073-plan-oku.md

Wall time 10.3 min: the model's own turns 2.5 min (24%), tools 7.8 min (76%).
48 model turns, 67850 tokens written (461/s over its turns, prompt reading included); thinking 132912 characters vs 41733 of text and code; largest prompt 146191 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 48 | 2.5 min | 24% |
| own node scripts (measuring) | 24 | 4.1 min | 40% |
| other shell | 16 | 3.6 min | 35% |
| kit_try | 3 | 0.1 min | 1% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.4 min, after own node scripts (measuring): 8816 tokens written, prompt 72560
- 0.3 min at 1.1 min, after own node scripts (measuring): 8884 tokens written, prompt 90954
- 0.2 min at 0.1 min, after other shell: 5401 tokens written, prompt 61935
- 0.2 min at 1.8 min, after other shell: 6921 tokens written, prompt 117788
- 0.2 min at 0.8 min, after kit_try: 5214 tokens written, prompt 83235
- 0.2 min at 1.5 min, after edit / write code: 5642 tokens written, prompt 104976
- 0.1 min at 1.3 min, after own node scripts (measuring): 4948 tokens written, prompt 99959
- 0.1 min at 6.2 min, after own node scripts (measuring): 4002 tokens written, prompt 131536

## Timeline (tool runs over 10 s)

- 2.1 min: own node scripts (measuring), 115 s (cd /g/AI/JP-app && (node scripts/plan-check.mjs w1421850 plans/qwen/qplans/073-oku/layout.)
- 4.0 min: own node scripts (measuring), 120 s (cd /g/AI/JP-app && (node scripts/plan-check.mjs w1421850 plans/qwen/qplans/073-oku/layout.)
- 6.3 min: other shell, 100 s (cd /g/AI/JP-app && sleep 100; sed -n '/## Goals/,$p' .cache/pc073.txt / head -40)
- 8.2 min: other shell, 115 s (cd /g/AI/JP-app && sleep 115; sed -n '/## Goals/,$p' .cache/pc073.txt / head -32)
