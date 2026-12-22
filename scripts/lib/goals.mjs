// A plan's goals, checked on inspect.mjs's measurements at every moment it measures (the whole-loop scan and --times),
// so "done" is a PASS, not a judgment of a picture. Goals file (JSON, a list), each with a name and optional "t": [from, to]
// (seconds after the last stroke; default: every moment):
//   { "goal": "hands on the toes", "point": "gal3 right hand", "near": "gal3 right foot", "within": 0.1, "t": [4, 5] }
//   { "goal": "kids apart", "point": "guy2 head (middle)", "near": "gal3", "beyond": 0.3 }
//   { "goal": "girl in view", "visible": "gal3", "min": 85 }      ("visible": "kanji" for the kanji itself; a person
//                                                                    partly outside the learner's picture counts as hidden)
//   { "goal": "kit on the ground", "rests": "red", "on": "ground", "t": [5, 6.5] }
//   { "goal": "nothing through the doctor", "clear": "doctor" }
//   { "goal": "the cap fits her head", "fits": "cap", "on": "gal", "min": 90, "out": 0.02, "off": 0.05 }  (a worn thing:
//     % of the head and hair above its bottom that it covers, how far any hair sticks out of it, and how far its middle
//     sits from the head's middle)
//   { "goal": "the chicks gather round her", "count": "chick", "near": "gal2", "within": 0.4, "min": 5 }  ("max": at most)
//   { "goal": "the canopy is over her head", "offset": "canopy", "from": "gal2 head (middle)", "x": [-0.12, 0.12],
//     "y": [0.15, 0.5], "z": [-0.12, 0.12] }   (where a thing's middle (or a body point) sits from another point, per axis,
//     in u: x + is the learner's right, y up, z toward the learner; leave out an axis to allow any value)
// Motion goals ("moves", "turns", "still") go in the same file; scripts/motion.mjs checks them, not this one.
// Seat goals ("sees", "apart", "spread", "under") too; scripts/seat.mjs checks them.
// Seen from the learner's seat (a prop by the name its code gives it, or a group's name; also a person or animal):
//   { "goal": "the cake shows big", "big": "cake", "min": 15 }      (its seen part, as % of the kanji's own size on screen)
//   { "goal": "the pond's top shows", "faces": "stone", "min": 20 }  (its top turned at least 20° toward the learner; 0 =
//                                                                      seen edge-on, 90 = facing you; several pieces: the least)
//   "visible" works on a named prop too.
// A thing is named by (part of) its name in the report (gal3, slide, "red #c02020"); a person's point adds one of: top of
// the head, head (middle), eyes, neck, right shoulder, left shoulder, chest, hips, right knee, left knee, right foot, left
// foot, right hand, left hand. A point may also be [x, y, z] in u. "near" a thing without a point means its box.
// Props are easiest to name when the code names them (mesh.name = 'sandbox'); otherwise use the colour name the report
// prints ("brown/skin"). Give a goal the time when the thing is there ("t"): a thing not yet in the scene fails.
const lc = (s) => String(s).toLowerCase();

function thing(m, name) {
  const n = lc(name), items = m.items.filter((x) => x.kind !== 'particles');
  // (else a group the code named: measured as one box from the learner's seat, see inspect-page.mjs `watch`)
  const g = m.hidden?.find((h) => h.watch === n && h.box);
  return items.find((x) => lc(x.name) === n) ?? items.find((x) => lc(x.name).includes(n)) ?? (g && { id: g.id, name: n, ...g.box });
}
// the learner's-seat entry of a person, animal, the kanji or a named prop
const seat = (m, name) => { const n = lc(name); if (n === 'kanji') return m.hidden.find((y) => y.glyph); const w = m.hidden.find((y) => y.watch === n); if (w) return w; const x = thing(m, name); return x && m.hidden.find((y) => y.id === x.id); };
// a named point: [x,y,z] | "<person> <mark>" | a thing (its box)
function where(m, ref) {
  if (Array.isArray(ref)) return { p: ref };
  for (const b of m.bodies ?? []) for (const [k, p] of Object.entries(b.marks)) if (lc(ref) === lc(`${b.name} ${k}`)) return { p };
  const x = thing(m, ref);
  if (!x) return null;
  const h = x.size.map((s) => s / 2), lo = x.centre.map((c, i) => c - h[i]), hi = x.centre.map((c, i) => c + h[i]);
  return { p: x.centre, lo, hi, x };
}
const dist = (a, b) => {
  // two things: the gap between their boxes (0 when they touch or overlap)
  if (a.lo && b.lo) return Math.hypot(...a.lo.map((v, i) => Math.max(b.lo[i] - a.hi[i], 0, v - b.hi[i])));
  if (b.lo) return Math.hypot(...a.p.map((v, i) => Math.max(b.lo[i] - v, 0, v - b.hi[i])));
  if (a.lo) return dist(b, a);
  return Math.hypot(...a.p.map((v, i) => v - b.p[i]));
};
const box = (x) => { const h = x.size.map((s) => s / 2); return { p: x.centre, lo: x.centre.map((c, i) => c - h[i]), hi: x.centre.map((c, i) => c + h[i]), x }; };
const r2 = (v) => Math.round(v * 100) / 100;

