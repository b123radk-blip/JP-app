// Vignette catalog entries of the scenes Qwen builds on brad's PC (plans/qwen/queue/014-...; spread into
// vignette-catalog.js). One line per plan: add yours just above the closing brace.
import { VM, pdc } from './vcat-kit.js';

export const QW = {
  'q-power': VM(pdc('guy3') + 8, '力 (guy3): a man bends down, grips a barbell with huge black plates and heaves it up to his chest, trembling; he drops it with a thud (the kanji jumps) and cheers with both arms up', ['guy3']),
  'q-part-ways': VM(pdc('gal2', 'guy2') + 4, '別 (gal2, guy2): two friends walk together down a path toward you; where it forks they stop, turn to each other and wave goodbye, then walk off down the two branches and wave once more from far apart, as the kanji splits in two', ['gal2', 'guy2']),
  'q-ponder': VM(pdc('grandpa') + 11, '考 (grandpa): an old man sits on a cushion before a shogi board, hand on his chin, a thought bubble with a ? over him; the ? turns into a lightbulb, his finger goes up, he leans in and moves a piece, and nods', ['grandpa']),
  'q-try-hats': VM(pdc('gal') + 9, '試 (gal): a woman tries on hats: the big brown one drops over her eyes, she shakes her head and hangs it back; the small red one fits, and she poses happily', ['gal']),
  'q-hat-wind': VM(pdc('guy', 'guy2') + 2, '帽子 (guy, guy2): a gust blows a boy\'s red cap off his head; his dad catches it by the brim and, with both hands, sets it back on the boy\'s head and tugs it snug; the boy bounces happily', ['guy', 'guy2']),
  'q-glasses': VM(pdc('grandpa') + 4, '眼鏡 (grandpa): an old man squints at the wobbly kanji, picks his glasses up from a little table, puts them on (the lenses right over his eyes, the arms back to his ears), and the kanji stops wobbling; the lenses glint', ['grandpa']),
  'q-glasses-qp': VM(pdc('grandpa') + 5, '眼鏡 (grandpa): an old man holds his round spectacles in both hands at his chest and squints at the wobbly kanji, lifts them in front of his face (two rings turned to you) and puts them on, the arms back to his ears; the lenses flash, the kanji goes still and he turns to it and nods, then takes them off again and the writing wobbles', ['grandpa']),
  'q-umbrella': VM(pdc('gal2') + 4, '傘 (gal2): rain pours on a girl; she opens a red umbrella and holds it up by its handle, and the rain bounces off it while she stays dry', ['gal2']),
  'q-key-door': VM(pdc('guy3') + 8, '鍵 (guy3): a man at a locked door puts a key into the keyhole, turns it with a click, and the door swings open', ['guy3']),
  'q-key-door-qp': VM(pdc('guy3') + 6, '鍵 (guy3): a man at a locked door puts a key into the keyhole, turns it with a click, and the door swings open', ['guy3']),
  'q-pond': VM(pdc('fishOrange') + 12, '池 (fishOrange, duck): a round pond tilted toward you; a duck floats and bobs, an orange fish swims round under the surface, leaps out in an arc and splashes back in, and rings of ripples spread', ['fishOrange', 'duck']),
  'q-pond-qp': VM(pdc('fishOrange') + 12, '池 (fishOrange, duck): a round pond tilted toward you; a duck floats and bobs on it, an orange fish leaps out of the water in an arc and splashes back in, and rings of ripples spread', ['fishOrange', 'duck']),
  'q-sweep': VM(pdc('guy2') + 5, '掃除 (guy2): a man sweeps a little pile of dust across the floor with a broom held in both hands, stroke by stroke, into a dustpan', ['guy2']),
  'q-borrow': VM(pdc('gal2', 'guy2') + 2, '借りる (gal2, guy2): a boy asks with open hands; a girl holds out her red book, he takes it from her hand, hugs it to his chest and bows his thanks', ['gal2', 'guy2']),
  'q-wait': VM(pdc('guy2') + 6, '待つ (guy2): a schoolkid waits at a bus stop — a pole with a blue sign carrying a white bus — beside a strip of road; he looks up the road with his hand at his brow, shrugs with both hands out, and at last turns fast and lifts his hand: the bus is coming', ['guy2']),
  'q-call': VM(pdc('guy2', 'gal2') + 1, '呼ぶ (guy2, gal2): a boy beside the word shouts across the field to a friend far away and turned the other way: he cups both hands round his mouth and tips in while five gold arcs of sound travel away and fade; her head whips round, her body turns to face him, she waves back and he beckons her over, then all go back as they were', ['guy2', 'gal2']),
  'q-put-down': VM(pdc('gal2') + 3, '置く (gal2): a woman at a little wooden table sets a cup down on a gold ring in the middle of its top, lets go, and the cup stays there while she straightens up and nods; it goes back to her hand', ['gal2']),
  'q-photo': VM(pdc('gal3') + 8, '撮る (gal3): a woman holds a camera to her eye, turns to aim it down at a little dog, clicks (a flash pops at the lens) and a white-framed photograph of the dog appears in the air above it while the dog turns to look at her', ['gal3', 'dog']),
  'q-stick-up': VM(pdc('gal2') + 2, '貼る (gal2): a woman beside a little wall section sticks a white poster with a red sun onto it — she turns, sets it on the wall and presses it flat with her palm, lets go, and it stays while she looks at it and nods; it goes back to her hand', ['gal2']),
  'q-polish': VM(pdc('gal3') + 6, '磨く (gal3): a girl bends over a big brown shoe on a little wooden stand and polishes it with a white cloth, three strokes back and forth; the shoe turns shiny and golden sparkles rise off it while she looks at it and nods; the shine fades and the loop begins again', ['gal3']),
  'q-bloom': VM(1, '咲く: (a stub until Qwen builds it from its plan 067; the builder writes the real line)', []),
  'q-hang-up': VM(1, '掛ける: (a stub until Qwen builds it from its plan 068; the builder writes the real line)', []),
  'q-shower': VM(1, '浴びる: (a stub until Qwen builds it from its plan 069; the builder writes the real line)', []),
  'q-switch-on': VM(1, 'つける: (a stub until Qwen builds it from its plan 070; the builder writes the real line)', []),
};
