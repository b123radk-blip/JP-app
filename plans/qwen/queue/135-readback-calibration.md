# Read-back calibration (task 135): does reading a brief back catch the briefs that went wrong?

Task: readback
Model: basalt
Wait: all

Nothing is built. A fresh model reads each brief and says back what it would build (scripts/read-back.mjs).
Known trouble (should come back BRIEF UNCLEAR): 100 wall clock (human hands from the "two hands" question), 104 bag
and 107 bag2 (read as a toolbox), 106 teacup2 (tea below the rim can't show from the side), 109 bag3 (the strap came
out as a short handle), 119 shirt (read as a dress). Known good (should come back CLEAR): 108 teacup3, 111 fridge,
122 car, 124 train carriage, 126 house, 128 tree.

Brief: plans/qwen/queue/100-object-wall-clock.md
Brief: plans/qwen/queue/104-object-bag.md
Brief: plans/qwen/queue/106-object-teacup2.md
Brief: plans/qwen/queue/107-object-bag2.md
Brief: plans/qwen/queue/109-object-bag3.md
Brief: plans/qwen/queue/119-object-shirt.md
Brief: plans/qwen/queue/108-object-teacup3.md
Brief: plans/qwen/queue/111-object-fridge.md
Brief: plans/qwen/queue/122-object-car.md
Brief: plans/qwen/queue/124-object-train-car.md
Brief: plans/qwen/queue/126-object-house.md
Brief: plans/qwen/queue/128-object-tree.md
