// The sides an object is looked at from: [label, yaw added to the card's yaw, tilt] in degrees (tilt > 0: seen from above).
// FIVE is the sheet of scripts/object-check.mjs. SIX is what a question about ONE PART gets when the card view alone
// does not show it (brad, 2026-12-21: a pattern on top of a low thing can't be shown to a level camera by any geometry).
// "What is this object?" never gets SIX: the learner only has the card view.
export const FIVE = [['as the card shows it', 0, 0], ['three-quarter', 35, 0], ['side', 90, 0], ['back', 180, 0], ['from above', 20, 50]];
export const SIX = [...FIVE, ['from low in front', 0, -25]];
// The part was seen: in which views, from the judge's own words ("views 2 and 5 show it")? [] when it names none.
export const viewsNamed = (why) => [...new Set([...String(why ?? '').matchAll(/\b(?:views?|pictures?|tiles?|numbers?|images?)\s+((?:[1-6](?:\s*(?:,|and|&|or)\s*)*)+)/gi)].flatMap((m) => m[1].match(/[1-6]/g).map(Number)))].sort();
