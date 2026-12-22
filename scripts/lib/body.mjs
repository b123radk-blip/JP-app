// Bodies that move like bodies (scripts/motion.mjs, every card with people): numbers instead of "does it look alive?".
//   joints: no elbow folds sideways or backward (off the way an elbow can fold, measured against the bind pose), none
//     folds tighter than an arm can, no neck turns past what a neck can;
//   alive: nobody stands frozen: in every stretch of FROZEN seconds something of each person (head, chest or a hand) moves
//     or turns a little (a breath, a glance, a weight shift), as a living person does;
//   steady: a head does not swing along with something going quickly back and forth (a bar of soap being rubbed, a saw):
//     eyes follow that, a head stays on the middle of it (2026-12-22: 石鹸's woman shook her head at every stroke, 21/21 PASS);
//   goal `looks`: { "goal": "she watches the cup go down", "looks": "gal2", "at": "cup", "t": [2, 3.5], "max": 30 }: the
//     person's face points within max degrees (default 30) of the thing (or a person's head) the whole window.
// Input: the motion samples (motion-page.mjs `body` per moment: elbows [bend, off], neck, head, face) and the tracks.
export const ELBOW_OFF = 60, ELBOW_BEND = 25, ELBOW_MAX = 155, NECK_MAX = 75, FROZEN = 1.5, STILL_U = 0.012, STILL_DEG = 3;
const FAST = 0.75, SWING_DEG = 4, SWING_U = 0.015, SWINGS = 5, ON_HEAD = 0.26, SWING_SEEN = 8;   // a swing shorter than FAST s; SWINGS of them in a row
export const BODY_GOAL = (g) => g && g.looks != null;

const r2 = (v) => Math.round(v * 100) / 100;
const ang = (a, b) => { const d = Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]); return 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI; };

