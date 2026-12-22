// JP-app tools for Qwen in pi: check_goals, measure, try_value, motion, seat, review_numbers, and for planning plan_lint,
// kit_try, plan_check, nudge and guess_meaning. Each runs scripts/qtool.mjs and returns its short
// report, so Qwen gets exact numbers instead of reading long reports or guessing. Load it with
//   pi --extension scripts/pi/jp-tools.ts
// (qwen-watch.mjs does this for every plan). Plain JavaScript in a .ts file and no imports from pi itself, so it works
// across pi versions; parameters are plain JSON Schema. Guide: docs/QWEN.md.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX = 24000;   // characters of a report the model sees (the reports are far shorter)

function qtool(cwd, args, signal, script = "scripts/qtool.mjs") {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [script, ...args], { cwd, shell: false, stdio: ["ignore", "pipe", "pipe"] });
    const out = [];
    let killed = false;
    const stop = () => { killed = true; p.kill(); };
    const timer = setTimeout(stop, 6 * 60000 * (Number(process.env.QWEN_SLOW) || 1));
    signal?.addEventListener?.("abort", stop, { once: true });
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => out.push(d));
    p.on("error", (e) => { clearTimeout(timer); reject(new Error(`could not run node ${script}: ${e.message}`)); });
    p.on("close", (code) => {
      clearTimeout(timer); signal?.removeEventListener?.("abort", stop);
      let text = Buffer.concat(out).toString("utf8").trim();
      if (text.length > MAX) text = `${text.slice(0, MAX)}\n... (cut: ask for fewer things with "what")`;
      if (killed) return reject(new Error(`stopped (time limit or cancelled). Output so far:\n${text}`));
      // exit 2: the tool could not do it (bad card, file, text); the report says why
      if (code === 2) return reject(new Error(text || "qtool failed"));
      resolve({ content: [{ type: "text", text }], details: { exit: code } });
    });
  });
}

const str = (description) => ({ type: "string", description });

