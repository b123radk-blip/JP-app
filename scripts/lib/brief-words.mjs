// Literal briefs (brad, 2026-12-07: "structure the instructions so they're literal and factual"): Qwen builds exactly
// what the words say, so a brief line must say a shape, not a feeling. Run on object briefs (an object task's "What it
// must have" list, a plan's objects.json what / tell / mustHave / details). Pure: briefWords({ what, tell, must, details })
// -> [{ level, msg, fix }].
// - ERROR: a drawn picture of a creature or a scene on the object (133b's printed dog read as a cat); WARN for other
//   pictures, text and logos
// - ERROR: a soft word ("drooping corners", "soft wrinkles", "natural", "realistic"): say the shape it means
// - WARN: a must-have part with no shape word (a box, slab, disc, cylinder, cone, sphere, ring, rod ...)
// - WARN: a must-have part with no number (a size, a fraction of the whole, a count)
const SOFT = /\b(soft(ly)?|droop\w*|floppy|loose(ly)?|limp|wrinkl\w*|crumpl\w*|crinkl\w*|fluffy|fuzzy|furry|messy|natural(ly)?|realistic(ally)?|organic|nice(ly)?|cute|pretty|beautiful|detailed|intricate|subtle|irregular|random(ly)?|casual(ly)?|drap\w*|billow\w*|flowing|dangling)\b/i;
const PICTURE = /\b(picture|photo(graph)?|image|drawing|illustration|print(ed)?|logo|text|letters?|writing|words?|label with|painted on|pattern of)\b/i;
const SHAPE = /\b(box(es)?|slab|block|brick|disc|disk|cylinders?|cyl|tube|rod|bar|pole|stick|post|cone|sphere|ball|dome|hemisphere|ring|torus|hoop|loop|arch|plate|panel|sheet|board|strip|stripe|band|wedge|prism|triangle|rectangle|square|circle|oval|ellipse|lathe|S\.poly|roundRect|poly|frame|rim|lip|knob|handle|leg|legs|wheel|wheels|spout|lid|tile|cube|pyramid|blade|bristles|cord|rope|chain|line|lines|dot|dots|spoke|spokes|pane|panes|window|windows|cap|button|buttons|hook|tray|bowl|cup|pad|cushion|stem|petals?|leaf|leaves|trunk|crown|roof|wall|door|step|steps|shelf|drawer|screen|lens|strap|beam|cross|fin|ear|ears|eye|eyes|nose|tail|slats?|seat|backrest|shaft|tip|cover|pages?|edges?|ledge|sill|notch|cuffs?|hem|collar|sleeves?|pockets?|body|marks?|arm|joint|bulb|flap|buckle|doorway|opening|surface|base|top|bottom|side|sides|layer|cuboid|semicircle|curve|spike|teeth|slot|hole|grille|vent|lamp|light|lights|bumper|mirror|pedals?|saddle|chainring|crank|chimney|awning|sign|pot)\b/i;
const CREATURE = /\b(dog|cat|shiba|animal|bird|fish|person|people|man|woman|girl|boy|child|flower|tree|sun|sky|hill|mountain|house|car|scene|landscape|character)\b/i;
const NUMBER = /\d|\b(half|third|quarter|twice|double|one|two|three|four|five|six|eight|ten|full|whole)\b/i;
const SOFT_OK = /\b(soft[- ]?drink|natural size|word card)\b/i;

export function briefWords({ what = '', tell = '', must = [], details = [] } = {}) {
  const out = [], say = (level, msg, fix) => out.push({ level, msg, fix });
  const lines = [['what', what], ['tell', tell], ...must.map((m, i) => [`must-have ${i + 1}`, m]), ...details.map((d, i) => [`detail ${i + 1}`, d])].filter(([, t]) => t);
  for (const [where, t] of lines) {
    const soft = !SOFT_OK.test(t) && t.match(SOFT)?.[0];
    if (soft) say('error', `${where} says "${soft}": a builder who follows every word can't build a feeling ("${t.slice(0, 80)}")`, `say the shape instead: e.g. "four thin triangles hanging 0.3 of the pad's height down its sides" (a shape, a size, where)`);
    const pic = t.match(PICTURE)?.[0], who = t.match(CREATURE)?.[0];
    if (pic && who) say('error', `${where} asks for a drawn ${who.toLowerCase()} ("${pic.toLowerCase()}") on the object ("${t.slice(0, 80)}"): a flat drawing of a creature or a scene made of shapes reads as a blob at the learner's seat (133b's dog read as a cat)`, 'drop the drawing (a plain coloured panel), or make the thing itself its own object beside it; if the card needs a picture, say so to Opus in the plan\'s notes');
    else if (pic) say('warn', `${where} asks for a drawn "${pic.toLowerCase()}" ("${t.slice(0, 80)}")`, 'say it as plain shapes (a row of 3 dark bars, a gold disc), or drop it');
  }
  must.forEach((m, i) => {
    if (!SHAPE.test(m)) say('warn', `must-have ${i + 1} names no shape ("${m.slice(0, 80)}")`, 'start with the shape: a box / slab / disc / cylinder / cone / sphere / ring / rod ..., then its colour, size and where it sits');
    else if (!NUMBER.test(m)) say('warn', `must-have ${i + 1} has no number ("${m.slice(0, 80)}")`, 'give a size, a fraction of the whole ("0.4 of the height") or a count');
  });
  return out;
}
// an object task file's brief (the lines the builder and the read-back see)
export function briefOfTask(text) {
  const what = text.match(/^What:\s*(.+)$/m)?.[1] ?? '';
  const must = (text.match(/\*\*What it must have\*\*[^\n]*\n((?:\s*-\s.*\n?)+)/)?.[1] ?? '').split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  const tell = text.match(/\*\*Card view[^*]*:\*\*\s*(.+)/)?.[1]?.split(/\. That must/)[0]
    ?? text.match(/\*\*Tell(?: and details)?:\*\*[ \t]*(.+)/)?.[1]?.split(/: it must/)[0] ?? '';
  return { what, tell, must, details: [] };
}
