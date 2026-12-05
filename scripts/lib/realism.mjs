// "Does it move like the real thing?" as numbers, for scripts/motion.mjs (scripts/lib/motion.mjs calls it). Rules that
// hold for every card, whatever the action:
//   caused: a thing lying on the ground (not carried, worn, flying, an animal or a vehicle model) slides along it only
//           while something moving pushes it from behind (a hand may also pull it); a heap's pieces each, and they push
//           each other on. Things in the air (thrown, blown) and things swinging on a hinge are left out.
//           (A scene marks a thing that really moves by itself: mesh.userData.moves = 'a spring pulls the door shut'.)
//   effort: when a hand moves a held thing a long way, the body works too (hips or chest move or turn with it).
//   return: a held tool used in strokes comes back between them; one that only creeps the same way in steps is no stroke.
// And goals for a verb's template (plans/qwen/verbs/*.json):
//   { "goal": "broom handle at a sweeping slant", "tilt": "handle", "min": 35, "max": 60, "t": [1, 5] }
//      the angle (°) of the thing's long axis (its own y) above the floor, at every moment
//   { "goal": "three sweeping strokes", "strokes": "bristles", "min": 3, "len": [0.12, 0.45], "t": [1, 5] }
//      back-and-forth strokes along the floor: each one out at least len[0] and at most len[1], then back
//   { "goal": "the dust ends on the pan", "in": "dust", "of": "dustpan", "min": 80, "t": [5, 5.2] }
//      % of a heap's shown pieces (or the thing's centre) over the other thing's box, seen from above, at every moment
// Input: the tracks and series from motion.mjs; B[k][i] is a prop's box [x0 y0 z0 x1 y1 z1] in u, or null.
const r2 = (v) => Math.round(v * 100) / 100;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const gap = (a, b) => Math.hypot(Math.max(0, a[0] - b[3], b[0] - a[3]), Math.max(0, a[1] - b[4], b[1] - a[4]), Math.max(0, a[2] - b[5], b[2] - a[5]));
const HAND = /(right|left) (hand|foot)$/, HANDR = 0.06;     // a hand or foot bone as a little box (the fist is about this big)
const PERSON_PART = / (head|right hand|left hand|right foot|left foot|hips|chest)$/;
export const REAL_GOAL = (g) => g && (g.tilt != null || g.strokes != null || g.in != null);

// the long axis (local y) of a turned thing: its angle above the floor in degrees
function elevation(v) {
  const [x, y, z, w] = [v[3], v[4], v[5], v[6]];
  const uy = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
  return Math.asin(Math.min(1, Math.abs(uy[1]) / Math.hypot(...uy))) * 180 / Math.PI;
}

// spans of frames where ok(i) is false, merged when under `join` s apart; each { i0, i1 }
function spans(n, bad, dts, join = 0.15) {
  const out = [];
  for (let i = 0; i < n; i++) if (bad(i)) { const l = out[out.length - 1]; if (l && dts[i] - dts[l.i1] <= join) l.i1 = i; else out.push({ i0: i, i1: i }); }
  return out;
}

