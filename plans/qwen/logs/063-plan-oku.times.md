Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 063-plan-oku.md

Wall time 4.7 min: the model's own turns 2.3 min (50%), tools 2.4 min (50%).
65 model turns, 60851 tokens written (432/s over its turns, prompt reading included); thinking 114162 characters vs 37158 of text and code; largest prompt 132449 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 65 | 2.3 min | 50% |
| own node scripts (measuring) | 26 | 2.3 min | 49% |
| kit_try | 1 | 0.0 min | 1% |
| other shell | 23 | 0.0 min | 1% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 11 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.8 min, after own node scripts (measuring): 6215 tokens written, prompt 71555
- 0.2 min at 3.5 min, after other shell: 4931 tokens written, prompt 110811
- 0.2 min at 3.0 min, after other shell: 3566 tokens written, prompt 96475
- 0.1 min at 4.6 min, after read a picture: 2023 tokens written, prompt 130223
- 0.1 min at 3.7 min, after own node scripts (measuring): 4225 tokens written, prompt 116093
- 0.1 min at 0.4 min, after other shell: 2945 tokens written, prompt 57197
- 0.1 min at 0.5 min, after own node scripts (measuring): 3340 tokens written, prompt 62781
- 0.1 min at 0.3 min, after other shell: 1959 tokens written, prompt 53690

## Timeline (tool runs over 10 s)

- 2.2 min: own node scripts (measuring), 10 s (cd /g/AI/JP-app && cat > plans/qwen/qplans/063-oku/goals.json <<'EOF'
[
  {"goal": "the cu)