// one goal at one moment: { ok, value, why }
function judge(g, m) {
  if (g.point) {
    const a = where(m, g.point), b = where(m, g.near);
    if (!a || !b) return { ok: false, why: `${!a ? g.point : g.near} is not in the scene` };
    const d = r2(dist(a, b));
    return g.beyond != null ? { ok: d >= g.beyond, value: d, why: `${d}u apart (needs ≥ ${g.beyond})` } : { ok: d <= (g.within ?? 0.05), value: d, why: `${d}u apart (needs ≤ ${g.within ?? 0.05})` };
  }
  if (g.offset) {
    const a = where(m, g.offset), b = where(m, g.from);
    if (!a || !b) return { ok: false, why: `${!a ? g.offset : g.from} is not in the scene` };
    const d = a.p.map((v, i) => r2(v - b.p[i])), bad = ['x', 'y', 'z'].filter((k, i) => g[k] && (d[i] < g[k][0] || d[i] > g[k][1]));
    return { ok: !bad.length, value: d, why: `at [${d.join(', ')}] from ${g.from}${bad.length ? ` (${bad.map((k) => `${k} needs ${g[k][0]} to ${g[k][1]}`).join('; ')})` : ''}` };
  }
  if (g.visible) {
    const h = seat(m, g.visible);
    if (!h || h.pct == null) return { ok: false, why: `${g.visible} is not in the learner's view` };
    const v = Math.min(h.pct, h.frame ?? 100), min = g.min ?? 85;
    return { ok: enough(v, min), value: v, why: `${v}% visible (needs ≥ ${min}${close(v, min)})` };
  }
  if (g.big) {
    const h = seat(m, g.big);
    if (!h || h.area == null) return { ok: false, why: `${g.big} is not in the learner's view` };
    const area = h.glyphPx ? 100 * h.seenPx / h.glyphPx : h.area;
    return {ok:enough(area, g.min), value:area, why:`shows ${area.toFixed(2)}% as big as the kanji (needs ≥ ${g.min}${close(area, g.min)})${h.glyphPx ? ` [${h.seenPx}/${h.glyphPx} pixels]` : ''}`};
  }
  if (g.faces) {
    const h = seat(m, g.faces);
    if (h?.top == null) return { ok: false, why: `${g.faces} is not in the learner's view (or is not a named prop)` };
    return { ok: h.top >= (g.min ?? 20), value: h.top, why: `its top is turned ${h.top}° toward you (needs ≥ ${g.min ?? 20})` };
  }
  if (g.rests) {
    const x = thing(m, g.rests), s = x && m.support.find((y) => y.id === x.id);
    if (!s) return { ok: false, why: `${g.rests} is not in the scene` };
    const said = s.text.replace(/^T\d+ \S+ /, ''), ok = !s.fault && !/high in the air|in the air on purpose/.test(s.text) && (!g.on || lc(s.text.split(':').slice(1).join(':')).includes(lc(g.on)));
    return { ok, value: Math.abs(s.gap ?? 0), why: said };
  }
  if (g.count) {
    const b = where(m, g.near), n = lc(g.count);
    if (!b) return { ok: false, why: `${g.near} is not in the scene` };
    const all = m.items.filter((x) => lc(x.name) === n || lc(x.name).includes(n)), close = all.filter((x) => x.id !== b.x?.id && r2(dist(box(x), b)) <= (g.within ?? 0.3));
    return { ok: close.length >= (g.min ?? (g.max == null ? 1 : 0)) && close.length <= (g.max ?? Infinity), value: close.length, why: `${close.length} of ${all.length} ${g.count} within ${g.within ?? 0.3}u of ${g.near} (needs ${g.max != null ? `≤ ${g.max}` : `≥ ${g.min ?? 1}`})` };
  }
  if (g.fits) {
    const x = thing(m, g.fits), f = x && (m.fits ?? []).find((y) => y.id === x.id && (!g.on || lc(m.items.find((z) => z.id === y.who)?.name ?? '').includes(lc(g.on))));
    if (!x) return { ok: false, why: `${g.fits} is not in the scene` };
    if (!f) return { ok: false, why: `${g.fits} is not on ${g.on ?? 'anyone'}'s head (its bottom is not below the top of a head, near it)` };
    const min = g.min ?? 90, off = g.off ?? 0.05, out = g.out ?? 0.02;
    return { ok: f.cover >= min && f.off <= off && f.poke <= out, value: f.cover, why: `covers ${f.cover}% of the head and hair (needs ≥ ${min}); hair or head sticks out up to ${f.poke}u (needs ≤ ${out}); ${f.off}u off-centre (needs ≤ ${off})` };
  }
  if (g.clear) {
    const x = thing(m, g.clear);
    if (!x) return { ok: false, why: `${g.clear} is not in the scene` };
    const tag = `${x.id} ${x.kind} ${x.name}`, hit = [...m.through, ...m.touching, ...(m.support ?? []).filter((y) => /SUNK INTO/.test(y.text))].filter((h) => h.text.includes(tag) && !(g.except ?? []).some((e) => lc(h.text).includes(lc(e))));
    return { ok: !hit.length, value: hit.length, why: hit.length ? hit[0].text.replace(/\bT\d+ /g, '') : 'nothing passes into it' };
  }
  return { ok: false, why: 'unknown goal (needs point + near, offset + from, visible, big, faces, rests, count, fits or clear)' };
}