export function realism(T, S, B, dts, { step, from, to }) {
  const n = dts.length, lines = [], res = [];
  const ancestor = (a, k) => { for (let p = T[k].parent; p != null; p = T[p].parent) if (p === a) return true; return false; };
  const boxAt = (j, i) => (B[j][i] ? B[j][i] : T[j].kind === 'bone' && HAND.test(T[j].name) && S[j][i] ? [S[j][i][0] - HANDR, S[j][i][1] - HANDR, S[j][i][2] - HANDR, S[j][i][0] + HANDR, S[j][i][1] + HANDR, S[j][i][2] + HANDR] : null);
  const vel = (k, i) => (S[k][i] && S[k][i - 1] ? [0, 1, 2].map((c) => (S[k][i][c] - S[k][i - 1][c]) / step) : null);
  const speed = (k, i) => { const v = vel(k, i); return v ? Math.hypot(...v) : 0; };
  const inLoop = (i) => i > from && i <= to;

  // 1. caused: loose things that move with nothing moving against them
  const heaps = new Set(T.filter((t) => t.kind === 'bit').map((t) => t.parent));    // a heap is judged by its pieces
  const loose = T.map((t, k) => (t.kind === 'mesh' || t.kind === 'group' || t.kind === 'thing' || t.kind === 'bit') && !t.held && !t.flies && !t.self && !t.snaps);
  // judged: a named thing (not a bare part of one) that is the outermost loose thing; pieces of a heap each
  const judged = (k) => loose[k] && !heaps.has(k) && (T[k].kind === 'bit' || !/(^|\/)#[0-9a-f]{6}$|^(mesh|group)$/.test(T[k].name) && (T[k].parent == null || !loose[T[k].parent]));
  // only a thing lying on the ground and sliding along it needs a push (a thing in the air may be thrown, blown or fly)
  const onGround = (b) => b && b[1] <= 0.04;
  const mid = (b) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
  // a pusher behind a thing (or a hand anywhere on it) that is moving and touching it
  const pushes = (j, k, i, v, sp) => {
    const b = boxAt(j, i), me = B[k][i]; if (!b || !me || speed(j, i) < 0.02 || gap(me, b) > 0.02) return false;
    if (T[j].kind === 'bone') return true;
    const cj = mid(b), c = mid(me);
    return ((cj[0] - c[0]) * v[0] + (cj[1] - c[1]) * v[1] + (cj[2] - c[2]) * v[2]) / sp < 0.01;
  };
  // the pieces of one heap that are pushed at frame i: by something outside the heap, or by a pushed piece behind them
  const memo = new Map();
  function pushedBits(heap, i) {
    const key = `${heap}|${i}`; if (memo.has(key)) return memo.get(key);
    const bits = T.map((t, k) => (t.kind === 'bit' && t.parent === heap && vel(k, i) && speed(k, i) >= 0.08 ? k : -1)).filter((k) => k >= 0), done = new Set();
    for (const k of bits) { const v = vel(k, i), sp = speed(k, i); for (let j = 0; j < T.length; j++) if (j !== k && !(T[j].kind === 'bit' && T[j].parent === heap) && !ancestor(j, k) && pushes(j, k, i, v, sp)) { done.add(k); break; } }
    for (let grew = true; grew;) { grew = false; for (const k of bits) if (!done.has(k) && [...done].some((j) => pushes(j, k, i, vel(k, i), speed(k, i)))) { done.add(k); grew = true; } }
    memo.set(key, done); return done;
  }
  const uncaused = [];
  T.forEach((t, k) => {
    if (!judged(k)) return;
    const bad = (i) => {
      if (!inLoop(i)) return false;
      const v = vel(k, i); if (!v) return false;
      const sp = Math.hypot(...v); if (sp < 0.08) return false;
      if (Math.abs(v[1]) > 0.5 * Math.hypot(v[0], v[2])) return false;                // rising or falling, not sliding
      if (!onGround(B[k][i]) || !onGround(B[k][i - 1])) return false;
      // (a thing swinging on a hinge, a door or a lid, turns more than it slides: that is not sliding)
      const qa = S[k][i - 1], qb = S[k][i], turn = 2 * Math.acos(Math.min(1, Math.abs(qa[3] * qb[3] + qa[4] * qb[4] + qa[5] * qb[5] + qa[6] * qb[6]))) * 180 / Math.PI / step;
      if (turn > 30) return false;
      const p = T[k].parent;                                  // carried by what it hangs on (when that isn't loose itself)
      if (p != null && !loose[p]) { const vp = vel(p, i); if (vp && Math.hypot(v[0] - vp[0], v[1] - vp[1], v[2] - vp[2]) < 0.3 * sp) return false; }
      const me = B[k][i]; if (!me || Math.hypot(me[3] - me[0], me[4] - me[1], me[5] - me[2]) < 0.02) return false;   // (shrunk away)
      if (t.kind === 'bit') return !pushedBits(T[k].parent, i).has(k);
      // a hand may pull; a thing pushes, so it must be behind what it moves (not ahead of it, dragging it along)
      for (let j = 0; j < T.length; j++) if (j !== k && !ancestor(j, k) && !ancestor(k, j) && pushes(j, k, i, v, sp)) return false;
      return true;
    };
    for (const s of spans(n, bad, dts)) {
      if (dts[s.i1] - dts[s.i0] < 0.1) continue;
      const a = S[k][s.i0 - 1] ?? S[k][s.i0], b = S[k][s.i1], mv = dist(a, b);
      if (mv < 0.02) continue;
      // the nearest moving thing in the middle of it, to say what should be pushing
      const im = Math.round((s.i0 + s.i1) / 2); let near = null, ng = 9;
      for (let j = 0; j < T.length; j++) {
        if (j === k || ancestor(j, k) || ancestor(k, j) || T[j].kind === 'bit' || PERSON_PART.test(T[j].name) && !HAND.test(T[j].name)) continue;
        const bb = boxAt(j, im), me = B[k][im]; if (!bb || !me) continue;
        const g = gap(me, bb); if (g < ng && speed(j, im) >= 0.02) { ng = g; near = T[j].name; }
      }
      uncaused.push({ k, heap: t.kind === 'bit' ? t.parent : null, mv, t0: dts[s.i0], t1: dts[s.i1], near, ng, dragged: near && ng <= 0.02 });
      break;
    }
  });
  // one line per heap (how many pieces are dragged behind a pusher, how many move with nothing near them) or thing
  const said = [], heapsSeen = new Map();
  for (const x of uncaused) {
    if (x.heap == null) { said.push(`${T[x.k].name} moves ${r2(x.mv)}u at t+${r2(x.t0)}-${r2(x.t1)} with nothing pushing it${x.near ? ` (nearest moving thing: ${x.near}, ${r2(x.ng)}u away${x.dragged ? ', touching it but ahead of it: it drags the thing along instead of pushing it from behind' : ': to push it, it must touch it from behind, gap ≤ 0.02u'})` : ''}`); continue; }
    const h = heapsSeen.get(x.heap) ?? { dragged: [], far: [], near: x.near }; heapsSeen.set(x.heap, h);
    (x.dragged ? h.dragged : h.far).push(x);
  }
  for (const [heap, h] of heapsSeen) {
    const all = [...h.dragged, ...h.far], t0 = Math.min(...all.map((x) => x.t0)), t1 = Math.max(...all.map((x) => x.t1)), name = heap != null ? T[heap].name : 'heap';
    said.push(`${all.length} pieces of the ${name} move at t+${r2(t0)}-${r2(t1)} with nothing pushing them: ${h.dragged.length ? `${h.dragged.length} touch the ${h.dragged[0].near} but sit behind or inside it (dragged along; pushed pieces must be ahead of it)` : ''}${h.dragged.length && h.far.length ? ', ' : ''}${h.far.length ? `${h.far.length} are too far from anything moving (up to ${r2(Math.max(...h.far.map((x) => x.ng)))}u; a piece moves only when the pusher or a pushed piece touches it from behind)` : ''}. Move each piece only when the pusher's front edge reaches it, and leave the rest where they lie`);
  }
  res.push([!said.length, 'nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it', said.length ? said.slice(0, 4).join('; ') + (said.length > 4 ? ` (and ${said.length - 4} more)` : '') : 'every move has a cause']);

  // 2. effort: a hand that moves a held thing a long way, and what the body does meanwhile
  const people = T.map((t, k) => (t.kind === 'body' ? k : null)).filter((k) => k != null), lazy = [];
  for (const P of people) {
    const who = T[P].name, part = (m) => T.findIndex((t) => t.kind === 'bone' && t.name === `${who} ${m}`);
    const hips = part('hips'), chest = part('chest');
    for (const side of ['right hand', 'left hand']) {
      const h = part(side); if (h < 0) continue;
      // frames where this hand is on a held thing (its box within the fist's reach)
      const onTool = (i) => T.some((t, j) => t.held && B[j][i] && S[h][i] && gap(B[j][i], boxAt(h, i)) <= 0.01);
      // the hand's strokes: runs of steady motion; each judged by how far the hand went and how far the body went
      const moving = (i) => inLoop(i) && speed(h, i) > 0.15 && onTool(i);
      for (const s of spans(n, moving, dts, 0.1)) {
        const a = S[h][s.i0 - 1] ?? S[h][s.i0], b = S[h][s.i1], hand = dist(a, b);
        if (hand < 0.12) continue;
        let body = 0, turn = 0;
        for (const q of [hips, chest]) {
          if (q < 0 || !S[q][s.i0] || !S[q][s.i1]) continue;
          for (let i = s.i0; i <= s.i1; i++) if (S[q][i]) { body = Math.max(body, dist(S[q][s.i0], S[q][i])); const d = Math.abs(S[q][s.i0][3] * S[q][i][3] + S[q][s.i0][4] * S[q][i][4] + S[q][s.i0][5] * S[q][i][5] + S[q][s.i0][6] * S[q][i][6]); turn = Math.max(turn, 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI); }
        }
        if (body < 0.2 * hand && turn < 8) lazy.push(`${who}'s ${side} moves the ${T.find((t, j) => t.held && B[j][s.i1] && S[h][s.i1] && gap(B[j][s.i1], boxAt(h, s.i1)) <= 0.01)?.name ?? 'held thing'} ${r2(hand)}u at t+${r2(dts[s.i0])}-${r2(dts[s.i1])} while the hips and chest move ${r2(body)}u and turn ${Math.round(turn)}° (needs ≥ ${r2(0.2 * hand)}u or ≥ 8°: lean, bend or turn into it)`);
      }
    }
  }
  res.push([!lazy.length, 'the body works with the hands: a long move of a held thing comes with the hips or chest moving', lazy.length ? lazy.slice(0, 3).join('; ') + (lazy.length > 3 ? ` (and ${lazy.length - 3} more)` : '') : 'every long move of a held thing has the body in it']);

  // 3. return: a held tool's moves along the floor; three or more the same way with no way back between is a creep
  const creeps = [];
  T.forEach((t, k) => {
    if (!t.held || t.flies || t.kind === 'bone') return;
    if (t.parent != null && T[t.parent].held) return;                    // judged once, by its outermost held group
    const mv = spans(n, (i) => inLoop(i) && Math.hypot(...(vel(k, i) ?? [0, 0, 0]).filter((_, c) => c !== 1)) > 0.03, dts, 0.12)
      .map((s) => { const a = S[k][s.i0 - 1] ?? S[k][s.i0], b = S[k][s.i1]; return { s, d: [b[0] - a[0], b[2] - a[2]] }; })
      .filter((m) => Math.hypot(...m.d) >= 0.015);
    let run = [];
    const flush = () => { if (run.length >= 3) creeps.push(`${t.name} moves the same way ${run.length} times in a row (t+${run.map((m) => r2(dts[m.s.i0])).join(', t+')}) and never back: a stroke goes out and comes back`); run = []; };
    for (const m of mv) {
      const l = run[run.length - 1], c = l ? (l.d[0] * m.d[0] + l.d[1] * m.d[1]) / (Math.hypot(...l.d) * Math.hypot(...m.d)) : 1;
      if (c > 0.7) run.push(m); else { flush(); run.push(m); }
    }
    flush();
  });
  res.push([!creeps.length, 'tools go and come back: a held tool used in strokes returns between them', creeps.length ? creeps.slice(0, 3).join('; ') : 'no held thing creeps one way in steps']);
  return { lines, res };
}

// a verb template's goals: tilt and strokes
export function realGoal(g, T, S, dts, find, at, B) {
  const label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`, name = g.tilt ?? g.strokes ?? g.in, k = find(name);
  if (!g.t) return [false, label, 'needs "t": [from, to]'];
  if (k == null) return [false, label, `${name} is not in the scene`];
  const i0 = at(g.t[0]), i1 = at(g.t[1]);
  if (g.in != null) {
    const o = find(g.of); if (o == null) return [false, label, `${g.of} is not in the scene`];
    const bits = T.map((t, j) => (t.kind === 'bit' && t.parent === k ? j : -1)).filter((j) => j >= 0), who = bits.length ? bits : [k], min = g.min ?? 80;
    let worst = 101, wt = g.t[0];
    for (let i = i0; i <= i1; i++) {
      const b = B[o][i]; if (!b) continue;
      const shown = who.filter((j) => S[j][i]), inside = shown.filter((j) => S[j][i][0] >= b[0] - 0.02 && S[j][i][0] <= b[3] + 0.02 && S[j][i][2] >= b[2] - 0.02 && S[j][i][2] <= b[5] + 0.02);
      const pct = shown.length ? Math.round(100 * inside.length / shown.length) : 0; if (pct < worst) { worst = pct; wt = dts[i]; }
    }
    return [worst >= min, label, `${worst === 101 ? 'never measured' : `${worst}% of the ${T[k].name}${bits.length ? ` (${bits.length} pieces)` : ''} over the ${T[o].name} at worst (t+${r2(wt)})`} (needs ≥ ${min}%)`];
  }
  if (g.tilt != null) {
    let lo = 90, hi = 0, tlo = g.t[0], thi = g.t[0];
    for (let i = i0; i <= i1; i++) { const v = S[k][i]; if (!v) continue; const e = elevation(v); if (e < lo) { lo = e; tlo = dts[i]; } if (e > hi) { hi = e; thi = dts[i]; } }
    const min = g.min ?? 0, max = g.max ?? 90;
    return [lo >= min && hi <= max, label, `${T[k].name} is ${Math.round(lo)}°-${Math.round(hi)}° above the floor (lowest at t+${r2(tlo)}, highest at t+${r2(thi)}; needs ${min}°-${max}°)`];
  }
  // strokes: the path along the floor (x, z) projected on its main direction, then out-and-back swings counted
  const pts = []; for (let i = i0; i <= i1; i++) if (S[k][i]) pts.push([S[k][i][0], S[k][i][2]]);
  if (pts.length < 3) return [false, label, `${T[k].name} is hidden`];
  const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  let xx = 0, xz = 0, zz = 0; for (const p of pts) { const dx = p[0] - m[0], dz = p[1] - m[1]; xx += dx * dx; xz += dx * dz; zz += dz * dz; }
  const ang = 0.5 * Math.atan2(2 * xz, xx - zz), ax = [Math.cos(ang), Math.sin(ang)], x = pts.map((p) => (p[0] - m[0]) * ax[0] + (p[1] - m[1]) * ax[1]);
  // turning points with at least len[0] between them (a zigzag smaller than that is jitter)
  const [lmin, lmax] = g.len ?? [0.1, 1], turns = [x[0]];
  let dir = 0, cur = x[0];
  for (const v of x) {
    if (dir === 0) { if (Math.abs(v - x[0]) >= lmin) { dir = Math.sign(v - x[0]); cur = v; } }
    else if ((v - cur) * dir > 0) cur = v;
    else if ((cur - v) * dir >= lmin) { turns.push(cur); dir = -dir; cur = v; }
  }
  if (dir) turns.push(cur);
  const legs = turns.slice(1).map((v, i) => Math.abs(v - turns[i])), strokes = Math.floor(legs.length / 2), long = legs.filter((l) => l > lmax);
  const min = g.min ?? 2;
  return [strokes >= min && !long.length, label, `${T[k].name} makes ${strokes} back-and-forth stroke${strokes === 1 ? '' : 's'} (legs ${legs.map(r2).join(', ') || 'none'}u; needs ≥ ${min}, each ${lmin}-${lmax}u)${long.length ? `; ${long.length} too long` : ''}`];
}