// the moments a value turns round (swings smaller than min don't count): [sample index, ...]
function turnsOf(x, min) {
  const out = []; let dir = 0, top = x[0], at = 0;
  for (let i = 1; i < x.length; i++) {
    if (!dir) { if (Math.abs(x[i] - x[0]) >= min) { dir = Math.sign(x[i] - x[0]); out.push(0); top = x[i]; at = i; } }
    else if ((x[i] - top) * dir > 0) { top = x[i]; at = i; }
    else if ((top - x[i]) * dir >= min) { out.push(at); dir = -dir; top = x[i]; at = i; }
  }
  return out;
}
// each person whose head goes back and forth in time with a thing that does: { who, thing, n, deg, t0, t1 }
export function headSwings(rows, S, T, dts, from, to) {
  const out = [];
  for (const { who, rows: b } of rows) {
    const face = [], head = [];
    for (let i = from; i <= to; i++) { face.push(b[i]?.face ?? face.at(-1) ?? [0, 0, 1]); head.push(b[i]?.head ?? head.at(-1) ?? [9, 9, 9]); }
    const yaw = face.map((f) => Math.atan2(f[0], f[2]) * 180 / Math.PI), pitch = face.map((f) => Math.asin(Math.max(-1, Math.min(1, f[1]))) * 180 / Math.PI);
    for (let i = 1; i < yaw.length; i++) { while (yaw[i] - yaw[i - 1] > 180) yaw[i] -= 360; while (yaw[i] - yaw[i - 1] < -180) yaw[i] += 360; }
    let worst = null;
    for (const a of [yaw, pitch]) {
      const turns = turnsOf(a, SWING_DEG), runs = [[turns[0]]];
      for (let i = 1; i < turns.length; i++) if (dts[from + turns[i]] - dts[from + turns[i - 1]] < FAST) runs.at(-1).push(turns[i]); else runs.push([turns[i]]);
      for (const run of runs.filter((r) => r.length > SWINGS)) T.forEach((t, k) => {
        // (a thing on the head, a hat or a phone at the ear, moves with it: that is no swing after it)
        if (['bone', 'body', 'bit'].includes(t.kind) || t.flies || t.held) return;
        const pos = head.map((h, i) => S[k][from + i]);
        if (run.some((i) => !pos[i]) || Math.hypot(...[0, 1, 2].map((c) => pos[run[0]][c] - head[run[0]][c])) < ON_HEAD) return;
        const lo = run[0], hi = run.at(-1);
        for (const c of [0, 1, 2]) {
          const mine = turnsOf(pos.slice(lo, hi + 1).map((p) => p?.[c] ?? 0), SWING_U).map((i) => i + lo);
          const hit = run.filter((i) => mine.some((j) => Math.abs(dts[from + i] - dts[from + j]) <= 0.12)).length;
          if (hit < 0.7 * run.length) continue;
          const deg = Math.max(...run.slice(1).map((i, j) => Math.abs(a[i] - a[run[j]])));
          if (deg < SWING_SEEN) continue;
          if (!worst || run.length > worst.n + 1 || run.length === worst.n + 1 && !worst.named && !/#[0-9a-f]{6}$|^(mesh|group)$/.test(t.name)) worst = { who, thing: t.name, named: !/#[0-9a-f]{6}$|^(mesh|group)$/.test(t.name), n: run.length - 1, deg: Math.round(deg), t0: dts[from + lo], t1: dts[from + hi] };
        }
      });
    }
    if (worst) out.push(worst);
  }
  return out;
}

export function bodyRules(r, S, T, dts, { from, to, goals = [] }) {
  const people = new Map();
  r.samples.forEach((s, i) => { for (const b of s.body ?? []) { if (!people.has(b.id)) people.set(b.id, { who: b.who, rows: [] }); people.get(b.id).rows[i] = b; } });
  if (!people.size) return [];
  const res = [], inLoop = (i) => i >= from && i <= to;
  // 1. joints
  const bad = [];
  for (const { who, rows } of people.values()) rows.forEach((b, i) => {
    if (!b || !inLoop(i) || !(S[b.id]?.[i]?.[7] > 1e-6)) return;
    if (!Number.isFinite(b.neck)) bad.push([Infinity, `t+${r2(dts[i])}: ${who} lacks a rest reference; capture Head and Torso at model creation`]);
    for (const sd of ['R', 'L']) {
      const e = b[sd];
      if (!e || !Number.isFinite(e[0]) || (e[0] > ELBOW_BEND && !Number.isFinite(e[1]))) {
        bad.push([Infinity, `t+${r2(dts[i])}: ${who} ${sd} has no fold reference; verify arm bones and rest axes`]);
        continue;
      }
      const side = sd === 'R' ? 'right' : 'left';
      if (e[0] > ELBOW_BEND && e[1] > ELBOW_OFF) bad.push([e[1] - ELBOW_OFF, `t+${r2(dts[i])}: ${who}'s ${side} elbow folds ${e[1]}° off the way an elbow folds (${e[1] > 120 ? 'backward' : 'sideways'}; bent ${e[0]}°)`]);
      if (e[0] > ELBOW_MAX) bad.push([e[0] - ELBOW_MAX, `t+${r2(dts[i])}: ${who}'s ${side} elbow folds ${e[0]}° (an arm folds about ${ELBOW_MAX}° at most)`]);
    }
    if (b.neck > NECK_MAX) bad.push([b.neck - NECK_MAX, `t+${r2(dts[i])}: ${who}'s head is turned ${b.neck}° from the chest (a neck turns about ${NECK_MAX}° at most)`]);
  });
  bad.sort((a, b) => b[0] - a[0]);
  res.push([!bad.length, 'joints move as a body can: elbows fold one way, necks turn within reach', bad.length ? `${bad.length} moment${bad.length > 1 ? 's' : ''}; worst ${bad.slice(0, 3).map((x) => x[1]).join('; ')} (turn the body toward the target, lower the reach, or reduce the pose angle and rerun motion)` : 'every elbow and neck stays in a human range']);
  // 2. alive: each person, every FROZEN-second stretch: does head, chest or a hand move or turn a little?
  const frozen = [], duration = dts[to] - dts[from];
  // Duplicate one loop of indices so a quiet interval crossing the seam counts.
  const clock = [], index = [];
  const copies = duration > 0 ? 1 + Math.ceil(FROZEN / duration) : 0;
  for (let lap = 0; lap < copies; lap++) for (let i = from; i < to; i++) {
    index.push(i); clock.push(dts[i] + lap * duration);
  }
  for (const [id, { who }] of people) {
    const rests = goals.filter(g => ['sleep', 'quiet-seat'].includes(g.resting) &&
      g.still === `${who} chest` && g.t?.length === 2);
    const ks = T.flatMap((track, k) => (track.actorId ?? track.parent) === id && track.kind === 'bone' &&
      / (head|chest|right hand|left hand)$/.test(track.name) ? [k] : []);
    for (let start = 0, end = 0; start < to - from; start++) {
      while (end < clock.length && clock[end] - clock[start] < FROZEN - 1e-6) end++;
      if (end === clock.length) break;
      const window = index.slice(start, end + 1);
      if (!window.every(i => S[id][i] && S[id][i][7] > 1e-6)) continue;
      if (window.every(i => rests.some(g => dts[i] >= g.t[0] && dts[i] <= g.t[1]))) continue;
      const visible = ks.filter(k => window.every(i => S[k][i]));
      if (!visible.length) {
        frozen.push(`${who} has no continuously tracked head, chest or hand at t+${r2(clock[start])}; check bone names and visibility`);
        break;
      }
      const moves = visible.some(k => {
        for (let l = 0; l < window.length; l++) for (let n = l + 1; n < window.length; n++) {
          const p = S[k][window[l]], q = S[k][window[n]];
          if (Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]) > STILL_U ||
              ang(p, q) > STILL_DEG) return true;
        }
        return false;
      });
      if (!moves) {
        frozen.push(`${who} is still at t+${r2(clock[start])}–${r2(clock[end])} (loop seconds); check the intended pose or add a glance in that interval`);
        break;
      }
    }
  }
  res.push([!frozen.length, `alive: nobody stands frozen for ${FROZEN} s (a breath, a glance, a weight shift: kit a.alive)`, frozen.length ? `${frozen.join('; ')} (nothing of them moves ${STILL_U}u or turns ${STILL_DEG}°)` : 'no frozen interval found outside declared rest holds']);
  // 3. steady: no head swinging along with a quick back and forth
  const swings = headSwings([...people.values()], S, T, dts, from, to);
  res.push([!swings.length, 'heads stay steady: nobody\'s head swings along with something going quickly back and forth', swings.length ? swings.map((w) => `${w.who}'s head swings ${w.n} times in time with ${w.thing} (up to ${w.deg}° each, t+${r2(w.t0)}-${r2(w.t1)}): look at a fixed point, the middle of its path, not at the thing itself`).join('; ') : 'no head swings along with a thing']);
  return res;
}