// moves / turns / still goals are about motion over time: scripts/motion.mjs checks them (scripts/lib/motion.mjs);
// sees / apart / spread are checked by scripts/seat.mjs; probe (a picture question) by scripts/probe.mjs
const motionGoal = (g) => g && (g.probe != null || g.looks != null || g.moves != null || g.turns != null || g.still != null || g.sees != null || g.apart != null || g.spread != null || g.under != null || g.touches != null || g.tilt != null || g.strokes != null || g.in != null);
// How much of something shows is a matter of degree: 84% where the plan asked 85 is a number nobody can see, and moving
// things for it broke the next goal (192: 31 checks and 16 minutes for one percent). Within 3% of the number asked is close
// enough, and the line says so. Hands on things, gaps, turns and moves have no such slack.
export const CLOSE = 0.97;
export const enough = (v, min) => v >= min * CLOSE - 1e-9;
const close = (v, min) => (v < min && enough(v, min) ? ', close enough' : '');
export const closeNote = close;
// how far a miss is from its goal, as a share of the goal (0.01 = 1% short), read from the words every checker prints
export function shortfall(why) {
  let s = 0;
  for (const part of String(why).split(/t\+-?[\d.]+: /)) {   // one moment's words: its first measured number against its "needs"
    const need = /needs ([≥≤]) (-?[\d.]+)/.exec(part), got = /(-?\d+(?:\.\d+)?)(?:u|%|°)/.exec(part.replace(/^.*?\(t\+[^)]*\)/, ''));
    if (need && got) { const v = +got[1], n = +need[2]; if (need[1] === '≥' ? v < n : v > n) s = Math.max(s, Math.abs(v - n) / Math.max(Math.abs(n), 0.05)); }
    const pts = /(\d+) skin points inside/.exec(part); if (pts) s = Math.max(s, Math.min(1, +pts[1] / 100));
  }
  return Math.min(2, s);
}
// what no card may do, whatever its plan asks (inspect-page.mjs `wrong`); one line each, only on cards it comes up on. A
// single measured moment is let go (a phone on its way to the ear passes the cheek).
const ALWAYS = { broken: 'every thing has a real place, turn and size', phone: 'a phone is held at the ear, in a hand', face: 'nothing someone holds is in another person\'s face', stack: 'stacked things lie on each other' };
export function goalChecker(all) {
  const always = new Map();   // rule|who -> { rule, at: Set, text }
  const goals = all.filter((g) => !motionGoal(g));
  const seen = goals.map(() => ({ n: 0, bad: [], worst: null }));
  // the names to measure from the learner's seat (props by name; people and the kanji are always measured)
  const isMark = (r) => typeof r === 'string' && / (top of the head|head \(middle\)|eyes|neck|right shoulder|left shoulder|chest|hips|right knee|left knee|right foot|left foot|right hand|left hand)$/i.test(r);
  const names = [...new Map(goals.flatMap((g) => [g.visible, g.big, g.faces, g.point, g.near, g.offset, g.from].filter((r) => typeof r === 'string' && !isMark(r)).map((r) => [lc(r), r]))).values()];
  return {
    watch: () => names,
    // every measured moment (dt: seconds after the last stroke)
    note(m, dt) {
      for (const w of m.wrong ?? []) { const k = `${w.rule}|${w.text.replace(/\bT\d+ /g, '').replace(/[\d.]+/g, '#').slice(0, 60)}`; if (!always.has(k)) always.set(k, { rule: w.rule, at: new Set(), text: w.text.replace(/\bT\d+ /g, '') }); always.get(k).at.add(dt); }
      goals.forEach((g, i) => {
        if (g.t && (dt < g.t[0] - 1e-6 || dt > g.t[1] + 1e-6)) return;
        const r = judge(g, m), e = seen[i];
        if (e.at?.has(dt)) return;
        (e.at ??= new Set()).add(dt); e.n++;
        if (!r.ok) { e.bad.push(dt); e.short = Math.max(e.short ?? 0, shortfall(r.why)); (e.why ??= new Map()).has(r.why.replace(/[\d.]+u/g, '#')) || e.why.set(r.why.replace(/[\d.]+u/g, '#'), { dt, ...r }); }
        else if (!e.ok || ((g.big || g.visible) && r.value < e.ok.value)) e.ok = { dt, ...r };
      });
    },
    // for a search (scripts/nudge.mjs): per goal, how often and by how much it misses
    scores: () => seen.map((e, i) => ({ goal: goals[i], ok: e.n > 0 && !e.bad.length, frac: e.n ? e.bad.length / e.n : 1, short: e.short ?? 0 })),
    broken: () => [...always.values()].filter((w) => w.at.size > 1),
    failed() { return seen.filter((e) => !e.n || e.bad.length).length + this.broken().length; },
    lines(spans, step) {
      const broken = this.broken(), total = goals.length + broken.length, pass = total - this.failed();
      const out = [`## Goals: ${pass} of ${total} PASS (checked at every moment measured; a goal passes only if it holds at all of them)`, ''];
      goals.forEach((g, i) => {
        const e = seen[i], when = g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : '';
        if (!e.n) out.push(`  FAIL ${g.goal ?? JSON.stringify(g)}${when}: no moment measured in its time (add it to --times or use --scan)`);
        else if (e.bad.length) out.push(`  FAIL ${g.goal ?? JSON.stringify(g)}${when}: fails at ${spans(e.bad.sort((a, b) => a - b), step)} of ${e.n} moments; ${[...e.why.values()].slice(0, 3).map((w) => `t+${w.dt}: ${w.why}`).join('; ')}`);
        else out.push(`  PASS ${g.goal ?? JSON.stringify(g)}${when}: ${e.n} moments, ${g.big || g.visible ? 'minimum at' : 'e.g.'} t+${e.ok.dt}: ${e.ok.why}`);
      });
      for (const w of broken) out.push(`  FAIL (every card) ${ALWAYS[w.rule]}: fails at ${spans([...w.at].sort((a, b) => a - b), step)}; ${w.text}`);
      return [...out, ''];
    },
  };
}
