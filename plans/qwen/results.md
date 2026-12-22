# Qwen watcher results

One row per plan the watcher finished (written by qwen-watch.mjs). Details: plans/qwen/loop/<plan>.md.

| Date | Plan | Model | Outcome | Goals | Rounds | Minutes | Opus calls |
|---|---|---|---|---|---|---|---|
| 2026-11-18 06:17 | 023-kasa-umbrella-flash | flash | NOT DONE (review failed: Claude login expired) | 9/9 | 1 | 11.2 | 1 |
| 2026-11-18 06:55 | 024-kagi-key-flash | flash | NOT DONE (review failed: Claude login expired) | 10/10 | 2 | 38.3 | 1 |

Cloud Opus review of the Flash runs (2026-11-18): both pass every goal and inspect finds no faults. 鍵 (024) reads as well
as the 27B's (022: 48 min, 2 rounds; Flash 38 min, 2 rounds, round 1 hit the 30-min limit on xhigh). 傘 (023) works but
reads weaker than the 27B's (021: 8.5 min, approved first time; Flash 11 min): the open umbrella tilts well to the side
and the rain falls beside her rather than visibly bouncing off the canopy. Neither replaces the live 27B cards.
| 2026-11-18 08:16 | 025-kasa-umbrella-flash | flash | NOT DONE | 9/9 | 2 | 52.2 | 2 |
| 2026-11-18 09:12 | 026-kagi-key-flash | flash | NEEDS OPUS | 10/10 | 3 | 56.1 | 2 |
| 2026-12-04 05:35 | 027-kasa-umbrella-qwen4 | qwen4 | APPROVED by Opus | 9/9 | 2 | 15.5 | 1 |
| 2026-12-04 06:06 | 028-kagi-key-qwen4 | qwen4 | NOT DONE | 10/10 | 3 | 30.2 | 2 |
| 2026-12-04 06:19 | 029-megane-glasses-qwen4 | qwen4 | NEEDS OPUS | 13/13 | 3 | 13.3 | 2 |

Cloud Opus review of the Qwen 4 35B A3B runs (2026-12-04): round 1 of every plan failed at once (its chat template has
no "medium" thinking: low, high, xhigh), so each card was built entirely in xhigh repair rounds; qwen4 now builds on
high. 傘 (027) reads as well as the 27B's: umbrella open right over her head, rain on the canopy (Flash's was tilted
aside). 鍵 (028) was in fact approved by Opus twice; the watcher rejected the verdict because it had no "fixes" list
(fixed). It reads like the 27B's, with the same too-small key the plan causes. 眼鏡 (029): built to plan, but to pass
"glasses show big ≥ 3%" Qwen thickened the rims 4x and they read as a black mask; the plan's goal and its wire size
conflict (needs a plan change: thin rims + pale glass lenses). Speed: 15.5 / 30.2 / 13.3 min vs 27B 8.5 / 48 / 13 and
Flash 52 / 56. Comparison sheets: project files qwen-loop/qwen4/.
| 2026-12-04 07:02 | 030-kasa-umbrella-qwen4-high | qwen4 | APPROVED by Opus | 9/9 | 2 | 11.7 | 2 |
| 2026-12-04 07:54 | 031-kagi-key-qwen4-high | qwen4 | NEEDS OPUS | 10/10 | 3 | 51.1 | 1 |
| 2026-12-04 08:07 | 032-megane-glasses-qwen4-high | qwen4 | APPROVED by Opus | 13/13 | 2 | 13.1 | 2 |