// goal looks: the face toward a thing
export function looksGoal(g, r, S, T, dts) {
  const label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`, max = g.max ?? 30;
  if (!Array.isArray(g.t) || g.t.length !== 2 || !g.t.every(Number.isFinite) ||
      g.t[0] > g.t[1] || g.t[0] < 0 || g.t[1] > (r.loop ?? dts.at(-1)) + 1e-6 ||
      !(Number.isFinite(max) && max >= 0 && max <= 180))
    return [false, label, 'give an ordered in-loop window and max between 0 and 180 degrees'];
  const p = [...new Set(r.samples.flatMap((s) => (s.body ?? []).map((b) => b.who)))];
  if (!p.includes(g.looks)) return [false, label, `${g.looks} is not a person here (people: ${p.join(', ') || 'none'})`];
  const targetName = String(g.at ?? '').toLowerCase();
  const matches = T.flatMap((track, i) => track.name.toLowerCase() === targetName ? [i] : []);
  // A named wrapper and its same-name children represent one target.
  const roots = matches.filter(i => {
    for (let p = T[i].parent; p != null; p = T[p].parent) if (matches.includes(p)) return false;
    return true;
  });
  if (roots.length !== 1)
    return [false, label, `give one exact target name for "${g.at}"; check the seat map`];
  const k = roots[0];
  let worst = 0, wt = null, count = 0;
  for (let i = 0; i < dts.length; i++) {
    if (dts[i] < g.t[0] - 1e-6 || dts[i] > g.t[1] + 1e-6) continue;
    const sample = r.samples[i], sources = (sample.body ?? []).filter(x => x.who === g.looks);
    const b = sources[0], row = sample.row.find(x => x[0] === k);
    if (sources.length !== 1 || !b?.face || !(S[b.id]?.[i]?.[7] > 1e-6) || !(S[k]?.[i]?.[7] > 1e-6))
      return [false, label, `t+${r2(dts[i])}: show one named viewer and the target for the full hold; check the face reference`];
    let point = S[k][i];
    if (T[k].kind === 'body') {
      point = sample.body.find(x => x.id === k)?.head;
      // Animal rigs can expose a tracked head without a human body record.
      if (!point) point = S[T.findIndex(tr => (tr.actorId ?? tr.parent) === k && tr.name.endsWith(' head'))]?.[i];
    } else if (row?.length >= 16) {
      point = [0, 1, 2].map(j => (row[10+j] + row[13+j]) / 2);
    }
    if (!point) return [false, label, 'name a measurable head or a visible named part of the target'];
    const d = [0, 1, 2].map(j => point[j] - b.head[j]);
    const n = Math.hypot(...d) * Math.hypot(...b.face);
    if (!(n > 1e-8)) return [false, label, 'the viewing ray has no direction; separate the head and target'];
    const cosine = d.reduce((sum, x, j) => sum + x * b.face[j], 0) / n;
    const a = Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
    count++;
    if (a > worst) { worst = a; wt = dts[i]; }
  }
  if (!count) return [false, label, 'no samples in the hold; widen it or sample more often'];
  return [worst <= max, label, `${g.looks}'s face is up to ${Math.round(worst)}° off ${g.at}${wt != null ? ` (worst near t+${r2(wt)})` : ''} (${count} samples, needs ≤ ${max}°; face the target or move the hold inside the gaze ramp)`];
}
