// The checks behind scripts/scene-lint.mjs, on a scene file's text (tests feed it snippets). Each finding:
// { level: 'ERROR' | 'WARN', line, text }. Text-based on purpose: quick, and the rules are the ones a reviewer applies
// by reading the code.
const MARK = /\b(top of the head|head \(middle\)|head|eyes|face|neck|shoulder|chest|hips|knee|foot|hand)$/i;
const PEOPLE = /^(ground|floor|guy\d?|gal\d?|grandpa|grandma|kimono(Man)?|doctor(Woman)?|chef|suit(Man|Woman)|worker|kit person|kanji|meaning label|man|woman|kid|boy|girl)$/i;
const GESTURES = 'grip|hold|handTo|turn|toMouth|sip|toEar|cupEar|shadeEyes|wave|point|holdOut|bow|nod|shake|write|wear|onEyes|carry|face';

// the body of the first step function after `from` (step(t) {, step(t, dt) {, step: (t) => {, step = function (t) {),
// by matching braces (the text it gets has its strings blanked, so a brace inside a string doesn't count)
function stepBody(src, from = 0) {
  const m = /\bstep\s*(?:[:=]\s*(?:function\s*)?)?\(\s*[\w$,\s]*\)\s*(?:=>\s*)?\{/g; m.lastIndex = from;
  const s = m.exec(src); if (!s) return null;
  let depth = 0, i = s.index + s[0].length - 1;
  for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}' && --depth === 0) break; }
  return { start: s.index + s[0].length, end: i };
}
const lineOf = (src, i) => src.slice(0, i).split('\n').length;
// the names a declaration list declares ("a = 1, b = f(x, y), c"): split at commas outside brackets
function declared(list) {
  const parts = []; let depth = 0, cur = '';
  for (const c of list) { if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--; if (c === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += c; }
  parts.push(cur);
  return parts.map((x) => x.trim().match(/^([A-Za-z_$][\w$]*)/)?.[1]).filter(Boolean);
}

// the scene function a type is registered to (SCENES = { 'q-x': fn }), as [start, end] in the text
function sceneRegion(code, type) {
  const fn = code.match(new RegExp(`['"]${type}['"]\\s*:\\s*([A-Za-z_$][\\w$]*)`))?.[1];
  const m = fn && new RegExp(`function\\s+${fn}\\s*\\(`).exec(code);
  if (!m) return null;
  let i = code.indexOf('{', m.index), depth = 0;
  for (; i < code.length; i++) { if (code[i] === '{') depth++; else if (code[i] === '}' && --depth === 0) break; }
  return [m.index, i + 1];
}

export function lintScene(src, { goals = [], type = null } = {}) {
  const out = [], add = (level, i, text) => out.push({ level, line: lineOf(src, i), text });
  let code = src.replace(/\/\/[^\n]*/g, (c) => ' '.repeat(c.length)).replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));   // comments blanked, offsets kept
  // a card's own scene only (a theme file holds many): everything else blanked, the module's top lines (imports,
  // constants) kept for the names
  const reg = type && sceneRegion(code, type);
  const firstFn = code.search(/\bfunction\s/);
  if (reg) code = [...code].map((c, i) => (c === '\n' || (i >= reg[0] && i < reg[1]) || (firstFn > 0 && i < firstFn) ? c : ' ')).join('');
  // strings and templates blanked too (offsets kept) for the brace counting and the code rules; `full` keeps them for names
  const full = code;
  code = code.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g, (q) => q[0] + q.slice(1, -1).replace(/[^\n]/g, ' ') + q[0]);
  const each = (re, f) => { re.lastIndex = 0; let m; while ((m = re.exec(code))) f(m); };

  // 1. the same frame every time
  each(/\b(Math\.random|Date\.now|performance\.now|new Date)\b/g, (m) => add('ERROR', m.index, `${m[1]}: a frame must be a function of t alone (use rand(i, k) from timeline.js for fixed random numbers)`));
  // 2. state kept between frames: a `let` outside step() that step() assigns
  for (let from = 0, b; (b = stepBody(code, from)); from = b.end) {
    // (outside step: back to the previous step's end, so another scene in the same file doesn't count)
    const before = code.slice(from, b.start), body = code.slice(b.start, b.end);
    const outer = new Set(); for (const m of before.matchAll(/(?<!for\s*\(\s*)\blet\s+([^;]+);/g)) for (const part of m[1].split(',')) { const n = part.trim().match(/^([A-Za-z_$][\w$]*)/)?.[1]; if (n) outer.add(n); }
    const inner = new Set([...body.matchAll(/\b(?:let|const|var)\s+([^;]+)/g)].flatMap((m) => declared(m[1])));
    for (const n of outer) if (!inner.has(n)) { const r = new RegExp(`(^|[^.\\w$])${n.replace('$', '\\$')}\\s*(\\+\\+|--|[-+*/]?=(?!=))`, 'g'); let m; while ((m = r.exec(body))) add('ERROR', b.start + m.index, `step() changes \`${n}\`, declared outside it: the scene then depends on the frames before (seek(t) must give the same frame every time)`); }
    // 3. clips switched in one frame
    const clips = {};
    // (clip names are inside strings, blanked in `code`: read them from `full`, same offsets)
    const fbody = full.slice(b.start, b.end);
    for (const m of fbody.matchAll(/\b([A-Za-z_$][\w$]*)\.pose(Blend)?\(\s*([^,)]+)/g)) { const c = (clips[m[1]] ??= { at: b.start + m.index, set: new Set() }); if (!m[2]) c.set.add(m[3].trim()); }
    for (const [who, c] of Object.entries(clips)) {
      const ternary = [...c.set].some((x) => /\?/.test(x));
      if ((c.set.size > 1 || ternary) && !new RegExp(`\\b${who}\\.poseBlend\\(`).test(body)) add('WARN', c.at, `${who} switches clips (${[...c.set].join(' / ')}) with no poseBlend: the feet and hands jump in one frame. Blend over ~0.25 s: ${who}.poseBlend(a, ta, b, tb, k)`);
    }
    // 4. gestures before the pose (pose() resets the bones, so an earlier gesture is lost)
    for (const [who, c] of Object.entries(clips)) {
      const g = new RegExp(`\\b${who}\\.(${GESTURES})\\(`, 'g'); let m;
      while ((m = g.exec(body))) if (b.start + m.index < c.at) { add('WARN', b.start + m.index, `${who}.${m[1]}() comes before ${who}.pose(): pose() resets the bones, so call it first`); break; }
    }
  }
  // 5. beats that run past the loop
  // (the loop: the number acts() gets, or the one constant it names; several different ones: no check)
  const loops = new Set([...code.matchAll(/\bacts\(\s*ctx\s*,\s*t\s*,\s*([\w.]+)\s*\)/g)].map((m) => {
    if (/^[\d.]+$/.test(m[1])) return Number(m[1]);
    const d = [...code.matchAll(new RegExp(`\\b(?:const|let)\\s+(?:[^;]*,\\s*)?${m[1]}\\s*=\\s*([^,;]+)`, 'g'))].map((x) => x[1].trim());
    return d.length === 1 && /^[\d.]+$/.test(d[0]) ? Number(d[0]) : NaN;
  }));
  const loop = loops.size === 1 && !Number.isNaN([...loops][0]) ? [...loops][0] : null;
  if (loop) {
    // (only inside a timeline(...) call's beats, so a position like pos: [5, 4] elsewhere doesn't count)
    each(/\btimeline\s*\(/g, (t0) => {
      let i = t0.index + t0[0].length, depth = 1; const from = i;
      for (; i < code.length && depth; i++) { if (code[i] === '(') depth++; else if (code[i] === ')') depth--; }
      const args = code.slice(from, i - 1);
      for (const m of args.matchAll(/\b(\w+)\s*:\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*'?\s*\w*\s*'?)?\s*\]/g)) { const end = Number(m[2]) + Number(m[3]); if (end > loop + 1e-9) add('ERROR', from + m.index, `beat ${m[1]} ends at ${Math.round(end * 100) / 100} s, after the loop's ${loop} s: it is cut off and snaps back at the wrap`); }
    });
    each(/\binOut\(\s*v\w*\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/g, (m) => { const end = Number(m[3]) + Number(m[4] ?? m[2]); if (end > loop + 1e-9) add('ERROR', m.index, `inOut(v, ${m[1]}, ${m[2]}, ${m[3]}${m[4] ? `, ${m[4]}` : ''}) is back at 0 only at ${Math.round(end * 100) / 100} s, after the loop's ${loop} s: it snaps at the wrap`); else if (Number(m[3]) < Number(m[1]) + Number(m[2]) - 1e-9) add('WARN', m.index, `inOut(v, ${m[1]}, ${m[2]}, ${m[3]}): it starts going back (${m[3]}) before it is all the way up (${Math.round((Number(m[1]) + Number(m[2])) * 100) / 100})`); });
    each(/\bbetween\(\s*v\w*\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g, (m) => { if (Number(m[2]) > loop + 1e-9) add('ERROR', m.index, `between(v, ${m[1]}, ${m[2]}) ends after the loop's ${loop} s: it never reaches 1 and snaps back at the wrap`); });
  }
  // 6. u twice
  each(/\bu\s*\*\s*u\b|\*\s*u\s*\)\s*\*\s*u\b/g, (m) => add('WARN', m.index, 'u times u: a length scaled by u twice (plan 026 grip radius); convert plan numbers to world units once'));
  // names that already hold world lengths: constants scaled by u, and points from the scene (a.at, a.local, positions)
  const scaled = new Set([...code.matchAll(/\bconst\s+([^;]+);/g)].flatMap((m) => m[1].split(/,(?![^(\[]*[)\]])/).map((d) => d.match(/^\s*([A-Za-z_$][\w$]*)\s*=\s*([^]*)$/)).filter((d) => d && /\*\s*u\b|\bu\s*\*/.test(d[2]) && !/=>/.test(d[2])).map((d) => d[1])));
  // (a name that is also a function's parameter somewhere is another variable there: left out)
  const params = new Set([...code.matchAll(/\(([^()]*)\)\s*=>|\b([A-Za-z_$][\w$]*)\s*=>|function\s*[\w$]*\s*\(([^)]*)\)/g)].flatMap((m) => (m[1] ?? m[2] ?? m[3]).match(/[A-Za-z_$][\w$]*/g) ?? []));
  const param = (n) => params.has(n);
  const decls = {}; for (const m of code.matchAll(/\b(?:const|let|var)\s+([^;]+)/g)) for (const n of declared(m[1])) decls[n] = (decls[n] ?? 0) + 1;
  for (const n of scaled) {
    if (param(n) || decls[n] > 1) continue;   // (declared more than once: a different variable elsewhere)
    const r = new RegExp(`(?<![.\\w$])${n}\\s*\\*\\s*u\\b|\\([^()]*(?<![.\\w$])${n}\\b[^()]*\\)\\s*\\*\\s*u\\b`, 'g'); let m;
    while ((m = r.exec(code))) add('WARN', m.index, `\`${n}\` is already scaled by u where it is set, and here it is multiplied by u again (plan 026's grip radius)`);
  }
  const world = new Set([...code.matchAll(/\b(?:const|let)?\s*([A-Za-z_$][\w$]*)\s*=\s*[^;=]*(?:\.at\(|\.local\(|getWorldPosition|worldToLocal|\.position\.clone\()/g)].map((m) => m[1]));
  for (const m of code.matchAll(/\b([A-Za-z_$][\w$]*)\.set\([^;]*\.add\(\s*\w+\.position\s*\)/g)) world.add(m[1]);
  for (const n of world) {
    const r = new RegExp(`\\b${n}\\.[xyz]\\s*\\*\\s*u\\b|B\\.maxX\\s*\\+\\s*\\(?\\s*${n}\\.[xyz]|floor\\s*\\+\\s*\\(?\\s*${n}\\.y`, 'g'); let m;
    while ((m = r.exec(code))) add('WARN', m.index, `\`${n}\` is a point in the scene already (world units, kanji edge and floor included): ${m[0].trim()} scales or shifts it again (plan 030: the rain missed the canopy)`);
  }
  each(/[^\n]*\bB\.maxX\b[^\n]*/g, (m) => { if (/\.(at|local|getWorldPosition|worldToLocal)\(|\bpos(ition)?\.[xyz]\b/.test(m[0]) && !/\bconst\s+\w+\s*=\s*B\.maxX\b/.test(m[0])) add('WARN', m.index, 'B.maxX on the same line as a world position (a.at, a.local, getWorldPosition, .position): is the kanji edge added twice? (plan 030)'); });
  // 6b. a lerp with no amount: the point becomes NaN and whatever uses it vanishes (186: 10 minutes lost)
  // 6c. hands and eyes given a point of the scene's group: they need world points (186: both rounds lost to it)
  const closeAt = (i) => { let depth = 0; for (; i < code.length; i++) { if ('([{'.includes(code[i])) depth++; else if (')]}'.includes(code[i]) && --depth === 0) return i; } return code.length; };
  const argsOf = (open) => { const end = closeAt(open), parts = []; let depth = 0, cur = '', at = open + 1; for (let i = open + 1; i < end; i++) { const c = code[i]; if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--; if (c === ',' && !depth) { parts.push({ text: cur, at }); cur = ''; at = i + 1; } else cur += c; } parts.push({ text: cur, at }); return parts; };
  each(/\.lerp\s*\(/g, (m) => { const a = argsOf(m.index + m[0].length - 1); if (a.length === 1 && a[0].text.trim() && !a[0].text.trim().startsWith('...')) add('ERROR', m.index, '.lerp(point) has no amount, so the result is NaN and the thing it places vanishes: .lerp(point, amount). (Check the brackets: the amount may be inside the wrong call.)'); });
  const LOCAL = /\bnew\s+THREE\.Vector3\s*\(\s*[^;]*\b(?:B|box)\.maxX\b/, WORLD = /\b(localToWorld|toWorld|getWorldPosition)\s*\(|\.(at|local|fist|fistMid)\s*\(/;
  const localFns = new Set(), localVars = new Set();
  each(/\b([A-Za-z_$][\w$]*)\s*=\s*\(([^()]*)\)\s*=>\s*/g, (m) => { let i = m.index + m[0].length, depth = 0; const from = i; for (; i < code.length; i++) { if ('([{'.includes(code[i])) depth++; else if (')]}'.includes(code[i])) { if (!depth) break; depth--; } else if ((code[i] === ';' || code[i] === ',') && !depth) break; } const body = code.slice(from, i); if (!WORLD.test(body) && (LOCAL.test(body) || [...localFns].some((f) => new RegExp(`(?<![.\\w$])${f}\\s*\\(`).test(body)))) localFns.add(m[1]); });
  each(/\{[^{}]*\}\s*=\s*places\s*\(/g, (m) => { if (/\bL\b(?!\s*:)/.test(m[0])) localFns.add('L'); for (const x of m[0].matchAll(/\bL\s*:\s*([A-Za-z_$][\w$]*)/g)) localFns.add(x[1]); });
  const isLocal = (x) => !WORLD.test(x) && (LOCAL.test(x) || [...localFns].some((f) => new RegExp(`(?<![.\\w$])${f}\\s*\\(`).test(x)) || [...localVars].some((v) => new RegExp(`(?<![.\\w$])${v}(?![\\w$]|\\s*[:(]|\\.[xyz]\\b)`).test(x)));
  // (a name converted in place, group.localToWorld(p), or declared twice, is left out)
  each(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*([^;]*)/g, (m) => { if (decls[m[1]] === 1 && !param(m[1]) && !new RegExp(`localToWorld\\(\\s*${m[1]}\\s*\\)`).test(code) && !/=>/.test(m[2]) && isLocal(m[2].split(/,\s*[A-Za-z_$][\w$]*\s*=/)[0])) localVars.add(m[1]); });
  const fixW = 'Make it with W from places(stage, group) (helpers.js: L for .position, W for hands and looks), or wrap it: toWorld(point)';
  each(/\b([A-Za-z_$][\w$]*)\.(handTo|grip|point|write)\s*\(/g, (m) => { const a = argsOf(m.index + m[0].length - 1)[1]; if (a && isLocal(a.text)) add('ERROR', m.index, `${m[1]}.${m[2]}() gets a point of the scene's group (${a.text.trim().slice(0, 50)}), but hands need a world point: the reach misses by the group's offset. ${fixW}`); });
  each(/\blook\s*:\s*/g, (m) => { let i = m.index + m[0].length, depth = 0; const from = i; for (; i < code.length; i++) { if ('([{'.includes(code[i])) depth++; else if (')]}'.includes(code[i])) { if (!depth) break; depth--; } else if (code[i] === ',' && !depth) break; } const x = code.slice(from, i); if (isLocal(x)) add('ERROR', m.index, `look: gets a point of the scene's group (${x.trim().slice(0, 50)}), but a look needs a world point: the head turns the wrong way. ${fixW}`); });
  // 7. home-made random numbers
  each(/\b(?:const|let|function)\s+(rnd|rand|random|hash|noise|prng|seeded)\w*\b\s*(?:=|\()/gi, (m) => add('WARN', m.index, `a home-made random number (${m[1]}): use rand(i, k) from timeline.js with a different k for x, z and the phase (plan 025: the rain lined up)`));
  // 8. props the goals name that the code never names
  // (the whole file, helpers included; a name set from an expression (i ? 'lensR' : 'lensL', `lens${i}`) counts by any
  // string in the file, and then a missing one is only a warning: the goals check itself will say if it is really missing)
  const named = new Set([...src.matchAll(/\.name\s*=\s*['"`]([^'"`]+)['"`]|\bname\s*:\s*['"`]([^'"`]+)['"`]/g)].map((m) => (m[1] ?? m[2]).toLowerCase()));
  const strings = new Set([...src.matchAll(/'([^'\n]+)'|"([^"\n]+)"|`([^`$]+)`/g)].map((m) => (m[1] ?? m[2] ?? m[3]).toLowerCase()));
  const literal = (x) => /^\s*(['"])[^'"]*\1\s*$/.test(x);
  const dynamic = [...src.matchAll(/\.name\s*=(?!=)\s*([^;\n]+)/g)].some((m) => !literal(m[1])) || [...src.matchAll(/\bname\s*:\s*([^,}\n]+)/g)].some((m) => !literal(m[1]));
  const refs = new Set();
  for (const g of goals) for (const k of ['point', 'near', 'offset', 'from', 'visible', 'big', 'faces', 'rests', 'fits', 'clear', 'count', 'moves', 'turns', 'still', 'sees', 'spread', 'under', 'pool']) {
    const v = g[k]; if (typeof v === 'string') refs.add(v);
  }
  for (const g of goals) for (const v of [g.apart ?? []].flat()) if (typeof v === 'string') refs.add(v);
  for (const r of refs) {
    const n = r.toLowerCase().trim(); if (MARK.test(n) || PEOPLE.test(n) || /^[\w ]+ (eyes|face)$/.test(n)) continue;
    if (/^[a-z]+\d?$/i.test(n) && new RegExp(`(actor|person|createModel)\\(\\s*['"\`]${n}['"\`]`, 'i').test(code)) continue;
    if ([...named].some((x) => x === n || x.includes(n))) continue;
    if (dynamic && [...strings].some((x) => x === n || x.includes(n))) continue;
    add(dynamic ? 'WARN' : 'ERROR', 0, `the goals name "${r}" but no prop is named that in this file (mesh.name = '${r}'): goals and the measuring tools find things by name`);
  }
  return out.filter((r, i) => out.findIndex((x) => x.line === r.line && x.text === r.text) === i).sort((a, b) => a.line - b.line);
}