Cloud Opus review of the Qwen 4 high reruns 030-032 (2026-12-04, blind to 027-029): 傘 11.7 min, reads like the 27B
and xhigh runs. 鍵 51 min (round 1 and 2 hit their time limits on high); to meet the goals it hinged the door at the
lock's edge and swung it toward him 41°, with the light panel beside the door: reads worse than xhigh's (30 min,
approved). Its review found a real plan flaw: the plan takes the key out at 2.4 but its goals need it in until 3.3.
眼鏡 13.1 min, approved after one loop-snap fix; rims still thick to pass "big ≥ 3%" but the eyes show (better than
xhigh's black mask; the 27B's still cleanest). Verdict: high is as good and a bit faster on easy cards, worse on the
hard one. Videos: project files qwen-loop/qwen4/*-27b-xhigh-high.mp4.
| 2026-12-05 00:52 | 033-kasa-umbrella-qwen4-tools | qwen4 | APPROVED by local qwen4 | 10/10 | 1 | 9.2 | 0 |
| 2026-12-05 01:13 | 034-megane-glasses-qwen4-tools | qwen4 | APPROVED by local qwen4 | 14/14 | 2 | 20.9 | 0 |
| 2026-12-05 02:47 | 035-kagi-key-qwen4-tools | qwen4 | APPROVED by local qwen4 | 14/14 | 1 | 28.8 | 0 |
| 2026-12-05 03:24 | 036-ike-pond | qwen4 | APPROVED by local qwen4 | 11/11 | 1 | 12.6 | 0 |
| 2026-12-05 03:56 | 037-souji-sweep | qwen4 | APPROVED by local qwen4 | 13/13 | 1 | 31.7 | 0 |
| 2026-12-05 08:27 | 039-souji-sweep-qwen4-touches | qwen4 | APPROVED by local qwen4 | 13/13 | 1 | 29.5 | 0 |
| 2026-12-05 08:52 | 040-kariru-borrow-qwen4-touches | qwen4 | APPROVED by local qwen4 | 18/18 | 1 | 25.7 | 0 |
| 2026-12-05 16:12 | 041-souji-sweep-real | qwen4 | APPROVED by local qwen4 | 17/17 | 2 | 46.5 | 0 |
| 2026-12-05 17:15 | 042-plan-ike | qwen4 | APPROVED by Opus | - | 2 | 11.5 | 2 |
| 2026-12-05 17:30 | 043-plan-kariru | qwen4 | NOT DONE | - | 3 | 14.8 | 2 |
| 2026-12-05 18:01 | 044-plan-souji | qwen4 | NEEDS OPUS | - | 1 | 31.8 | 1 |
| 2026-12-05 18:20 | 045-plan-megane | qwen4 | NOT DONE | - | 3 | 18.7 | 2 |
| 2026-12-05 18:36 | 046-plan-kagi | qwen4 | APPROVED by Opus | - | 2 | 15.6 | 2 |
| 2026-12-05 19:04 | 047-ike-qplan | qwen4 | APPROVED by local qwen4 | 17/17 | 1 | 7.4 | 0 |
| 2026-12-05 19:46 | 048-megane-qplan | qwen4 | NOT DONE | 16/18 | 4 | 41.9 | 0 |
| 2026-12-05 20:06 | 049-kagi-qplan | qwen4 | APPROVED by local qwen4 | 20/20 | 1 | 19.6 | 0 |
| 2026-12-05 23:48 | 050-plan-ike | qwen4 | PLANNED | - | 1 | 10.8 | 0 |
| 2026-12-06 00:04 | 051-plan-kariru | qwen4 | PLANNED | - | 1 | 16.5 | 0 |
| 2026-12-06 00:35 | 052-plan-souji | qwen4 | NOT DONE | - | 1 | 30.3 | 0 |
| 2026-12-06 01:03 | 053-plan-megane | qwen4 | PLANNED | - | 1 | 27.8 | 0 |
| 2026-12-06 01:22 | 054-plan-kagi | qwen4 | PLANNED | - | 1 | 19.9 | 0 |
| 2026-12-06 02:45 | 055-plan-ike | basalt | PLANNED | - | 1 | 6.2 | 0 |
| 2026-12-06 03:00 | 056-plan-kariru | basalt | PLANNED | - | 1 | 15.6 | 0 |
| 2026-12-06 03:08 | 057-plan-souji | basalt | PLANNED | - | 1 | 7.8 | 0 |
| 2026-12-06 04:02 | 058-plan-megane | basalt | PLANNED | - | 1 | 53.4 | 0 |
| 2026-12-06 04:28 | 059-plan-kagi | basalt | PLANNED | - | 1 | 26.3 | 0 |
| 2026-12-06 04:58 | 060-plan-megane | basalt | PLANNED | - | 1 | 14.3 | 0 |
| 2026-12-06 05:10 | 061-plan-matsu | basalt | PLANNED, build 061b-matsu-build queued | - | 1 | 3.8 | 0 |
| 2026-12-06 05:15 | 062-plan-yobu | basalt | PLANNED, build 062b-yobu-build queued | - | 1 | 4.7 | 0 |
| 2026-12-06 05:25 | 063-plan-oku | basalt | PLANNED, build 063b-oku-build queued | - | 1 | 10.1 | 0 |
| 2026-12-06 05:35 | 064-plan-toru | basalt | PLANNED, build 064b-toru-build queued | - | 1 | 9.4 | 0 |
| 2026-12-06 05:39 | 065-plan-haru | basalt | PLANNED, build 065b-haru-build queued | - | 1 | 3.9 | 0 |
| 2026-12-06 05:43 | 066-plan-migaku | basalt | PLANNED, build 066b-migaku-build queued | - | 1 | 4.6 | 0 |
| 2026-12-06 05:47 | 067-plan-saku | basalt | PLANNED, build 067b-saku-build queued | - | 1 | 3.3 | 0 |
| 2026-12-06 06:09 | 068-plan-kakeru | basalt | PLANNED, build 068b-kakeru-build queued | - | 1 | 21.9 | 0 |
| 2026-12-06 06:11 | 069-plan-abiru | basalt | PLANNED, build 069b-abiru-build queued | - | 1 | 2.6 | 0 |
| 2026-12-06 06:18 | 070-plan-tsukeru | basalt | PLANNED, build 070b-tsukeru-build queued | - | 1 | 6.3 | 0 |
| 2026-12-06 06:22 | 061b-matsu-build | basalt | APPROVED by local basalt | 17/17 | 1 | 3.6 | 0 |
| 2026-12-06 06:26 | 062b-yobu-build | basalt | APPROVED by local basalt | 20/20 | 1 | 3.8 | 0 |
| 2026-12-06 06:39 | 063b-oku-build | basalt | APPROVED by local basalt | 17/17 | 1 | 12.5 | 0 |
| 2026-12-06 06:42 | 064b-toru-build | basalt | APPROVED by local basalt | 25/25 | 1 | 3.8 | 0 |
| 2026-12-06 06:47 | 065b-haru-build | basalt | APPROVED by local basalt | 17/17 | 1 | 4.1 | 0 |
| 2026-12-06 06:52 | 066b-migaku-build | basalt | APPROVED by local basalt | 17/17 | 2 | 5.0 | 0 |
| 2026-12-06 07:01 | 067b-saku-build | basalt | APPROVED by local basalt | 12/12 | 1 | 9.2 | 0 |
| 2026-12-06 07:05 | 068b-kakeru-build | basalt | APPROVED by local basalt | 17/17 | 1 | 4.5 | 0 |
| 2026-12-06 07:09 | 069b-abiru-build | basalt | APPROVED by local basalt | 15/15 | 1 | 3.4 | 0 |
| 2026-12-06 07:12 | 070b-tsukeru-build | basalt | APPROVED by local basalt | 13/13 | 1 | 2.8 | 0 |
| 2026-12-06 07:43 | 071-plan-matsu | basalt | NEEDS OPUS | - | 1 | 5.0 | 0 |
| 2026-12-06 07:50 | 072-plan-yobu | basalt | PLANNED | - | 1 | 6.6 | 0 |
| 2026-12-06 08:08 | 073-plan-oku | basalt | PLANNED | - | 1 | 18.0 | 0 |
| 2026-12-06 08:14 | 074-plan-toru | basalt | PLANNED | - | 1 | 6.6 | 0 |
| 2026-12-06 08:21 | 075-plan-haru | basalt | PLANNED, build 075b-haru-build queued | - | 1 | 6.2 | 0 |
| 2026-12-06 08:24 | 076-plan-migaku | basalt | PLANNED | - | 1 | 3.8 | 0 |
| 2026-12-06 08:27 | 077-plan-saku | basalt | PLANNED, build 077b-saku-build queued | - | 1 | 2.7 | 0 |
| 2026-12-06 08:36 | 078-plan-kakeru | basalt | PLANNED, build 078b-kakeru-build queued | - | 1 | 8.6 | 0 |
| 2026-12-06 08:41 | 079-plan-abiru | basalt | PLANNED, build 079b-abiru-build queued | - | 1 | 5.4 | 0 |
| 2026-12-06 08:46 | 080-plan-tsukeru | basalt | PLANNED | - | 1 | 5.1 | 0 |
| 2026-12-06 14:09 | 071b-matsu-build | basalt | APPROVED by local basalt | 19/19 | 1 | 4.9 | 0 |
| 2026-12-06 14:13 | 072b-yobu-build | basalt | APPROVED by local basalt | 19/19 | 1 | 4.6 | 0 |
| 2026-12-06 14:23 | 073b-oku-build | basalt | APPROVED by local basalt | 20/20 | 1 | 10.1 | 0 |
| 2026-12-06 14:28 | 074b-toru-build | basalt | APPROVED by local basalt | 23/23 | 1 | 4.8 | 0 |
| 2026-12-06 14:32 | 075b-haru-build | basalt | APPROVED by local basalt | 12/12 | 1 | 3.9 | 0 |
| 2026-12-06 14:34 | 076b-migaku-build | basalt | APPROVED by local basalt | 12/12 | 1 | 1.6 | 0 |
| 2026-12-06 14:36 | 077b-saku-build | basalt | APPROVED by local basalt | 14/14 | 1 | 2.3 | 0 |
| 2026-12-06 14:39 | 078b-kakeru-build | basalt | APPROVED by local basalt | 17/17 | 1 | 2.9 | 0 |
| 2026-12-06 14:44 | 079b-abiru-build | basalt | APPROVED by local basalt | 13/13 | 1 | 4.6 | 0 |
| 2026-12-06 14:49 | 080b-tsukeru-build | basalt | APPROVED by local basalt | 15/15 | 1 | 5.7 | 0 |
| 2026-12-06 14:53 | 081-probe-new10 | basalt | PROBED | - | 1 | 2.3 | 0 |
| 2026-12-06 17:09 | 082-object-shoe | basalt | OBJECT DONE | - | 1 | 2.8 | 0 |
| 2026-12-06 17:10 | 083-object-coat | basalt | OBJECT DONE | - | 1 | 0.9 | 0 |
| 2026-12-06 17:12 | 084-object-bus | basalt | OBJECT DONE | - | 1 | 1.6 | 0 |
| 2026-12-06 17:13 | 085-object-tv | basalt | OBJECT DONE | - | 1 | 1.1 | 0 |
| 2026-12-06 17:46 | 086-object-shoe2 | basalt | OBJECT DONE | - | 1 | 1.8 | 0 |
| 2026-12-06 17:49 | 087-object-coat2 | basalt | OBJECT DONE | - | 1 | 2.4 | 0 |
| 2026-12-06 17:50 | 088-object-bus2 | basalt | OBJECT DONE | - | 1 | 1.9 | 0 |
| 2026-12-06 17:51 | 089-object-tv2 | basalt | OBJECT DONE | - | 1 | 0.7 | 0 |
| 2026-12-06 18:05 | 090-object-shoe3 | basalt | OBJECT DONE | - | 1 | 1.1 | 0 |
| 2026-12-06 18:22 | 091-plan-matsu | basalt | PLANNED, build 091b-matsu-build queued | - | 1 | 4.4 | 0 |
| 2026-12-06 18:27 | 092-plan-abiru | basalt | PLANNED, build 092b-abiru-build queued | - | 1 | 5.3 | 0 |
| 2026-12-06 18:33 | 091b-matsu-build | basalt | APPROVED by local basalt | 15/15 | 2 | 4.4 | 0 |
| 2026-12-06 18:41 | 092b-abiru-build | basalt | APPROVED by local basalt | 20/20 | 1 | 8.1 | 0 |
| 2026-12-06 19:10 | 093-plan-abiru | basalt | PLANNED | - | 1 | 23.0 | 0 |
| 2026-12-06 19:13 | 093b-abiru-build-obj-shower-column | basalt | OBJECT DONE | - | 1 | 1.9 | 0 |
| 2026-12-06 19:19 | 094-plan-matsu | basalt | PLANNED | - | 1 | 6.2 | 0 |
| 2026-12-06 20:22 | 093b-abiru-build | basalt | NEEDS OPUS | 17/17 | 4 | 61.9 | 0 |
| 2026-12-06 20:52 | 094b-matsu-build | basalt | APPROVED by local basalt | 21/21 | 3 | 8.7 | 0 |
| 2026-12-06 21:06 | 093c-abiru-build | basalt | APPROVED by local basalt | 17/17 | 1 | 9.5 | 0 |
| 2026-12-06 21:36 | 095-object-teacup | basalt | NOT DONE | - | 1 | 3.6 | 0 |
| 2026-12-06 21:45 | 095b-object-teacup | basalt | OBJECT DONE | - | 1 | 5.6 | 0 |
| 2026-12-06 21:47 | 097-object-kettle | basalt | OBJECT DONE | - | 1 | 1.9 | 0 |
| 2026-12-06 21:48 | 098-object-chair | basalt | OBJECT DONE | - | 1 | 0.9 | 0 |
| 2026-12-06 21:52 | 099-object-door | basalt | OBJECT DONE | - | 1 | 4.2 | 0 |
| 2026-12-06 21:57 | 100-object-wall-clock | basalt | OBJECT DONE | - | 1 | 5.3 | 0 |
| 2026-12-06 21:59 | 101-object-book | basalt | OBJECT DONE | - | 1 | 1.5 | 0 |
| 2026-12-06 22:00 | 102-object-phone | basalt | OBJECT DONE | - | 1 | 1.3 | 0 |
| 2026-12-06 22:03 | 103-object-umbrella | basalt | OBJECT DONE | - | 1 | 2.6 | 0 |
| 2026-12-06 22:11 | 104-object-bag | basalt | OBJECT DONE | - | 1 | 8.1 | 0 |
| 2026-12-06 22:17 | 096b-object-rice-bowl | basalt | OBJECT DONE | - | 1 | 1.5 | 0 |
| 2026-12-06 22:39 | 105-object-wall-clock2 | basalt | OBJECT DONE | - | 1 | 1.6 | 0 |
| 2026-12-06 22:46 | 106-object-teacup2 | basalt | OBJECT DONE | - | 1 | 6.9 | 0 |
| 2026-12-06 22:59 | 107-object-bag2 | basalt | NOT DONE | - | 1 | 12.4 | 0 |
| 2026-12-06 23:48 | 108-object-teacup3 | basalt | OBJECT DONE | - | 1 | 1.3 | 0 |
| 2026-12-06 23:53 | 109-object-bag3 | basalt | NOT DONE | - | 1 | 5.0 | 0 |
| 2026-12-07 00:04 | 110-object-cooking-pot | basalt | OBJECT DONE | - | 1 | 4.4 | 0 |
| 2026-12-07 00:05 | 111-object-fridge | basalt | OBJECT DONE | - | 1 | 1.5 | 0 |
| 2026-12-07 00:07 | 112-object-desk | basalt | OBJECT DONE | - | 1 | 1.5 | 0 |
| 2026-12-07 00:08 | 113-object-bed | basalt | OBJECT DONE | - | 1 | 0.7 | 0 |
| 2026-12-07 00:10 | 114-object-window | basalt | OBJECT DONE | - | 1 | 2.2 | 0 |
| 2026-12-07 00:13 | 115-object-desk-lamp | basalt | OBJECT DONE | - | 1 | 2.6 | 0 |
| 2026-12-07 00:14 | 116-object-envelope | basalt | OBJECT DONE | - | 1 | 1.3 | 0 |
| 2026-12-07 00:15 | 117-object-camera | basalt | OBJECT DONE | - | 1 | 0.7 | 0 |
| 2026-12-07 00:16 | 118-object-sun-hat | basalt | OBJECT DONE | - | 1 | 1.0 | 0 |
| 2026-12-07 00:20 | 119-object-shirt | basalt | OBJECT DONE | - | 1 | 4.1 | 0 |
| 2026-12-07 00:21 | 120-object-key | basalt | OBJECT DONE | - | 1 | 0.9 | 0 |
| 2026-12-07 00:21 | 121-object-bench | basalt | OBJECT DONE | - | 1 | 0.8 | 0 |
| 2026-12-07 00:32 | 122-object-car | basalt | OBJECT DONE | - | 1 | 2.5 | 0 |
| 2026-12-07 00:36 | 123-object-bicycle | basalt | NOT DONE | - | 1 | 4.0 | 0 |
| 2026-12-07 00:38 | 124-object-train-car | basalt | OBJECT DONE | - | 1 | 2.2 | 0 |
| 2026-12-07 00:43 | 125-object-bus3 | basalt | OBJECT DONE | - | 1 | 4.1 | 0 |
| 2026-12-07 00:45 | 126-object-house | basalt | OBJECT DONE | - | 1 | 2.0 | 0 |
| 2026-12-07 00:46 | 127-object-shop-front | basalt | OBJECT DONE | - | 1 | 1.1 | 0 |
| 2026-12-07 00:47 | 128-object-tree | basalt | OBJECT DONE | - | 1 | 1.3 | 0 |
| 2026-12-07 00:48 | 129-object-potted-flower | basalt | OBJECT DONE | - | 1 | 0.9 | 0 |
| 2026-12-07 01:55 | 130-plan-migaku | basalt | PLANNED, build 130b-migaku-build queued | - | 1 | 6.4 | 0 |
| 2026-12-07 02:24 | 131-plan-kakeru | basalt | NEEDS OPUS | - | 1 | 29.5 | 0 |
| 2026-12-07 02:43 | 132-plan-tsukeru | basalt | PLANNED, build 132b-tsukeru-build queued | - | 1 | 18.6 | 0 |
| 2026-12-07 02:55 | 133-plan-toru | basalt | PLANNED, build 133b-toru-build queued | - | 1 | 11.7 | 0 |
| 2026-12-07 03:15 | 134-plan-oku | basalt | PLANNED, build 134b-oku-build queued | - | 1 | 20.4 | 0 |
| 2026-12-07 03:42 | 130b-migaku-build-obj-polish-cloth | basalt | NOT DONE | - | 1 | 25.7 | 0 |
| 2026-12-07 04:00 | 131b-kakeru-build | basalt | APPROVED by local basalt | 19/19 | 1 | 18.1 | 0 |
| 2026-12-07 04:06 | 132b-tsukeru-build | basalt | APPROVED by local basalt | 16/16 | 2 | 5.6 | 0 |
| 2026-12-07 04:10 | 133b-toru-build-obj-photo1 | basalt | NOT DONE | - | 1 | 4.4 | 0 |
| 2026-12-07 04:22 | 134b-oku-build | basalt | APPROVED by local basalt | 17/17 | 2 | 11.7 | 0 |
| 2026-12-07 04:42 | 130b-migaku-build | basalt | APPROVED by local basalt | 22/22 | 2 | 19.5 | 0 |
| 2026-12-07 05:06 | 133b-toru-build | basalt | NEEDS OPUS | 22/22 | 3 | 23.1 | 0 |
| 2026-12-07 05:08 | 135-readback-calibration | basalt | READ BACK | - | 1 | 1.1 | 0 |
| 2026-12-07 05:19 | 136-plan-neru | basalt | PLANNED, build 136b-neru-build queued | - | 1 | 3.5 | 0 |
| 2026-12-07 05:59 | 137-plan-nugu | basalt | NEEDS OPUS | - | 1 | 39.2 | 0 |
| 2026-12-07 06:22 | 138-plan-dekakeru | basalt | PLANNED, build 138b-dekakeru-build queued | - | 1 | 22.9 | 0 |
| 2026-12-07 06:25 | 139-plan-sanpo | basalt | PLANNED, build 139b-sanpo-build queued | - | 1 | 3.3 | 0 |
| 2026-12-07 06:45 | 140-plan-wasureru | basalt | PLANNED, build 140b-wasureru-build queued | - | 1 | 20.1 | 0 |
| 2026-12-07 06:57 | 136b-neru-build | basalt | APPROVED by local basalt | 16/16 | 1 | 10.3 | 0 |
| 2026-12-07 06:58 | 137b-nugu-build-obj-straw-hat | basalt | OBJECT DONE | - | 1 | 1.6 | 0 |
| 2026-12-07 07:11 | 138b-dekakeru-build | basalt | APPROVED by local basalt | 21/21 | 1 | 13.0 | 0 |
| 2026-12-07 07:20 | 139b-sanpo-build | basalt | APPROVED by local basalt | 23/23 | 1 | 8.9 | 0 |
| 2026-12-07 07:52 | 140b-wasureru-build | basalt | APPROVED by local basalt | 29/29 | 2 | 32.0 | 0 |
| 2026-12-07 08:07 | 137b-nugu-build | basalt | APPROVED by local basalt | 23/23 | 2 | 13.6 | 0 |
| 2026-12-07 08:08 | 141-object-cooking-pot-lo | basalt-low | OBJECT DONE | - | 1 | 0.4 | 0 |
| 2026-12-07 08:11 | 142-object-fridge-lo | basalt-low | NOT DONE: evaluation incomplete for fridge-lo: rerun describe on the same views ((node:23708) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)
ERROR: the comparison gave no valid completed JSON (exit 0)
) | - | 1 | 2.3 | 0 |
| 2026-12-07 08:11 | 143-object-desk-lamp-lo | basalt-low | OBJECT DONE | - | 1 | 0.5 | 0 |
| 2026-12-07 08:12 | 144-object-camera-lo | basalt-low | OBJECT DONE | - | 1 | 0.4 | 0 |
| 2026-12-07 08:12 | 145-object-car-lo | basalt-low | OBJECT DONE | - | 1 | 0.4 | 0 |
| 2026-12-07 08:13 | 146-object-tree-lo | basalt-low | OBJECT DONE | - | 1 | 1.1 | 0 |
| 2026-12-07 10:38 | 147-plan-noboru | basalt | PLANNED, build 147b-noboru-build queued | - | 1 | 5.6 | 0 |
| 2026-12-07 10:46 | 148-plan-hiku | basalt | PLANNED, build 148b-hiku-build queued | - | 1 | 7.8 | 0 |
| 2026-12-07 10:51 | 149-plan-shimeru | basalt | PLANNED, build 149b-shimeru-build queued | - | 1 | 5.0 | 0 |
| 2026-12-07 11:00 | 150-plan-fuku | basalt | PLANNED, build 150b-fuku-build queued | - | 1 | 9.0 | 0 |
| 2026-12-07 11:09 | 151-plan-tsukareru | basalt | PLANNED, build 151b-tsukareru-build queued | - | 1 | 8.6 | 0 |
| 2026-12-07 11:13 | 152-object-watering-can-lo | basalt-low | OBJECT DONE | - | 1 | 4.0 | 0 |
| 2026-12-07 11:14 | 153-object-watering-can-hi | basalt | OBJECT DONE | - | 1 | 1.8 | 0 |
| 2026-12-07 11:16 | 154-object-step-ladder-lo | basalt-low | OBJECT DONE | - | 1 | 1.9 | 0 |
| 2026-12-07 11:19 | 155-object-step-ladder-hi | basalt | OBJECT DONE | - | 1 | 2.5 | 0 |
| 2026-12-07 11:19 | 156-object-post-box-lo | basalt-low | OBJECT DONE | - | 1 | 0.5 | 0 |
| 2026-12-07 11:21 | 157-object-post-box-hi | basalt | OBJECT DONE | - | 1 | 1.6 | 0 |
| 2026-12-07 11:22 | 158-object-desk-fan-lo | basalt-low | OBJECT DONE | - | 1 | 0.5 | 0 |
| 2026-12-07 11:23 | 159-object-desk-fan-hi | basalt | OBJECT DONE | - | 1 | 1.5 | 0 |
| 2026-12-07 11:27 | 147b-noboru-build | basalt-low | APPROVED by local basalt-low | 10/10 | 1 | 3.1 | 0 |
| 2026-12-07 11:45 | 148b-hiku-build-obj-guitar | basalt-low | NOT DONE | - | 1 | 17.7 | 0 |
| 2026-12-07 11:49 | 149b-shimeru-build-obj-parcel | basalt-low | NOT DONE | - | 1 | 3.4 | 0 |
| 2026-12-07 11:51 | 150b-fuku-build-obj-pinwheel | basalt-low | NOT DONE | - | 1 | 2.6 | 0 |
| 2026-12-07 11:53 | 151b-tsukareru-build | basalt-low | APPROVED by local basalt-low | 19/19 | 1 | 1.9 | 0 |
| 2026-12-07 12:22 | 148b-hiku-build | basalt-low | NOT DONE | 25/26 | 4 | 27.4 | 0 |
| 2026-12-07 12:41 | 149b-shimeru-build | basalt-low | APPROVED by local basalt-low | 26/26 | 3 | 18.9 | 0 |
| 2026-12-07 12:44 | 150b-fuku-build | basalt-low | APPROVED by local basalt-low | 21/21 | 1 | 3.1 | 0 |
| 2026-12-07 17:19 | 160-147b-noboru-build-basalt-high | basalt | APPROVED by local basalt | 10/10 | 1 | 1.2 | 0 |
| 2026-12-07 17:22 | 161-151b-tsukareru-build-basalt-high | basalt | APPROVED by local basalt | 19/19 | 1 | 2.5 | 0 |
| 2026-12-07 17:33 | 162-148b-hiku-build-basalt-high | basalt | APPROVED by local basalt | 26/26 | 2 | 11.8 | 0 |
| 2026-12-07 17:51 | 163-149b-shimeru-build-basalt-high | basalt | APPROVED by local basalt | 26/26 | 3 | 17.5 | 0 |
| 2026-12-07 18:06 | 164-150b-fuku-build-basalt-high | basalt | APPROVED by local basalt | 21/21 | 2 | 15.1 | 0 |
| 2026-12-08 03:37 | 165-plan-magaru | basalt | PLANNED, build 165b-magaru-build queued | - | 1 | 6.0 | 0 |
| 2026-12-08 03:49 | 166-plan-kasu | basalt | PLANNED, build 166b-kasu-build queued | - | 1 | 12.7 | 0 |
| 2026-12-08 03:56 | 167-plan-suu | basalt | PLANNED, build 167b-suu-build queued | - | 1 | 6.7 | 0 |
| 2026-12-08 04:06 | 168-plan-asobu | basalt | PLANNED, build 168b-asobu-build queued | - | 1 | 10.2 | 0 |
| 2026-12-08 04:17 | 169-plan-hataraku | basalt | PLANNED | - | 1 | 10.7 | 0 |
| 2026-12-08 04:31 | 165b-magaru-build | basalt-mix | APPROVED by local basalt-mix | 17/17 | 1 | 12.6 | 0 |
| 2026-12-08 04:49 | 166b-kasu-build | basalt-mix | APPROVED by local basalt-mix | 26/26 | 1 | 18.1 | 0 |
| 2026-12-08 04:52 | 167b-suu-build | basalt-mix | APPROVED by local basalt-mix | 18/18 | 1 | 3.5 | 0 |
| 2026-12-08 04:54 | 168b-asobu-build-obj-ball | basalt-mix | OBJECT DONE | - | 1 | 1.9 | 0 |
| 2026-12-08 04:58 | 169b-hataraku-build-obj-crate | basalt-mix | NOT DONE | - | 1 | 3.4 | 0 |
| 2026-12-08 05:15 | 168b-asobu-build | basalt-mix | APPROVED by local basalt-mix | 27/27 | 1 | 16.5 | 0 |
| 2026-12-08 05:30 | 169b-hataraku-build | basalt-mix | APPROVED by local basalt-mix | 24/24 | 1 | 14.9 | 0 |
| 2026-12-19 23:58 | 170-165b-magaru-build-glimmer-mix-glimmer | glimmer-mix | NOT DONE | - | 1 | 3.9 | 0 |
| 2026-12-20 00:03 | 171-166b-kasu-build-glimmer-mix-glimmer | glimmer-mix | NOT DONE | - | 1 | 4.9 | 0 |
| 2026-12-20 01:29 | 174-169b-hataraku-build-glimmer-mix-glimmer | glimmer-mix | APPROVED by local glimmer-mix | 24/24 | 1 | 14.8 | 0 |
| 2026-12-20 01:34 | 175-object-watering-can-gl | glimmer-mix | OBJECT DONE | - | 3 | 5.6 | 0 |
| 2026-12-20 01:40 | 176-object-step-ladder-gl | glimmer-mix | OBJECT DONE | - | 3 | 5.4 | 0 |
| 2026-12-20 01:41 | 177-object-post-box-gl | glimmer-mix | OBJECT DONE | - | 1 | 1.0 | 0 |
| 2026-12-20 01:47 | 178-object-desk-fan-gl | glimmer-mix | OBJECT DONE | - | 3 | 6.3 | 0 |
| 2026-12-20 02:10 | 179-plan-kaburu | glimmer | PLANNED, build 179b-kaburu-build queued | - | 2 | 23.1 | 0 |
| 2026-12-20 04:03 | 180-plan-tanomu | glimmer | NEEDS OPUS | - | 2 | 43.9 | 0 |
| 2026-12-20 04:32 | 181-plan-komaru | glimmer | PLANNED, build 181b-komaru-build queued | - | 2 | 28.6 | 0 |
| 2026-12-20 04:42 | 181b-komaru-build | glimmer-mix | APPROVED by local glimmer-mix | 19/19 | 1 | 9.9 | 0 |
| 2026-12-20 04:51 | 182-165b-magaru-build-glimmer-mix-glimmer2 | glimmer-mix | APPROVED by local glimmer-mix | 17/17 | 1 | 8.2 | 0 |
| 2026-12-20 06:08 | 183-166b-kasu-build-glimmer-mix-glimmer2 | glimmer-mix | APPROVED by local glimmer-mix | 26/26 | 4 | 77.7 | 0 |
| 2026-12-20 06:19 | 184-167b-suu-build-glimmer-mix-glimmer2 | glimmer-mix | APPROVED by local glimmer-mix | 18/18 | 2 | 10.5 | 0 |
| 2026-12-21 20:30 | 185-167b-suu-build-glimmer-basalt-mix-server | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 18/18 | 1 | 4.9 | 0 |
| 2026-12-21 21:49 | 186-166b-kasu-build-glimmer-basalt-mix-server | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 26/26 | 4 | 74.3 | 0 |
| 2026-12-21 22:09 | 187-166b-kasu-build-glimmer-basalt-mix-fixed | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 26/26 | 1 | 2.8 | 0 |
| 2026-12-21 22:17 | 188-168b-asobu-build-glimmer-basalt-mix-fixed | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 27/27 | 1 | 3.3 | 0 |
| 2026-12-21 22:30 | 189-plan-soap | glimmer-basalt | PLANNED, build 189b-soap-build queued | - | 1 | 5.7 | 0 |
| 2026-12-21 22:35 | 189b-soap-build-obj-soap | glimmer-basalt-mix | NOT DONE | - | 3 | 5.0 | 0 |
| 2026-12-21 22:41 | 190-plan-light-weight | glimmer-basalt | PLANNED, build 190b-light-weight-build queued | - | 2 | 6.0 | 0 |
| 2026-12-21 22:45 | 190b-light-weight-build-obj-big-feather | glimmer-basalt-mix | NOT DONE | - | 3 | 3.6 | 0 |
| 2026-12-21 23:26 | 191-plan-busy | glimmer-basalt | NEEDS OPUS | - | 2 | 41.1 | 0 |
| 2026-12-21 23:53 | 192-plan-soap | glimmer-basalt | PLANNED | - | 2 | 25.9 | 0 |
| 2026-12-21 23:56 | 192b-soap-build-obj-soap-bar | glimmer-basalt-mix | OBJECT DONE | - | 2 | 1.6 | 0 |
| 2026-12-22 00:04 | 193-plan-light-weight | glimmer-basalt | PLANNED, build 193b-light-weight-build queued | - | 2 | 7.7 | 0 |
| 2026-12-22 00:07 | 193b-light-weight-build-obj-iron-weight | glimmer-basalt-mix | OBJECT DONE | - | 2 | 3.1 | 0 |
| 2026-12-22 00:12 | 193b-light-weight-build-obj-light-parcel | glimmer-basalt-mix | NOT DONE | - | 3 | 4.7 | 0 |
| 2026-12-22 00:34 | 194-plan-busy | glimmer-basalt | PLANNED, build 194b-busy-build queued | - | 2 | 22.7 | 0 |
| 2026-12-22 01:17 | 192b-soap-build | glimmer-basalt-mix | NOT DONE | 19/20 | 4 | 41.7 | 0 |
| 2026-12-22 01:20 | 193b-light-weight-build-obj-light-parcel | glimmer-basalt-mix | OBJECT DONE | - | 2 | 2.3 | 0 |
| 2026-12-22 01:30 | 193b-light-weight-build | glimmer-basalt-mix | NOT DONE | 27/28 | 4 | 10.2 | 0 |
| 2026-12-22 01:31 | 194b-busy-build-obj-parcel | glimmer-basalt-mix | OBJECT DONE | - | 1 | 0.8 | 0 |
| 2026-12-22 01:43 | 194b-busy-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 28/28 | 2 | 12.2 | 0 |
| 2026-12-22 02:05 | 195-plan-soap | glimmer-basalt | PLANNED, build 195b-soap-build queued | - | 1 | 4.6 | 0 |
| 2026-12-22 02:09 | 195b-soap-build-obj-soap-bar | glimmer-basalt-mix | OBJECT DONE | - | 3 | 4.6 | 0 |
| 2026-12-22 02:18 | 195b-soap-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 21/21 | 2 | 8.2 | 0 |
| 2026-12-22 02:23 | 196-plan-light-weight | glimmer-basalt | PLANNED, build 196b-light-weight-build queued | - | 1 | 5.6 | 0 |
| 2026-12-22 02:24 | 196b-light-weight-build-obj-iron-weight | glimmer-basalt-mix | OBJECT DONE | - | 1 | 0.7 | 0 |
| 2026-12-22 02:26 | 196b-light-weight-build-obj-light-parcel | glimmer-basalt-mix | OBJECT DONE | - | 1 | 0.6 | 0 |
| 2026-12-22 02:33 | 196b-light-weight-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 29/29 | 2 | 7.1 | 0 |
| 2026-12-22 02:46 | 197-plan-busy | glimmer-basalt | PLANNED | - | 2 | 13.6 | 0 |
| 2026-12-22 02:50 | 197b-busy-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 27/27 | 1 | 3.4 | 0 |
| 2026-12-22 03:04 | 198-plan-soap | basalt | PLANNED, build 198b-soap-build queued | - | 2 | 9.9 | 0 |
| 2026-12-22 03:05 | 198b-soap-build-obj-soap | basalt-mix | OBJECT DONE | - | 1 | 1.3 | 0 |
| 2026-12-22 03:22 | 198b-soap-build | basalt-mix | NOT DONE | 23/23 | 3 | 16.9 | 0 |
| 2026-12-22 03:44 | 199-plan-light-weight | basalt | PLANNED, build 199b-light-weight-build queued | - | 2 | 21.9 | 0 |
| 2026-12-22 03:51 | 199b-light-weight-build-obj-lightbox | basalt-mix | OBJECT DONE | - | 2 | 6.6 | 0 |
| 2026-12-22 04:13 | 199b-light-weight-build | basalt-mix | APPROVED by local basalt-mix | 20/20 | 2 | 22.8 | 0 |
| 2026-12-22 04:21 | 200-plan-busy | basalt | PLANNED | - | 2 | 7.1 | 0 |
| 2026-12-22 04:26 | 200b-busy-build-obj-letters | basalt-mix | OBJECT DONE | - | 1 | 5.0 | 0 |
| 2026-12-22 04:42 | 200b-busy-build | basalt-mix | APPROVED by local basalt-mix | 32/32 | 2 | 16.1 | 0 |
| 2026-12-22 05:51 | 207-plan-snow | glimmer-basalt | PLANNED, build 207b-snow-build queued | - | 1 | 9.5 | 0 |
| 2026-12-22 06:07 | 207b-snow-build-obj-snow-tray | glimmer-basalt-mix | OBJECT DONE | - | 3 | 15.2 | 0 |
| 2026-12-22 06:09 | 208-plan-door | glimmer-basalt | NEEDS OPUS | - | 2 | 27.1 | 0 |
| 2026-12-22 06:14 | 201-busy-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 27/27 | 2 | 32.6 | 0 |
| 2026-12-22 06:16 | 205-plan-everyone | glimmer-basalt | PLANNED, build 205b-everyone-build queued | - | 2 | 34.1 | 0 |
| 2026-12-22 06:21 | 202-plan-difficult | glimmer-basalt | NEEDS OPUS | - | 2 | 40.0 | 0 |
| 2026-12-22 06:22 | 205b-everyone-build-obj-place-ring | glimmer-basalt-mix | NOT DONE | - | 3 | 6.2 | 0 |
| 2026-12-22 06:23 | 206-plan-face | glimmer-basalt | PLANNED | - | 2 | 41.3 | 0 |
| 2026-12-22 06:28 | 206b-face-build-obj-hood | glimmer-basalt-mix | NOT DONE | - | 3 | 4.5 | 0 |
| 2026-12-22 06:30 | 203-plan-early | glimmer-basalt | PLANNED | - | 2 | 48.4 | 0 |
| 2026-12-22 06:32 | 207b-snow-build | glimmer-basalt-mix | NEEDS A LOOK | 21/21 | 2 | 25.8 | 0 |
| 2026-12-22 06:33 | 203b-early-build-obj-school-gate | glimmer-basalt-mix | OBJECT DONE | - | 2 | 2.6 | 0 |
| 2026-12-22 06:33 | 203b-early-build-obj-school-bag | glimmer-basalt-mix | OBJECT DONE | - | 2 | 2.9 | 0 |
| 2026-12-22 06:41 | 204-plan-marriage | glimmer-basalt | PLANNED | - | 2 | 59.2 | 0 |
| 2026-12-22 06:43 | 204b-marriage-build-obj-gold-ring | glimmer-basalt-mix | NOT DONE | - | 3 | 2.4 | 0 |
| 2026-12-22 07:09 | 213-plan-face | glimmer-basalt | NEEDS OPUS | - | 1 | 21.3 | 0 |
| 2026-12-22 07:13 | 214-plan-snow | glimmer-basalt | PLANNED, build 214b-snow-build queued | - | 2 | 26.2 | 0 |
| 2026-12-22 07:14 | 209-plan-difficult | glimmer-basalt | NEEDS OPUS | - | 1 | 26.3 | 0 |
| 2026-12-22 07:15 | 210-plan-early | glimmer-basalt | NEEDS OPUS | - | 1 | 27.3 | 0 |
| 2026-12-22 07:15 | 215-plan-door | glimmer-basalt | PLANNED, build 215b-door-build queued | - | 1 | 27.6 | 0 |
| 2026-12-22 07:17 | 214b-snow-build-obj-snow-ring | glimmer-basalt-mix | OBJECT DONE | - | 2 | 3.3 | 0 |
| 2026-12-22 07:19 | 215b-door-build-obj-panel-door | glimmer-basalt-mix | OBJECT DONE | - | 2 | 3.6 | 0 |
| 2026-12-22 07:21 | 211-plan-marriage | glimmer-basalt | PLANNED, build 211b-marriage-build queued | - | 1 | 33.6 | 0 |
| 2026-12-22 07:22 | 211b-marriage-build-obj-ring | glimmer-basalt-mix | OBJECT DONE | - | 1 | 0.7 | 0 |
| 2026-12-22 07:24 | 215b-door-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 15/15 | 1 | 5.6 | 0 |
| 2026-12-22 07:27 | 214b-snow-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 17/17 | 2 | 10.1 | 0 |
| 2026-12-22 07:28 | 211b-marriage-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 26/26 | 1 | 6.7 | 0 |
| 2026-12-22 07:32 | 212-plan-everyone | glimmer-basalt | PLANNED | - | 2 | 44.7 | 0 |
| 2026-12-22 07:36 | 212b-everyone-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 33/33 | 1 | 3.5 | 0 |
| 2026-12-22 08:25 | 218-plan-face | glimmer-basalt | PLANNED, build 218b-face-build queued | - | 1 | 18.3 | 0 |
| 2026-12-22 08:29 | 218b-face-build-obj-face-mouth | glimmer-basalt-mix | OBJECT DONE | - | 1 | 3.4 | 0 |
| 2026-12-22 08:29 | 218b-face-build-obj-face-ball | glimmer-basalt-mix | OBJECT DONE | - | 2 | 3.7 | 0 |
| 2026-12-22 08:29 | 217-plan-early | glimmer-basalt | NEEDS OPUS | - | 1 | 22.2 | 0 |
| 2026-12-22 08:31 | 218b-face-build-obj-face-ear | glimmer-basalt-mix | OBJECT DONE | - | 2 | 5.5 | 0 |
| 2026-12-22 08:32 | 218b-face-build-obj-face-eye | glimmer-basalt-mix | OBJECT DONE | - | 3 | 7.2 | 0 |
| 2026-12-22 08:35 | 218b-face-build-obj-face-nose | glimmer-basalt-mix | OBJECT DONE | - | 3 | 5.9 | 0 |
| 2026-12-22 08:43 | 218b-face-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 34/34 | 1 | 7.9 | 0 |
| 2026-12-22 08:44 | 216-plan-difficult | glimmer-basalt | NEEDS OPUS | - | 2 | 36.8 | 0 |
| 2026-12-22 08:48 | 219-plan-snow | glimmer-basalt | PLANNED, build 219b-snow-build queued | - | 1 | 40.9 | 0 |
| 2026-12-22 08:50 | 219b-snow-build-obj-broom | glimmer-basalt-mix | OBJECT DONE | - | 1 | 1.7 | 0 |
| 2026-12-22 08:51 | 220-plan-everyone | glimmer-basalt | PLANNED | - | 2 | 44.4 | 0 |
| 2026-12-22 09:00 | 219b-snow-build | glimmer-basalt-mix | APPROVED by local glimmer-basalt-mix | 22/22 | 2 | 9.9 | 0 |
| 2026-12-22 09:13 | 220b-everyone-build | glimmer-basalt-mix | NOT DONE | 39/40 | 4 | 21.5 | 0 |
