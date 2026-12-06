# Picture questions on the ten new cards, old builds (061-070) and new builds (071-080)

Task: probe
Model: basalt
Wait: all

No builder: the watcher renders each card from the learner's seat with the word hidden and asks the local model
what it sees (scripts/probe.mjs). Runs after everything else in the queue. Calibration: the five weak old builds
(shoe like a box, coat like a bucket, little water, no bus, white dot) should fail their own question.

Probe: w1410590 q-wait plans/qwen/probes/w1410590-meaning.json
Probe: w1410590 q-wait plans/qwen/probes/w1410590-old.json
Probe: w1266440 q-call plans/qwen/probes/w1266440-meaning.json
Probe: w1421850 q-put-down plans/qwen/probes/w1421850-meaning.json
Probe: w1298790 q-photo plans/qwen/probes/w1298790-meaning.json
Probe: w1427900 q-stick-up plans/qwen/probes/w1427900-meaning.json
Probe: w1523940 q-polish plans/qwen/probes/w1523940-meaning.json
Probe: w1523940 q-polish plans/qwen/probes/w1523940-old.json
Probe: w1297210 q-bloom plans/qwen/probes/w1297210-meaning.json
Probe: w1207610 q-hang-up plans/qwen/probes/w1207610-meaning.json
Probe: w1207610 q-hang-up plans/qwen/probes/w1207610-old.json
Probe: w1547450 q-shower plans/qwen/probes/w1547450-meaning.json
Probe: w1547450 q-shower plans/qwen/probes/w1547450-old.json
Probe: w1610400 q-switch-on plans/qwen/probes/w1610400-meaning.json
Probe: w1610400 q-switch-on plans/qwen/probes/w1610400-old.json
Probe: w1410590 q-wait2 plans/qwen/probes/w1410590-meaning.json
Probe: w1266440 q-call2 plans/qwen/probes/w1266440-meaning.json
Probe: w1421850 q-put-down2 plans/qwen/probes/w1421850-meaning.json
Probe: w1298790 q-photo2 plans/qwen/probes/w1298790-meaning.json
Probe: w1427900 q-stick-up2 plans/qwen/probes/w1427900-meaning.json
Probe: w1523940 q-polish2 plans/qwen/probes/w1523940-meaning.json
Probe: w1297210 q-bloom2 plans/qwen/probes/w1297210-meaning.json
Probe: w1207610 q-hang-up2 plans/qwen/probes/w1207610-meaning.json
Probe: w1547450 q-shower2 plans/qwen/probes/w1547450-meaning.json
Probe: w1610400 q-switch-on2 plans/qwen/probes/w1610400-meaning.json
