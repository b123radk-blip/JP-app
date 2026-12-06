// Bodies that move like bodies (scripts/motion.mjs, every card with people): numbers instead of "does it look alive?".
//   joints: no elbow folds sideways or backward (off the way an elbow can fold, measured against the bind pose), none
//     folds tighter than an arm can, no neck turns past what a neck can;
//   alive: nobody stands frozen: in every stretch of FROZEN seconds something of each person (head, chest or a hand) moves
//     or turns a little (a breath, a glance, a weight shift), as a living person does;
//   goal `looks`: { "goal": "she watches the cup go down", "looks": "gal2", "at": "cup", "t": [2, 3.5], "max": 30 }: the
//     person's face points within max degrees (default 30) of the thing (or a person's head) the whole window.
// Input: the motion samples (motion-page.mjs `body` per moment: elbows [bend, off], neck, head, face) and the tracks.
export const ELBOW_OFF = 60, ELBOW_BEND = 25, ELBOW_MAX = 155, NECK_MAX = 75, FROZEN = 1.5, STILL_U = 0.012, STILL_DEG = 3;
export const BODY_GOAL = (g) => g && g.looks != null;

const r2 = (v) => Math.round(v * 100) / 100;
const ang = (a, b) => { const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]); return 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI; };

export function bodyRules(r, S, T, dts, { from, to }) {
  const people = new Map();
  r.samples.forEach((s, i) => { for (const b of s.body ?? []) { if (!people.has(b.id)) people.set(b.id, { who: b.who, rows: [] }); people.get(b.id).rows[i] = b; } });
  if (!people.size) return [];
  const res = [], inLoop = (i) => i > from && i <= to;
  // 1. joints
  const bad = [];
  for (const { who, rows } of people.values()) rows.forEach((b, i) => {
    if (!b || !inLoop(i)) return;
    for (const sd of ['R', 'L']) {
      const e = b[sd]; if (!e) continue;
      const side = sd === 'R' ? 'right' : 'left';
      if (e[0] > ELBOW_BEND && e[1] > ELBOW_OFF) bad.push([e[1] - ELBOW_OFF, `t+${r2(dts[i])}: ${who}'s ${side} elbow folds ${e[1]}° off the way an elbow folds (${e[1] > 120 ? 'backward' : 'sideways'}; bent ${e[0]}°)`]);
      if (e[0] > ELBOW_MAX) bad.push([e[0] - ELBOW_MAX, `t+${r2(dts[i])}: ${who}'s ${side} elbow folds ${e[0]}° (an arm folds about ${ELBOW_MAX}° at most)`]);
    }
    if (b.neck > NECK_MAX) bad.push([b.neck - NECK_MAX, `t+${r2(dts[i])}: ${who}'s head is turned ${b.neck}° from the chest (a neck turns about ${NECK_MAX}° at most)`]);
  });
  bad.sort((a, b) => b[0] - a[0]);
  res.push([!bad.length, 'joints move as a body can: elbows fold one way, necks turn within reach', bad.length ? `${bad.length} moment${bad.length > 1 ? 's' : ''}; worst ${bad.slice(0, 3).map((x) => x[1]).join('; ')} (the kit's reaches fold elbows the right way: reach from in front of the body, lower the target, or turn the body toward it)` : 'every elbow and neck stays in a human range']);
  // 2. alive: each person, every FROZEN-second stretch: does head, chest or a hand move or turn a little?
  const step = dts[1] - dts[0], w = Math.max(2, Math.round(FROZEN / step)), frozen = [];
  for (const { who } of people.values()) {
    const ks = ['head', 'chest', 'right hand', 'left hand'].map((m) => T.findIndex((t) => t.kind === 'bone' && t.name === `${who} ${m}`)).filter((k) => k >= 0);
    let worst = null;
    for (let i = from + 1; i + w <= to; i++) {
      let live = false;
      for (const k of ks) {
        const a = S[k][i]; if (!a) { live = true; break; }
        for (let j = i + 1; j < i + w && !live; j++) { const c = S[k][j]; if (!c) continue; if (Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) > STILL_U || ang(a.slice(3, 7), c.slice(3, 7)) > STILL_DEG) live = true; }
        if (live) break;
      }
      if (!live) { worst ??= [dts[i], dts[i]]; if (dts[i] - worst[1] <= step * 1.5) worst[1] = dts[i]; }
    }
    if (worst) frozen.push(`${who} stands frozen from t+${r2(worst[0])} to t+${r2(worst[1] + FROZEN)}`);
  }
  res.push([!frozen.length, `alive: nobody stands frozen for ${FROZEN} s (a breath, a glance, a weight shift: kit a.alive)`, frozen.length ? `${frozen.join('; ')} (nothing of them moves ${STILL_U}u or turns ${STILL_DEG}°)` : 'every person moves a little all the time']);
  return res;
}

// goal looks: the face toward a thing
export function looksGoal(g, r, S, T, dts, find, at) {
  const label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`, max = g.max ?? 30;
  if (!g.t) return [false, label, 'a looks goal needs "t": [from, to]'];
  const p = [...new Set(r.samples.flatMap((s) => (s.body ?? []).map((b) => b.who)))];
  if (!p.includes(g.looks)) return [false, label, `${g.looks} is not a person here (people: ${p.join(', ') || 'none'})`];
  const k = find(g.at); if (k == null) return [false, label, `${g.at} is not in the scene`];
  let worst = 0, wt = null;
  for (let i = at(g.t[0]); i <= at(g.t[1]); i++) {
    const b = (r.samples[i]?.body ?? []).find((x) => x.who === g.looks), c = S[k][i]; if (!b || !c) continue;
    const d = [c[0] - b.head[0], c[1] - b.head[1], c[2] - b.head[2]], n = Math.hypot(...d) || 1;
    const a = Math.acos(Math.max(-1, Math.min(1, (d[0] * b.face[0] + d[1] * b.face[1] + d[2] * b.face[2]) / n))) * 180 / Math.PI;
    if (a > worst) { worst = a; wt = dts[i]; }
  }
  return [worst <= max, label, `${g.looks}'s face is up to ${Math.round(worst)}° off ${g.at}${wt != null ? ` (worst near t+${r2(wt)})` : ''} (needs ≤ ${max}°; kit a.alive(t, { look: point }) turns the head)`];
}