export default function (pi) {
  // Block direct reads and commands before execution. This is a trial guard, not OS isolation.
  const blind = JSON.parse(process.env.JP_BLIND || "[]").map(s => new RegExp(s, "i"));
  if (blind.length) pi.on("tool_call", event => {
    const input = event.input ?? {};
    const fields = [input.path, input.file, input.file_path, input.command, input.layout,
      input.plan, input.goals, input.pattern, input.glob].filter(x => typeof x === "string");
    if (fields.some(x => blind.some(re => re.test(x) || re.test(x.replaceAll("\\", "/")))))
      return {block:true, reason:"Blind trial. This reference is excluded. Continue from the supplied brief."};
  });
  // A shell command has no time limit of its own: one `while(true){}` cost a whole 15-minute round (192b, 2026-12-22).
  const LIMIT = Math.round(240 * (Number(process.env.QWEN_SLOW) || 1));
  pi.on("tool_call", event => {
    if (event.toolName !== "bash" || !event.input) return;
    if (!(event.input.timeout > 0) || event.input.timeout > LIMIT) event.input.timeout = LIMIT;
  });
  pi.registerTool({
    name: "check_goals",
    label: "Check goals",
    description: "Measure the card's scene and return only the plan's goals (PASS or FAIL, with the measured numbers and the moments it fails), the faults over the whole loop (floating, sunk, things through bodies, hidden people) and the motion check (snaps: a part that jumps in one frame, the loop's end not meeting its start; the plan's moves / turns / still goals). About 12 seconds. Use it after every change instead of the full inspect report.",
    promptSnippet: "check_goals: the plan's goals PASS/FAIL with measured numbers, plus whole-loop faults and snaps (fast, numbers only)",
    parameters: { type: "object", properties: {
      card: str("the card id, e.g. 4f53 or w1444610"),
      goals: str("the goals file, e.g. plans/qwen/goals/011-karada-toes.json (leave out for faults only)"),
      loop: { type: "number", description: "the loop length in seconds (leave out: the scene's own)" },
    }, required: ["card"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), ["goals", p.card, ...(p.goals ? [p.goals] : []), ...(p.loop ? ["--loop", String(p.loop)] : [])], signal);
    },
  });

  pi.registerTool({
    name: "measure",
    label: "Measure",
    description: "Exact numbers from the card's scene at given moments: each thing's size, centre, bottom and top, and each person's body points (top of the head, head (middle), neck, shoulders, chest, hips, knees, feet, hands). Units are u (the kanji's height): [x from the kanji's right edge, y above the ground, z toward the viewer]. Moments are seconds after the last stroke. About 6 seconds. Use it before changing a number, instead of guessing from pictures.",
    promptSnippet: "measure: exact positions/sizes of things and body points (hands, feet, head) at given moments, in u",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      t: str("moments, comma-separated seconds after the last stroke, e.g. \"1\" or \"2.5,4\" (default 1)"),
      what: str("keep only lines that mention any of these comma-separated words, e.g. \"gal2 right hand,rowboat\" (default: everything)"),
    }, required: ["card"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), ["measure", p.card, ...(p.t ? ["--t", String(p.t)] : []), ...(p.what ? ["--what", p.what] : [])], signal);
    },
  });

  pi.registerTool({
    name: "try_value",
    label: "Try a change",
    description: "Try edits to one scene or card file WITHOUT keeping them: each change replaces exact old text (it must appear exactly once) with new text; the goals are measured before and after, then the file is put back. Shows which goals changed (e.g. FAIL -> PASS) and which faults appeared or went. About 15 seconds. To keep a change that helps, make the same edit with your edit tool. Only files under src/ or content/.",
    promptSnippet: "try_value: test an exact-text edit on the scene against the goals without keeping it",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      file: str("the file to change, e.g. src/effects/vignettes/q-ferry.js"),
      changes: { type: "array", minItems: 1, maxItems: 8, description: "the edits, applied in order",
        items: { type: "object", properties: { old: str("exact text now in the file (once)"), new: str("what to put instead") }, required: ["old", "new"], additionalProperties: false } },
      goals: str("the goals file (plans/qwen/goals/<plan>.json)"),
      loop: { type: "number", description: "the loop length in seconds when longer than 7 s" },
    }, required: ["card", "file", "changes"], additionalProperties: false },
    async execute(id, p, signal, _onUpdate, ctx) {
      const cwd = ctx?.cwd ?? process.cwd(), dir = join(cwd, ".cache"), f = join(dir, `qtool-try-${String(id).replace(/[^\w-]/g, "")}.json`);
      mkdirSync(dir, { recursive: true });
      writeFileSync(f, JSON.stringify({ file: p.file, changes: p.changes }));
      return qtool(cwd, ["try", p.card, f, ...(p.goals ? ["--goals", p.goals] : []), ...(p.loop ? ["--loop", String(p.loop)] : [])], signal);
    },
  });

  pi.registerTool({
    name: "motion",
    label: "Motion timeline",
    description: "How the card's scene moves over one loop, checked 30 times a second: a beat timeline (for each person, hand, head and named prop: when it moves, which way and how far, or how far it turns; when it appears or disappears) and any snaps (a part that jumps in one frame, the loop's end not meeting its start, the setup pose jumping when the strokes finish). Times are seconds after the last stroke. About 4 seconds. Use it to hold your beats against the plan's beat list, and to find what jumps.",
    promptSnippet: "motion: beat timeline (what moves when, how far, which way) and snaps over the whole loop",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      what: str("keep only timeline lines that mention any of these comma-separated words, e.g. \"door,right hand\" (default: everything named)"),
      loop: { type: "number", description: "the loop length in seconds (leave out: the scene's own)" },
    }, required: ["card"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), ["motion", p.card, ...(p.what ? ["--what", p.what] : []), ...(p.loop ? ["--loop", String(p.loop)] : [])], signal);
    },
  });

  pi.registerTool({
    name: "seat",
    label: "What the learner sees",
    description: "The scene as the learner sees it from the seat, in numbers instead of a picture: for each moment, where the kanji, the meaning label, every person and every named prop sit on the picture (x and y 0-100 from the left and top), how big against the kanji, what overlaps what, whether a face's eyes or a named thing really show in the learner's picture (rendered, so a pane or a lens over the eyes counts as much as it really hides) and what covers them, how a pool of many things (rain) is spread and whether it lines up, and how far a hand's skin is from a prop's surface (touches) with which way to move the prop. About 5 seconds. Use it instead of opening pictures.",
    promptSnippet: "seat: what the learner sees, in numbers (positions on the picture, sizes, overlaps, eyes really showing, rain spread, hand-to-prop gaps)",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      t: str("moments, comma-separated seconds after the last stroke (default 0.5 and the middle of the loop)"),
      sees: str("comma-separated: faces or things to test for being seen, e.g. \"grandpa eyes,gal2 face,key\""),
      pools: str("comma-separated names of many() pools to measure, e.g. \"rain\""),
      touches: str("comma-separated prop:hand pairs, e.g. \"handle:guy2 right hand,book:gal2 left hand\" (gap from the hand's skin to the prop's surface)"),
    }, required: ["card"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), ["seat", p.card, ...(p.t ? ["--t", String(p.t)] : []), ...(p.sees ? ["--sees", p.sees] : []), ...(p.pools ? ["--pools", p.pools] : []), ...(p.touches ? ["--touches", p.touches] : [])], signal);
    },
  });

  pi.registerTool({
    name: "review_numbers",
    label: "Review in numbers",
    description: "Everything a reviewer needs as text, no pictures: the plan's goals (incl. motion, seat and code checks) with measured numbers, whole-loop faults, snaps, the beat timeline, and the seat map at the moments asked for. About 30 seconds. Use it first when reviewing; open a picture only for what these numbers can't settle.",
    promptSnippet: "review_numbers: all checks, beat timeline and seat map as text (for reviews)",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      goals: str("the goals file"),
      t: str("moments for the seat map, comma-separated seconds after the last stroke"),
    }, required: ["card"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), ["review", p.card, ...(p.goals ? [p.goals] : []), ...(p.t ? ["--t", String(p.t)] : [])], signal);
    },
  });
  pi.registerTool({
    name: "plan_lint",
    label: "Plan lint",
    description: "Check a plan before anyone builds it: the plan's words, goals.json and layout.json against each other and against what makes a card read. Finds goal names the plan never gives, goal windows that start before a hand has arrived (a reach eases in over 0.4 s), a held thing moving with no hand on it, a loop that does not close, half the loop idle, a verb template's goals left out, a missing or tiny `big` goal, a flat tile as a container, thin wire, and kit calls that do something else than the plan thinks (nod, burst, hold with two hands, a.local in u, unmerged G.poly, helpers missing from the imports). Each line is ERROR or WARN with a fix. Milliseconds. Run it after every change to a plan, with plan-check.",
    promptSnippet: "plan_lint: a plan's words, goals and layout checked against each other and the card rules (errors with fixes)",
    parameters: { type: "object", properties: {
      plan: str("the plan's .md file (goals.json and layout.json beside it are found by themselves)"),
      goals: str("the goals file, if not beside the plan"),
      layout: str("the layout file, if not beside the plan"),
    }, required: ["plan"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), [p.plan, ...(p.goals ? ["--goals", p.goals] : []), ...(p.layout ? ["--layout", p.layout] : [])], signal, "scripts/plan-lint.mjs");
    },
  });

  pi.registerTool({
    name: "kit_try",
    label: "Try kit calls",
    description: "Run kit code on the real person model and report what it really did, before you write it into a plan: for each time, every bone (head, hands, feet, hips, chest) with how far it moved and turned against the plain clip, every prop you made (give it a name) with its middle, size and gap from each hand, and any error. Code sees a (the actor), p (your props), group, u, v (seconds into the loop), t, W(x, y, z) (u -> world), THREE, G, solidProp, many, burst, timeline, inOut, between, bump, lerp, rand, pop, K (ready props: K.teacup(u) ...), mark(name, worldPoint) (a dot to measure a reach against). About 20 seconds.",
    promptSnippet: "kit_try: run kit calls (grip, hold, nod, handTo, burst ...) on the real model and get what they really did",
    parameters: { type: "object", properties: {
      who: str("the person model, e.g. grandpa, guy2, gal2 (leave out for props only)"),
      setup: str("code run once, e.g. \"p.cup = K.teacup(u); p.cup.name = 'cup'; group.add(p.cup);\""),
      step: str("code run every frame, e.g. \"a.pose('Idle', t); a.grip('R', W(0.7, 0.45, 0.2), new THREE.Vector3(0, 0, -1), 0.05 * u, 1);\""),
      times: str("comma-separated seconds into the loop to report (default 1)"),
      at: str("where the person stands, \"x,y,z\" in u (default 0.7,0,0)"),
      turn: { type: "number", description: "the person's turn in degrees (0 faces the learner, 90 faces +x)" },
      base: str("the code to compare bones against (default: the step's first a.pose call)"),
      snap: str("comma-separated seconds of beat changes: reports anything that jumps more than 0.01u or 3° in one frame there"),
    }, required: ["step"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      const a = [...(p.who ? ["--who", p.who] : []), ...(p.setup ? ["--setup", p.setup] : []), "--step", p.step, ...(p.times ? ["--times", String(p.times)] : []), ...(p.at ? ["--at", p.at] : []), ...(p.turn != null ? ["--turn", String(p.turn)] : []), ...(p.base ? ["--base", p.base] : []), ...(p.snap ? ["--snap", String(p.snap)] : [])];
      return qtool(ctx?.cwd ?? process.cwd(), a, signal, "scripts/kit-try.mjs");
    },
  });
  pi.registerTool({
    name: "plan_check",
    label: "Plan check",
    description: "Measure a plan's layout (the blockout: real models, boxes or made shapes, keys, reaches) before anything is built: each model's real sizes and arm, every reach (target distance from the shoulder against the arm: OK, TOO FAR, or the fist stops short), every goal PASS / FAIL / BUILD (inspect, motion and seat goals and the realism rules all run on the layout), snaps, and the faults over the whole loop (PASSES INTO, SUNK INTO, FLOATS ABOVE). About 1-2 minutes. Group related changes. Run once per batch, then use the measured gaps to correct the layout. Stop on an evaluator error.",
    promptSnippet: "plan_check: the layout measured on the real models (sizes, reaches, goals, snaps, faults)",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      layout: str("the layout.json file"),
      goals: str("the goals.json file"),
      times: str("extra moments to look at, comma-separated seconds"),
    }, required: ["card", "layout"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), [p.card, p.layout, ...(p.goals ? ["--goals", p.goals] : []), ...(p.times ? ["--times", String(p.times)] : [])], signal, "scripts/plan-check.mjs");
    },
  });
  pi.registerTool({
    name: "nudge",
    label: "Auto-nudge",
    description: "Clear the last few failing goals of a layout by trying hundreds of small moves for you (up to a minute): places of things and people, heights of held things, pitches, hand points, and the scale of things with a size goal. It changes only numbers, never the staging, the timing or the goals, and writes the result into the layout file. Use it as soon as 4 goals or fewer fail, INSTEAD of tuning numbers by hand. It says what it moved (copy those into plan.md) or which goals no small move can clear (then change the staging or the goal, not the numbers).",
    promptSnippet: "nudge: solves the last failing layout goals by itself (small moves only); use it instead of tuning numbers by hand",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      layout: str("the layout.json file (changed in place)"),
      goals: str("the goals.json file"),
      keep: str("things that must not move, comma-separated names"),
    }, required: ["card", "layout", "goals"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      return qtool(ctx?.cwd ?? process.cwd(), [p.card, p.layout, "--goals", p.goals, "--write", ...(p.keep ? ["--keep", p.keep] : [])], signal, "scripts/nudge.mjs");
    },
  });
  if (process.env.JP_MODEL) pi.registerTool({
    name: "guess_meaning",
    label: "Guess the meaning",
    description: "Does your idea teach the word? A fresh model that never sees the word reads your three ideas (as a story) and says what each one teaches: GUESSED, PICKED (chosen over its own guesses) or LOST, with what it reads as instead. Run it in Stage 1, before any layout. With a layout it looks at the rough scene instead.",
    promptSnippet: "guess_meaning: a fresh model guesses the word from your ideas (Stage 1) or from the rough scene",
    parameters: { type: "object", properties: {
      card: str("the card id"),
      plan: str("the plan.md file with its ## Ideas list"),
      layout: str("the layout.json file: look at the rough scene instead of the ideas"),
    }, required: ["card", "plan"], additionalProperties: false },
    async execute(_id, p, signal, _onUpdate, ctx) {
      const cwd = ctx?.cwd ?? process.cwd(), m = ["--model", process.env.JP_MODEL];
      return qtool(cwd, p.layout ? [p.card, "--layout", p.layout, "--plan", p.plan, ...m] : [p.card, "--ideas", p.plan, ...m], signal, "scripts/guess.mjs");
    },
  });
}
